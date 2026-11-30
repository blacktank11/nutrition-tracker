// Kleine UI-Bausteine: Ring, Balken, Dialog, Toast, Kachel, Datumsleiste.
import { ctx } from './state.js';
import { hasPhoto, hydrate } from './photos.js';
import { today, addDays, lastDays, wd, parse, num } from './calc.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Klick-Delegation: <button data-act="name"> ruft actions.name(dataset, element, event).
export function bind(el, actions) {
  el.addEventListener('click', e => {
    const t = e.target.closest('[data-act]');
    if (!t || !el.contains(t)) return;
    const fn = actions[t.dataset.act];
    if (fn) fn(t.dataset, t, e);
  });
}

let toastT;
export function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2000);
}

// Dialog von unten (Handy) bzw. mittig (Desktop).
export function sheet(html, actions = {}, opts = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'sheet-wrap' + (opts.full ? ' full' : '');
  wrap.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
  const close = () => { wrap.remove(); if (opts.onClose) opts.onClose(); };
  wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
  bind(wrap, { close, ...actions });
  document.body.appendChild(wrap);
  hydrate(wrap);
  return { el: wrap.firstElementChild, wrap, close };
}

export function confirmBox(title, text, okLabel = 'OK', danger = false) {
  return new Promise(res => {
    let done = false;
    const sh = sheet(`<div class="sheet-head"><h2>${esc(title)}</h2></div><p class="muted">${esc(text)}</p>
      <div class="btn-row" style="margin-top:16px"><button class="btn ghost" data-act="no">Abbrechen</button>
      <button class="btn ${danger ? 'danger' : ''}" data-act="yes">${esc(okLabel)}</button></div>`,
      { yes: () => { done = true; sh.close(); res(true); }, no: () => sh.close() },
      { onClose: () => { if (!done) res(false); } });
  });
}

export const ICONS = {
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M8 8h7M8 12h7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  plan: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  more: '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  drop: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',
  spark: '<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  leaf: '<path d="M5 19c0-9 5-14 14-14 0 9-5 14-14 14zM5 19l8-8"/>',
};
export const icon = name => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

export function ring(pct, color, size = 96, inner = '') {
  const r = (size - 12) / 2, c = 2 * Math.PI * r, p = Math.max(0, Math.min(1, pct || 0)), m = size / 2;
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 ${size} ${size}">
    <circle cx="${m}" cy="${m}" r="${r}" fill="none" stroke="var(--card2)" stroke-width="10"/>
    ${p > 0 ? `<circle cx="${m}" cy="${m}" r="${r}" fill="none" stroke="${color}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}" transform="rotate(-90 ${m} ${m})"/>` : ''}
  </svg><div class="ring-in">${inner}</div></div>`;
}

// data: [{label, v}] · ref: gestrichelte Orientierungslinie
export function bars(data, color, ref, unit) {
  const max = Math.max(ref || 0, ...data.map(d => d.v), 1) * 1.12;
  return `<div class="bars-area">${ref ? `<div class="ref" style="bottom:${ref / max * 100}%"><span>${num(ref)} ${unit}</span></div>` : ''}
    ${data.map(d => `<div class="col"><b style="height:${d.v / max * 100}%;background:${color};opacity:${d.v ? 1 : .25}"></b></div>`).join('')}</div>
    <div class="bars-lab">${data.map(d => `<div>${esc(d.label)}<em>${d.v ? num(d.v) : '–'}</em></div>`).join('')}</div>`;
}

// Kachel: Icon auf farbigem Grund, mit eigenem Foto ersetzbar. kind = 'food' | 'meal'
export function tile(obj, kind = 'food', size = '') {
  const key = kind + ':' + obj.id;
  return `<span class="tile ${size} cat-${kind === 'meal' ? 'meal' : esc(obj.cat || 'other')}"${hasPhoto(key) ? ` data-photo="${esc(key)}"` : ''}>${esc(obj.icon || '🍽️')}</span>`;
}

export function seg(act, options, value) {
  return `<div class="seg">${options.map(o => `<button type="button" data-act="${act}" data-v="${esc(o.id)}" class="${o.id === value ? 'on' : ''}">${esc(o.label)}</button>`).join('')}</div>`;
}

// ---------- Datumsleiste ----------
export function dateNav() {
  const days = lastDays(7, ctx.weekEnd), t = today();
  return `<div class="datenav"><button data-act="wk" data-d="-7" aria-label="Woche zurück">‹</button>
    <div class="strip">${days.map(d => `<button class="day ${d === ctx.date ? 'on' : ''} ${d === t ? 'today' : ''}" data-act="pickDay" data-date="${d}"><small>${wd(d)}</small><b>${parse(d).getDate()}</b></button>`).join('')}</div>
    <button data-act="wk" data-d="7" aria-label="Woche vor" ${ctx.weekEnd >= t ? 'disabled' : ''}>›</button></div>`;
}
export const dateActions = {
  wk: d => {
    let e = addDays(ctx.weekEnd, Number(d.d));
    if (e > today()) e = today();
    ctx.weekEnd = e;
    if (ctx.date > e || ctx.date < addDays(e, -6)) ctx.date = e;
    ctx.rerender();
  },
  pickDay: d => { ctx.date = d.date; ctx.rerender(); },
};
