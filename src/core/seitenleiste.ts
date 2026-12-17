/**
 * Rechte Leiste mit Reitern, nach dem Muster von Maßwerk (src/core/seitenleiste.ts, Bedienkonzept „Orte und
 * Zuständigkeiten“): eine einklappbare Leiste, Zustand je Schritt gemerkt, Hilfe nur zum Nachschlagen.
 * Rein und ohne Oberfläche, damit testbar.
 */
import { SCHRITTE, type Schritt } from './schritte';

export type ReiterId = 'auswahl' | 'verlauf' | 'check' | 'hilfe';

export const REITER_NAME: Record<ReiterId, string> = {
  auswahl: 'Eigenschaften', verlauf: 'Verlauf', check: 'Projektcheck', hilfe: 'Hilfe',
};
export const REITER_TITEL: Record<ReiterId, string> = {
  auswahl: 'Eigenschaften der Auswahl',
  verlauf: 'Wer hat wann was geändert',
  check: 'Projektcheck: was fehlt, was nicht passt',
  hilfe: 'Hilfe zum Nachschlagen',
};

/** Reiter je Schritt, in der Reihenfolge der Leiste. In Etappe 0 überall gleich; spätere Schritte bekommen eigene. */
export const REITER_JE_SCHRITT: Record<Schritt, readonly ReiterId[]> = {
  auftrag: ['auswahl', 'verlauf', 'check'],
  anforderungen: ['auswahl', 'verlauf', 'check'],
  loesung: ['auswahl', 'verlauf', 'check'],
  planen: ['auswahl', 'verlauf', 'check'],
  sprintende: ['auswahl', 'verlauf', 'check'],
  umsetzung: ['auswahl', 'verlauf', 'check'],
  pruefen: ['auswahl', 'verlauf', 'check'],
  doku: ['auswahl', 'verlauf', 'check'],
};

/** Reiter im Schritt; die Hilfe hängt hinten an, wenn sie aufgerufen ist */
export function reiterImSchritt(s: Schritt, opt: { hilfe: boolean }): ReiterId[] {
  const r = [...REITER_JE_SCHRITT[s]];
  return opt.hilfe ? [...r, 'hilfe'] : r;
}

export interface LeistenZustand { offen?: boolean; reiter?: ReiterId }
export type LeistenMerk = Partial<Record<Schritt, LeistenZustand>>;

/** Fensterbreite, ab der die Leiste ohne gemerkten Wunsch offen ist (wie Maßwerk) */
export const BREIT_AB = 1280;

/**
 * Zustand beim Betreten eines Schritts: gemerkter Wunsch, sonst ab 1280 px offen und darunter zu, damit die Fläche
 * bei 1024 × 640 bedienbar bleibt. Reiter: der gemerkte, wenn es ihn gibt, sonst der erste.
 */
export function zustandBeimBetreten(merk: LeistenMerk, s: Schritt, reiter: readonly ReiterId[], opt: { breit: boolean }): { offen: boolean; reiter: ReiterId | null } {
  const m = merk[s] || {};
  const offen = typeof m.offen === 'boolean' ? m.offen : opt.breit;
  const ohneHilfe: ReiterId[] = reiter.filter(r => r !== 'hilfe');
  const gemerkt = m.reiter;
  const wahl = gemerkt && ohneHilfe.includes(gemerkt) ? gemerkt : ohneHilfe[0] || null;
  return { offen, reiter: wahl };
}

/** Wunsch merken (neues Objekt). Die Hilfe wird nie gemerkt. */
export function zustandMerken(merk: LeistenMerk, s: Schritt, z: LeistenZustand): LeistenMerk {
  const alt = merk[s] || {};
  const neu: LeistenZustand = { ...alt, ...(z.offen !== undefined ? { offen: z.offen } : {}), ...(z.reiter && z.reiter !== 'hilfe' ? { reiter: z.reiter } : {}) };
  return { ...merk, [s]: neu };
}

/** Gemerkten Zustand aus dem Speicher lesen; Unbrauchbares fällt weg */
export function merkLesen(text: string | null): LeistenMerk {
  try {
    const v = JSON.parse(text || '{}');
    if (!v || typeof v !== 'object') return {};
    const out: LeistenMerk = {};
    for (const { id: s } of SCHRITTE) {
      const z = v[s]; if (!z || typeof z !== 'object') continue;
      const e: LeistenZustand = {};
      if (typeof z.offen === 'boolean') e.offen = z.offen;
      if (typeof z.reiter === 'string' && (REITER_JE_SCHRITT[s] as readonly string[]).includes(z.reiter)) e.reiter = z.reiter as ReiterId;
      out[s] = e;
    }
    return out;
  } catch { return {}; }
}
