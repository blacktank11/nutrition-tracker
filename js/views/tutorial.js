// Schritt-für-Schritt-Anleitung.
import { S, save } from '../store.js';
import { bind, ring } from '../ui.js';

let step = 0;
const mock = (ico, a, b) => `<div class="mock"><span class="tile">${ico}</span><span style="flex:1"><b>${a}</b><br><span class="muted">${b}</span></span></div>`;

const STEPS = [
  { t: 'Das Dashboard', x: 'Auf „Heute“ siehst du sofort Protein, Kalium, Natrium und Wasser. Die Ringe füllen sich, während du einträgst. Mit der Datumsleiste wechselst du den Tag.',
    art: `<div style="display:flex;gap:14px">${ring(.65, 'var(--protein)', 84, '<b>78</b><small>g</small>')}${ring(.75, 'var(--kalium)', 84, '<b>2.300</b><small>mg</small>')}${ring(.5, 'var(--water)', 84, '<b>1,0</b><small>l</small>')}</div>` },
  { t: 'Lebensmittel suchen', x: 'Tippe auf das grüne Plus. Suche nach dem Namen oder wähle eine Kategorie wie Protein, Obst oder Gemüse. Mit dem Stern merkst du dir Favoriten.',
    art: `<div class="mock">🔍 <span class="muted">Quark</span></div>${mock('🥣', 'Magerquark', 'je 100 g: 12 g Protein')}` },
  { t: 'Lebensmittel hinzufügen', x: 'Tippe ein Lebensmittel an, wähle die Mahlzeit (Frühstück, Mittag, Snack, Abend) und drücke „Hinzufügen“. Die Suche bleibt offen, damit du mehrere Dinge schnell eintragen kannst.',
    art: `<span class="em">➕</span>${mock('🍌', 'Banane', '120 g · Frühstück')}` },
  { t: 'Portionsgröße ändern', x: 'Gib die Menge in Gramm ein oder nutze die Schnelltasten, zum Beispiel „2 Stück“ bei Eiern oder „250 g“ bei Magerquark. Einen Eintrag änderst du später, indem du ihn im Tagebuch antippst.',
    art: `<div class="chips wrap" style="justify-content:center"><span class="chip">1 Stück</span><span class="chip on">2 Stück</span><span class="chip">3 Stück</span></div>${mock('🥚', 'Ei', '110 g = 2 Stück')}` },
  { t: 'So wird gerechnet', x: 'Alle Werte sind pro 100 g gespeichert. Die App rechnet: Wert × Menge ÷ 100. Beispiel: Magerquark hat 12 g Protein pro 100 g, also haben 250 g genau 30 g Protein. Die Werte sind Richtwerte, Marken können abweichen.',
    art: `<span class="em">🧮</span><div class="mock" style="justify-content:center">12 g × 250 g ÷ 100 = <b style="color:var(--protein)">30 g</b></div>` },
  { t: 'Mahlzeiten speichern', x: 'Im Tagebuch kannst du eine Mahlzeit „Als Mahlzeit speichern“. Im Planer findest du sie wieder, markierst Lieblinge mit dem Herz und trägst sie mit „Ins Tagebuch“ erneut ein.',
    art: `<span class="em">🍽️</span>${mock('🥣', 'Haferflocken-Bowl ♥', 'Frühstück · 3 Lebensmittel')}` },
  { t: 'Wasser tracken', x: 'Auf dem Dashboard trägst du mit einem Tipp 250 ml ein. Unter „Mehr → Wasser“ gibt es auch 330 ml, 500 ml und eigene Mengen. Trink nach Durst, nicht auf Rekord.',
    art: `<div class="glasses"><span class="glass full"></span><span class="glass full"></span><span class="glass full"></span><span class="glass"></span><span class="glass"></span></div><div class="chips wrap" style="justify-content:center"><span class="chip">+ 250 ml</span><span class="chip">+ 330 ml</span><span class="chip">+ 500 ml</span></div>` },
  { t: 'Gewohnheiten abhaken', x: 'Unter „Gewohnheiten“ und „Skincare“ hakst du ab, was du geschafft hast. Die App zählt, wie viele Tage in Folge du dabei warst. Beim Bauch-Check trägst du ein, wie es dir geht.',
    art: `${mock('🐢', 'Langsam essen', '🔥 4 Tage in Folge')}${mock('☀️', 'Sonnenschutz', 'Morgenroutine')}` },
  { t: 'Wochenstatistik lesen', x: 'Die Statistik zeigt die letzten 7 Tage als Balken. Die gestrichelte Linie ist dein Orientierungswert. Bei Natrium ist sie kein Limit, sondern nur ein Anhaltspunkt.',
    art: `<div style="display:flex;align-items:flex-end;gap:8px;height:90px">${[40, 70, 55, 90, 65, 80, 50].map(h => `<i style="display:block;width:22px;height:${h}%;background:var(--protein);border-radius:6px"></i>`).join('')}</div>` },
  { t: 'Eigene Lebensmittel', x: 'Fehlt etwas? In der Suche ganz unten „Eigenes Lebensmittel anlegen“. Trage die Werte pro 100 g von der Packung ein. Steht dort nur Salz: Salz in g × 400 = Natrium in mg. Du kannst auch ein eigenes Foto hinzufügen.',
    art: `<span class="em">📦</span>${mock('🍞', 'Mein Brot', 'Eigenes · 9 g Protein je 100 g')}` },
];

export function render(el) {
  const s = STEPS[step], last = step === STEPS.length - 1;
  el.innerHTML = `<div class="tut"><p class="muted">Anleitung · Schritt ${step + 1} von ${STEPS.length}</p><h1>${s.t}</h1>
    <div class="art">${s.art}</div><p>${s.x}</p>
    <div class="dots">${STEPS.map((_, i) => `<i class="${i === step ? 'on' : ''}"></i>`).join('')}</div>
    <div class="btn-row"><button class="btn ghost" data-act="back" ${step === 0 ? 'disabled' : ''}>Zurück</button>
      <button class="btn" data-act="${last ? 'done' : 'next'}">${last ? 'Los geht’s' : 'Weiter'}</button></div>
    ${last ? '' : '<button class="link" data-act="done" style="margin-top:16px">Überspringen</button>'}</div>`;
  const rerender = () => { const p = el.parentNode; const n = document.createElement('div'); n.className = 'page'; render(n); p.replaceChildren(n); window.scrollTo(0, 0); };
  bind(el, {
    back: () => { if (step > 0) { step--; rerender(); } },
    next: () => { step++; rerender(); },
    done: () => { step = 0; S.settings.tutorialDone = true; save(); location.hash = '#/heute'; },
  });
}
