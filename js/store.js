// Lokale Datenspeicherung (localStorage). Ein JSON-Objekt mit Versionsnummer.
import { SEED_MEALS } from './foods.js';

const KEY = 'nutritionTracker.v1';

export const DEFAULTS = () => ({
  v: 1,
  settings: { name: '', protein: 120, potassium: 3000, sodiumRef: 1500, water: 2000, showKcal: false, tutorialDone: false },
  customFoods: [],
  favs: [],
  recent: [],
  days: {},
  meals: JSON.parse(JSON.stringify(SEED_MEALS)),
  photoKeys: [],
});

function migrate(d) {
  const def = DEFAULTS();
  d.settings = { ...def.settings, ...(d.settings || {}) };
  for (const k of ['customFoods', 'favs', 'recent', 'days', 'meals', 'photoKeys']) if (d[k] == null) d[k] = def[k];
  d.v = 1;
  return d;
}

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && typeof d === 'object') return migrate(d);
  } catch { /* beschädigte Daten: neu anfangen */ }
  return DEFAULTS();
}

export let S = load();

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); return true; }
  catch { return false; }
}

export function replaceAll(data) { S = migrate(data); save(); }
export function resetAll() { S = DEFAULTS(); save(); }

const emptyDay = () => ({ entries: [], water: [], habits: [], symptoms: {}, skin: { am: [], pm: [] } });

// Nur lesen: legt keinen leeren Tag an.
export function getDay(date) { return S.days[date] || emptyDay(); }
// Zum Ändern: legt den Tag bei Bedarf an.
export function editDay(date) {
  const d = S.days[date] || (S.days[date] = emptyDay());
  if (!d.skin) d.skin = { am: [], pm: [] };
  if (!d.symptoms) d.symptoms = {};
  return d;
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
