// Nutrition et récupération : base d'aliments et calculs (fonctions pures, sans accès au DOM).

// Catégories d'aliments
export const FOOD_CATS = {
  prot: { fr: 'Protéines', de: 'Eiweiß' },
  dairy: { fr: 'Produits laitiers', de: 'Milchprodukte' },
  carb: { fr: 'Féculents', de: 'Beilagen & Getreide' },
  veg: { fr: 'Légumes', de: 'Gemüse' },
  fruit: { fr: 'Fruits', de: 'Obst' },
  fat: { fr: 'Graisses et noix', de: 'Fette & Nüsse' },
  other: { fr: 'Autres', de: 'Sonstiges' },
};

// [id, catégorie, nom fr, nom de, kcal, protéines, glucides, lipides] pour 100 g
const RAW = [
  ['chicken', 'prot', 'Poulet (blanc, cuit)', 'Hähnchenbrust (gegart)', 165, 31, 0, 3.6],
  ['turkey', 'prot', 'Dinde (blanc, cuit)', 'Putenbrust (gegart)', 135, 30, 0, 1],
  ['beef_lean', 'prot', 'Bœuf haché 5 % (cuit)', 'Rinderhack mager (gegart)', 170, 26, 0, 7],
  ['pork_fillet', 'prot', 'Filet de porc (cuit)', 'Schweinefilet (gegart)', 143, 26, 0, 3.5],
  ['ham', 'prot', 'Jambon blanc', 'Kochschinken', 107, 18, 1, 3.5],
  ['salmon', 'prot', 'Saumon (cuit)', 'Lachs (gegart)', 206, 22, 0, 12],
  ['tuna', 'prot', 'Thon au naturel (boîte)', 'Thunfisch natur (Dose)', 116, 26, 0, 1],
  ['cod', 'prot', 'Cabillaud (cuit)', 'Kabeljau (gegart)', 105, 23, 0, 0.9],
  ['shrimp', 'prot', 'Crevettes (cuites)', 'Garnelen (gegart)', 99, 24, 0.2, 0.3],
  ['egg', 'prot', 'Œuf entier (1 pièce ≈ 60 g)', 'Ei, ganz (1 Stück ≈ 60 g)', 143, 12.6, 0.7, 9.5],
  ['egg_white', 'prot', "Blanc d'œuf", 'Eiklar', 52, 11, 0.7, 0.2],
  ['tofu', 'prot', 'Tofu ferme', 'Tofu, fest', 120, 13, 2, 7],
  ['whey', 'prot', 'Whey (poudre)', 'Whey-Protein (Pulver)', 400, 80, 8, 6],
  ['lentils', 'prot', 'Lentilles (cuites)', 'Linsen (gekocht)', 116, 9, 20, 0.4],
  ['chickpeas', 'prot', 'Pois chiches (cuits)', 'Kichererbsen (gekocht)', 139, 7, 22, 2.6],
  ['kidney', 'prot', 'Haricots rouges (cuits)', 'Kidneybohnen (gekocht)', 127, 8.7, 22, 0.5],
  ['skyr', 'dairy', 'Skyr nature', 'Skyr natur', 63, 11, 4, 0.2],
  ['quark', 'dairy', 'Fromage blanc 0 % / Magerquark', 'Magerquark', 67, 12, 4, 0.3],
  ['yogurt', 'dairy', 'Yaourt nature', 'Naturjoghurt', 61, 3.5, 4.7, 3.3],
  ['milk', 'dairy', 'Lait demi-écrémé', 'Milch 1,5 %', 46, 3.4, 4.8, 1.6],
  ['cottage', 'dairy', 'Fromage cottage', 'Hüttenkäse', 98, 11, 3.4, 4.3],
  ['gouda', 'dairy', 'Gouda / Emmental', 'Gouda / Emmentaler', 356, 25, 0, 28],
  ['mozzarella', 'dairy', 'Mozzarella', 'Mozzarella', 254, 18, 1, 20],
  ['rice', 'carb', 'Riz (cuit)', 'Reis (gekocht)', 130, 2.7, 28, 0.3],
  ['pasta', 'carb', 'Pâtes (cuites)', 'Nudeln (gekocht)', 158, 5.8, 31, 0.9],
  ['potato', 'carb', 'Pommes de terre (cuites)', 'Kartoffeln (gekocht)', 87, 1.9, 20, 0.1],
  ['sweet_potato', 'carb', 'Patate douce (cuite)', 'Süßkartoffel (gegart)', 90, 2, 21, 0.1],
  ['oats', 'carb', "Flocons d'avoine", 'Haferflocken', 372, 13.5, 59, 7],
  ['bread_whole', 'carb', 'Pain complet', 'Vollkornbrot', 247, 9, 41, 3.4],
  ['bread_white', 'carb', 'Pain blanc / baguette', 'Weißbrot / Baguette', 265, 9, 49, 3.2],
  ['quinoa', 'carb', 'Quinoa (cuit)', 'Quinoa (gekocht)', 120, 4.4, 21, 1.9],
  ['muesli', 'carb', 'Muesli', 'Müsli', 360, 9, 60, 7],
  ['rice_cake', 'carb', 'Galettes de riz', 'Reiswaffeln', 380, 8, 80, 3],
  ['broccoli', 'veg', 'Brocoli', 'Brokkoli', 34, 2.8, 7, 0.4],
  ['spinach', 'veg', 'Épinards', 'Spinat', 23, 2.9, 3.6, 0.4],
  ['tomato', 'veg', 'Tomate', 'Tomate', 18, 0.9, 3.9, 0.2],
  ['cucumber', 'veg', 'Concombre', 'Gurke', 15, 0.7, 3.6, 0.1],
  ['carrot', 'veg', 'Carotte', 'Karotte', 41, 0.9, 10, 0.2],
  ['pepper', 'veg', 'Poivron', 'Paprika', 31, 1, 6, 0.3],
  ['zucchini', 'veg', 'Courgette', 'Zucchini', 17, 1.2, 3.1, 0.3],
  ['green_beans', 'veg', 'Haricots verts', 'Grüne Bohnen', 31, 1.8, 7, 0.2],
  ['salad', 'veg', 'Salade verte', 'Blattsalat', 15, 1.4, 2.9, 0.2],
  ['mushrooms', 'veg', 'Champignons', 'Champignons', 22, 3.1, 3.3, 0.3],
  ['onion', 'veg', 'Oignon', 'Zwiebel', 40, 1.1, 9.3, 0.1],
  ['peas', 'veg', 'Petits pois', 'Erbsen', 81, 5.4, 14, 0.4],
  ['banana', 'fruit', 'Banane (1 pièce ≈ 120 g)', 'Banane (1 Stück ≈ 120 g)', 89, 1.1, 23, 0.3],
  ['apple', 'fruit', 'Pomme', 'Apfel', 52, 0.3, 14, 0.2],
  ['orange', 'fruit', 'Orange', 'Orange', 47, 0.9, 12, 0.1],
  ['blueberries', 'fruit', 'Myrtilles', 'Heidelbeeren', 57, 0.7, 14, 0.3],
  ['strawberry', 'fruit', 'Fraises', 'Erdbeeren', 32, 0.7, 7.7, 0.3],
  ['grapes', 'fruit', 'Raisin', 'Weintrauben', 69, 0.7, 18, 0.2],
  ['kiwi', 'fruit', 'Kiwi', 'Kiwi', 61, 1.1, 15, 0.5],
  ['avocado', 'fat', 'Avocat', 'Avocado', 160, 2, 8.5, 14.7],
  ['olive_oil', 'fat', "Huile d'olive", 'Olivenöl', 884, 0, 0, 100],
  ['butter', 'fat', 'Beurre', 'Butter', 717, 0.9, 0.1, 81],
  ['peanut_butter', 'fat', 'Beurre de cacahuète', 'Erdnussbutter', 588, 25, 20, 50],
  ['almonds', 'fat', 'Amandes', 'Mandeln', 579, 21, 22, 50],
  ['walnuts', 'fat', 'Noix', 'Walnüsse', 654, 15, 14, 65],
  ['hummus', 'fat', 'Houmous', 'Hummus', 177, 8, 14, 11],
  ['honey', 'other', 'Miel', 'Honig', 304, 0.3, 82, 0],
  ['sugar', 'other', 'Sucre', 'Zucker', 400, 0, 100, 0],
  ['dark_choc', 'other', 'Chocolat noir 70 %', 'Zartbitterschokolade 70 %', 598, 7.8, 46, 43],
  ['pizza', 'other', 'Pizza margherita', 'Pizza Margherita', 270, 11, 33, 10],
  ['fries', 'other', 'Frites', 'Pommes frites', 312, 3.4, 41, 15],
  ['beer', 'other', 'Bière', 'Bier', 43, 0.5, 3.6, 0],
];

export const FOODS = Object.fromEntries(RAW.map(([id, cat, fr, de, k, p, c, f]) => [id, { id, cat, name: { fr, de }, k, p, c, f }]));

// Macros pour une quantité en grammes (valeurs pour 100 g)
export function macrosFor(food, g) {
  const r = (v) => Math.round(((v * g) / 100) * 10) / 10;
  return { kcal: Math.round((food.k * g) / 100), p: r(food.p), c: r(food.c), f: r(food.f) };
}

export function sumMeals(meals) {
  const t = { kcal: 0, p: 0, c: 0, f: 0 };
  for (const m of meals) { t.kcal += m.kcal || 0; t.p += m.p || 0; t.c += m.c || 0; t.f += m.f || 0; }
  return { kcal: Math.round(t.kcal), p: Math.round(t.p), c: Math.round(t.c), f: Math.round(t.f) };
}

export function ageOf(birthdate, now = new Date()) {
  const b = new Date(birthdate + 'T12:00:00');
  if (isNaN(b)) return null;
  let a = now.getFullYear() - b.getFullYear();
  if (now.getMonth() < b.getMonth() || (now.getMonth() === b.getMonth() && now.getDate() < b.getDate())) a--;
  return a > 0 && a < 120 ? a : null;
}

// Objectifs du jour : Mifflin-St Jeor + activité, ajusté selon l'objectif.
// Protéines 1,6 à 2,2 g/kg, lipides 0,8 g/kg, glucides = reste, eau 35 ml/kg.
const ADJ = { recomp: -0.1, lean: 0.05, cut: -0.2, general: 0 };
const PROT = { recomp: 2.0, lean: 1.8, cut: 2.2, general: 1.6 };
export function computeTargets(p, weight) {
  const age = p.birthdate ? ageOf(p.birthdate) : null;
  if (!weight || !p.height || !age || !p.sex) return null;
  const goal = ADJ[p.goal] != null ? p.goal : 'recomp';
  const bmr = 10 * weight + 6.25 * p.height - 5 * age + (p.sex === 'male' ? 5 : -161);
  const tdee = bmr * (1.3 + 0.05 * (p.daysWeek ?? 4));
  const auto = Math.round((tdee * (1 + ADJ[goal])) / 10) * 10;
  const kcal = p.kcalOverride > 0 ? Math.round(p.kcalOverride) : auto;
  const protein = Math.round(weight * PROT[goal]);
  const fat = Math.round(weight * 0.8);
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { kcal, auto, tdee: Math.round(tdee / 10) * 10, protein, fat, carbs, water: Math.round((weight * 35) / 250) * 250, custom: p.kcalOverride > 0 };
}

// ---------------------------------------------------------------- Alerte de décharge
const DAY = 86400000;
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const mondayKey = (d) => {
  const m = new Date(d); m.setHours(12, 0, 0, 0);
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return m;
};

// Retourne la liste des raisons (codes) qui suggèrent une semaine de décharge.
// recs : récupération [{ts, sleepH, fatigue, sore, rhr}], workouts : [{ts}], since : horodatage à partir duquel on compte (acquittement)
export function deloadReasons(recs, workouts, now = Date.now(), since = 0) {
  const R = recs.filter((r) => r.ts > since), W = workouts.filter((w) => w.ts > since);
  const out = [];
  const last7 = R.filter((r) => r.ts >= now - 7 * DAY);
  if (last7.length >= 3) {
    const avg = (k) => { const v = last7.map((r) => r[k]).filter((x) => x != null); return v.length >= 3 ? mean(v) : null; };
    if (avg('fatigue') >= 4) out.push('fatigue');
    if (avg('sore') >= 4) out.push('sore');
    const sl = avg('sleepH'); if (sl != null && sl < 6) out.push('sleep');
    const recent = R.filter((r) => r.ts >= now - 3 * DAY && r.rhr != null).map((r) => r.rhr);
    const base = R.filter((r) => r.ts < now - 7 * DAY && r.ts >= now - 35 * DAY && r.rhr != null).map((r) => r.rhr);
    if (recent.length >= 2 && base.length >= 7 && mean(recent) - mean(base) >= 5) out.push('rhr');
  }
  // 6 semaines d'affilée avec au moins 2 séances (la semaine en cours peut être incomplète)
  const cnt = new Map();
  for (const w of W) { const k = mondayKey(w.ts).toDateString(); cnt.set(k, (cnt.get(k) || 0) + 1); }
  let m = mondayKey(now);
  if ((cnt.get(m.toDateString()) || 0) < 2) m.setDate(m.getDate() - 7);
  let weeks = 0;
  while ((cnt.get(m.toDateString()) || 0) >= 2) { weeks++; m.setDate(m.getDate() - 7); }
  if (weeks >= 6) out.push('weeks');
  return out;
}
