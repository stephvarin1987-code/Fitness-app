// Stockage local : IndexedDB, un magasin par type de données.
// Aucune donnée ne quitte l'appareil (export/import JSON pour sauvegarder ou transférer).
const DB_NAME = 'fitness-app';
const DB_VERSION = 3; // v2 : photos ; v3 : food, meals, water, recovery
export const STORES = ['kv', 'equipment', 'programs', 'workouts', 'cardio', 'body', 'photos', 'food', 'meals', 'water', 'recovery'];

let dbPromise;
function open() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        for (const s of STORES) {
          if (!req.result.objectStoreNames.contains(s)) req.result.createObjectStore(s, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

const wrap = (req) => new Promise((res, rej) => {
  req.onsuccess = () => res(req.result);
  req.onerror = () => rej(req.error);
});
async function store(name, mode = 'readonly') {
  const db = await open();
  return db.transaction(name, mode).objectStore(name);
}

export const db = {
  async all(name) { return wrap((await store(name)).getAll()); },
  async get(name, id) { return wrap((await store(name)).get(id)); },
  async put(name, obj) { await wrap((await store(name, 'readwrite')).put(obj)); return obj; },
  async del(name, id) { return wrap((await store(name, 'readwrite')).delete(id)); },
  async clear(name) { return wrap((await store(name, 'readwrite')).clear()); },
};

// Magasin clé/valeur : profil, réglages, séance en cours (brouillon)
export const kvGet = async (id, def = null) => (await db.get('kv', id)) ?? def;
export const kvSet = (id, val) => db.put('kv', { ...val, id });

export const uid = () =>
  (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(16).slice(2));

const blobToDataUrl = (blob) => new Promise((res, rej) => {
  const r = new FileReader();
  r.onload = () => res(r.result); r.onerror = () => rej(r.error);
  r.readAsDataURL(blob);
});

// Sauvegarde complète en un objet JSON (les photos sont converties en texte)
export async function exportAll() {
  const out = { app: 'fitness-app', version: 3, exportedAt: new Date().toISOString() };
  for (const s of STORES) out[s] = await db.all(s);
  out.photos = await Promise.all(out.photos.map(async (p) => ({ ...p, blob: await blobToDataUrl(p.blob) })));
  return out;
}

// Import : fusionne par identifiant (un enregistrement existant est remplacé)
export async function importAll(data) {
  if (!data || data.app !== 'fitness-app') throw new Error('invalid');
  for (const s of STORES) {
    if (!Array.isArray(data[s])) continue;
    for (const o of data[s]) {
      if (!o || typeof o.id !== 'string') continue;
      if (s === 'photos') {
        if (typeof o.blob !== 'string' || !o.blob.startsWith('data:image/')) continue;
        await db.put(s, { ...o, blob: await (await fetch(o.blob)).blob() });
      } else await db.put(s, o);
    }
  }
}

export async function resetAll() {
  for (const s of STORES) await db.clear(s);
}
