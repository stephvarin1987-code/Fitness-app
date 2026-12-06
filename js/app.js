// App Fitness (PWA) : accueil, programme, matériel, séance, corps, réglages.
// Vanilla JS, sans framework. Données stockées localement (IndexedDB).
import { db, kvGet, kvSet, uid, exportAll, importAll, resetAll } from './db.js';
import { t, tr, setLang, getLang, detectLang } from './i18n.js';
import { EQUIPMENT, EQUIP_CATS, MUSCLES, EX, CARDIO, SLOTS, TEMPLATES } from './data.js';
import { FOODS, FOOD_CATS, macrosFor, sumMeals, computeTargets, deloadReasons } from './health.js';

// ---------------------------------------------------------------- Utilitaires
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Accepte "62,5" ou "62.5"
const num = (v) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const loc = () => (getLang() === 'de' ? 'de-DE' : 'fr-FR');
const fmt = (n, d = 1) => (n == null ? '–' : new Intl.NumberFormat(loc(), { maximumFractionDigits: d }).format(n));
const inputVal = (v) => (v == null ? '' : String(v).replace('.', ','));
const todayStr = () => new Date().toLocaleDateString('sv-SE'); // AAAA-MM-JJ en heure locale
const fmtDate = (s) => new Date(s + 'T12:00:00').toLocaleDateString(loc(), { day: 'numeric', month: 'short' });
const lbl = (x) => (typeof x === 'string' ? x : tr(x));
const e1rm = (kg, reps) => kg * (1 + reps / 30); // formule d'Epley
const isNative = () => !!window.Capacitor?.isNativePlatform?.(); // vrai dans l'APK

// ---------------------------------------------------------------- État
const S = { settings: {}, profile: {}, equips: [], programs: [], workouts: [], cardio: [], body: [], photos: [], food: [], meals: [], water: [], recovery: [], draft: null };
const ui = { nDate: null, slot: null, rmetric: 'sleepH', period: '3m', progEx: null, metric: 'weight', cmpA: null, cmpB: null, equipSel: null, showNewProg: false, newProg: { template: 'fullbody', days: 3, equipId: null }, open: {} };

async function load() {
  S.settings = await kvGet('settings', { id: 'settings', lang: detectLang(), activeEquip: null, activeProgram: null });
  S.profile = await kvGet('profile', { id: 'profile' });
  S.draft = await kvGet('draft', null);
  [S.equips, S.programs, S.workouts, S.cardio, S.body, S.photos, S.food, S.meals, S.water, S.recovery] = await Promise.all(
    ['equipment', 'programs', 'workouts', 'cardio', 'body', 'photos', 'food', 'meals', 'water', 'recovery'].map((s) => db.all(s))
  );
  S.recovery.sort((a, b) => b.ts - a.ts);
  S.meals.sort((a, b) => (a.created ?? a.ts) - (b.created ?? b.ts));
  S.photos.sort((a, b) => a.ts - b.ts);
  S.workouts.sort((a, b) => b.ts - a.ts);
  S.cardio.sort((a, b) => b.ts - a.ts);
  S.body.sort((a, b) => b.ts - a.ts);
  S.programs.sort((a, b) => b.createdAt - a.createdAt);
}
const saveSettings = () => kvSet('settings', S.settings);
const saveDraft = () => kvSet('draft', S.draft);

const activeEquip = () => S.equips.find((e) => e.id === S.settings.activeEquip) ?? S.equips[0] ?? null;
const activeProgram = () => S.programs.find((p) => p.id === S.settings.activeProgram) ?? S.programs[0] ?? null;
const equipSetOf = (equipId) => new Set((S.equips.find((e) => e.id === equipId) ?? activeEquip())?.items ?? []);
const feasible = (ex, set) => ex.eq.every((c) => set.has(c));

// ---------------------------------------------------------------- Programmes
function prescribe(ex, level) {
  if (ex.time) return { sets: 3, repMin: 30, repMax: 60, rest: 60 };
  if (ex.type === 'c') return { sets: level === 'advanced' ? 4 : 3, repMin: 6, repMax: 10, rest: 120 };
  return { sets: 3, repMin: 10, repMax: 15, rest: 75 };
}

function generateProgram(templateId, days, equipId) {
  const tpl = TEMPLATES[templateId];
  const equip = S.equips.find((e) => e.id === equipId);
  const set = new Set(equip?.items ?? []);
  const level = S.profile.level || 'intermediate';
  const outDays = [];
  for (let i = 0; i < days; i++) {
    const base = tpl.days[i % tpl.days.length];
    const cycle = Math.floor(i / tpl.days.length);
    const suf = cycle ? ` ${cycle + 1}` : '';
    const used = new Set();
    const exercises = [];
    for (const slot of base.slots) {
      const id = SLOTS[slot].find((x) => EX[x] && !used.has(x) && feasible(EX[x], set));
      if (!id) continue; // aucun exercice possible avec ce matériel : on saute le créneau
      used.add(id);
      exercises.push({ exId: id, ...prescribe(EX[id], level) });
    }
    outDays.push({ id: uid(), name: { fr: base.name.fr + suf, de: base.name.de + suf }, exercises });
  }
  return {
    id: uid(), templateId, equipId, createdAt: Date.now(), days: outDays,
    name: { fr: `${tpl.name.fr} · ${equip.name}`, de: `${tpl.name.de} · ${equip.name}` },
  };
}

// ---------------------------------------------------------------- Progression
function lastSets(exId) {
  for (const w of S.workouts) {
    const e = w.exercises.find((x) => x.exId === exId && x.sets.length);
    if (e) return e.sets;
  }
  return null;
}
function bestE1rm(exId) {
  let best = 0;
  for (const w of S.workouts) for (const e of w.exercises) if (e.exId === exId) for (const s of e.sets) if (s.kg > 0) best = Math.max(best, e1rm(s.kg, s.reps));
  return best;
}
function stepFor(ex, equip) { return ex.eq.includes('barbell') ? 2.5 : (equip?.dbStep ?? 2); }

// Surcharge progressive : toutes les séries au max de reps -> plus lourd ; sinon +1 rep
function suggest(ex, pe, step) {
  const sets = lastSets(ex.id);
  if (!sets) return null;
  const top = sets.reduce((a, s) => (s.kg > a.kg || (s.kg === a.kg && s.reps > a.reps) ? s : a), sets[0]);
  if (top.kg > 0 && !ex.time) {
    const allHit = sets.every((s) => s.reps >= pe.repMax);
    return allHit
      ? { kg: Math.round((top.kg + step) * 100) / 100, reps: pe.repMin, last: top }
      : { kg: top.kg, reps: Math.min(pe.repMax, top.reps + 1), last: top };
  }
  return { kg: top.kg || 0, reps: top.reps + (ex.time ? 5 : 1), last: top };
}

async function startWorkout(progId, dayId) {
  const prog = S.programs.find((p) => p.id === progId);
  const day = prog?.days.find((d) => d.id === dayId);
  if (!day) return;
  const equip = S.equips.find((e) => e.id === prog.equipId) ?? activeEquip();
  S.draft = {
    id: 'draft', programId: prog.id, dayId: day.id, dayName: day.name, startedAt: Date.now(), felt: 3, notes: '',
    exercises: day.exercises.filter((pe) => EX[pe.exId]).map((pe) => {
      const ex = EX[pe.exId];
      const sug = suggest(ex, pe, stepFor(ex, equip));
      const sets = Array.from({ length: pe.sets }, () => ({
        kg: sug && sug.kg > 0 && !ex.time ? sug.kg : null, reps: sug ? sug.reps : null, rpe: null, done: false,
      }));
      return { exId: pe.exId, repMin: pe.repMin, repMax: pe.repMax, rest: pe.rest, sug, sets };
    }),
  };
  await saveDraft();
  location.hash = '#/workout';
}

async function finishWorkout() {
  const d = S.draft;
  const exercises = [];
  let prs = 0;
  for (const e of d.exercises) {
    const sets = e.sets.filter((s) => s.done && s.reps > 0).map((s) => ({ kg: s.kg || 0, reps: s.reps, rpe: s.rpe ?? null }));
    if (!sets.length) continue;
    let best = bestE1rm(e.exId);
    for (const s of sets) {
      const v = s.kg > 0 ? e1rm(s.kg, s.reps) : 0;
      if (v > best) { if (best > 0) { s.pr = true; prs++; } best = v; }
    }
    exercises.push({ exId: e.exId, sets });
  }
  if (!exercises.length) { toast(t('no_sets')); return; }
  await db.put('workouts', {
    id: uid(), date: todayStr(), ts: Date.now(), programId: d.programId, dayId: d.dayId, dayName: d.dayName,
    durationMin: Math.min(300, Math.max(1, Math.round((Date.now() - d.startedAt) / 60000))),
    felt: d.felt, notes: d.notes, exercises, prs,
  });
  await db.del('kv', 'draft');
  S.draft = null;
  stopRest();
  await load();
  toast(t('workout_saved') + (prs ? ` · ${prs} ${t('record')}` : ''));
  location.hash = '#/home';
}

// ---------------------------------------------------------------- Toast et minuteur de repos
let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg; el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
}
let restTimer = null, restEnd = 0;
function startRest(sec) {
  restEnd = Date.now() + sec * 1000;
  $('#rest').hidden = false;
  clearInterval(restTimer);
  tickRest();
  restTimer = setInterval(tickRest, 250);
}
function tickRest() {
  const left = Math.max(0, Math.ceil((restEnd - Date.now()) / 1000));
  $('#restTime').textContent = `${t('rest')} ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  if (left <= 0) { stopRest(); navigator.vibrate?.(300); toast(t('rest_over')); }
}
function stopRest() { clearInterval(restTimer); restTimer = null; $('#rest').hidden = true; }

// ---------------------------------------------------------------- Vues
function exOptions(set, selected) {
  const by = {};
  for (const ex of Object.values(EX)) {
    if (ex.id !== selected && !feasible(ex, set)) continue;
    (by[ex.m] ||= []).push(ex);
  }
  return Object.entries(MUSCLES).filter(([m]) => by[m]).map(([m, l]) =>
    `<optgroup label="${esc(tr(l))}">${by[m].map((ex) =>
      `<option value="${ex.id}" ${ex.id === selected ? 'selected' : ''}>${esc(tr(ex.name))}</option>`).join('')}</optgroup>`
  ).join('');
}

function weekStartTs() {
  const d = new Date(); d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

function viewHome() {
  const prog = activeProgram();
  const d = S.draft;
  const now = new Date();
  let h = `<h1>${t('nav_home')}</h1><p class="muted" style="margin:0">${esc(now.toLocaleDateString(loc(), { weekday: 'long' }))}</p><p class="date"><b>${now.getDate()}</b> ${esc(now.toLocaleDateString(loc(), { month: 'long' }))}</p>`;

  if (d) {
    h += `<div class="card card--accent"><p class="muted">${t('in_progress')}</p><h3>${esc(lbl(d.dayName))}</h3>
      <a class="btn btn--block" style="margin-top:12px" href="#/workout">${t('resume')}</a></div>`;
  }

  const dl = deloadReasons(S.recovery, S.workouts, Date.now(), S.settings.deloadAck || 0);
  if (dl.length) {
    h += `<div class="card card--warn"><h3>${t('deload_title')}</h3>
      <p class="muted" style="margin:8px 0">${t('deload_reasons')} : ${esc(dl.map((c) => t('dl_' + c)).join(' · '))}</p>
      <p style="margin:0 0 8px">${t('deload_how')}</p>
      <button class="btn btn--outline btn--sm" data-act="deload-ok">${t('deload_ok')}</button></div>`;
  }

  const steps = [
    { done: !!S.profile.saved, label: t('step_profile'), href: '#/settings' },
    { done: S.equips.length > 0, label: t('step_equipment'), href: '#/equipment' },
    { done: !!prog, label: t('step_program'), href: '#/program' },
  ];
  if (steps.some((s) => !s.done)) {
    h += `<div class="card"><h3>${t('setup_title')}</h3><ul class="steps">${steps.map((s) =>
      `<li class="${s.done ? 'is-done' : ''}"><a href="${s.href}"><span class="dot">${s.done ? '✓' : ''}</span>${esc(s.label)}</a></li>`).join('')}</ul></div>`;
  }

  if (prog && !d) {
    const last = S.workouts.find((w) => w.programId === prog.id);
    const idx = last ? prog.days.findIndex((x) => x.id === last.dayId) : -1;
    const next = prog.days[(idx + 1) % prog.days.length];
    if (next) {
      h += `<div class="card"><p class="muted">${t('next_workout')}</p><h2 style="margin-bottom:4px">${esc(lbl(next.name))}</h2>
        <p class="muted">${next.exercises.length} ${t('exercises')}</p>
        <button class="btn btn--block" data-act="start-day" data-prog="${prog.id}" data-day="${next.id}">${t('start')}</button></div>`;
    }
  }

  const ws = weekStartTs();
  const wk = S.workouts.filter((w) => w.ts >= ws).length;
  const cm = S.cardio.filter((c) => c.ts >= ws).reduce((a, c) => a + (c.min || 0), 0);
  const lastW = S.body.find((b) => b.weight != null);
  h += `<div class="card"><p class="muted">${t('week')}</p><div class="grid3">
    <div class="stat">${wk}<small>${t('sessions')}</small></div>
    <div class="stat">${cm}<small>${t('cardio_min')}</small></div>
    <div class="stat">${lastW ? fmt(lastW.weight) : '–'}<small>${t('last_weight')} (kg)</small></div></div></div>`;

  const tot = sumMeals(mealsOn(todayStr()));
  const wml = S.water.find((w) => w.id === todayStr())?.ml ?? 0;
  h += `<div class="card"><div class="row row--between"><p class="muted" style="margin:0">${t('home_nutri')}</p><a class="btn btn--outline btn--sm" href="#/nutrition">${t('see')}</a></div>
    <div class="grid3" style="margin-top:12px"><div class="stat">${fmt(tot.kcal, 0)}<small>${t('kcal')}</small></div>
    <div class="stat">${tot.p}<small>${t('protein')} (g)</small></div><div class="stat">${fmt(wml / 1000, 2)}<small>${t('water')} (L)</small></div></div>
    ${S.recovery.some((r) => r.id === todayStr()) ? '' : `<a class="btn btn--ghost btn--block" style="margin-top:8px" href="#/body">${t('fill_checkin')}</a>`}</div>`;

  h += `<details class="card"><summary class="btn btn--outline btn--block">${t('add_cardio')}</summary>
    <form data-form="cardio" class="stack" style="margin-top:12px">
      <div><label class="lbl">${t('cardio_type')}</label><select class="field" name="type">${CARDIO.map((c) => `<option value="${c.id}">${esc(tr(c.name))}</option>`).join('')}</select></div>
      <div class="grid3">
        <div><label class="lbl">${t('duration_min')}</label><input class="field" name="min" inputmode="numeric" required></div>
        <div><label class="lbl">${t('distance_km')}</label><input class="field" name="km" inputmode="decimal"></div>
        <div><label class="lbl">${t('hr_avg')}</label><input class="field" name="hr" inputmode="numeric"></div>
      </div>
      <button class="btn btn--block" type="submit">${t('save')}</button>
    </form></details>`;

  const items = [...S.workouts.map((w) => ({ k: 'w', ts: w.ts, w })), ...S.cardio.map((c) => ({ k: 'c', ts: c.ts, c }))]
    .sort((a, b) => b.ts - a.ts).slice(0, 8);
  h += `<h2>${t('history')}</h2><div class="card">`;
  if (!items.length) h += `<p class="muted" style="margin:0">${t('no_history')}</p>`;
  for (const it of items) {
    if (it.k === 'w') {
      const w = it.w;
      h += `<div class="list-item"><div><strong>${esc(lbl(w.dayName))}</strong>${w.prs ? ` <span class="badge-pr">${t('record')} ×${w.prs}</span>` : ''}
        <div class="muted">${fmtDate(w.date)} · ${t('workout')} · ${w.durationMin} min · ${w.exercises.reduce((a, e) => a + e.sets.length, 0)} ${t('sets')}</div></div>
        <button class="btn btn--ghost btn--sm" data-act="del-workout" data-id="${w.id}" aria-label="${t('delete')}">✕</button></div>`;
    } else {
      const c = it.c; const ty = CARDIO.find((x) => x.id === c.type);
      h += `<div class="list-item"><div><strong>${esc(tr(ty?.name))}</strong>
        <div class="muted">${fmtDate(c.date)} · ${t('cardio')} · ${c.min} min${c.km ? ` · ${fmt(c.km)} km` : ''}${c.hr ? ` · ${c.hr} bpm` : ''}</div></div>
        <button class="btn btn--ghost btn--sm" data-act="del-cardio" data-id="${c.id}" aria-label="${t('delete')}">✕</button></div>`;
    }
  }
  return h + '</div>';
}

// ---------------------------------------------------------------- Nutrition
const MEAL_SLOTS = [['b', 'meal_b'], ['l', 'meal_l'], ['d', 'meal_d'], ['s', 'meal_s']];
const slotNow = () => { const h = new Date().getHours(); return h < 10 ? 'b' : h < 15 ? 'l' : h < 18 ? 's' : 'd'; };
const shiftDate = (str, n) => { const d = new Date(str + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toLocaleDateString('sv-SE'); };
const latestWeight = () => S.body.find((b) => b.weight != null)?.weight ?? null;
const targets = () => computeTargets(S.profile, latestWeight());
const mealsOn = (date) => S.meals.filter((m) => m.date === date);
// Anneau de progression (valeur / objectif) ; le centre affiche main et sub
function ring(v, goal, size, main, sub = '') {
  const C = 2 * Math.PI * 42, pct = goal > 0 ? Math.min(1, v / goal) : 0;
  const cls = goal > 0 && v > goal * 1.1 ? 'is-over' : pct === 0 ? 'is-empty' : '';
  return `<div class="ring" style="--s:${size}px"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="ring__t" cx="50" cy="50" r="42"/>
    <circle class="ring__f ${cls}" cx="50" cy="50" r="42" stroke-dasharray="${(C * pct).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)"/></svg>
    <div class="ring__c"><b>${main}</b><small>${sub}</small></div></div>`;
}
const barHtml = (v, goal) => `<div class="bar ${v > goal * 1.1 ? '' : v >= goal * 0.9 ? 'bar--ok' : ''}"><i style="width:${goal > 0 ? Math.min(100, (v / goal) * 100).toFixed(0) : 0}%"></i></div>`;

function foodOptions() {
  const byName = (a, b) => tr(a.name).localeCompare(tr(b.name), loc());
  let h = '';
  if (S.food.length) h += `<optgroup label="${esc(t('my_foods'))}">${[...S.food].sort(byName).map((f) => `<option value="c:${f.id}">${esc(f.name)}</option>`).join('')}</optgroup>`;
  for (const [cat, label] of Object.entries(FOOD_CATS)) {
    h += `<optgroup label="${esc(tr(label))}">${Object.values(FOODS).filter((f) => f.cat === cat).sort(byName).map((f) => `<option value="f:${f.id}">${esc(tr(f.name))}</option>`).join('')}</optgroup>`;
  }
  return h;
}

function viewNutrition() {
  const today = todayStr();
  const date = ui.nDate ?? today;
  const tg = targets();
  const ms = mealsOn(date), tot = sumMeals(ms);
  const wml = S.water.find((w) => w.id === date)?.ml ?? 0;
  const letters = getLang() === 'de' ? ['E', 'K', 'F'] : ['P', 'G', 'L'];
  let h = `<h1>${t('nutri_title')}</h1>
    <div class="row row--between" style="margin-bottom:12px"><button class="btn btn--outline btn--sm" data-act="n-day" data-d="-1" aria-label="-1">‹</button>
    <strong>${date === today ? t('today') : esc(fmtDate(date))}</strong>
    <button class="btn btn--outline btn--sm" data-act="n-day" data-d="1" aria-label="+1" ${ui.nDate == null ? 'disabled' : ''}>›</button></div>`;

  const left = tg ? tg.kcal - tot.kcal : 0;
  h += `<div class="card"><div class="row" style="gap:16px">${ring(tot.kcal, tg?.kcal, 132, fmt(tot.kcal, 0), tg ? `/ ${fmt(tg.kcal, 0)} ${t('kcal')}` : t('kcal'))}
    <div class="grow"><div class="muted">${tg ? (left >= 0 ? t('remaining') : t('over'))  : t('eaten')}</div>
    <div class="stat">${tg ? fmt(Math.abs(left), 0) : fmt(tot.kcal, 0)}<small>${t('kcal')}</small></div></div></div>
    <div class="grid3" style="margin-top:16px">${[['protein', 'p', 'protein'], ['carbs', 'c', 'carbs'], ['fat', 'f', 'fat']].map(([lab, k, tk]) =>
      `<div class="macro">${ring(tot[k], tg?.[tk], 86, tot[k], t('g'))}<div class="muted small" style="margin-top:6px">${t(lab)}${tg ? ` · ${tg[tk]} g` : ''}</div></div>`).join('')}</div></div>`;

  if (!tg) h += `<div class="card"><p style="margin:0 0 8px">${t('need_profile')}</p><a class="btn btn--outline btn--sm" href="#/settings">${t('nav_settings')}</a></div>`;
  else h += `<details class="card"><summary class="btn btn--outline btn--block">${t('adjust')}</summary><div class="stack" style="margin-top:12px">
      <p class="muted small" style="margin:0">${t('maintenance')} ≈ ${fmt(tg.tdee, 0)} ${t('kcal')} · ${t('target')} ≈ ${fmt(tg.auto, 0)} ${t('kcal')}<br>${t('goals_note')}</p>
      <form data-form="kcal" class="row"><input class="field" name="kcal" inputmode="numeric" placeholder="${esc(t('kcal_override'))}" value="${S.profile.kcalOverride ?? ''}">
      <button class="btn" type="submit">${t('save')}</button></form></div></details>`;

  const wt = tg?.water ?? 2500;
  h += `<div class="card"><div class="row" style="gap:16px">${ring(wml, wt, 96, fmt(wml / 1000, 2), 'L')}
    <div class="grow stack"><div class="muted">${t('water')} · ${fmt(wt / 1000, 2)} L</div>
    <div class="row row--wrap"><button class="btn btn--outline btn--sm" data-act="water" data-ml="250">+250 ml</button>
    <button class="btn btn--outline btn--sm" data-act="water" data-ml="500">+500 ml</button>
    <button class="btn btn--ghost btn--sm" data-act="water" data-ml="-250">−250 ml</button></div></div></div></div>`;

  for (const [k, lk] of MEAL_SLOTS) {
    const items = ms.filter((m) => m.slot === k);
    h += `<div class="card"><div class="row row--between"><h3>${t(lk)}</h3><span class="muted">${fmt(sumMeals(items).kcal, 0)} ${t('kcal')}</span></div>${items.map((m) =>
      `<div class="meal-row"><div><strong>${esc(lbl(m.name))}</strong><div class="muted small">${fmt(m.g, 0)} g · ${letters[0]} ${fmt(m.p)} · ${letters[1]} ${fmt(m.c)} · ${letters[2]} ${fmt(m.f)}</div></div>
      <div class="row row--nowrap"><span>${fmt(m.kcal, 0)}</span><button class="btn btn--ghost btn--sm" data-act="del-meal" data-id="${m.id}" aria-label="${t('delete')}">✕</button></div></div>`).join('')}</div>`;
  }

  const slot = ui.slot ?? slotNow();
  h += `<div class="card"><h3 style="margin-bottom:12px">${t('add_food')}</h3><form data-form="meal" class="stack">
    <div class="grid2"><div><label class="lbl">${t('meal')}</label><select class="field" name="slot">${MEAL_SLOTS.map(([k, lk]) => `<option value="${k}" ${k === slot ? 'selected' : ''}>${t(lk)}</option>`).join('')}</select></div>
    <div><label class="lbl">${t('grams')}</label><input class="field" name="g" inputmode="decimal" required></div></div>
    <div><label class="lbl">${t('food')}</label><select class="field" name="food">${foodOptions()}</select></div>
    <button class="btn btn--block" type="submit">${t('add')}</button></form></div>`;

  h += `<details class="card"><summary class="btn btn--outline btn--block">${t('new_food')}</summary><form data-form="food" class="stack" style="margin-top:12px">
    <div><label class="lbl">${t('food_name')}</label><input class="field" name="name" required maxlength="60"></div>
    <p class="muted small" style="margin:0">${t('per100')}</p>
    <div class="grid2"><div><label class="lbl">${t('kcal')}</label><input class="field" name="k" inputmode="decimal" required></div>
    <div><label class="lbl">${t('protein')} (g)</label><input class="field" name="p" inputmode="decimal"></div>
    <div><label class="lbl">${t('carbs')} (g)</label><input class="field" name="c" inputmode="decimal"></div>
    <div><label class="lbl">${t('fat')} (g)</label><input class="field" name="f" inputmode="decimal"></div></div>
    <button class="btn btn--block" type="submit">${t('save')}</button></form>
    ${S.food.map((f) => `<div class="meal-row"><div><strong>${esc(f.name)}</strong><div class="muted small">${fmt(f.k, 0)} ${t('kcal')} · ${letters[0]} ${fmt(f.p)} · ${letters[1]} ${fmt(f.c)} · ${letters[2]} ${fmt(f.f)}</div></div>
      <button class="btn btn--ghost btn--sm" data-act="del-food" data-id="${f.id}" aria-label="${t('delete')}">✕</button></div>`).join('')}</details>`;
  return h;
}

function viewEquipment() {
  let h = `<h1>${t('equip_title')}</h1><p class="muted">${t('equip_intro')}</p>`;
  const sel = S.equips.find((e) => e.id === ui.equipSel) ?? activeEquip();
  const act = activeEquip();
  h += `<h3 style="margin:16px 0 8px">${t('equip_places')}</h3><div class="pills" style="margin-bottom:12px">${S.equips.map((e) =>
    `<button class="pill ${e.id === sel?.id ? 'is-on' : ''}" data-act="eq-select" data-id="${e.id}">${esc(e.name)}${e.id === act?.id ? ' ✓' : ''}</button>`).join('')}</div>`;

  h += `<div class="card"><form data-form="newplace" class="row"><input class="field" name="name" required maxlength="40" placeholder="${esc(t('place_name'))}">
    <button class="btn" type="submit">${t('add')}</button></form>
    <div class="pills" style="margin-top:12px">
      <button class="pill" data-act="eq-preset" data-name="${esc(t('preset_home'))}">+ ${t('preset_home')}</button>
      <button class="pill" data-act="eq-preset" data-name="${esc(t('preset_gym'))}">+ ${t('preset_gym')}</button>
      <button class="pill" data-act="eq-preset" data-name="${esc(t('preset_outdoor'))}">+ ${t('preset_outdoor')}</button>
    </div></div>`;

  if (!sel) return h + `<p class="muted">${t('no_place')}</p>`;

  h += `<div class="card stack"><div><label class="lbl">${t('place_name')}</label>
    <input class="field" value="${esc(sel.name)}" maxlength="40" data-change="eq-name" data-id="${sel.id}"></div>`;
  for (const [cat, label] of Object.entries(EQUIP_CATS)) {
    const items = EQUIPMENT.filter((e) => e.cat === cat);
    h += `<div><label class="lbl">${esc(tr(label))}</label><div class="pills">${items.map((e) =>
      `<label class="pill"><input type="checkbox" data-change="eq-toggle" data-id="${sel.id}" data-code="${e.code}" ${sel.items.includes(e.code) ? 'checked' : ''}><span>${esc(tr(e))}</span></label>`).join('')}</div></div>`;
  }
  h += `<div><label class="lbl">${t('db_step')}</label><input class="field" inputmode="decimal" value="${inputVal(sel.dbStep ?? 2)}" data-change="eq-step" data-id="${sel.id}"></div>
    <div class="row row--wrap">${sel.id !== act?.id ? `<button class="btn" data-act="eq-use" data-id="${sel.id}">${t('use_place')}</button>` : `<span class="badge-pr">${t('active_place')}</span>`}
    <button class="btn btn--danger" data-act="eq-del" data-id="${sel.id}">${t('delete')}</button></div></div>`;
  return h;
}

function dayHtml(prog, day) {
  const set = equipSetOf(prog.equipId);
  const open = ui.open[day.id] ? 'open' : '';
  let h = `<details class="day" data-day="${day.id}" ${open}><summary><h3>${esc(lbl(day.name))}</h3><span class="muted">${day.exercises.length} ${t('exercises')}</span></summary><div class="day__body">`;
  day.exercises.forEach((pe, i) => {
    const ex = EX[pe.exId];
    if (!ex) return;
    const f = (key, label) => `<div><label class="lbl">${label}</label><input class="field" inputmode="numeric" value="${pe[key]}" data-change="pe" data-day="${day.id}" data-i="${i}" data-f="${key}"></div>`;
    h += `<div class="ex"><div class="row row--between"><strong>${esc(tr(ex.name))}</strong><span class="muted small">${esc(tr(MUSCLES[ex.m]))}</span></div>
      <div class="ex__fields">${f('sets', t('sets'))}${f('repMin', ex.time ? t('seconds') + ' min' : t('rep_min'))}${f('repMax', ex.time ? t('seconds') + ' max' : t('rep_max'))}${f('rest', t('rest_s'))}</div>
      <div class="ex__actions"><select class="field" aria-label="${t('replace')}" data-change="swap" data-day="${day.id}" data-i="${i}">${exOptions(set, ex.id)}</select>
      <button class="btn btn--ghost btn--sm" data-act="rm-ex" data-day="${day.id}" data-i="${i}">${t('remove')}</button></div></div>`;
  });
  h += `<div class="ex"><select class="field" data-change="add-ex" data-day="${day.id}"><option value="">+ ${t('add_exercise')}</option>${exOptions(set, null)}</select></div>
    <button class="btn btn--block" style="margin-top:12px" data-act="start-day" data-prog="${prog.id}" data-day="${day.id}">${t('start_this')}</button></div></details>`;
  return h;
}

function viewProgram() {
  let h = `<h1>${t('prog_title')}</h1>`;
  if (!S.equips.length) return h + `<div class="card"><p>${t('need_place')}</p><a class="btn" href="#/equipment">${t('nav_equipment')}</a></div>`;
  const prog = activeProgram();

  if (!prog || ui.showNewProg) {
    const np = ui.newProg;
    const tpl = TEMPLATES[np.template];
    if (!tpl.allowed.includes(np.days)) np.days = tpl.allowed[0];
    np.equipId = np.equipId && S.equips.some((e) => e.id === np.equipId) ? np.equipId : activeEquip().id;
    h += `<div class="card stack"><h3>${t('create_program')}</h3>
      ${prog ? '' : `<p class="muted">${t('no_program')}</p>`}
      <div><label class="lbl">${t('template')}</label><select class="field" data-change="np-tpl">${Object.entries(TEMPLATES).map(([k, v]) =>
        `<option value="${k}" ${k === np.template ? 'selected' : ''}>${esc(tr(v.name))}</option>`).join('')}</select></div>
      <div><label class="lbl">${t('days_count')}</label><select class="field" data-change="np-days">${tpl.allowed.map((n) =>
        `<option value="${n}" ${n === np.days ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div><label class="lbl">${t('place')}</label><select class="field" data-change="np-place">${S.equips.map((e) =>
        `<option value="${e.id}" ${e.id === np.equipId ? 'selected' : ''}>${esc(e.name)}</option>`).join('')}</select></div>
      <button class="btn btn--block" data-act="gen-prog">${t('generate')}</button>
      ${prog ? `<button class="btn btn--ghost btn--block" data-act="prog-cancel">${t('cancel')}</button>` : ''}</div>
      <a class="btn btn--outline btn--block" href="#/equipment">${t('equip_link')}</a>`;
    return h;
  }

  const equip = S.equips.find((e) => e.id === prog.equipId);
  h += `<div class="card stack">
    ${S.programs.length > 1 ? `<select class="field" data-change="prog-select">${S.programs.map((p) => `<option value="${p.id}" ${p.id === prog.id ? 'selected' : ''}>${esc(lbl(p.name))}</option>`).join('')}</select>` : `<h3>${esc(lbl(prog.name))}</h3>`}
    <p class="muted" style="margin:0">${t('prog_place')} : ${esc(equip?.name ?? '–')}</p>
    <div class="row row--wrap"><button class="btn btn--outline btn--sm" data-act="prog-new">${t('new_program')}</button>
    <button class="btn btn--danger btn--sm" data-act="prog-del">${t('delete_program')}</button></div></div>`;
  h += `<p class="muted">${t('cardio_tip')}</p>`;
  h += prog.days.map((d) => dayHtml(prog, d)).join('');
  return h + `<a class="btn btn--outline btn--block" href="#/equipment">${t('equip_link')}</a>`;
}

function sessionRing() {
  const all = S.draft.exercises.flatMap((e) => e.sets), done = all.filter((x) => x.done).length;
  return `<div class="card row" id="sessRing" style="gap:16px">${ring(done, all.length, 96, done, '/ ' + all.length)}
    <div class="grow"><h3>${t('session_prog')}</h3><div class="muted">${t('sets_done')}</div></div></div>`;
}

function viewWorkout() {
  const d = S.draft;
  let h = `<h1>${esc(lbl(d.dayName))}</h1>${sessionRing()}`;
  d.exercises.forEach((e, ei) => {
    const ex = EX[e.exId];
    const unit = ex.time ? t('seconds') : t('reps');
    let hint = '';
    if (e.sug) {
      const l = e.sug.last;
      hint = `<div class="hint">${t('last_time')} : <strong>${ex.time ? '' : l.kg > 0 ? fmt(l.kg) + ' kg × ' : ''}${l.reps}${ex.time ? ' ' + t('seconds') : ''}</strong> → ${t('suggestion')} : <strong>${ex.time ? '' : e.sug.kg > 0 ? fmt(e.sug.kg) + ' kg × ' : ''}${e.sug.reps}${ex.time ? ' ' + t('seconds') : ''}</strong></div>`;
    } else {
      hint = `<div class="hint">${e.repMin}–${e.repMax} ${ex.time ? t('seconds') : t('reps').toLowerCase()}</div>`;
    }
    h += `<div class="card"><div class="row row--between"><h3>${esc(tr(ex.name))}</h3><span class="muted small">${esc(tr(MUSCLES[ex.m]))}</span></div>${hint}`;
    e.sets.forEach((s, si) => {
      h += `<div class="set ${ex.time ? 'set--time' : ''} ${s.done ? 'is-done' : ''}" data-ei="${ei}" data-si="${si}">
        <span class="n">${si + 1}</span>
        ${ex.time ? '' : `<input class="field" inputmode="decimal" placeholder="${ex.eq.length ? t('kg') : t('added_kg')}" value="${inputVal(s.kg)}" data-change="set" data-ei="${ei}" data-si="${si}" data-f="kg" aria-label="${t('weight_kg') || t('kg')}">`}
        <input class="field" inputmode="numeric" placeholder="${unit}" value="${inputVal(s.reps)}" data-change="set" data-ei="${ei}" data-si="${si}" data-f="reps" aria-label="${unit}">
        <input class="field" inputmode="decimal" placeholder="${t('rpe')}" value="${inputVal(s.rpe)}" data-change="set" data-ei="${ei}" data-si="${si}" data-f="rpe" aria-label="${t('rpe')}">
        <button class="check" data-act="set-done" data-ei="${ei}" data-si="${si}" aria-pressed="${s.done}" aria-label="${t('done')}">✓</button></div>`;
    });
    h += `<div class="row row--wrap"><button class="btn btn--outline btn--sm" data-act="add-set" data-ei="${ei}">+ ${t('add_set')}</button>
      ${e.sets.length > 1 ? `<button class="btn btn--ghost btn--sm" data-act="rm-set" data-ei="${ei}">${t('remove_set')}</button>` : ''}</div></div>`;
  });
  h += `<div class="card stack"><div><label class="lbl">${t('felt')}</label><select class="field" data-change="draft-felt">${[1, 2, 3, 4, 5].map((n) =>
    `<option ${n === d.felt ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
    <div><label class="lbl">${t('notes')}</label><textarea class="field" data-change="draft-notes">${esc(d.notes)}</textarea></div>
    <button class="btn btn--block" data-act="finish">${t('finish')}</button>
    <button class="btn btn--ghost btn--block" data-act="cancel-workout">${t('cancel_workout')}</button></div>`;
  return h;
}

function lineChart(vals) {
  if (vals.length < 2) return '';
  const W = 300, H = 110, pad = 8;
  const min = Math.min(...vals), max = Math.max(...vals), span = max - min || 1;
  const pts = vals.map((v, i) => [pad + (i * (W - 2 * pad)) / (vals.length - 1), H - pad - ((v - min) / span) * (H - 2 * pad)]);
  const last = pts[pts.length - 1];
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${esc(t('trend'))}">
    <polyline points="${pts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="url(#gradLine)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="5" fill="#E8332A"/></svg>
    <div class="chart__legend"><span>${fmt(min)} kg</span><span>${fmt(max)} kg</span></div>`;
}

function recoveryCard() {
  const cur = S.recovery.find((r) => r.id === todayStr()) ?? {};
  const sel = (name, label, v) => `<div><label class="lbl">${label}</label><select class="field" name="${name}"><option value="">–</option>${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${v === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div>`;
  let h = `<h2>${t('rec_title')}</h2><div class="card"><form data-form="recovery" class="stack">
    <div><label class="lbl">${t('date')}</label><input class="field" type="date" name="date" value="${todayStr()}" required></div>
    <div class="grid2"><div><label class="lbl">${t('sleep_h')}</label><input class="field" name="sleepH" inputmode="decimal" value="${inputVal(cur.sleepH)}"></div>
    <div><label class="lbl">${t('rhr')}</label><input class="field" name="rhr" inputmode="numeric" value="${inputVal(cur.rhr)}"></div></div>
    ${sel('sleepQ', t('sleep_q'), cur.sleepQ)}${sel('fatigue', t('fatigue'), cur.fatigue)}${sel('sore', t('sore'), cur.sore)}
    <button class="btn btn--block" type="submit">${t('save')}</button></form></div>`;
  if (S.recovery.length) {
    h += `<div class="card"><div class="lbl">${t('rec_history')}</div>${S.recovery.slice(0, 7).map((r) => {
      const parts = [r.sleepH != null && `${fmt(r.sleepH)} h`, r.sleepQ != null && `${t('m_sleepQ')} ${r.sleepQ}/5`, r.fatigue != null && `${t('m_fatigue')} ${r.fatigue}/5`,
        r.sore != null && `${t('m_sore')} ${r.sore}/5`, r.rhr != null && `${r.rhr} bpm`].filter(Boolean);
      return `<div class="list-item"><div><strong>${fmtDate(r.date)}</strong><div class="muted">${esc(parts.join(' · '))}</div></div>
        <button class="btn btn--ghost btn--sm" data-act="del-rec" data-id="${r.id}" aria-label="${t('delete')}">✕</button></div>`;
    }).join('')}</div>`;
  }
  return h;
}

function viewBody() {
  const fld = (name, label, mode = 'decimal') => `<div><label class="lbl">${label}</label><input class="field" name="${name}" inputmode="${mode}"></div>`;
  let h = `<h1>${t('body_title')}</h1>
    <div class="card"><form data-form="body" class="stack">
      <div><label class="lbl">${t('date')}</label><input class="field" type="date" name="date" value="${todayStr()}" required></div>
      <div class="grid2">${fld('weight', t('weight_kg'))}${fld('bf', t('bodyfat'))}${fld('waist', t('waist'))}${fld('hips', t('hips'))}${fld('chest', t('chest'))}${fld('arm', t('arm'))}${fld('thigh', t('thigh'))}</div>
      <button class="btn btn--block" type="submit">${t('save')}</button></form></div>`;
  h += recoveryCard();
  const wts = [...S.body].filter((b) => b.weight != null).reverse().slice(-30).map((b) => b.weight);
  if (wts.length > 1) h += `<div class="card"><h3 style="margin-bottom:8px">${t('trend')}</h3>${lineChart(wts)}</div>`;
  h += `<h2>${t('measures')}</h2><div class="card">`;
  if (!S.body.length) h += `<p class="muted" style="margin:0">${t('no_history')}</p>`;
  for (const b of S.body.slice(0, 15)) {
    const parts = [
      b.weight != null && `${fmt(b.weight)} kg`, b.bf != null && `${fmt(b.bf)} %`, b.waist != null && `${t('waist').split(' (')[0]} ${fmt(b.waist)}`,
      b.hips != null && `${t('hips').split(' (')[0]} ${fmt(b.hips)}`, b.chest != null && `${t('chest').split(' (')[0]} ${fmt(b.chest)}`,
      b.arm != null && `${t('arm').split(' (')[0]} ${fmt(b.arm)}`, b.thigh != null && `${t('thigh').split(' (')[0]} ${fmt(b.thigh)}`,
    ].filter(Boolean);
    h += `<div class="list-item"><div><strong>${fmtDate(b.date)}</strong><div class="muted">${esc(parts.join(' · '))}</div></div>
      <button class="btn btn--ghost btn--sm" data-act="del-body" data-id="${b.id}" aria-label="${t('delete')}">✕</button></div>`;
  }
  return h + '</div>';
}

function viewSettings() {
  const p = S.profile;
  const opt = (v, label, cur) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${esc(label)}</option>`;
  return `<h1>${t('settings_title')}</h1>
    <div class="card"><label class="lbl">${t('language')}</label><select class="field" data-change="lang">${opt('fr', 'Français', getLang())}${opt('de', 'Deutsch', getLang())}</select></div>
    <h2>${t('profile')}</h2>
    <div class="card"><form data-form="profile" class="stack">
      <div class="grid2">
        <div><label class="lbl">${t('height')}</label><input class="field" name="height" inputmode="decimal" value="${inputVal(p.height)}"></div>
        <div><label class="lbl">${t('birthdate')}</label><input class="field" type="date" name="birthdate" value="${esc(p.birthdate ?? '')}"></div>
        <div><label class="lbl">${t('sex')}</label><select class="field" name="sex">${opt('male', t('male'), p.sex)}${opt('female', t('female'), p.sex)}</select></div>
        <div><label class="lbl">${t('level')}</label><select class="field" name="level">${opt('beginner', t('beginner'), p.level)}${opt('intermediate', t('intermediate'), p.level ?? 'intermediate')}${opt('advanced', t('advanced'), p.level)}</select></div>
        <div><label class="lbl">${t('days_week')}</label><select class="field" name="daysWeek">${[2, 3, 4, 5, 6].map((n) => opt(String(n), String(n), String(p.daysWeek ?? 4))).join('')}</select></div>
        <div><label class="lbl">${t('session_min')}</label><input class="field" name="sessionMin" inputmode="numeric" value="${inputVal(p.sessionMin ?? 60)}"></div>
      </div>
      <div><label class="lbl">${t('goal')}</label><select class="field" name="goal">${opt('recomp', t('goal_recomp'), p.goal ?? 'recomp')}${opt('lean', t('goal_lean'), p.goal)}${opt('cut', t('goal_cut'), p.goal)}${opt('general', t('goal_general'), p.goal)}</select></div>
      <div><label class="lbl">${t('target_weight')}</label><input class="field" name="targetWeight" inputmode="decimal" value="${inputVal(p.targetWeight)}"></div>
      <button class="btn btn--block" type="submit">${t('save')}</button></form></div>
    <h2>${t('backup')}</h2>
    <div class="card stack"><p class="muted" style="margin:0">${t('storage_note')}</p>
      <button class="btn btn--block" data-act="export">${t('export')}</button>
      <label class="btn btn--outline btn--block" style="cursor:pointer">${t('import')}<input type="file" accept="application/json,.json" hidden data-change="import"></label></div>
    <h2>${t('install')}</h2>
    <div class="card"><p class="muted" style="margin:0">${t('install_ios')}<br>${t('install_android')}<br>${t('install_pc')}</p></div>
    <button class="btn btn--danger btn--block" data-act="reset">${t('reset')}</button>`;
}

// ---------------------------------------------------------------- Progrès
const PERIODS = { '4w': 28, '3m': 91, all: 0 };
const periodStart = () => (PERIODS[ui.period] ? Date.now() - PERIODS[ui.period] * 86400000 : 0);
const BODY_METRICS = [['weight', 'weight_kg', 'kg'], ['bf', 'bodyfat', '%'], ['waist', 'waist', 'cm'], ['hips', 'hips', 'cm'],
  ['chest', 'chest', 'cm'], ['arm', 'arm', 'cm'], ['thigh', 'thigh', 'cm']];

// Courbe dont l'axe horizontal est proportionnel au temps. pts = [{ts, date, v}] triés par date.
function chartPts(pts, unit) {
  if (pts.length < 2) return `<p class="muted" style="margin:0">${t('need_two')}</p>`;
  const W = 300, H = 120, pad = 10;
  const vs = pts.map((p) => p.v);
  const min = Math.min(...vs), max = Math.max(...vs), span = max - min || 1;
  const t0 = pts[0].ts, tspan = pts[pts.length - 1].ts - t0 || 1;
  const xy = pts.map((p) => [pad + ((p.ts - t0) / tspan) * (W - 2 * pad), H - pad - ((p.v - min) / span) * (H - 2 * pad)]);
  const grid = [0, 0.5, 1].map((f) => { const y = (pad + f * (H - 2 * pad)).toFixed(1); return `<line x1="${pad}" x2="${W - pad}" y1="${y}" y2="${y}" stroke="var(--border)" stroke-width="1"/>`; }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${esc(unit)}">${grid}
    <polyline points="${xy.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="url(#gradLine)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    ${xy.map((p) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill="#E8332A"/>`).join('')}</svg>
    <div class="chart__legend"><span>${fmtDate(pts[0].date)}</span><span>${fmt(min)}–${fmt(max)} ${esc(unit)}</span><span>${fmtDate(pts[pts.length - 1].date)}</span></div>`;
}

const signed = (n, unit) => `${n > 0 ? '+' : ''}${fmt(n)} ${unit}`;

function volumeStats(start) {
  const ws = weekStartTs();
  const inP = S.workouts.filter((w) => w.ts >= start);
  const first = inP.length ? Math.min(...inP.map((w) => w.ts)) : Date.now();
  const weeks = Math.max(1, Math.round(((start || first) ? (Date.now() - (start || first)) : 0) / 604800000));
  const tot = {}, cur = {};
  for (const w of inP) for (const e of w.exercises) {
    const m = EX[e.exId]?.m; if (!m) continue;
    tot[m] = (tot[m] || 0) + e.sets.length;
    if (w.ts >= ws) cur[m] = (cur[m] || 0) + e.sets.length;
  }
  return Object.keys(MUSCLES).map((m) => ({ m, cur: cur[m] || 0, avg: (tot[m] || 0) / weeks }));
}

function exerciseBlock(start) {
  const ids = [...new Set(S.workouts.flatMap((w) => w.exercises.map((e) => e.exId)))].filter((id) => EX[id]);
  if (!ids.length) return `<p class="muted" style="margin:0">${t('no_data_ex')}</p>`;
  ids.sort((a, b) => tr(EX[a].name).localeCompare(tr(EX[b].name), loc()));
  if (!ids.includes(ui.progEx)) ui.progEx = S.workouts[0].exercises.find((e) => EX[e.exId])?.exId ?? ids[0];
  const ex = EX[ui.progEx];
  const hist = [...S.workouts].reverse().map((w) => ({ w, e: w.exercises.find((x) => x.exId === ex.id) })).filter((x) => x.e);
  const weighted = !ex.time && hist.some((x) => x.e.sets.some((s) => s.kg > 0));
  const score = (s) => (weighted ? (s.kg > 0 ? e1rm(s.kg, s.reps) : 0) : s.reps);
  const best = (e) => e.sets.reduce((a, s) => (score(s) > score(a) ? s : a), e.sets[0]);
  const unit = weighted ? 'kg' : ex.time ? t('seconds') : t('reps');
  const setStr = (s) => `${s.kg > 0 ? fmt(s.kg) + ' kg × ' : ''}${s.reps}${ex.time ? ' ' + t('seconds') : ''}`;
  const pts = hist.filter((x) => x.w.ts >= start).map((x) => ({ ts: x.w.ts, date: x.w.date, v: Math.round(score(best(x.e)) * 10) / 10 }));
  const allBest = hist.map((x) => best(x.e)).reduce((a, s) => (score(s) > score(a) ? s : a));
  return `<select class="field" data-change="prog-ex" aria-label="${t('per_exercise')}">${ids.map((id) =>
      `<option value="${id}" ${id === ex.id ? 'selected' : ''}>${esc(tr(EX[id].name))}</option>`).join('')}</select>
    <div class="muted">${weighted ? t('est_1rm') + ' (kg)' : unit}</div>
    ${chartPts(pts, unit)}
    <p style="margin:0"><strong>${t('best_ever')} :</strong> ${esc(setStr(allBest))}</p>
    <div><div class="lbl">${t('recent_sessions')}</div>${hist.slice(-5).reverse().map((x) =>
      `<div class="list-item"><span>${fmtDate(x.w.date)}</span><strong>${esc(setStr(best(x.e)))}</strong></div>`).join('')}</div>`;
}

function bodyBlock(start) {
  if (!S.body.length) return `<p class="muted" style="margin:0">${t('no_history')}</p>`;
  if (!BODY_METRICS.some((m) => m[0] === ui.metric)) ui.metric = 'weight';
  const [key, labelKey, unit] = BODY_METRICS.find((m) => m[0] === ui.metric);
  const all = [...S.body].reverse().filter((b) => b[key] != null).map((b) => ({ ts: b.ts, date: b.date, v: b[key] }));
  const pts = all.filter((p) => p.ts >= start);
  let h = `<select class="field" data-change="metric" aria-label="${t('body_curves')}">${BODY_METRICS.map((m) =>
    `<option value="${m[0]}" ${m[0] === key ? 'selected' : ''}>${esc(t(m[1]).replace(/ \(.*\)$/, ''))}</option>`).join('')}</select>${chartPts(pts, unit)}`;
  const lines = [];
  if (pts.length > 1) lines.push(`${t('change_period')} : <strong>${signed(pts[pts.length - 1].v - pts[0].v, unit)}</strong>`);
  const lastP = all[all.length - 1];
  const ref = lastP && [...all].reverse().find((p) => p.ts <= lastP.ts - 25 * 86400000);
  if (ref) lines.push(`${t('trend_4w')} : <strong>${signed(lastP.v - ref.v, unit)}</strong>`);
  if (key === 'weight' && S.profile.targetWeight && lastP) lines.push(`${t('to_target')} (${fmt(S.profile.targetWeight)} kg) : <strong>${signed(lastP.v - S.profile.targetWeight, unit)}</strong>`);
  if (lines.length) h += `<div class="stack small">${lines.map((l) => `<div>${l}</div>`).join('')}</div>`;
  return h;
}

const RMETRICS = [['sleepH', 'm_sleepH', 'h'], ['sleepQ', 'm_sleepQ', '/5'], ['fatigue', 'm_fatigue', '/5'], ['sore', 'm_sore', '/5'], ['rhr', 'm_rhr', 'bpm']];
function recoveryBlock(start) {
  if (!S.recovery.length) return `<p class="muted" style="margin:0">${t('no_history')}</p>`;
  const [key, lk, unit] = RMETRICS.find((m) => m[0] === ui.rmetric) ?? RMETRICS[0];
  const pts = [...S.recovery].reverse().filter((r) => r[key] != null && r.ts >= start).map((r) => ({ ts: r.ts, date: r.date, v: r[key] }));
  return `<select class="field" data-change="rmetric" aria-label="${t('rec_curves')}">${RMETRICS.map((m) =>
    `<option value="${m[0]}" ${m[0] === key ? 'selected' : ''}>${esc(t(m[1]))}</option>`).join('')}</select>${chartPts(pts, unit)}`;
}

function nutritionBlock(start) {
  const byDate = new Map();
  for (const m of S.meals) if (m.ts >= start) { (byDate.get(m.date) || byDate.set(m.date, []).get(m.date)).push(m); }
  if (!byDate.size) return `<p class="muted" style="margin:0">${t('no_history')}</p>`;
  const days = [...byDate.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([date, ms]) => ({ date, ts: new Date(date + 'T12:00:00').getTime(), ...sumMeals(ms) }));
  const avg = (k) => days.reduce((a, d) => a + d[k], 0) / days.length;
  return `${chartPts(days.map((d) => ({ ts: d.ts, date: d.date, v: d.kcal })), t('kcal'))}
    <div class="stack small"><div>${t('avg_kcal')} : <strong>${fmt(avg('kcal'), 0)} ${t('kcal')}</strong> (${days.length} ${t('days_logged')})</div>
    <div>${t('avg_prot')} : <strong>${fmt(avg('p'), 0)} g</strong></div></div>`;
}

const photoUrls = new Map();
const photoUrl = (p) => { if (!photoUrls.has(p.id)) photoUrls.set(p.id, URL.createObjectURL(p.blob)); return photoUrls.get(p.id); };
const angleLabel = (a) => t('angle_' + a);

function photosBlock() {
  let h = `<form data-form="photo" class="stack">
    <div><label class="lbl">${t('photo_file')}</label><input class="field" type="file" name="file" accept="image/*" required style="padding-top:10px"></div>
    <div class="grid2"><div><label class="lbl">${t('angle')}</label><select class="field" name="angle">${['front', 'side', 'back'].map((a) => `<option value="${a}">${angleLabel(a)}</option>`).join('')}</select></div>
    <div><label class="lbl">${t('date')}</label><input class="field" type="date" name="date" value="${todayStr()}" required></div></div>
    <button class="btn btn--block" type="submit">${t('add_photo')}</button>
    <p class="muted small" style="margin:0">${t('photos_note')}</p></form>`;
  if (!S.photos.length) return h;
  const label = (p) => `${fmtDate(p.date)} · ${angleLabel(p.angle)}`;
  if (S.photos.length > 1) {
    if (!S.photos.some((p) => p.id === ui.cmpA)) ui.cmpA = S.photos[0].id;
    if (!S.photos.some((p) => p.id === ui.cmpB)) ui.cmpB = S.photos[S.photos.length - 1].id;
    const sel = (side, cur) => `<select class="field" data-change="cmp" data-side="${side}">${S.photos.map((p) =>
      `<option value="${p.id}" ${p.id === cur ? 'selected' : ''}>${esc(label(p))}</option>`).join('')}</select>`;
    const a = S.photos.find((p) => p.id === ui.cmpA), b = S.photos.find((p) => p.id === ui.cmpB);
    h += `<div class="lbl" style="margin-top:8px">${t('compare')}</div><div class="cmp">
      <div>${sel('a', ui.cmpA)}<img src="${photoUrl(a)}" alt="${t('before')}"><div class="muted small">${t('before')}</div></div>
      <div>${sel('b', ui.cmpB)}<img src="${photoUrl(b)}" alt="${t('after')}"><div class="muted small">${t('after')}</div></div></div>`;
  }
  h += `<div class="photos">${[...S.photos].reverse().slice(0, 12).map((p) =>
    `<figure><img src="${photoUrl(p)}" alt="${esc(label(p))}" loading="lazy"><figcaption>${esc(label(p))}</figcaption>
     <button class="btn btn--ghost btn--sm" data-act="del-photo" data-id="${p.id}" aria-label="${t('delete')}">✕</button></figure>`).join('')}</div>`;
  return h;
}

function viewProgress() {
  const start = periodStart();
  const inP = S.workouts.filter((w) => w.ts >= start);
  const sets = inP.reduce((a, w) => a + w.exercises.reduce((b, e) => b + e.sets.length, 0), 0);
  const prs = inP.reduce((a, w) => a + (w.prs || 0), 0);
  let h = `<h1>${t('nav_progress')}</h1>
    <div class="pills" style="margin-bottom:12px">${Object.keys(PERIODS).map((k) =>
      `<button class="pill ${ui.period === k ? 'is-on' : ''}" data-act="period" data-p="${k}">${t('period_' + k)}</button>`).join('')}</div>
    <div class="card"><div class="grid3"><div class="stat">${inP.length}<small>${t('sessions')}</small></div>
      <div class="stat">${sets}<small>${t('sets')}</small></div><div class="stat">${prs}<small>${t('records')}</small></div></div></div>
    <h2>${t('per_exercise')}</h2><div class="card stack">${exerciseBlock(start)}</div>
    <h2>${t('volume_title')}</h2><div class="card">
      ${volumeStats(start).map((v) => `<div class="vol"><div class="row row--between"><strong>${esc(tr(MUSCLES[v.m]))}</strong>
        <span class="muted">${fmt(v.avg)} ${t('per_week')} · ${t('this_week')} : ${v.cur}</span></div>
        <div class="bar"><i style="width:${Math.min(100, (v.avg / 20) * 100).toFixed(0)}%"></i></div></div>`).join('')}
      <p class="muted small" style="margin:0">${t('volume_hint')}</p></div>
    <h2>${t('body_curves')}</h2><div class="card stack">${bodyBlock(start)}</div>
    <h2>${t('rec_curves')}</h2><div class="card stack">${recoveryBlock(start)}</div>
    <h2>${t('nutri_curves')}</h2><div class="card stack">${nutritionBlock(start)}</div>
    <h2>${t('photos_title')}</h2><div class="card stack">${photosBlock()}</div>`;
  return h;
}

// Réduit la photo (1280 px max, JPEG) pour économiser la place sur l'appareil
async function resizePhoto(file, max = 1280) {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.82));
    return blob || file;
  } catch { return file; }
}

// ---------------------------------------------------------------- Rendu et routeur
const VIEWS = { home: viewHome, program: viewProgram, equipment: viewEquipment, body: viewBody, nutrition: viewNutrition, progress: viewProgress, settings: viewSettings, workout: viewWorkout };

function applyLangUi() {
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  $('#restSkip').textContent = t('rest_skip');
  document.title = t('app');
}

function render(keepScroll = false) {
  const y = window.scrollY;
  let route = (location.hash.replace(/^#\/?/, '') || 'home').split('?')[0];
  if (!VIEWS[route]) route = 'home';
  if (route === 'workout' && !S.draft) { location.hash = '#/home'; return; }
  try {
    $('#app').innerHTML = VIEWS[route]();
  } catch (err) {
    console.error(err);
    $('#app').innerHTML = `<p>${esc(t('error'))}</p>`;
  }
  const navRoute = route === 'workout' ? 'home' : route === 'equipment' ? 'program' : route;
  document.querySelectorAll('.nav a').forEach((a) => a.classList.toggle('is-on', a.dataset.route === navRoute));
  if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
}

// ---------------------------------------------------------------- Actions (clics)
const ACT = {
  async 'start-day'(el) {
    if (S.draft && !confirm(t('cancel_workout') + ' ?')) return;
    await startWorkout(el.dataset.prog, el.dataset.day);
  },
  async 'set-done'(el) {
    const ei = +el.dataset.ei, si = +el.dataset.si;
    const e = S.draft.exercises[ei], s = e.sets[si], ex = EX[e.exId];
    const row = el.closest('.set');
    const read = (f) => num(row.querySelector(`[data-f="${f}"]`)?.value);
    s.kg = ex.time ? null : read('kg'); s.reps = read('reps'); s.rpe = read('rpe');
    if (!s.done && !(s.reps > 0)) { toast(t('need_reps')); return; }
    s.done = !s.done;
    row.classList.toggle('is-done', s.done);
    el.setAttribute('aria-pressed', String(s.done));
    await saveDraft();
    const sr = $('#sessRing'); if (sr) sr.outerHTML = sessionRing();
    if (s.done) {
      startRest(e.rest || 90);
      // Record : meilleure charge estimée (1RM) battue par rapport à l'historique et à cette séance
      if (s.kg > 0) {
        const mine = e1rm(s.kg, s.reps);
        let prev = bestE1rm(e.exId);
        e.sets.forEach((o, i) => { if (i !== si && o.done && o.kg > 0 && o.reps > 0) prev = Math.max(prev, e1rm(o.kg, o.reps)); });
        if (prev > 0 && mine > prev) toast(t('record'));
      }
    }
  },
  async 'add-set'(el) {
    const e = S.draft.exercises[+el.dataset.ei];
    const last = e.sets[e.sets.length - 1];
    e.sets.push({ kg: last?.kg ?? null, reps: last?.reps ?? null, rpe: null, done: false });
    await saveDraft(); render(true);
  },
  async 'rm-set'(el) {
    const e = S.draft.exercises[+el.dataset.ei];
    if (e.sets.length > 1) e.sets.pop();
    await saveDraft(); render(true);
  },
  async finish() { await finishWorkout(); },
  async 'cancel-workout'() {
    if (!confirm(t('cancel_workout') + ' ?')) return;
    await db.del('kv', 'draft'); S.draft = null; stopRest(); location.hash = '#/home';
  },
  'rest-skip'() { stopRest(); },
  async 'del-workout'(el) { if (confirm(t('confirm_delete'))) { await db.del('workouts', el.dataset.id); await load(); render(true); } },
  async 'del-cardio'(el) { if (confirm(t('confirm_delete'))) { await db.del('cardio', el.dataset.id); await load(); render(true); } },
  async 'del-body'(el) { if (confirm(t('confirm_delete'))) { await db.del('body', el.dataset.id); await load(); render(true); } },
  'period'(el) { ui.period = el.dataset.p; render(true); },
  'n-day'(el) {
    const d = shiftDate(ui.nDate ?? todayStr(), +el.dataset.d);
    ui.nDate = d >= todayStr() ? null : d; render(true);
  },
  async water(el) {
    const date = ui.nDate ?? todayStr();
    const cur = S.water.find((w) => w.id === date)?.ml ?? 0;
    await db.put('water', { id: date, date, ml: Math.max(0, Math.min(10000, cur + +el.dataset.ml)) });
    await load(); render(true);
  },
  async 'del-meal'(el) { await db.del('meals', el.dataset.id); await load(); render(true); },
  async 'del-food'(el) { if (confirm(t('confirm_delete'))) { await db.del('food', el.dataset.id); await load(); render(true); } },
  async 'del-rec'(el) { if (confirm(t('confirm_delete'))) { await db.del('recovery', el.dataset.id); await load(); render(true); } },
  async 'deload-ok'() { S.settings.deloadAck = Date.now(); await saveSettings(); render(true); },
  async 'del-photo'(el) {
    if (!confirm(t('confirm_delete'))) return;
    await db.del('photos', el.dataset.id);
    const u = photoUrls.get(el.dataset.id); if (u) { URL.revokeObjectURL(u); photoUrls.delete(el.dataset.id); }
    await load(); render(true);
  },
  // Matériel
  'eq-select'(el) { ui.equipSel = el.dataset.id; render(true); },
  async 'eq-preset'(el) { await addPlace(el.dataset.name); },
  async 'eq-use'(el) { S.settings.activeEquip = el.dataset.id; await saveSettings(); render(true); },
  async 'eq-del'(el) {
    if (!confirm(t('confirm_delete'))) return;
    await db.del('equipment', el.dataset.id);
    if (S.settings.activeEquip === el.dataset.id) { S.settings.activeEquip = null; await saveSettings(); }
    ui.equipSel = null; await load(); render(true);
  },
  // Programme
  async 'gen-prog'() {
    const np = ui.newProg;
    const prog = generateProgram(np.template, np.days, np.equipId);
    await db.put('programs', prog);
    S.settings.activeProgram = prog.id; await saveSettings();
    ui.open = { [prog.days[0].id]: true }; ui.showNewProg = false;
    await load(); render();
  },
  'prog-new'() { ui.showNewProg = true; render(true); },
  'prog-cancel'() { ui.showNewProg = false; render(true); },
  async 'prog-del'() {
    const prog = activeProgram();
    if (!prog || !confirm(t('confirm_delete'))) return;
    await db.del('programs', prog.id); S.settings.activeProgram = null; await saveSettings();
    await load(); render(true);
  },
  async 'rm-ex'(el) {
    const day = activeProgram().days.find((d) => d.id === el.dataset.day);
    day.exercises.splice(+el.dataset.i, 1);
    await db.put('programs', activeProgram()); render(true);
  },
  // Réglages
  async export() {
    const json = JSON.stringify(await exportAll(), null, 2);
    // Dans l'APK (Capacitor) : le téléchargement par lien ne marche pas, on passe par le partage Android
    if (isNative()) {
      const { Filesystem, Share } = window.Capacitor.Plugins;
      const path = `fitness-backup-${todayStr()}.json`;
      const { uri } = await Filesystem.writeFile({ path, data: json, directory: 'CACHE', encoding: 'utf8' });
      await Share.share({ title: path, url: uri, dialogTitle: t('export') });
      return;
    }
    const blob = new Blob([json], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `fitness-backup-${todayStr()}.json`;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },
  async reset() {
    if (!confirm(t('confirm_reset'))) return;
    await resetAll(); S.draft = null; stopRest(); await load(); setLang(S.settings.lang); applyLangUi(); location.hash = '#/home'; render();
  },
};

async function addPlace(name) {
  const id = uid();
  await db.put('equipment', { id, name: name.trim().slice(0, 40), items: [], dbStep: 2 });
  if (!S.equips.length || !S.settings.activeEquip) { S.settings.activeEquip = id; await saveSettings(); }
  ui.equipSel = id; await load(); render(true);
}

// ---------------------------------------------------------------- Changements de champs
const CHG = {
  async lang(el) {
    S.settings.lang = el.value === 'de' ? 'de' : 'fr'; await saveSettings();
    setLang(S.settings.lang); applyLangUi(); render(true);
  },
  async import(el) {
    const f = el.files?.[0]; if (!f) return;
    try { await importAll(JSON.parse(await f.text())); await load(); setLang(S.settings.lang); applyLangUi(); render(true); toast(t('import_ok')); }
    catch { toast(t('import_err')); }
    el.value = '';
  },
  async 'eq-name'(el) {
    const eq = S.equips.find((x) => x.id === el.dataset.id); if (!eq || !el.value.trim()) return;
    eq.name = el.value.trim().slice(0, 40); await db.put('equipment', eq);
  },
  async 'eq-toggle'(el) {
    const eq = S.equips.find((x) => x.id === el.dataset.id); if (!eq) return;
    const set = new Set(eq.items);
    if (el.checked) set.add(el.dataset.code); else set.delete(el.dataset.code);
    eq.items = [...set]; await db.put('equipment', eq);
  },
  async 'eq-step'(el) {
    const eq = S.equips.find((x) => x.id === el.dataset.id); const v = num(el.value);
    if (!eq || !(v > 0)) return;
    eq.dbStep = v; await db.put('equipment', eq);
  },
  'np-tpl'(el) { ui.newProg.template = el.value; ui.newProg.days = TEMPLATES[el.value].allowed[0]; render(true); },
  'np-days'(el) { ui.newProg.days = +el.value; },
  'np-place'(el) { ui.newProg.equipId = el.value; },
  async 'prog-select'(el) { S.settings.activeProgram = el.value; await saveSettings(); render(true); },
  async pe(el) {
    const prog = activeProgram();
    const pe = prog.days.find((d) => d.id === el.dataset.day).exercises[+el.dataset.i];
    const v = num(el.value); const f = el.dataset.f;
    if (v == null || v < 1) { render(true); return; }
    pe[f] = Math.round(v);
    if (pe.repMin > pe.repMax) { if (f === 'repMin') pe.repMax = pe.repMin; else pe.repMin = pe.repMax; }
    await db.put('programs', prog); render(true);
  },
  async swap(el) {
    const prog = activeProgram();
    const pe = prog.days.find((d) => d.id === el.dataset.day).exercises[+el.dataset.i];
    if (!EX[el.value]) return;
    pe.exId = el.value; await db.put('programs', prog); render(true);
  },
  async 'add-ex'(el) {
    if (!EX[el.value]) return;
    const prog = activeProgram();
    prog.days.find((d) => d.id === el.dataset.day).exercises.push({ exId: el.value, ...prescribe(EX[el.value], S.profile.level || 'intermediate') });
    await db.put('programs', prog); render(true);
  },
  async set(el) {
    const s = S.draft.exercises[+el.dataset.ei].sets[+el.dataset.si];
    s[el.dataset.f] = num(el.value); await saveDraft();
  },
  'prog-ex'(el) { ui.progEx = el.value; render(true); },
  'metric'(el) { ui.metric = el.value; render(true); },
  'rmetric'(el) { ui.rmetric = el.value; render(true); },
  'cmp'(el) { if (el.dataset.side === 'a') ui.cmpA = el.value; else ui.cmpB = el.value; render(true); },
  async 'draft-felt'(el) { S.draft.felt = +el.value; await saveDraft(); },
  async 'draft-notes'(el) { S.draft.notes = el.value.slice(0, 1000); await saveDraft(); },
};

// ---------------------------------------------------------------- Formulaires
const FRM = {
  async newplace(fd, form) { const n = String(fd.get('name') || '').trim(); if (n) { form.reset(); await addPlace(n); } },
  async cardio(fd, form) {
    const min = num(fd.get('min')); if (!(min > 0)) return;
    await db.put('cardio', { id: uid(), date: todayStr(), ts: Date.now(), type: fd.get('type'), min: Math.round(min), km: num(fd.get('km')), hr: num(fd.get('hr')) });
    form.reset(); await load(); render(true); toast(t('cardio_saved'));
  },
  async body(fd) {
    const keys = ['weight', 'bf', 'waist', 'hips', 'chest', 'arm', 'thigh'];
    const vals = Object.fromEntries(keys.map((k) => [k, num(fd.get(k))]));
    if (!keys.some((k) => vals[k] != null)) { toast(t('need_value')); return; }
    const date = String(fd.get('date') || todayStr());
    await db.put('body', { id: uid(), date, ts: new Date(date + 'T12:00:00').getTime(), ...vals });
    await load(); render(true); toast(t('body_saved'));
  },
  async meal(fd) {
    const g = num(fd.get('g'));
    if (!(g > 0)) { toast(t('need_grams')); return; }
    const [kind, id] = String(fd.get('food')).split(':');
    const food = kind === 'c' ? S.food.find((x) => x.id === id) : FOODS[id];
    if (!food) return;
    const date = ui.nDate ?? todayStr();
    ui.slot = MEAL_SLOTS.some(([k]) => k === fd.get('slot')) ? fd.get('slot') : slotNow();
    await db.put('meals', { id: uid(), date, ts: new Date(date + 'T12:00:00').getTime(), created: Date.now(), slot: ui.slot, foodId: food.id, name: food.name, g, ...macrosFor(food, g) });
    await load(); render(true); toast(t('meal_saved'));
  },
  async food(fd, form) {
    const name = String(fd.get('name') || '').trim().slice(0, 60), k = num(fd.get('k'));
    if (!name || !(k >= 0)) return;
    await db.put('food', { id: uid(), name, k, p: num(fd.get('p')) || 0, c: num(fd.get('c')) || 0, f: num(fd.get('f')) || 0 });
    form.reset(); await load(); render(true); toast(t('food_saved'));
  },
  async kcal(fd) {
    const v = num(fd.get('kcal'));
    S.profile.kcalOverride = v > 0 ? Math.round(v) : null;
    await kvSet('profile', S.profile); render(true); toast(t('saved'));
  },
  async recovery(fd) {
    const rng = (v, lo, hi) => (v != null && v >= lo && v <= hi ? v : null);
    const vals = {
      sleepH: rng(num(fd.get('sleepH')), 0, 24), rhr: rng(num(fd.get('rhr')), 25, 220),
      sleepQ: rng(num(fd.get('sleepQ')), 1, 5), fatigue: rng(num(fd.get('fatigue')), 1, 5), sore: rng(num(fd.get('sore')), 1, 5),
    };
    if (!Object.values(vals).some((v) => v != null)) { toast(t('need_value')); return; }
    const date = String(fd.get('date') || todayStr());
    const old = S.recovery.find((r) => r.id === date) ?? {};
    const merged = { ...old };
    for (const [k, v] of Object.entries(vals)) if (v != null) merged[k] = v;
    await db.put('recovery', { ...merged, id: date, date, ts: new Date(date + 'T12:00:00').getTime() });
    await load(); render(true); toast(t('rec_saved'));
  },
  async photo(fd, form) {
    const file = fd.get('file');
    if (!(file instanceof File) || !file.size) { toast(t('need_photo')); return; }
    if (form.dataset.busy) return; // évite un doublon pendant le redimensionnement
    form.dataset.busy = '1';
    const btn = form.querySelector('button[type=submit]'); if (btn) btn.disabled = true;
    toast(t('saving'));
    try {
      const blob = await resizePhoto(file);
      const date = String(fd.get('date') || todayStr());
      await db.put('photos', { id: uid(), date, ts: new Date(date + 'T12:00:00').getTime(), angle: fd.get('angle'), blob });
    } finally { delete form.dataset.busy; if (btn) btn.disabled = false; }
    form.reset(); await load(); render(true); toast(t('photo_saved'));
  },
  async profile(fd) {
    S.profile = {
      id: 'profile', saved: true, height: num(fd.get('height')), birthdate: String(fd.get('birthdate') || ''), sex: fd.get('sex'),
      level: fd.get('level'), daysWeek: num(fd.get('daysWeek')), sessionMin: num(fd.get('sessionMin')), goal: fd.get('goal'), targetWeight: num(fd.get('targetWeight')), kcalOverride: S.profile.kcalOverride ?? null,
    };
    await kvSet('profile', S.profile); toast(t('saved'));
  },
};

// ---------------------------------------------------------------- Écouteurs globaux
const safe = (fn) => async (...a) => { try { await fn(...a); } catch (err) { console.error(err); toast(t('error')); } };

document.addEventListener('click', safe(async (e) => {
  const el = e.target.closest('[data-act]');
  if (el && ACT[el.dataset.act]) await ACT[el.dataset.act](el);
}));
document.addEventListener('change', safe(async (e) => {
  const el = e.target.closest('[data-change]');
  if (el && CHG[el.dataset.change]) await CHG[el.dataset.change](el);
}));
document.addEventListener('submit', safe(async (e) => {
  const f = e.target.closest('form[data-form]');
  if (!f) return;
  e.preventDefault();
  await FRM[f.dataset.form]?.(new FormData(f), f);
}));
// Mémorise les jours de programme ouverts (l'événement toggle ne remonte pas : capture)
document.addEventListener('toggle', (e) => {
  const d = e.target;
  if (d.matches?.('details.day')) ui.open[d.dataset.day] = d.open;
}, true);
window.addEventListener('hashchange', () => render());

// ---------------------------------------------------------------- Démarrage
async function init() {
  await load();
  setLang(S.settings.lang);
  applyLangUi();
  render();
  navigator.storage?.persist?.();
  // Dans l'APK, les fichiers sont déjà embarqués : pas de service worker
  if ('serviceWorker' in navigator && !isNative()) navigator.serviceWorker.register('sw.js').catch(() => {});
}
init();
