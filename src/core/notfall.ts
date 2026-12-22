/**
 * Notfall-Sicherungen (Konzept 3.2): Ablage für nicht gespeicherte Arbeit aus früheren Sitzungen. An gemeinsam genutzten
 * PCs kann es mehrere geben. Rein, damit testbar.
 */
import type { Projekt } from './modell';
import type { Dateien } from './ordner';
import type { Ort } from '../speicher';

export interface Notfall { zeit: string; projekt: Projekt; ort: Ort | null; alt: Dateien }

/** So viele Sicherungen bleiben in der Ablage */
export const NOTFAELLE_MAX = 5;

const gueltig = (n: Notfall | null): n is Notfall => !!n && !!n.projekt && typeof n.projekt.name === 'string' && Array.isArray(n.projekt.anforderungen);

/** eine Sicherung aus ihrem Text, sonst null */
export function notfallPruefen(text: string | null): Notfall | null {
  try { const n = JSON.parse(text || 'null') as Notfall | null; return gueltig(n) ? n : null; } catch { return null; }
}

/** alle Sicherungen der Ablage, neueste zuerst; Unlesbares fällt weg */
export function notfaelleLesen(text: string | null): Notfall[] {
  try { const l = JSON.parse(text || '[]') as (Notfall | null)[]; return Array.isArray(l) ? l.filter(gueltig) : []; } catch { return []; }
}

/** neue Sicherung vorn in die Ablage */
export const notfallDazu = (liste: readonly Notfall[], n: Notfall): Notfall[] => [n, ...liste].slice(0, NOTFAELLE_MAX);
