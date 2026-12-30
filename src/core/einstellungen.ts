/**
 * Einstellungen der Oberfläche am PC (Menü › Einstellungen): Farbschema, Größe, Bewegung. Rein und ohne Oberfläche,
 * damit testbar.
 */

export type Farbschema = 'dunkel' | 'hell' | 'kontrast' | 'farbenblind';
export const FARBSCHEMATA: readonly { id: Farbschema; name: string }[] = [
  { id: 'dunkel', name: 'Dunkel' },
  { id: 'hell', name: 'Hell' },
  { id: 'kontrast', name: 'Hoher Kontrast' },
  { id: 'farbenblind', name: 'Farbenblind' },
];

/** Größe der Oberfläche in Prozent (getrennt von jeder späteren Zoomstufe einer Fläche) */
export const GROESSEN = [80, 90, 100, 110, 125, 150] as const;
export type Groesse = (typeof GROESSEN)[number];

export interface Einstellungen {
  farbschema: Farbschema;
  groesse: Groesse;
  wenigBewegung: boolean;
}

export const STANDARD: Einstellungen = { farbschema: 'dunkel', groesse: 100, wenigBewegung: false };

/** Gemerkte Größe, die es nicht (mehr) gibt, fällt auf die nächstliegende Stufe */
const naechsteGroesse = (v: unknown): Groesse => typeof v !== 'number' || !Number.isFinite(v) ? STANDARD.groesse
  : GROESSEN.reduce<Groesse>((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a, GROESSEN[0]);

/** Aus dem Speicher lesen; Unbekanntes und Kaputtes fällt auf den Standard zurück */
export function einstellungenLesen(text: string | null): Einstellungen {
  let v: Record<string, unknown> = {};
  try { const p = JSON.parse(text || '{}'); if (p && typeof p === 'object') v = p; } catch { /* Standard */ }
  return {
    farbschema: FARBSCHEMATA.some(f => f.id === v.farbschema) ? (v.farbschema as Farbschema) : STANDARD.farbschema,
    groesse: naechsteGroesse(v.groesse),
    wenigBewegung: typeof v.wenigBewegung === 'boolean' ? v.wenigBewegung : STANDARD.wenigBewegung,
  };
}
