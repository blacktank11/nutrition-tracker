// Mahlzeitenplaner: gespeicherte Mahlzeiten anlegen, bearbeiten, wiederverwenden.
import { S, save, uid } from '../store.js';
import { food, sum, num, dateLabel } from '../calc.js';
import { SLOTS } from '../foods.js';
import { ctx } from '../state.js';
import { esc, bind, sheet, toast, tile, seg, confirmBox } from '../ui.js';
import { pickPhoto, setPhoto, removePhoto, hasPhoto } from '../photos.js';
import { openFoodPicker, addMealToDay, kvBoxes } from './diary.js';

let filter = 'all';
const MEAL_ICONS = ['🍽️', '🥣', '🍗', '🍚', '🍝', '🥗', '🥪', '🍳', '🍊', '🥔', '🐟', '🥤'];

function itemsText(m) {
  return m.items.map(it => { const f = food(it.foodId); return f ? `${num(it.g, 1)} g ${f.name}` : null; }).filter(Boolean).join(' · ');
}

function card(m) {
  const t = sum(m.items);
  return `<div class="meal">${tile(m, 'meal', 'xl')}
    <div class="top"><b>${esc(m.name)}</b><button class="heart ${m.fav ? 'on' : ''}" data-act="fav" data-id="${m.id}" aria-label="Liebling">${m.fav ? '♥' : '♡'}</button></div>
    <p class="muted small">${esc(itemsText(m)) || 'Noch keine Lebensmittel'}</p>
    <div class="totals"><div class="kv p"><b>${num(t.p)} g</b><span>Protein</span></div><div class="kv k"><b>${num(t.k)} mg</b><span>Kalium</span></div><div class="kv na"><b>${num(t.na)} mg</b><span>Natrium</span></div></div>
    <div class="btn-row"><button class="btn sm" data-act="use" data-id="${m.id}">Ins Tagebuch</button><button class="btn sm ghost" data-act="edit" data-id="${m.id}">Bearbeiten</button></div></div>`;
}

export function render(el) {
  const meals = S.meals.filter(m => filter === 'all' || m.fav);
  el.innerHTML = `<h1>Mahlzeitenplaner</h1>
    <p class="muted">Gespeicherte Mahlzeiten. „Ins Tagebuch“ trägt sie für <b>${esc(dateLabel(ctx.date))}</b> ein. Mengen kannst du jederzeit ändern.</p>
    <div class="chips" style="margin-top:12px">
      <button class="chip ${filter === 'all' ? 'on' : ''}" data-act="filter" data-f="all">Alle</button>
      <button class="chip ${filter === 'fav' ? 'on' : ''}" data-act="filter" data-f="fav">♥ Lieblinge</button></div>
    ${SLOTS.map(s => { const ms = meals.filter(m => m.slot === s.id);
      return `<div class="card-head" style="margin:22px 0 0"><h2>${s.icon} ${s.name}</h2><button class="btn sm ghost" data-act="new" data-slot="${s.id}">+ Neu</button></div>
        ${ms.length ? `<div class="meals">${ms.map(card).join('')}</div>` : `<div class="empty">${filter === 'fav' ? 'Keine Lieblinge in dieser Kategorie.' : 'Noch keine Mahlzeit gespeichert.'}</div>`}`; }).join('')}`;

  bind(el, {
    filter: d => { filter = d.f; ctx.rerender(); },
    fav: d => { const m = S.meals.find(x => x.id === d.id); if (m) { m.fav = !m.fav; save(); ctx.rerender(); } },
    use: d => { const m = S.meals.find(x => x.id === d.id); if (!m) return;
      if (!m.items.length) return toast('Diese Mahlzeit ist noch leer');
      addMealToDay(m, ctx.date, m.slot); toast(`${m.name} eingetragen (${dateLabel(ctx.date)})`); },
    edit: d => openEditor(S.meals.find(x => x.id === d.id)),
    new: d => openEditor(null, d.slot),
  });
}

function openEditor(meal, slot) {
  const isNew = !meal;
  const m = meal ? JSON.parse(JSON.stringify(meal)) : { id: uid(), name: '', slot: slot || 'breakfast', icon: '🍽️', fav: false, items: [] };
  const key = 'meal:' + m.id;

  const sh = sheet(`<div class="sheet-head"><h2>${isNew ? 'Neue Mahlzeit' : 'Mahlzeit bearbeiten'}</h2><button class="icon-btn" data-act="close">✕</button></div>
    <label class="f" for="mn">Name</label><input type="text" id="mn" maxlength="50" value="${esc(m.name)}" placeholder="z. B. Quark mit Beeren">
    <label class="f">Kategorie</label>${seg('mslot', SLOTS.map(s => ({ id: s.id, label: s.name })), m.slot)}
    <label class="f">Symbol</label><div class="chips wrap" id="mico">${MEAL_ICONS.map(i => `<button class="chip ${i === m.icon ? 'on' : ''}" data-act="ico" data-i="${i}">${i}</button>`).join('')}</div>
    <h3 style="margin-top:16px">Lebensmittel</h3><div id="mitems"></div>
    <button class="btn ghost" data-act="addItem" style="margin-top:8px">+ Lebensmittel</button>
    <div class="totals" id="mtot" style="margin-top:12px"></div>
    ${isNew ? '' : `<div class="btn-row" style="margin-top:12px"><button class="btn sm ghost" data-act="photo">📷 Eigenes Foto</button>${hasPhoto(key) ? '<button class="btn sm ghost" data-act="noPhoto">Foto entfernen</button>' : ''}</div>`}
    <div class="btn-row" style="margin-top:16px">${isNew ? '' : '<button class="btn danger" data-act="del" style="flex:0 0 auto;width:auto">Löschen</button>'}<button class="btn" data-act="save">Speichern</button></div>`, {
    mslot: (d, t) => { m.slot = d.v; sh.el.querySelectorAll('[data-act=mslot]').forEach(b => b.classList.toggle('on', b === t)); },
    ico: (d, t) => { m.icon = d.i; sh.el.querySelectorAll('#mico .chip').forEach(b => b.classList.toggle('on', b === t)); },
    addItem: () => openFoodPicker({ title: 'Zur Mahlzeit hinzufügen', showSlot: false, onPick: (f, g) => { m.items.push({ foodId: f.id, g }); draw(); toast(`${f.name} hinzugefügt`); } }),
    rm: d => { m.items.splice(Number(d.i), 1); draw(); },
    photo: async () => { const b = await pickPhoto(); if (!b) return; await setPhoto(key, b); toast('Foto gespeichert'); ctx.rerender(); },
    noPhoto: async (d, t) => { await removePhoto(key); t.remove(); ctx.rerender(); },
    save: () => {
      m.name = sh.el.querySelector('#mn').value.trim();
      if (!m.name) return toast('Bitte einen Namen eingeben');
      m.items = m.items.filter(it => it.g > 0);
      const i = S.meals.findIndex(x => x.id === m.id);
      if (i >= 0) S.meals[i] = m; else S.meals.push(m);
      save(); sh.close(); toast('Mahlzeit gespeichert'); ctx.rerender();
    },
    del: async () => {
      if (!await confirmBox('Mahlzeit löschen?', `„${m.name}“ wird aus dem Planer entfernt. Tagebuch-Einträge bleiben erhalten.`, 'Löschen', true)) return;
      S.meals = S.meals.filter(x => x.id !== m.id); save();
      if (hasPhoto(key)) await removePhoto(key);
      sh.close(); ctx.rerender();
    },
  });

  const box = sh.el.querySelector('#mitems'), tot = sh.el.querySelector('#mtot');
  const totals = () => { tot.innerHTML = kvBoxes(sum(m.items)); };
  function draw() {
    box.innerHTML = m.items.length ? m.items.map((it, i) => { const f = food(it.foodId); if (!f) return '';
      return `<div class="row">${tile(f)}<span class="tx"><b>${esc(f.name)}</b></span>
        <input type="number" inputmode="decimal" min="0" step="any" value="${it.g}" data-i="${i}" style="width:92px" aria-label="Gramm"><span class="muted small">g</span>
        <button class="icon-btn" data-act="rm" data-i="${i}" aria-label="Entfernen">✕</button></div>`; }).join('')
      : '<div class="empty">Noch keine Lebensmittel.</div>';
    totals();
  }
  box.addEventListener('input', e => {
    const i = e.target.dataset.i; if (i == null) return;
    m.items[Number(i)].g = parseFloat(String(e.target.value).replace(',', '.')) || 0; totals();
  });
  draw();
}
