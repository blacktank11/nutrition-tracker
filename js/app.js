// App-Start: Navigation, Routen, Offline-Cache.
import { S } from './store.js';
import { ctx } from './state.js';
import { today, defaultSlot } from './calc.js';
import { icon, toast } from './ui.js';
import { hydrate } from './photos.js';
import * as dashboard from './views/dashboard.js';
import * as diary from './views/diary.js';
import * as planner from './views/planner.js';
import * as habits from './views/habits.js';
import * as skincare from './views/skincare.js';
import * as water from './views/water.js';
import * as stats from './views/stats.js';
import * as tutorial from './views/tutorial.js';
import * as settings from './views/settings.js';

const ROUTES = {
  heute: { name: 'Heute', ic: 'home', view: dashboard.render },
  tagebuch: { name: 'Tagebuch', ic: 'book', view: diary.render },
  planer: { name: 'Planer', ic: 'plan', view: planner.render },
  gewohnheiten: { name: 'Gewohnheiten', ic: 'leaf', view: habits.render },
  skincare: { name: 'Skincare', ic: 'spark', view: skincare.render },
  wasser: { name: 'Wasser', ic: 'drop', view: water.render },
  statistik: { name: 'Statistik', ic: 'chart', view: stats.render },
  tutorial: { name: 'Anleitung', ic: 'help', view: tutorial.render },
  einstellungen: { name: 'Einstellungen', ic: 'gear', view: settings.render },
  mehr: { name: 'Mehr', ic: 'more', view: settings.renderMore },
};
const MORE = ['gewohnheiten', 'skincare', 'wasser', 'statistik', 'tutorial', 'einstellungen', 'mehr'];

const main = document.getElementById('main'), side = document.getElementById('side'), tabbar = document.getElementById('tabbar');
const current = () => { const r = location.hash.replace(/^#\/?/, ''); return ROUTES[r] ? r : 'heute'; };

function quickAdd() {
  diary.openFoodPicker({ slot: defaultSlot(), onPick: (f, g, sl) => { diary.addEntry(ctx.date, f.id, g, sl); toast(`${f.name} hinzugefügt`); } });
}

function buildNav() {
  const link = (r, cls = '') => `<a href="#/${r}" data-r="${r}" class="${cls}">${icon(ROUTES[r].ic)}<span>${ROUTES[r].name}</span></a>`;
  tabbar.innerHTML = link('heute') + link('tagebuch') + `<button class="fab" id="fab" aria-label="Lebensmittel hinzufügen">${icon('plus')}</button>` + link('planer') + link('mehr');
  side.innerHTML = `<div class="brand"><i>${icon('leaf')}</i>Nutrition Tracker</div>
    <button class="btn" id="fab2">${icon('plus')} Eintragen</button>
    ${Object.keys(ROUTES).filter(r => r !== 'mehr').map(r => link(r)).join('')}`;
  document.getElementById('fab').addEventListener('click', quickAdd);
  document.getElementById('fab2').addEventListener('click', quickAdd);
}

function render() {
  const r = current();
  const el = document.createElement('div');
  el.className = 'page';
  try { ROUTES[r].view(el); }
  catch (e) { console.error(e); el.innerHTML = '<div class="card"><h2>Da ist etwas schiefgelaufen</h2><p class="muted">Bitte lade die App neu. Deine Daten sind weiterhin gespeichert.</p></div>'; }
  main.replaceChildren(el);
  hydrate(el);
  tabbar.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.r === r || (a.dataset.r === 'mehr' && MORE.includes(r))));
  side.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.r === r));
  document.title = ROUTES[r].name + ' · Nutrition Tracker';
}

ctx.rerender = render;
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
// Nach Mitternacht bzw. beim Zurückkehren in die App auf den neuen Tag springen.
let lastDay = today();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  if (today() !== lastDay) { lastDay = today(); ctx.date = lastDay; ctx.weekEnd = lastDay; }
  if (!document.querySelector('.sheet-wrap')) render();
});

buildNav();
if (!S.settings.tutorialDone && !location.hash) location.hash = '#/tutorial';
render();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
