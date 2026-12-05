/**
 * Einstellungen der Oberfläche am PC (Menü): Farbschema, Größe, Bewegung. Rein und ohne Oberfläche, damit testbar.
 * Die Einstellungsdatei der Schul-IT und die Lehrkraft-Einstellungen kommen in Etappe 5.
 */

export type Farbschema = 'dunkel' | 'hell' | 'kontrast' | 'farbenblind';
export const FARBSCHEMATA: readonly { id: Farbschema; name: string }[] = [
  { id: 'dunkel', name: 'Dunkel' },
  { id: 'hell', name: 'Hell' },
  { id: 'kontrast', name: 'Hoher Kontrast (Beamer)' },
  { id: 'farbenblind', name: 'Farbenblind (Okabe-Ito)' },
];

/** Größe der Oberfläche in Prozent (getrennt von jeder späteren Zoomstufe einer Fläche) */
export const GROESSEN = [90, 100, 110, 125, 150] as const;
export type Groesse = (typeof GROESSEN)[number];

export interface Einstellungen {
  farbschema: Farbschema;
  groesse: Groesse;
  wenigBewegung: boolean;
}

export const STANDARD: Einstellungen = { farbschema: 'dunkel', groesse: 100, wenigBewegung: false };

/** Aus dem Speicher lesen; Unbekanntes und Kaputtes fällt auf den Standard zurück */
export function einstellungenLesen(text: string | null): Einstellungen {
  let v: Record<string, unknown> = {};
  try { const p = JSON.parse(text || '{}'); if (p && typeof p === 'object') v = p; } catch { /* Standard */ }
  return {
    farbschema: FARBSCHEMATA.some(f => f.id === v.farbschema) ? (v.farbschema as Farbschema) : STANDARD.farbschema,
    groesse: (GROESSEN as readonly unknown[]).includes(v.groesse) ? (v.groesse as Groesse) : STANDARD.groesse,
    wenigBewegung: typeof v.wenigBewegung === 'boolean' ? v.wenigBewegung : STANDARD.wenigBewegung,
  };
}
