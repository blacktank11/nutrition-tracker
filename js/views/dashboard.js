// Startseite: Tagesübersicht.
import { S, save, getDay, editDay, uid } from '../store.js';
import { food, nutr, sum, dayTotals, num, dateLabel, defaultSlot, today } from '../calc.js';
import { SLOTS, HABITS } from '../foods.js';
import { ctx } from '../state.js';
import { esc, bind, ring, tile, toast, dateNav, dateActions } from '../ui.js';
import { openAmount, addEntry } from './diary.js';
import { toggleHabit } from './habits.js';

// Proteinreiche Ideen mit üblicher Portion (nur Vorschläge).
const IDEAS = [['magerquark', 250], ['skyr', 200], ['ei', 110], ['haehnchen_roh', 100], ['linsen_gek', 200], ['huettenkaese', 200], ['joghurt', 200], ['thunfisch', 100], ['tofu', 150], ['haferflocken', 60]];

export function render(el) {
  const s = S.settings, d = getDay(ctx.date), t = dayTotals(ctx.date);
  const h = new Date().getHours();
  const hello = (h < 11 ? 'Guten Morgen' : h < 18 ? 'Hallo' : 'Guten Abend') + (s.name ? ', ' + s.name : '');
  const rest = Math.max(0, s.protein - t.p);
  const naMax = Math.max(3000, t.na * 1.1, s.sodiumRef * 1.3);
  const eaten = new Set(d.entries.map(e => e.foodId));
  const ideas = rest > 15 ? IDEAS.filter(i => !eaten.has(i[0])).slice(0, 3) : [];
  const open = HABITS.filter(x => !d.habits.includes(x.id));
  const last = [...d.entries].sort((a, b) => b.t - a.t).slice(0, 5);

  el.innerHTML = `<p class="muted">${esc(hello)}</p><h1>${esc(dateLabel(ctx.date))}</h1>${dateNav()}
    <div class="metrics">
      <div class="metric"><div class="lab"><i style="background:var(--protein)"></i>Protein</div>
        ${ring(t.p / s.protein, 'var(--protein)', 104, `<b>${num(t.p)}</b><small>von ${num(s.protein)} g</small>`)}
        <div class="foot">${rest > 0 ? `noch ${num(rest)} g bis zu deinem Orientierungswert` : 'Orientierungswert erreicht'}</div></div>
      <div class="metric"><div class="lab"><i style="background:var(--kalium)"></i>Kalium</div>
        ${ring(t.k / s.potassium, 'var(--kalium)', 104, `<b>${num(t.k)}</b><small>mg</small>`)}
        <div class="foot">Richtwert ca. ${num(s.potassium)} mg</div></div>
      <div class="metric"><div class="lab"><i style="background:var(--natrium)"></i>Natrium</div>
        <div style="margin-top:14px"><div class="big">${num(t.na)} <small>mg</small></div><div class="muted small">bisher ${ctx.date === today() ? 'heute' : 'an diesem Tag'}</div></div>
        <div class="gauge"><b style="width:${Math.min(100, t.na / naMax * 100)}%;background:var(--natrium)"></b><i style="left:${s.sodiumRef / naMax * 100}%"><span>${num(s.sodiumRef)} mg</span></i></div>
        <div class="foot">Markierung = Schätzwert für angemessene Zufuhr, kein Limit</div></div>
      <div class="metric"><div class="lab"><i style="background:var(--water)"></i>Wasser</div>
        ${ring(t.water / s.water, 'var(--water)', 104, `<b>${num(t.water / 1000, 1)}</b><small>von ${num(s.water / 1000, 1)} l</small>`)}
        <button class="btn sm ghost" data-act="water">+ 250 ml</button></div>
    </div>

    <div class="card"><p>${t.count
      ? `<b>${t.count} ${t.count === 1 ? 'Eintrag' : 'Einträge'}</b> · ${d.habits.length} von ${HABITS.length} Gewohnheiten · ${num(t.water)} ml Wasser`
      : 'Noch nichts eingetragen. Tippe auf <b>+</b>, um ein Lebensmittel hinzuzufügen.'}</p>
      <p class="muted small" style="margin-top:4px">Die Zahlen sind eine Orientierung. Ausgewogen und regelmäßig essen zählt mehr als jeder einzelne Wert.</p></div>

    <div class="cols"><div>
      <div class="card"><div class="card-head"><h2>Mahlzeiten</h2><a class="link" href="#/tagebuch">Tagebuch</a></div>
        ${SLOTS.map(sl => { const es = d.entries.filter(e => e.meal === sl.id), n = sum(es);
          return `<a class="slotline" href="#/tagebuch" style="text-decoration:none;color:inherit"><span class="tile cat-meal">${sl.icon}</span><span class="tx" style="flex:1"><b>${sl.name}</b><br><span class="muted small">${es.length ? es.map(e => esc((food(e.foodId) || {}).name || '')).slice(0, 3).join(', ') + (es.length > 3 ? ' …' : '') : 'noch offen'}</span></span>
          ${es.length ? `<span class="row" style="width:auto;border:0;padding:0"><span class="val">${num(n.p)} g<small>Protein</small></span></span>` : ''}</a>`; }).join('')}
      </div>
      ${last.length ? `<div class="card"><div class="card-head"><h2>Letzte Einträge</h2></div><div class="list">
        ${last.map(e => { const f = food(e.foodId); if (!f) return ''; const n = nutr(f, e.g);
          return `<div class="row">${tile(f)}<span class="tx"><b>${esc(f.name)}</b><span>${num(e.g, 1)} g · ${(SLOTS.find(x => x.id === e.meal) || {}).name || ''}</span></span><span class="val">${num(n.p, 1)} g<small>Protein</small></span></div>`; }).join('')}</div></div>` : ''}
    </div><div>
      <div class="card"><div class="card-head"><h2>Offene Gewohnheiten</h2><a class="link" href="#/gewohnheiten">Alle</a></div>
        ${open.length ? `<div class="chips wrap">${open.map(x => `<button class="chip" data-act="hab" data-id="${x.id}">${x.icon} ${x.name}</button>`).join('')}</div><p class="muted small" style="margin-top:8px">Antippen zum Abhaken.</p>`
          : '<p>Alle Gewohnheiten für diesen Tag erledigt. 🎉</p>'}
      </div>
      ${ideas.length ? `<div class="card"><div class="card-head"><h2>Ideen für Protein</h2></div><div class="list">
        ${ideas.map(([id, g]) => { const f = food(id); return `<button class="row" data-act="idea" data-id="${id}" data-g="${g}">${tile(f)}<span class="tx"><b>${esc(f.name)}</b><span>${num(g)} g Portion</span></span><span class="val">+${num(nutr(f, g).p)} g<small>Protein</small></span></button>`; }).join('')}</div>
        <p class="muted small" style="margin-top:8px">Nur Vorschläge, kein Muss. Fehlendes Protein muss nicht am Abend nachgeholt werden.</p></div>` : ''}
    </div></div>`;

  bind(el, {
    ...dateActions,
    water: () => { editDay(ctx.date).water.push({ id: uid(), ml: 250, t: Date.now() }); save(); toast('250 ml Wasser eingetragen'); ctx.rerender(); },
    hab: x => { toggleHabit(ctx.date, x.id); ctx.rerender(); },
    idea: x => { const f = food(x.id); openAmount({ f, g: Number(x.g), slot: defaultSlot(), onSave: (g, sl) => { addEntry(ctx.date, f.id, g, sl); toast(`${f.name} hinzugefügt`); ctx.rerender(); }, onChange: () => ctx.rerender() }); },
  });
}
