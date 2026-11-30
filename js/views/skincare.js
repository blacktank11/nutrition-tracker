// Hautpflege: Morgen-/Abendroutine und Monatskalender.
import { save, editDay, getDay } from '../store.js';
import { streak, dateLabel, iso, parse, today } from '../calc.js';
import { SKIN } from '../foods.js';
import { ctx } from '../state.js';
import { esc, bind, icon, dateNav, dateActions } from '../ui.js';

const TOTAL = SKIN.am.length + SKIN.pm.length;
const count = date => { const s = getDay(date).skin || { am: [], pm: [] }; return (s.am || []).length + (s.pm || []).length; };
let month = null; // erster Tag des angezeigten Monats

function calendar() {
  const first = month || new Date(parse(ctx.date).getFullYear(), parse(ctx.date).getMonth(), 1);
  const y = first.getFullYear(), m = first.getMonth(), n = new Date(y, m + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7; // Montag zuerst
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push('<div class="off"></div>');
  for (let d = 1; d <= n; d++) {
    const dt = iso(new Date(y, m, d)), c = count(dt);
    cells.push(`<div class="${c >= TOTAL ? 'full' : c > 0 ? 'part' : ''} ${dt === today() ? 'now' : ''}">${d}</div>`);
  }
  const isCur = y === new Date().getFullYear() && m === new Date().getMonth();
  return `<div class="card-head"><button class="icon-btn" data-act="mon" data-d="-1" aria-label="Monat zurück">‹</button>
    <h2 class="center">${first.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}</h2>
    <button class="icon-btn" data-act="mon" data-d="1" aria-label="Monat vor" ${isCur ? 'disabled style="opacity:.3"' : ''}>›</button></div>
    <div class="cal">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(x => `<small>${x}</small>`).join('')}${cells.join('')}</div>
    <p class="muted small" style="margin-top:10px">Kräftig = komplette Routine · blass = teilweise</p>`;
}

export function render(el) {
  const s = getDay(ctx.date).skin || { am: [], pm: [] };
  const st = streak(dt => count(dt) >= TOTAL);
  const block = (part, title) => `<div class="card"><div class="card-head"><h2>${title}</h2><span class="muted small">${(s[part] || []).length}/${SKIN[part].length}</span></div>
    ${SKIN[part].map(x => `<button class="check-row skin ${(s[part] || []).includes(x.id) ? 'done' : ''}" data-act="tick" data-part="${part}" data-id="${x.id}">
      <span class="em">${x.icon}</span><span class="tx">${x.name}</span><span class="box">${icon('check')}</span></button>`).join('')}</div>`;

  el.innerHTML = `<h1>Skincare</h1><p class="muted">${esc(dateLabel(ctx.date))} · ${st > 0 ? `🔥 ${st} ${st === 1 ? 'Tag' : 'Tage'} komplett in Folge` : 'Noch keine Serie'}</p>${dateNav()}
    <div class="cols"><div>${block('am', '☀️ Morgens')}${block('pm', '🌙 Abends')}</div>
    <div><div class="card">${calendar()}</div>
      <div class="note">Ernährung kann die Haut unterstützen, aber keine pickelfreie Haut garantieren. Du musst dafür keine Lebensmittel verbieten. Wenn dir auffällt, dass deine Haut auf etwas reagiert, beobachte es in Ruhe über mehrere Wochen.</div></div></div>`;

  bind(el, {
    ...dateActions,
    tick: d => {
      const day = editDay(ctx.date), arr = day.skin[d.part] || (day.skin[d.part] = []);
      day.skin[d.part] = arr.includes(d.id) ? arr.filter(x => x !== d.id) : [...arr, d.id];
      save(); ctx.rerender();
    },
    mon: d => {
      const base = month || new Date(parse(ctx.date).getFullYear(), parse(ctx.date).getMonth(), 1);
      const next = new Date(base.getFullYear(), base.getMonth() + Number(d.d), 1);
      if (next > new Date()) return;
      month = next; ctx.rerender();
    },
  });
}
