/**
 * Histogramm einer Messreihe (Heft 8B): Wie oft liegt ein Messwert in welcher Klasse? Alle Datenreihen teilen sich die
 * Klassen, so lassen sich zum Beispiel fünf Läufe vor und nach einer Änderung vergleichen. Die erste Spalte zählt nicht
 * mit, dort darf „Lauf 1“ stehen. Ein Wert genau auf der Grenze gehört zur höheren Klasse.
 * Dazu Mittelwert und Median, bewusst ohne Quartile und Boxplot (kommen erst in Klasse 9).
 */
import { median } from './forschung';
import { diagrammMoeglich, zahl, type Messreihe } from './messreihe';

export const KLASSEN_MAX = 30;

export interface HistReihe { name: string; /** Nummer der Datenreihe, für Farbe und Form */ i: number; n: number; mittel: number; median: number }
export interface Histogramm {
  breite: number;
  /** Klassen [von, bis) mit der Anzahl je Reihe, in der Reihenfolge von `reihen` */
  klassen: { von: number; bis: number; anzahl: number[] }[];
  reihen: HistReihe[];
  /** größte Anzahl in einer Klasse */
  max: number;
  /** warum die eingetragene Klassenbreite nicht gilt; sonst leer */
  hinweis: string;
}

/** Rundet Rechenreste wie 0,30000000000000004 weg */
const glatt = (v: number) => Number(v.toPrecision(10));
export const grenzeText = (v: number) => String(glatt(v)).replace('.', ',');

const werteJeReihe = (m: Messreihe) => m.reihen.map((_, i) => m.werte.map(w => zahl(w[i + 1] ?? '')).filter((v): v is number => v !== null));

/** Vorschlag: 1, 2 oder 5 mal Zehnerpotenz, sodass etwa fünf Klassen entstehen */
export function breiteVorschlag(m: Messreihe): number {
  const alle = werteJeReihe(m).flat(); if (!alle.length) return 1;
  const roh = (Math.max(...alle) - Math.min(...alle)) / 5; if (!(roh > 0)) return 1;
  const e = 10 ** Math.floor(Math.log10(roh)); const r = roh / e;
  return glatt((r <= 1 ? 1 : r <= 2 ? 2 : r <= 5 ? 5 : 10) * e);
}

/** null, solange keine Reihe zwei Messwerte hat */
export function histogramm(m: Messreihe): Histogramm | null {
  const je = werteJeReihe(m); if (!je.some(w => w.length >= 2)) return null;
  const alle = je.flat(); const lo = Math.min(...alle), hi = Math.max(...alle);
  const klasse = (v: number, b: number) => Math.floor(v / b + 1e-9);
  const eingabe = (m.klassenbreite ?? '').trim(); const wunsch = zahl(eingabe);
  let breite = breiteVorschlag(m), hinweis = '';
  if (eingabe) {
    if (wunsch === null || wunsch <= 0) hinweis = 'Die Klassenbreite muss eine Zahl größer als 0 sein.';
    else if (klasse(hi, wunsch) - klasse(lo, wunsch) >= KLASSEN_MAX) hinweis = `Mit dieser Klassenbreite entstehen mehr als ${KLASSEN_MAX} Klassen. Wählt sie größer.`;
    else breite = wunsch;
    if (hinweis) hinweis += ` Gezeichnet ist mit ${grenzeText(breite)}.`;
  }
  const reihen = je.map((w, i) => ({ w, i })).filter(r => r.w.length);
  const k0 = klasse(lo, breite), k1 = klasse(hi, breite);
  const klassen = Array.from({ length: k1 - k0 + 1 }, (_, k) => ({
    von: glatt((k0 + k) * breite), bis: glatt((k0 + k + 1) * breite), anzahl: reihen.map(r => r.w.filter(v => klasse(v, breite) === k0 + k).length),
  }));
  return {
    breite, klassen, hinweis, max: Math.max(...klassen.flatMap(k => k.anzahl)),
    reihen: reihen.map(({ w, i }) => ({ name: m.reihen[i] || (m.reihen.length > 1 ? `Reihe ${i + 1}` : 'Messwerte'), i, n: w.length, mittel: w.reduce((a, b) => a + b, 0) / w.length, median: median(w) })),
  };
}

/** Teilstriche der Anzahl: nur ganze Zahlen, höchstens sechs */
export function anzahlTicks(max: number): number[] {
  let st = 1; for (const s of [1, 2, 5, 10, 20, 50, 100]) { st = s; if (max / s <= 5) break; }
  return Array.from({ length: Math.ceil(max / st) + 1 }, (_, i) => i * st);
}

/** Jede wievielte Klassengrenze wird beschriftet, wenn `platz` Beschriftungen passen? */
export const grenzenSchritt = (klassen: number, platz: number) => Math.max(1, Math.ceil(klassen / platz));

/** Beschriftung der Achse: Name der einzigen Reihe, sonst die gemessene Größe */
export const achsenName = (m: Messreihe, groesse = ''): string => (m.reihen.length === 1 ? m.reihen[0].trim() : '') || groesse.trim() || 'Messwert';

/** Gibt es für die gewählte Diagrammart etwas zu zeichnen? */
export const zeichenbar = (m: Messreihe) => m.diagramm === 'histogramm' ? !!histogramm(m) : diagrammMoeglich(m);
