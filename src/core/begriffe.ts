/**
 * Scrum-Begriffe zweisprachig (Konzept 4.1, Entscheidung „Scrum ab Klasse 8“): In der Stufe Einstieg steht das deutsche
 * Wort in Klammern daneben, ab Fortgeschritten nur noch im Tooltip.
 */
import type { Stufe } from './schritte';

export type Begriff = 'sprint' | 'backlog' | 'standup' | 'review' | 'retro' | 'scrumMaster' | 'productOwner';

export const BEGRIFFE: Record<Begriff, { wort: string; deutsch: string }> = {
  sprint: { wort: 'Sprint', deutsch: 'Arbeitsabschnitt' },
  backlog: { wort: 'Backlog', deutsch: 'Aufgabenliste' },
  standup: { wort: 'Stand-up', deutsch: 'Kurzbesprechung' },
  review: { wort: 'Review', deutsch: 'Vorführen' },
  retro: { wort: 'Retro', deutsch: 'Rückblick' },
  scrumMaster: { wort: 'Scrum Master', deutsch: 'Teamleitung' },
  productOwner: { wort: 'Product Owner', deutsch: 'Auftraggeberin oder Auftraggeber' },
};

/** Text in der Oberfläche: Einstieg „Sprint (Arbeitsabschnitt)“, sonst „Sprint“ */
export function begriff(b: Begriff, stufe: Stufe): string {
  const e = BEGRIFFE[b];
  return stufe === 'einstieg' ? `${e.wort} (${e.deutsch})` : e.wort;
}

/** Tooltip: ab Fortgeschritten das deutsche Wort, im Einstieg nichts (steht schon da) */
export function begriffTipp(b: Begriff, stufe: Stufe): string {
  return stufe === 'einstieg' ? '' : BEGRIFFE[b].deutsch;
}
