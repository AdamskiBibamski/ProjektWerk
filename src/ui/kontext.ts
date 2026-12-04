/**
 * Was die Flächen der Schritte von der App brauchen. Die Flächen zeichnen nur und melden Änderungen; Rückgängig,
 * Speichern, Projektcheck und Neuzeichnen regelt app.ts an einer Stelle.
 */
import type { Projekt } from '../core/modell';
import type { Schritt, Stufe } from '../core/schritte';
import { symbolHtml, type SymbolName } from './symbole';

export type LoesungTeil = 'funktionen' | 'kasten' | 'bewertung';

export interface Kontext {
  projekt(): Projekt;
  /** Änderung mit Beschreibung für Rückgängig und Verlauf; danach wird alles neu gezeichnet. `fokus`: Feld, das danach den Fokus bekommt */
  aendern(was: string, fn: (p: Projekt) => void, fokus?: string): void;
  /** ausgewählter Eintrag (Anforderung, Variante …) für den Reiter „Eigenschaften“ */
  auswahl(): string | null;
  waehlen(id: string | null): void;
  stufe(): Stufe;
  /** Lernmodus mit sichtbaren Beispielen (Stufe Einstieg) */
  lern(): boolean;
  person(): string;
  meldung(text: string): void;
  /** Teil der Fläche im aktuellen Schritt (② liste/backlog, ③ funktionen/kasten/bewertung, ④ board/tagebuch, ⑤ testplan/review/retro/produkt) */
  teil(): string;
  teilWaehlen(t: string): void;
  /** Sprint, der in ④ und ⑤ gezeigt wird; null = der laufende bzw. letzte */
  sprintAnsicht(): string | null;
  sprintAnsichtWaehlen(id: string | null): void;
  /** heutiges Datum JJJJ-MM-TT */
  heute(): string;
  /** in einen anderen Schritt wechseln, optional mit Teil und Auswahl */
  springen(schritt: Schritt, teil?: string, auswahl?: string | null): void;
  /** rechte Leiste mit den Eigenschaften der Auswahl aufklappen */
  eigenschaftenZeigen(): void;
  /** Variante, für die im morphologischen Kasten gewählt wird */
  variante(): string | null;
  varianteWaehlen(id: string | null): void;
}

/** Hinweis aus der Vorlage für gesperrte Felder */
export const GESPERRT = 'Aus der Vorlage eurer Lehrkraft: nur sie ändert das.';

/** Symbol je Teil der Fläche */
const TEIL_SYMBOL: Record<string, SymbolName> = {
  liste: 'anforderungen', backlog: 'backlog', funktionen: 'funktion', kasten: 'kasten', bewertung: 'bewertung',
  board: 'umsetzung', tagebuch: 'tagebuch', testplan: 'pruefen', review: 'vorfuehren', retro: 'rueckblick', produkt: 'produkt',
};

/** Teilreiter oben auf der Fläche: Symbol und Name, der aktive mit Petrol-Strich */
export function teilreiter(f: { knopf(k: string, inhalt: string, fn: () => void, o?: { klasse?: string; gedrueckt?: boolean }): string }, k: Kontext, teile: readonly (readonly [string, string])[], label: string): string {
  const t = k.teil();
  return `<div class="teilreiter" role="tablist" aria-label="${label}">${teile.map(([id, name]) =>
    f.knopf(`teil-${id}`, `${TEIL_SYMBOL[id] ? symbolHtml(TEIL_SYMBOL[id], 15) : ''}<span>${name}</span>`, () => k.teilWaehlen(id), { klasse: 'teil' + (id === t ? ' aktiv' : ''), gedrueckt: id === t })).join('')}</div>`;
}
