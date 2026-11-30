// Debloating: Gewohnheiten, Symptom-Check, Beobachtungen.
import { S, save, editDay, getDay } from '../store.js';
import { food, streak, dateLabel } from '../calc.js';
import { HABITS } from '../foods.js';
import { ctx } from '../state.js';
import { esc, bind, icon, seg, dateNav, dateActions } from '../ui.js';

export function toggleHabit(date, id) {
  const d = editDay(date);
  d.habits = d.habits.includes(id) ? d.habits.filter(x => x !== id) : [...d.habits, id];
  save();
}
export const habitStreak = id => streak(dt => getDay(dt).habits.includes(id));

const SYM = [
  { key: 'bloat', label: 'Blähbauch', opts: [['gering', 'gering'], ['mittel', 'mittel'], ['stark', 'stark']] },
  { key: 'gut', label: 'Bauchgefühl', opts: [['gut', 'angenehm'], ['neutral', 'neutral'], ['schlecht', 'unangenehm']] },
  { key: 'digest', label: 'Verdauung', opts: [['ok', 'unauffällig'], ['anders', 'verändert']] },
];

// Vergleicht, was an Tagen mit mittlerem/starkem Blähbauch häufiger gegessen wurde. Nur eine Beobachtung.
function insights() {
  const days = Object.entries(S.days).filter(([, d]) => d.symptoms && d.symptoms.bloat && d.entries && d.entries.length);
  const bad = days.filter(([, d]) => d.symptoms.bloat !== 'gering'), good = days.filter(([, d]) => d.symptoms.bloat === 'gering');
  if (days.length < 7 || bad.length < 3 || good.length < 3) return { ready: false, n: days.length };
  const share = (set, id) => set.filter(([, d]) => d.entries.some(e => e.foodId === id)).length / set.length;
  const ids = new Set(bad.flatMap(([, d]) => d.entries.map(e => e.foodId)));
  const rows = [...ids].map(id => ({ f: food(id), b: share(bad, id), g: share(good, id) }))
    .filter(r => r.f && r.b >= 0.5 && r.b - r.g >= 0.3).sort((a, b) => (b.b - b.g) - (a.b - a.g)).slice(0, 4);
  return { ready: true, rows, bad: bad.length, good: good.length };
}

export function render(el) {
  const d = getDay(ctx.date), done = d.habits.length;
  const ins = insights();
  el.innerHTML = `<h1>Gewohnheiten</h1><p class="muted">${esc(dateLabel(ctx.date))} · ${done} von ${HABITS.length} erledigt</p>${dateNav()}
    <div class="cols"><div>
    <div class="card"><div class="card-head"><h2>Debloating-Routine</h2></div>
      ${HABITS.map(h => { const st = habitStreak(h.id); return `<button class="check-row ${d.habits.includes(h.id) ? 'done' : ''}" data-act="hab" data-id="${h.id}">
        <span class="em">${h.icon}</span><span class="tx">${h.name}<span>${st > 1 ? `🔥 ${st} Tage in Folge` : st === 1 ? '1 Tag' : 'Noch keine Serie'}</span></span><span class="box">${icon('check')}</span></button>`; }).join('')}
      <p class="muted small" style="margin-top:10px">Kein Muss, alles jeden Tag zu schaffen. Ballaststoffe am besten langsam steigern und dazu genug trinken.</p>
    </div></div><div>
    <div class="card"><div class="card-head"><h2>Wie geht’s deinem Bauch?</h2></div>
      ${SYM.map(s => `<label class="f">${s.label}</label>${seg('sym_' + s.key, s.opts.map(o => ({ id: o[0], label: o[1] })), d.symptoms[s.key])}`).join('')}
      <p class="muted small" style="margin-top:10px">Antippen zum Auswählen, erneut antippen zum Entfernen.</p>
    </div>
    <div class="card"><div class="card-head"><h2>Beobachtungen</h2></div>
      ${!ins.ready ? `<p class="muted">Sobald du an mindestens 7 Tagen Essen und Blähbauch eingetragen hast (mit ruhigen und unruhigen Tagen), zeigt die App hier, was an unruhigen Tagen häufiger auf dem Teller lag. Bisher: ${ins.n} Tag${ins.n === 1 ? '' : 'e'}.</p>`
        : ins.rows.length ? `<p class="muted small">An ${ins.bad} Tagen mit mittlerem oder starkem Blähbauch häufiger gegessen als an ${ins.good} ruhigen Tagen:</p>
          <div class="list">${ins.rows.map(r => `<div class="row"><span class="tile">${esc(r.f.icon)}</span><span class="tx"><b>${esc(r.f.name)}</b><span>an ${Math.round(r.b * 100)} % der unruhigen, ${Math.round(r.g * 100)} % der ruhigen Tage</span></span></div>`).join('')}</div>`
        : '<p class="muted">Bisher fällt kein Lebensmittel besonders auf.</p>'}
      <div class="note">Das sind nur Beobachtungen aus deinen Einträgen, keine Diagnose. Ein Zusammenhang kann Zufall sein. Wenn Beschwerden stark sind oder lange bleiben, sprich mit deinen Eltern oder einer Ärztin bzw. einem Arzt.</div>
    </div></div></div>`;

  const acts = { ...dateActions, hab: x => { toggleHabit(ctx.date, x.id); ctx.rerender(); } };
  for (const s of SYM) acts['sym_' + s.key] = x => {
    const day = editDay(ctx.date);
    if (day.symptoms[s.key] === x.v) delete day.symptoms[s.key]; else day.symptoms[s.key] = x.v;
    save(); ctx.rerender();
  };
  bind(el, acts);
}
