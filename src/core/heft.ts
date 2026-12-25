/**
 * Heftseiten zur Phase und zum Sprint (Auftrag P7) und die Phase, zu der ein Sprint gehört. Die Seiten stehen an den
 * Phasen der Vorlage; fehlen sie dort, hilft der Meilenstein „Sprint N abgeschlossen“. Rein, damit testbar.
 */
import { nummer, phasen, type Projekt, type Sprint } from './modell';
import { aktuellePhase } from './meilensteine';

/** Phase für Sprint `nr`: eine Phase „Sprint 2: …“ gehört zu Sprint 2, sonst entscheidet der Terminplan. Ohne Phasen: leer */
export function phaseFuerSprint(p: Projekt, nr: number, heute: string): string {
  const liste = phasen(p);
  return liste.find(x => new RegExp(`^Sprint\\s*${nr}(?!\\d)`, 'i').test(x)) ?? (aktuellePhase(p, heute) || liste[0] || '');
}

/** Phase der Vorlage zu einem Sprint; im reinen Scrum ohne Phasenfeld zählt die Reihenfolge (Sprint 2 = zweite Phase) */
export const sprintPhase = (p: Projekt, nr: number, phase: string): string =>
  p.vorgehen === 'scrum' ? p.vorlage?.phasen[nr - 1]?.name ?? '' : phase;

const heftDerPhase = (p: Projekt, name: string): string => name ? p.vorlage?.phasen.find(x => x.name === name)?.heft ?? '' : '';

/** Heftseiten für Sprint `nr` in der Phase `phase`, zum Beispiel „S. 24–36“; leer = keine bekannt */
export const heftFuerSprint = (p: Projekt, nr: number, phase: string): string =>
  heftDerPhase(p, sprintPhase(p, nr, phase)) || p.termine.find(t => t.pruefung === `sprint-${nr}`)?.heft || '';
export const sprintHeft = (p: Projekt, s: Sprint): string => heftFuerSprint(p, nummer(s.id), s.phase);

/** Heftseiten der Phase, die nach dem Terminplan gerade dran ist (Vorgehen ohne Sprints) */
export const phasenHeft = (p: Projekt, heute: string): { phase: string; heft: string } => {
  const phase = aktuellePhase(p, heute); return { phase, heft: heftDerPhase(p, phase) };
};

/** „S. 24–36“ → „Heft S. 24–36“ */
export const heftText = (h: string): string => /heft/i.test(h) ? h : `Heft ${h}`;
