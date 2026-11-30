// Wochenübersicht und Statistiken (letzte 7 Tage).
import { S, getDay } from '../store.js';
import { food, dayTotals, num, lastDays, wd, addDays, today } from '../calc.js';
import { HABITS, SLOTS } from '../foods.js';
import { esc, bars, tile } from '../ui.js';

export function render(el) {
  const s = S.settings, days = lastDays(7), prev = lastDays(7, addDays(today(), -7));
  const tot = days.map(d => ({ d, ...dayTotals(d) }));
  const withFood = tot.filter(t => t.count > 0), withWater = tot.filter(t => t.water > 0);
  const avg = (arr, k) => arr.length ? arr.reduce((a, t) => a + t[k], 0) / arr.length : 0;
  const meals = days.reduce((a, d) => a + SLOTS.filter(sl => getDay(d).entries.some(e => e.meal === sl.id)).length, 0);
  const series = k => tot.map(t => ({ label: wd(t.d), v: t[k] }));

  // Häufige Lebensmittel der letzten 30 Tage
  const cnt = {};
  for (const d of lastDays(30)) for (const e of getDay(d).entries) cnt[e.foodId] = (cnt[e.foodId] || 0) + 1;
  const top = Object.entries(cnt).map(([id, n]) => ({ f: food(id), n })).filter(x => x.f).sort((a, b) => b.n - a.n).slice(0, 6);

  const chart = (title, k, color, ref, unit, note) => `<div class="card"><div class="card-head"><h2>${title}</h2><span class="muted small">${unit} pro Tag</span></div>${bars(series(k), color, ref, unit)}${note ? `<p class="muted small" style="margin-top:8px">${note}</p>` : ''}</div>`;
  const hcount = (set, id) => set.filter(d => getDay(d).habits.includes(id)).length;

  el.innerHTML = `<h1>Statistik</h1><p class="muted">Letzte 7 Tage. Durchschnitte zählen nur Tage mit Einträgen (${withFood.length} von 7).</p>
    <div class="stats">
      <div class="stat"><b style="color:var(--protein)">${num(avg(withFood, 'p'))} g</b><span>Ø Protein</span></div>
      <div class="stat"><b style="color:var(--kalium)">${num(avg(withFood, 'k'))} mg</b><span>Ø Kalium</span></div>
      <div class="stat"><b style="color:var(--natrium)">${num(avg(withFood, 'na'))} mg</b><span>Ø Natrium</span></div>
      <div class="stat"><b style="color:var(--water)">${num(avg(withWater, 'water'))} ml</b><span>Ø Wasser</span></div>
      <div class="stat"><b>${meals}</b><span>getrackte Mahlzeiten</span></div>
    </div>
    <div class="cols"><div>
      ${chart('Protein', 'p', 'var(--protein)', s.protein, 'g')}
      ${chart('Kalium', 'k', 'var(--kalium)', s.potassium, 'mg')}
    </div><div>
      ${chart('Natrium', 'na', 'var(--natrium)', s.sodiumRef, 'mg', 'Die Linie ist ein Schätzwert für eine angemessene Zufuhr, keine Obergrenze. Natrium ist lebensnotwendig.')}
      ${chart('Wasser', 'water', 'var(--water)', s.water, 'ml')}
    </div></div>
    <div class="cols"><div>
      <div class="card"><div class="card-head"><h2>Gewohnheiten</h2><span class="muted small">diese Woche · Vorwoche</span></div>
        ${HABITS.map(h => { const a = hcount(days, h.id), b = hcount(prev, h.id);
          return `<div style="margin:10px 0"><div style="display:flex;justify-content:space-between;font-size:13px"><span>${h.icon} ${h.name}</span><span class="muted">${a}/7 · ${b}/7</span></div>
            <div class="hbar"><b style="width:${a / 7 * 100}%"></b></div><div class="hbar prev"><b style="width:${b / 7 * 100}%"></b></div></div>`; }).join('')}</div>
    </div><div>
      <div class="card"><div class="card-head"><h2>Häufig gegessen</h2><span class="muted small">30 Tage</span></div>
        <div class="list">${top.length ? top.map(x => `<div class="row">${tile(x.f)}<span class="tx"><b>${esc(x.f.name)}</b></span><span class="val">${x.n}×</span></div>`).join('') : '<div class="empty">Noch keine Einträge.</div>'}</div></div>
    </div></div>`;
}
