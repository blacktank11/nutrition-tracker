// Einstellungen, Datenexport/-import, Zurücksetzen, "Mehr"-Menü.
import { S, save, replaceAll, resetAll } from '../store.js';
import { today } from '../calc.js';
import { ctx } from '../state.js';
import { esc, bind, toast, confirmBox, icon } from '../ui.js';
import { exportPhotos, importPhotos, clearPhotos } from '../photos.js';

export function renderMore(el) {
  const items = [
    ['gewohnheiten', 'leaf', 'Gewohnheiten', 'Debloating & Bauch-Check', 'var(--green)'],
    ['skincare', 'spark', 'Skincare', 'Routine & Kalender', 'var(--skin)'],
    ['wasser', 'drop', 'Wasser', 'Trinken & Verlauf', 'var(--water)'],
    ['statistik', 'chart', 'Statistik', 'Wochenübersicht', 'var(--kalium)'],
    ['tutorial', 'help', 'Anleitung', 'Schritt für Schritt', 'var(--natrium)'],
    ['einstellungen', 'gear', 'Einstellungen', 'Werte & Daten', 'var(--muted)'],
  ];
  el.innerHTML = `<h1>Mehr</h1><div class="menu">${items.map(i => `<a href="#/${i[0]}"><i style="background:color-mix(in srgb, ${i[4]} 18%, transparent);color:${i[4]}">${icon(i[1])}</i><b>${i[2]}</b><span>${i[3]}</span></a>`).join('')}</div>`;
}

export function render(el) {
  const s = S.settings;
  const fld = (key, label, unit, min, max) => `<div><label class="f" for="s-${key}">${label} (${unit})</label><input type="number" id="s-${key}" data-key="${key}" data-min="${min}" data-max="${max}" inputmode="numeric" value="${s[key]}"></div>`;
  el.innerHTML = `<h1>Einstellungen</h1>
    <div class="cols"><div>
    <div class="card"><div class="card-head"><h2>Persönliches</h2></div>
      <label class="f" for="s-name">Dein Name (für die Begrüßung)</label><input type="text" id="s-name" maxlength="30" value="${esc(s.name)}" placeholder="optional"></div>
    <div class="card"><div class="card-head"><h2>Orientierungswerte</h2></div>
      <div class="grid2">${fld('protein', 'Protein', 'g', 20, 250)}${fld('potassium', 'Kalium', 'mg', 500, 6000)}${fld('sodiumRef', 'Natrium-Markierung', 'mg', 500, 5000)}${fld('water', 'Wasser', 'ml', 500, 5000)}</div>
      <p class="muted small" style="margin-top:10px">Das sind persönliche Orientierungswerte, keine medizinischen Vorgaben. Kalium: ca. 3.000 mg gelten laut US-NIH für Jungen von 14–18 als angemessen. Natrium: 1.500 mg sind ein Schätzwert für eine angemessene Zufuhr – keine Obergrenze und kein Ziel, darunter zu bleiben.</p>
      <label class="check-row" style="cursor:pointer;margin-top:6px"><span class="tx">Kalorien anzeigen<span>Standardmäßig aus. Die App hat bewusst kein Kalorienziel.</span></span>
        <input type="checkbox" id="s-kcal" ${s.showKcal ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--green)"></label></div>
    </div><div>
    <div class="card"><div class="card-head"><h2>Daten</h2></div>
      <p class="muted small">Alles wird nur auf diesem Gerät gespeichert. Mit „Sichern“ erhältst du eine Datei, die du später wieder laden kannst (auch auf einem anderen Gerät).</p>
      <div class="btn-row" style="margin-top:12px"><button class="btn ghost" data-act="export">Sichern (Export)</button><button class="btn ghost" data-act="import">Laden (Import)</button></div>
      <input type="file" id="s-file" accept="application/json,.json" hidden>
      <button class="btn danger" data-act="reset" style="margin-top:8px">Alle Daten zurücksetzen</button></div>
    <div class="card"><div class="card-head"><h2>Hinweise</h2></div>
      <p class="muted small">Nährwerte sind Richtwerte pro 100 g, orientiert an USDA FoodData Central und üblichen Packungsangaben. Einträge mit „Schätzwert“ schwanken je nach Marke oder Zubereitung stärker. Gekochte Lebensmittel sind ohne Salz gerechnet; Salz kannst du als eigenes Lebensmittel eintragen.</p>
      <p class="muted small" style="margin-top:8px">Die App ersetzt keine ärztliche Beratung und stellt keine Diagnosen.</p>
      <a class="btn ghost" href="#/tutorial" style="margin-top:12px;text-decoration:none">Anleitung erneut ansehen</a></div>
    </div></div>`;

  el.querySelector('#s-name').addEventListener('change', e => { s.name = e.target.value.trim(); save(); });
  el.querySelector('#s-kcal').addEventListener('change', e => { s.showKcal = e.target.checked; save(); toast(s.showKcal ? 'Kalorien werden angezeigt' : 'Kalorien ausgeblendet'); });
  el.querySelectorAll('input[data-key]').forEach(inp => inp.addEventListener('change', () => {
    const min = Number(inp.dataset.min), max = Number(inp.dataset.max);
    const v = Math.round(parseFloat(inp.value));
    if (!(v >= min && v <= max)) { inp.value = s[inp.dataset.key]; return toast(`Bitte einen Wert zwischen ${min} und ${max} eingeben`); }
    s[inp.dataset.key] = v; inp.value = v; save(); toast('Gespeichert');
  }));

  const file = el.querySelector('#s-file');
  file.addEventListener('change', async () => {
    const f = file.files[0]; file.value = '';
    if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (!d || d.app !== 'nutrition-tracker' || !d.data || !d.data.days) throw new Error('format');
      if (!await confirmBox('Daten laden?', 'Die aktuellen Daten auf diesem Gerät werden durch die Datei ersetzt.', 'Laden')) return;
      replaceAll(d.data);
      await importPhotos(d.photos);
      toast('Daten geladen'); ctx.rerender();
    } catch { toast('Diese Datei passt nicht zur App'); }
  });

  bind(el, {
    export: async () => {
      const json = JSON.stringify({ app: 'nutrition-tracker', exported: new Date().toISOString(), data: S, photos: await exportPhotos() });
      const name = `nutrition-tracker-${today()}.json`;
      const f = new File([json], name, { type: 'application/json' });
      // Auf dem iPhone über das Teilen-Menü, sonst als Download.
      if (navigator.canShare && navigator.canShare({ files: [f] }) && /iPhone|iPad|Android/i.test(navigator.userAgent)) {
        try { await navigator.share({ files: [f], title: 'Nutrition Tracker Sicherung' }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(f); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      toast('Sicherung erstellt');
    },
    import: () => file.click(),
    reset: async () => {
      if (!await confirmBox('Wirklich alles löschen?', 'Tagebuch, Mahlzeiten, eigene Lebensmittel, Fotos und Einstellungen werden gelöscht. Das lässt sich nicht rückgängig machen.', 'Alles löschen', true)) return;
      resetAll(); await clearPhotos().catch(() => {});
      toast('Zurückgesetzt'); location.hash = '#/tutorial';
    },
  });
}
