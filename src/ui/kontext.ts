/**
 * Was die Flächen der Schritte von der App brauchen. Die Flächen zeichnen nur und melden Änderungen; Rückgängig,
 * Speichern, Projektcheck und Neuzeichnen regelt app.ts an einer Stelle.
 */
import { esc } from '../core/text';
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
  /** Prüfungsmodus der Lehrkraft: keine Beispiele, keine Heftverweise */
  pruefung(): boolean;
  person(): string;
  meldung(text: string): void;
  /** Teil der Fläche im aktuellen Schritt (zum Beispiel Planen: sprint/backlog, Durchführung: board/tagebuch, Sprint-Ende: review/retro) */
  teil(): string;
  teilWaehlen(t: string): void;
  /** Sprint, der in Durchführung und Sprint-Ende gezeigt wird; null = der laufende bzw. letzte */
  sprintAnsicht(): string | null;
  sprintAnsichtWaehlen(id: string | null): void;
  /** heutiges Datum JJJJ-MM-TT */
  heute(): string;
  /** Präsentation vorbereiten und zeigen (wie F5) */
  praesentation(): void;
  /** in einen anderen Schritt wechseln, optional mit Teil und Auswahl */
  springen(schritt: Schritt, teil?: string, auswahl?: string | null): void;
  /** rechte Leiste mit den Eigenschaften der Auswahl aufklappen */
  eigenschaftenZeigen(): void;
  /** Variante, für die im morphologischen Kasten gewählt wird */
  variante(): string | null;
  varianteWaehlen(id: string | null): void;
  /** wer hat diesen Eintrag (K-003, A-001 …) wann geändert, neueste zuerst; `wer` ist schon der Name im Team */
  verlaufZu(id: string): { zeit: string; wer: string; was: string }[];
  /** Rückmeldungen der Lehrkraft, die an diesem PC schon gelesen sind */
  gelesen(): ReadonlySet<string>;
  gelesenMerken(ids: readonly string[]): void;
  /** Datei aus „anhaenge“ mit dem zuständigen Programm öffnen (im Browser: herunterladen) */
  dateiOeffnen(datei: string): void;
  /** Inhalt einer angehängten Datei als Text */
  dateiText(datei: string): Promise<string>;
}

/** Abschnitt „Verlauf“ in den Eigenschaften eines Eintrags */
export function verlaufAbschnitt(e: readonly { zeit: string; wer: string; was: string }[]): string {
  if (!e.length) return '';
  const wann = (iso: string) => { const d = new Date(iso); return isNaN(+d) ? '' : `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}. ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const zeilen = e.slice(0, 12).map(x => `<li><span class="mono">${wann(x.zeit)}</span><span><b>${esc(x.wer)}</b> ${esc(x.was)}</span></li>`).join('');
  return `<div class="feld"><span>Verlauf</span><ol class="verlaufsliste team lang">${zeilen}</ol>${e.length > 12 ? `<p class="leer-text klein">und ${e.length - 12} ältere Änderungen</p>` : ''}</div>`;
}

/** Hinweis aus der Vorlage für gesperrte Felder */
export const GESPERRT = 'Aus der Vorlage eurer Lehrkraft: nur sie ändert das.';

/** Symbol je Teil der Fläche */
const TEIL_SYMBOL: Record<string, SymbolName> = {
  liste: 'anforderungen', backlog: 'backlog', funktionen: 'funktion', kasten: 'kasten', bewertung: 'bewertung',
  sprint: 'planen', board: 'umsetzung', tagebuch: 'tagebuch', praesentation: 'praesentation', testplan: 'pruefen', review: 'vorfuehren', retro: 'rueckblick', produkt: 'produkt',
  frage: 'versuch', auswerten: 'tabelle',
  vorschau: 'doku', ergaenzen: 'kapitel', reflexion: 'reflexion',
};

/** Teilreiter oben auf der Fläche: Symbol und Name, der aktive mit Petrol-Strich */
export function teilreiter(f: { knopf(k: string, inhalt: string, fn: () => void, o?: { klasse?: string; gedrueckt?: boolean }): string }, k: Kontext, teile: readonly (readonly [string, string])[], label: string): string {
  const t = teile.some(x => x[0] === k.teil()) ? k.teil() : teile[0]?.[0];
  return `<div class="teilreiter" role="tablist" aria-label="${label}">${teile.map(([id, name]) =>
    f.knopf(`teil-${id}`, `${TEIL_SYMBOL[id] ? symbolHtml(TEIL_SYMBOL[id], 15) : ''}<span>${name}</span>`, () => k.teilWaehlen(id), { klasse: 'teil' + (id === t ? ' aktiv' : ''), gedrueckt: id === t })).join('')}</div>`;
}
