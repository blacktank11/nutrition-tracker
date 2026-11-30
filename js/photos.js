// Eigene Fotos: aufnehmen/auswählen, verkleinern, in IndexedDB speichern.
import { S, save } from './store.js';

let dbp;
function db() {
  return dbp ??= new Promise((res, rej) => {
    const r = indexedDB.open('nutrition-photos', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('p');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function tx(mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction('p', mode);
    const rq = fn(t.objectStore('p'));
    t.oncomplete = () => res(rq && rq.result);
    t.onerror = () => rej(t.error);
    t.onabort = () => rej(t.error);
  });
}

const urls = new Map();
export const hasPhoto = key => S.photoKeys.includes(key);

async function getUrl(key) {
  if (urls.has(key)) return urls.get(key);
  const blob = await tx('readonly', s => s.get(key));
  if (!blob) return null;
  const u = URL.createObjectURL(blob);
  urls.set(key, u);
  return u;
}
function forget(key) { if (urls.has(key)) { URL.revokeObjectURL(urls.get(key)); urls.delete(key); } }

export async function setPhoto(key, blob) {
  await tx('readwrite', s => s.put(blob, key));
  forget(key);
  if (!hasPhoto(key)) S.photoKeys.push(key);
  save();
}
export async function removePhoto(key) {
  await tx('readwrite', s => s.delete(key));
  forget(key);
  S.photoKeys = S.photoKeys.filter(k => k !== key);
  save();
}
export async function clearPhotos() {
  await tx('readwrite', s => s.clear());
  [...urls.keys()].forEach(forget);
}

// Setzt bei allen Kacheln mit data-photo das gespeicherte Foto; ohne Foto bleibt das Icon.
export function hydrate(root) {
  root.querySelectorAll('[data-photo]').forEach(async el => {
    const u = await getUrl(el.dataset.photo).catch(() => null);
    if (u) { el.style.backgroundImage = `url("${u}")`; el.classList.add('has-photo'); }
    else { el.style.backgroundImage = ''; el.classList.remove('has-photo'); }
  });
}

function resize(file) {
  return new Promise(res => {
    const img = new Image();
    const u = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, 600 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * s));
      c.height = Math.max(1, Math.round(img.height * s));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u);
      c.toBlob(b => res(b), 'image/jpeg', 0.82);
    };
    img.onerror = () => { URL.revokeObjectURL(u); res(null); };
    img.src = u;
  });
}

// Öffnet Kamera/Galerie und liefert ein verkleinertes JPEG (oder null).
export function pickPhoto() {
  return new Promise(res => {
    const i = document.createElement('input');
    i.type = 'file'; i.accept = 'image/*'; i.style.display = 'none';
    document.body.appendChild(i);
    i.onchange = async () => { const f = i.files[0]; i.remove(); res(f ? await resize(f) : null); };
    i.oncancel = () => { i.remove(); res(null); };
    i.click();
  });
}

const toDataUrl = blob => new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => res(null); r.readAsDataURL(blob); });

export async function exportPhotos() {
  const out = {};
  for (const key of S.photoKeys) {
    const blob = await tx('readonly', s => s.get(key)).catch(() => null);
    if (blob) { const d = await toDataUrl(blob); if (d) out[key] = d; }
  }
  return out;
}
export async function importPhotos(obj) {
  await clearPhotos();
  const keys = [];
  for (const [key, dataUrl] of Object.entries(obj || {})) {
    try {
      const blob = await (await fetch(dataUrl)).blob();
      await tx('readwrite', s => s.put(blob, key));
      keys.push(key);
    } catch { /* einzelnes Foto überspringen */ }
  }
  S.photoKeys = keys;
  save();
}
