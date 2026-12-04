/**
 * Was die Flächen der Schritte von der App brauchen. Die Flächen zeichnen nur und melden Änderungen; Rückgängig,
 * Speichern, Projektcheck und Neuzeichnen regelt app.ts an einer Stelle.
 */
import type { Projekt } from '../core/modell';
import type { Stufe } from '../core/schritte';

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
  teil(): LoesungTeil;
  teilWaehlen(t: LoesungTeil): void;
  /** Variante, für die im morphologischen Kasten gewählt wird */
  variante(): string | null;
  varianteWaehlen(id: string | null): void;
}

/** Hinweis aus der Vorlage für gesperrte Felder */
export const GESPERRT = 'Aus der Vorlage eurer Lehrkraft: nur sie ändert das.';
