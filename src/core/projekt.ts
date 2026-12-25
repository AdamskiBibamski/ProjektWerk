/**
 * Kopfdaten eines Projekts, so weit Etappe 0 sie braucht (Name, Stufe, Vorgehen). Das vollständige Datenmodell mit
 * Projektordner (Konzept 6.1) kommt in Etappe 1.
 */
import { STUFEN, VORGEHEN, type Stufe, type Vorgehen } from './schritte';

export interface ProjektKopf {
  name: string;
  stufe: Stufe;
  vorgehen: Vorgehen;
}

export const NAME_MAX = 60;

/** Prüft die Eingabe aus „Neues Projekt“. Fehlertext sagt, was zu tun ist; sonst das bereinigte Projekt. */
export function neuesProjekt(e: { name: string; stufe: string; vorgehen: string }): { ok: true; projekt: ProjektKopf } | { ok: false; fehler: string } {
  const name = e.name.replace(/\s+/g, ' ').trim();
  if (!name) return { ok: false, fehler: 'Gib eurem Projekt einen Namen, zum Beispiel „Solarfahrzeug“.' };
  if (name.length > NAME_MAX) return { ok: false, fehler: `Der Name ist zu lang. Höchstens ${NAME_MAX} Zeichen.` };
  if (/[\\/:*?"<>|]/.test(name)) return { ok: false, fehler: 'Diese Zeichen gehen im Namen nicht: \\ / : * ? " < > |' };
  const stufe = STUFEN.find(s => s.id === e.stufe)?.id;
  const vorgehen = VORGEHEN.find(v => v.id === e.vorgehen)?.id;
  if (!stufe || !vorgehen) return { ok: false, fehler: 'Wähle Stufe und Vorgehen.' };
  return { ok: true, projekt: { name, stufe, vorgehen } };
}

/** Namensvorschlag aus dem Namen einer Vorlage: ohne Zeichen, die im Projektnamen nicht gehen (z. B. der Doppelpunkt) */
export const nameVorschlag = (vorlage: string): string =>
  `${vorlage.replace(/\s*[\\/:*?"<>|]+\s*/g, ' – ').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX - 6)} Team `;

/** Steht nach dem Vorschlag noch kein Teamname? */
export const teamnameFehlt = (name: string, vorlage: string): boolean => name.trim() === nameVorschlag(vorlage).trim();

/** Unterzeile im Kopf: „Stufe Einstieg · VDI 2222 mit Scrum“ */
export function unterzeile(p: ProjektKopf): string {
  return `Stufe ${STUFEN.find(s => s.id === p.stufe)!.name} · ${VORGEHEN.find(v => v.id === p.vorgehen)!.kurz}`;
}
