// Wassertracker.
import { S, save, editDay, getDay, uid } from '../store.js';
import { dayTotals, num, dateLabel, lastDays, wd } from '../calc.js';
import { ctx } from '../state.js';
import { esc, bind, ring, bars, toast, dateNav, dateActions } from '../ui.js';

export function addWater(date, ml) { editDay(date).water.push({ id: uid(), ml, t: Date.now() }); save(); }

export function render(el) {
  const goal = S.settings.water, d = getDay(ctx.date), total = dayTotals(ctx.date).water;
  const glasses = Math.max(1, Math.round(goal / 250)), full = Math.floor(total / 250);
  const week = lastDays(7, ctx.weekEnd).map(dt => ({ label: wd(dt), v: dayTotals(dt).water }));
  const log = [...d.water].sort((a, b) => b.t - a.t);

  el.innerHTML = `<h1>Wasser</h1><p class="muted">${esc(dateLabel(ctx.date))}</p>${dateNav()}
    <div class="cols"><div>
    <div class="card center"><div style="display:flex;justify-content:center">${ring(total / goal, 'var(--water)', 150, `<b style="font-size:30px">${num(total)}</b><small>von ${num(goal)} ml</small>`)}</div>
      <div class="glasses">${Array.from({ length: Math.max(glasses, full) }, (_, i) => `<span class="glass ${i < full ? 'full' : ''}"></span>`).join('')}</div>
      <div class="btn-row" style="margin-top:16px">
        <button class="btn ghost" data-act="add" data-ml="250">+ 250 ml</button>
        <button class="btn ghost" data-act="add" data-ml="330">+ 330 ml</button>
        <button class="btn ghost" data-act="add" data-ml="500">+ 500 ml</button></div>
      <div class="btn-row" style="margin-top:8px"><input type="number" id="wml" inputmode="numeric" min="1" max="2000" placeholder="Eigene Menge in ml" style="flex:2">
        <button class="btn" data-act="custom" style="flex:1">Hinzufügen</button></div>
      <p class="muted small" style="margin-top:10px">Der Wert ist eine Orientierung – trink regelmäßig und nach Durst, nicht auf Rekord.</p>
    </div></div><div>
    <div class="card"><div class="card-head"><h2>Verlauf</h2></div>${bars(week, 'var(--water)', goal, 'ml')}</div>
    <div class="card"><div class="card-head"><h2>Getränke an diesem Tag</h2></div>
      <div class="list">${log.length ? log.map(w => `<div class="row"><span class="tile cat-other">💧</span><span class="tx"><b>${num(w.ml)} ml</b><span>${new Date(w.t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr</span></span>
        <button class="icon-btn" data-act="rm" data-id="${w.id}" aria-label="Entfernen">✕</button></div>`).join('') : '<div class="empty">Noch nichts eingetragen.</div>'}</div></div>
    </div></div>`;

  bind(el, {
    ...dateActions,
    add: x => { addWater(ctx.date, Number(x.ml)); toast(`${x.ml} ml eingetragen`); ctx.rerender(); },
    custom: () => {
      const ml = Math.round(parseFloat(el.querySelector('#wml').value) || 0);
      if (ml < 1 || ml > 2000) return toast('Bitte 1 bis 2000 ml eingeben');
      addWater(ctx.date, ml); toast(`${ml} ml eingetragen`); ctx.rerender();
    },
    rm: x => { const day = editDay(ctx.date); day.water = day.water.filter(w => w.id !== x.id); save(); ctx.rerender(); },
  });
}
