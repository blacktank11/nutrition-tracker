// Datum, Nährwertberechnung, Summen, Serien.
import { S, getDay } from './store.js';
import { FOODS, FOOD_BY_ID } from './foods.js';

// ---------- Datum ----------
export const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const today = () => iso(new Date());
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
export const lastDays = (n, end = today()) => Array.from({ length: n }, (_, i) => addDays(end, i - n + 1));
export const wd = s => parse(s).toLocaleDateString('de-DE', { weekday: 'short' }).replace('.', '');
export function dateLabel(s) {
  if (s === today()) return 'Heute';
  if (s === addDays(today(), -1)) return 'Gestern';
  return parse(s).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
}

// ---------- Lebensmittel ----------
export const food = id => FOOD_BY_ID[id] || S.customFoods.find(f => f.id === id) || null;
export const allFoods = () => [...FOODS, ...S.customFoods.filter(f => !f.deleted)];

// ---------- Nährwerte ----------
export const KEYS = ['kcal', 'p', 'c', 'f', 'k', 'na'];
export const zero = () => ({ kcal: 0, p: 0, c: 0, f: 0, k: 0, na: 0 });

// Werte pro 100 g × Menge in Gramm.
export function nutr(f, g) {
  const o = zero();
  if (!f) return o;
  for (const k of KEYS) o[k] = (Number(f.n[k]) || 0) * (Number(g) || 0) / 100;
  return o;
}
// items: [{foodId, g}]
export function sum(items) {
  const t = zero();
  for (const it of items) { const n = nutr(food(it.foodId), it.g); for (const k of KEYS) t[k] += n[k]; }
  return t;
}
export function dayTotals(date) {
  const d = getDay(date);
  const t = sum(d.entries);
  t.water = d.water.reduce((a, w) => a + w.ml, 0);
  t.count = d.entries.length;
  return t;
}

// Aufeinanderfolgende Tage, an denen pred(date) gilt. Ein noch offener heutiger Tag bricht die Serie nicht.
export function streak(pred) {
  let i = pred(today()) ? 0 : 1, n = 0;
  while (n < 3660 && pred(addDays(today(), -i))) { n++; i++; }
  return n;
}

export const num = (x, d = 0) => (Number(x) || 0).toLocaleString('de-DE', { maximumFractionDigits: d });
export const defaultSlot = () => { const h = new Date().getHours(); return h < 10 ? 'breakfast' : h < 15 ? 'lunch' : h < 18 ? 'snack' : 'dinner'; };
