// Gemeinsamer Ansichts-Zustand: gewählter Tag und Neuzeichnen.
import { today } from './calc.js';

export const ctx = {
  date: today(),      // aktuell gewählter Tag
  weekEnd: today(),   // letzter Tag der sichtbaren Datumsleiste
  rerender: () => {},
};
