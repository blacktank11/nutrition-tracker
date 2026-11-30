// Tagebuch + Lebensmittel-Suche, Mengen-Dialog, eigene Lebensmittel.
import { S, save, editDay, getDay, uid } from '../store.js';
import { food, allFoods, nutr, sum, num, dateLabel, defaultSlot } from '../calc.js';
import { CATS, SLOTS } from '../foods.js';
import { ctx } from '../state.js';
import { esc, bind, sheet, toast, tile, seg, dateNav, dateActions, confirmBox } from '../ui.js';
import { pickPhoto, setPhoto, removePhoto, hasPhoto, hydrate } from '../photos.js';

const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const slotName = id => (SLOTS.find(s => s.id === id) || SLOTS[0]).name;

export function badges(f) {
  let b = '';
  if (f.n.k >= 300) b += '<span class="badge k">kaliumreich</span>';
  if (f.n.na >= 400) b += '<span class="badge na">natriumreich</span>';
  if (f.custom) b += '<span class="badge">Eigenes</span>';
  else if (f.est) b += '<span class="badge">Schätzwert</span>';
  return b;
}

// Nährwert-Kästchen. Kalorien nur, wenn in den Einstellungen eingeschaltet.
export function kvBoxes(n) {
  return `<div class="kv p"><b>${num(n.p, 1)} g</b><span>Protein</span></div>
    <div class="kv k"><b>${num(n.k)} mg</b><span>Kalium</span></div>
    <div class="kv na"><b>${num(n.na)} mg</b><span>Natrium</span></div>
    <div class="kv"><b>${num(n.c, 1)} g</b><span>Kohlenhydrate</span></div>
    <div class="kv"><b>${num(n.f, 1)} g</b><span>Fett</span></div>
    ${S.settings.showKcal ? `<div class="kv"><b>${num(n.kcal)}</b><span>kcal</span></div>` : ''}`;
}

export function addEntry(date, foodId, g, slot) {
  editDay(date).entries.push({ id: uid(), foodId, g, meal: slot, t: Date.now() });
  S.recent = [foodId, ...S.recent.filter(x => x !== foodId)].slice(0, 12);
  save();
}
export function addMealToDay(meal, date, slot) {
  const d = editDay(date);
  for (const it of meal.items) if (food(it.foodId)) d.entries.push({ id: uid(), foodId: it.foodId, g: it.g, meal: slot, t: Date.now() });
  save();
}

// ---------- Lebensmittel-Suche ----------
export function openFoodPicker({ slot, onPick, title = 'Lebensmittel hinzufügen', showSlot = true }) {
  let q = '', cat = 'all';
  const chips = [{ id: 'all', name: 'Alle' }, { id: 'fav', name: '★ Favoriten' }, { id: 'recent', name: 'Zuletzt' }, ...CATS, { id: 'custom', name: 'Eigene' }];

  const sh = sheet(`<div class="sheet-head"><h2>${esc(title)}</h2><button class="btn sm" data-act="close">Fertig</button></div>
    <input type="search" id="fq" placeholder="Suchen, z. B. Quark" autocomplete="off">
    <div class="chips" id="fcats" style="margin-top:10px"></div>
    <div class="list" id="flist"></div>
    <button class="btn ghost" data-act="newFood" style="margin-top:12px">+ Eigenes Lebensmittel anlegen</button>`, {
    cat: d => { cat = d.cat; draw(); },
    food: d => {
      const f = food(d.id);
      openAmount({ f, slot, showSlot, onSave: (g, sl) => { onPick(f, g, sl); draw(); }, onChange: draw });
    },
    newFood: () => openFoodForm(null, draw),
  }, { full: true, onClose: () => ctx.rerender() });

  function list() {
    let fs = allFoods();
    if (cat === 'fav') fs = fs.filter(f => S.favs.includes(f.id));
    else if (cat === 'recent') fs = S.recent.map(food).filter(f => f && !f.deleted);
    else if (cat === 'custom') fs = fs.filter(f => f.custom);
    else if (cat !== 'all') fs = fs.filter(f => f.cat === cat);
    const nq = norm(q.trim());
    if (nq) fs = fs.filter(f => norm(f.name).includes(nq));
    if (cat !== 'recent') {
      const rank = f => (cat === 'all' && !nq) ? (S.favs.includes(f.id) ? 0 : S.recent.includes(f.id) ? 1 : 2) : 0;
      fs.sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name, 'de'));
    }
    return fs;
  }
  function draw() {
    sh.el.querySelector('#fcats').innerHTML = chips.map(c => `<button class="chip ${c.id === cat ? 'on' : ''}" data-act="cat" data-cat="${c.id}">${esc(c.name)}</button>`).join('');
    const fs = list();
    const box = sh.el.querySelector('#flist');
    box.innerHTML = fs.length ? fs.map(f => `<button class="row" data-act="food" data-id="${esc(f.id)}">${tile(f)}
      <span class="tx"><b>${S.favs.includes(f.id) ? '★ ' : ''}${esc(f.name)}</b><span>je 100 g: ${num(f.n.p, 1)} g Protein · ${num(f.n.k)} mg K · ${num(f.n.na)} mg Na</span><br>${badges(f)}</span></button>`).join('')
      : `<div class="empty">Nichts gefunden.${cat === 'fav' ? ' Markiere Lebensmittel mit dem Stern als Favorit.' : ''}</div>`;
    hydrate(box);
  }
  sh.el.querySelector('#fq').addEventListener('input', e => { q = e.target.value; draw(); });
  draw();
  return sh;
}

// ---------- Menge wählen / Eintrag bearbeiten ----------
export function openAmount(args) {
  const { f, slot, showSlot = true, editing = false, onSave, onDelete, onChange } = args;
  let cur = args.g ?? f.def ?? 100, sl = slot || defaultSlot();
  const portions = f.unit
    ? Array.from({ length: f.unit[2] || 4 }, (_, i) => [`${i + 1} ${f.unit[0]}`, (i + 1) * f.unit[1]])
    : (f.portions || []);
  const key = 'food:' + f.id, isFav = () => S.favs.includes(f.id);

  const sh = sheet(`<div class="sheet-head">${tile(f, 'food', 'lg')}
      <div style="flex:1;min-width:0"><h2>${esc(f.name)}</h2><span class="muted small">${esc(f.note || (CATS.find(c => c.id === f.cat) || {}).name || '')}</span><div>${badges(f)}</div></div>
      <button class="icon-btn ${isFav() ? 'on' : ''}" data-act="fav" aria-label="Favorit">${isFav() ? '★' : '☆'}</button>
      <button class="icon-btn" data-act="close" aria-label="Schließen">✕</button></div>
    <label class="f" for="amt">Menge in Gramm</label>
    <input type="number" id="amt" inputmode="decimal" min="0" step="any" value="${cur}">
    ${portions.length ? `<div class="chips wrap" style="margin-top:8px">${portions.map(p => `<button class="chip" data-act="por" data-g="${p[1]}">${esc(p[0])}</button>`).join('')}</div>` : ''}
    <div class="totals" id="prev" style="margin-top:12px"></div>
    <p class="muted small" style="margin-top:8px">${f.custom ? 'Eigene Angaben pro 100 g.' : (f.est ? 'Schätzwert' : 'Richtwert') + ' pro 100 g – Marken und Zubereitung können abweichen.'}</p>
    ${showSlot ? `<label class="f">Mahlzeit</label>${seg('slot', SLOTS.map(s => ({ id: s.id, label: s.name })), sl)}` : ''}
    <div class="btn-row" style="margin-top:12px">
      <button class="btn sm ghost" data-act="photo">📷 Eigenes Foto</button>
      ${hasPhoto(key) ? '<button class="btn sm ghost" data-act="noPhoto">Foto entfernen</button>' : ''}
      ${f.custom ? '<button class="btn sm ghost" data-act="editFood">Werte bearbeiten</button>' : ''}
    </div>
    <div class="btn-row" style="margin-top:14px">
      ${editing ? '<button class="btn danger" data-act="del" style="flex:0 0 auto;width:auto">Entfernen</button>' : ''}
      <button class="btn" data-act="save">${editing ? 'Speichern' : 'Hinzufügen'}</button>
    </div>`, {
    por: d => { cur = Number(d.g); inp.value = cur; prev(); },
    slot: (d, t) => { sl = d.v; sh.el.querySelectorAll('[data-act=slot]').forEach(b => b.classList.toggle('on', b === t)); },
    fav: (d, t) => {
      S.favs = isFav() ? S.favs.filter(x => x !== f.id) : [...S.favs, f.id]; save();
      t.classList.toggle('on', isFav()); t.textContent = isFav() ? '★' : '☆';
      if (onChange) onChange();
    },
    photo: async () => {
      const b = await pickPhoto();
      if (!b) return;
      await setPhoto(key, b); toast('Foto gespeichert');
      sh.close(); if (onChange) onChange(); openAmount({ ...args, g: cur, slot: sl });
    },
    noPhoto: async () => { await removePhoto(key); sh.close(); if (onChange) onChange(); openAmount({ ...args, g: cur, slot: sl }); },
    editFood: () => { sh.close(); openFoodForm(f, () => { if (onChange) onChange(); ctx.rerender(); }); },
    save: () => {
      if (!(cur > 0)) return toast('Bitte eine Menge eingeben');
      sh.close(); onSave(cur, sl);
    },
    del: () => { sh.close(); if (onDelete) onDelete(); },
  });
  const inp = sh.el.querySelector('#amt'), pv = sh.el.querySelector('#prev');
  const prev = () => { pv.innerHTML = kvBoxes(nutr(f, cur)); };
  inp.addEventListener('input', () => { cur = parseFloat(String(inp.value).replace(',', '.')) || 0; prev(); });
  prev();
  return sh;
}

// ---------- Eigenes Lebensmittel ----------
const FOOD_ICONS = ['🍽️', '🥣', '🥛', '🧀', '🍗', '🥩', '🐟', '🥚', '🍞', '🍚', '🍝', '🥔', '🥦', '🥕', '🍎', '🍌', '🥜', '🫘', '🥤', '🍫'];
export function openFoodForm(f, onDone) {
  const e = f ? JSON.parse(JSON.stringify(f)) : { name: '', cat: 'other', icon: '🍽️', def: 100, n: { kcal: '', p: '', c: '', f: '', k: '', na: '' } };
  const fld = (id, label, v) => `<div><label class="f" for="${id}">${label}</label><input type="number" id="${id}" inputmode="decimal" min="0" step="any" value="${esc(v)}"></div>`;
  const sh = sheet(`<div class="sheet-head"><h2>${f ? 'Lebensmittel bearbeiten' : 'Eigenes Lebensmittel'}</h2><button class="icon-btn" data-act="close">✕</button></div>
    <label class="f" for="cf-name">Name</label><input type="text" id="cf-name" maxlength="50" value="${esc(e.name)}" placeholder="z. B. Proteinbrot Marke X">
    <label class="f" for="cf-cat">Kategorie</label><select id="cf-cat">${CATS.map(c => `<option value="${c.id}" ${c.id === e.cat ? 'selected' : ''}>${c.name}</option>`).join('')}</select>
    <label class="f">Symbol</label><div class="chips wrap" id="cf-icons">${FOOD_ICONS.map(i => `<button class="chip ${i === e.icon ? 'on' : ''}" data-act="ico" data-i="${i}">${i}</button>`).join('')}</div>
    <h3 style="margin-top:16px">Nährwerte pro 100 g</h3>
    <div class="fgrid">${fld('cf-p', 'Protein (g)', e.n.p)}${fld('cf-c', 'Kohlenhydrate (g)', e.n.c)}${fld('cf-f', 'Fett (g)', e.n.f)}
      ${fld('cf-k', 'Kalium (mg)', e.n.k)}${fld('cf-na', 'Natrium (mg)', e.n.na)}${fld('cf-kcal', 'kcal (optional)', e.n.kcal)}</div>
    <p class="muted small" style="margin-top:8px">Steht auf der Packung nur „Salz“: Salz in g × 400 = Natrium in mg. Kalium fehlt oft – dann leer lassen.</p>
    ${fld('cf-def', 'Übliche Portion (g)', e.def)}
    <div class="btn-row" style="margin-top:16px">
      ${f ? '<button class="btn danger" data-act="delFood" style="flex:0 0 auto;width:auto">Löschen</button>' : ''}
      <button class="btn" data-act="saveFood">Speichern</button></div>`, {
    ico: (d, t) => { e.icon = d.i; sh.el.querySelectorAll('#cf-icons .chip').forEach(b => b.classList.toggle('on', b === t)); },
    saveFood: () => {
      const v = id => Math.max(0, parseFloat(String(sh.el.querySelector('#' + id).value).replace(',', '.')) || 0);
      const name = sh.el.querySelector('#cf-name').value.trim();
      if (!name) return toast('Bitte einen Namen eingeben');
      const def = v('cf-def') || 100;
      const nf = { id: f ? f.id : 'c_' + uid(), name, cat: sh.el.querySelector('#cf-cat').value, icon: e.icon, def, custom: true,
        portions: def !== 100 ? [[num(def) + ' g', def], ['100 g', 100]] : [['100 g', 100]],
        n: { kcal: v('cf-kcal'), p: v('cf-p'), c: v('cf-c'), f: v('cf-f'), k: v('cf-k'), na: v('cf-na') } };
      const i = S.customFoods.findIndex(x => x.id === nf.id);
      if (i >= 0) S.customFoods[i] = nf; else S.customFoods.push(nf);
      save(); sh.close(); toast('Gespeichert'); if (onDone) onDone();
    },
    delFood: async () => {
      if (!await confirmBox('Lebensmittel löschen?', 'Es verschwindet aus der Suche. Alte Tagebuch-Einträge bleiben erhalten.', 'Löschen', true)) return;
      const x = S.customFoods.find(x => x.id === f.id); if (x) x.deleted = true;
      S.favs = S.favs.filter(id => id !== f.id); S.recent = S.recent.filter(id => id !== f.id);
      save(); sh.close(); if (onDone) onDone();
    },
  });
}

// ---------- Ansicht ----------
export function render(el) {
  const d = getDay(ctx.date);
  el.innerHTML = `<h1>Tagebuch</h1><p class="muted">${esc(dateLabel(ctx.date))}</p>${dateNav()}
    <div class="card"><div class="totals">${kvBoxes(sum(d.entries))}</div></div>
    <div class="cols">${SLOTS.map(s => {
      const es = d.entries.filter(e => e.meal === s.id), t = sum(es);
      return `<div class="card"><div class="card-head"><h2>${s.icon} ${s.name}</h2>${es.length ? `<span class="muted small">${num(t.p, 1)} g Protein</span>` : ''}</div>
        <div class="list">${es.length ? es.map(e => {
          const f = food(e.foodId); if (!f) return '';
          const n = nutr(f, e.g);
          return `<button class="row" data-act="edit" data-id="${e.id}">${tile(f)}<span class="tx"><b>${esc(f.name)}</b><span>${num(e.g, 1)} g · K ${num(n.k)} mg · Na ${num(n.na)} mg</span></span>
            <span class="val">${num(n.p, 1)} g<small>Protein</small></span></button>`;
        }).join('') : '<div class="empty">Noch nichts eingetragen.</div>'}</div>
        <div class="btn-row" style="margin-top:10px">
          <button class="btn sm" data-act="add" data-slot="${s.id}">+ Lebensmittel</button>
          <button class="btn sm ghost" data-act="insert" data-slot="${s.id}">Mahlzeit einfügen</button>
          ${es.length ? `<button class="btn sm ghost" data-act="saveMeal" data-slot="${s.id}">Als Mahlzeit speichern</button>` : ''}
        </div></div>`;
    }).join('')}</div>`;

  bind(el, {
    ...dateActions,
    add: d2 => openFoodPicker({ slot: d2.slot, onPick: (f, g, sl) => { addEntry(ctx.date, f.id, g, sl); toast(`${f.name} hinzugefügt`); } }),
    edit: d2 => {
      const day = editDay(ctx.date), e = day.entries.find(x => x.id === d2.id);
      if (!e) return;
      openAmount({ f: food(e.foodId), g: e.g, slot: e.meal, editing: true,
        onSave: (g, sl) => { e.g = g; e.meal = sl; save(); ctx.rerender(); },
        onDelete: () => { day.entries = day.entries.filter(x => x.id !== e.id); save(); toast('Eintrag entfernt'); ctx.rerender(); },
        onChange: () => ctx.rerender() });
    },
    insert: d2 => openMealChooser(d2.slot),
    saveMeal: d2 => {
      const es = getDay(ctx.date).entries.filter(e => e.meal === d2.slot);
      const sh = sheet(`<div class="sheet-head"><h2>Als Mahlzeit speichern</h2><button class="icon-btn" data-act="close">✕</button></div>
        <label class="f" for="mname">Name der Mahlzeit</label><input type="text" id="mname" maxlength="50" placeholder="z. B. Mein Frühstück">
        <p class="muted small" style="margin-top:8px">${es.length} Lebensmittel aus ${slotName(d2.slot)} werden gespeichert. Du findest die Mahlzeit im Planer.</p>
        <button class="btn" data-act="ok" style="margin-top:14px">Speichern</button>`, {
        ok: () => {
          const name = sh.el.querySelector('#mname').value.trim();
          if (!name) return toast('Bitte einen Namen eingeben');
          S.meals.push({ id: uid(), name, slot: d2.slot, icon: (SLOTS.find(s => s.id === d2.slot) || {}).icon || '🍽️', fav: false, items: es.map(e => ({ foodId: e.foodId, g: e.g })) });
          save(); sh.close(); toast('Mahlzeit gespeichert');
        },
      });
    },
  });
}

export function openMealChooser(slot) {
  const ms = [...S.meals].sort((a, b) => (a.slot === slot ? 0 : 1) - (b.slot === slot ? 0 : 1) || (b.fav ? 1 : 0) - (a.fav ? 1 : 0));
  const sh = sheet(`<div class="sheet-head"><h2>Mahlzeit einfügen</h2><button class="icon-btn" data-act="close">✕</button></div>
    <p class="muted small">Wird bei ${slotName(slot)} (${esc(dateLabel(ctx.date))}) eingetragen.</p>
    <div class="list">${ms.length ? ms.map(m => `<button class="row" data-act="use" data-id="${m.id}">${tile(m, 'meal')}<span class="tx"><b>${m.fav ? '♥ ' : ''}${esc(m.name)}</b><span>${slotName(m.slot)} · ${m.items.length} Lebensmittel · ${num(sum(m.items).p)} g Protein</span></span></button>`).join('') : '<div class="empty">Noch keine Mahlzeiten gespeichert.</div>'}</div>`, {
    use: d => { const m = S.meals.find(x => x.id === d.id); if (!m) return; addMealToDay(m, ctx.date, slot); sh.close(); toast(`${m.name} eingetragen`); ctx.rerender(); },
  });
}
