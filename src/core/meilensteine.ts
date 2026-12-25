/**
 * Meilensteine (Konzept 4, 5.8): Häkchen aus dem Stand des Projekts, Freigabe durch die Lehrkraft (zum Beispiel
 * „Lösung festgelegt“), fällig und überfällig. Daraus auch die Phase und der Stand für die Klassenübersicht.
 * Rein, damit testbar.
 */
import { ausgewertet, frageFertig, gemessen, planFertig } from './forschung';
import type { Projekt, Termin } from './modell';

/** Woran ein Meilenstein als erreicht gilt; `sprint-N`: der N-te Sprint ist abgeschlossen */
export const MEILENSTEIN_PRUEFUNGEN = ['anforderungen', 'backlog', 'loesung', 'umsetzung', 'probe', 'sprint-1', 'sprint-2', 'sprint-3', 'sprint-4', 'tests', 'produkt', 'reflexion', 'abgabe', 'frage', 'plan', 'gemessen', 'ausgewertet'] as const;
export type MeilensteinPruefung = typeof MEILENSTEIN_PRUEFUNGEN[number];

export const PRUEFUNG_NAME: Record<MeilensteinPruefung, string> = {
  anforderungen: 'Anforderungsliste vollständig', backlog: 'Anforderungen und Backlog angelegt', loesung: 'Lösung festgelegt',
  umsetzung: 'erstes Arbeitspaket erledigt', probe: 'erster Test mit Ergebnis', 'sprint-1': 'Sprint 1 abgeschlossen', 'sprint-2': 'Sprint 2 abgeschlossen',
  'sprint-3': 'Sprint 3 abgeschlossen', 'sprint-4': 'Sprint 4 abgeschlossen', tests: 'alle Festforderungen getestet',
  produkt: 'Produkt bewertet', reflexion: 'Reflexion von allen geschrieben', abgabe: 'Dokumentation abgegeben',
  frage: 'Frage und begründete Hypothese', plan: 'Versuchsplan vollständig', gemessen: 'alle geplanten Messwerte eingetragen', ausgewertet: 'Auswertung mit Fehlerbetrachtung',
};

const offen = (w: string) => /…|\.\.\./.test(w);

/** Ist die Bedingung erfüllt? */
export function pruefungErfuellt(p: Projekt, pr: MeilensteinPruefung): boolean {
  const fest = p.anforderungen.filter(a => a.art === 'F');
  switch (pr) {
    case 'anforderungen': return fest.length > 0 && p.anforderungen.every(a => a.text.trim() && a.pruefkriterium.trim() && !offen(a.wert));
    case 'backlog': return p.anforderungen.length > 0 && (p.vorgehen === 'vdi' ? p.karten.length > 0 : p.backlog.length >= 3);
    case 'loesung': return p.vorgehen === 'scrum' ? p.backlog.length > 0 : !!p.loesung.gewaehlt && !!p.loesung.begruendung.trim();
    case 'umsetzung': return p.karten.some(k => k.spalte === 'erledigt');
    case 'probe': return p.tests.some(t => !!t.ergebnis && p.anforderungen.some(a => a.id === t.anforderung));
    case 'tests': return fest.length > 0 && fest.every(a => p.tests.some(t => t.anforderung === a.id && !!t.ergebnis));
    case 'produkt': return Object.keys(p.produkt.punkte).length > 0;
    case 'reflexion': return p.team.length > 0 && p.team.every(m => p.reflexionen.some(r => r.person === m.id && r.produkt.trim() && r.prozess.trim()));
    case 'abgabe': return !!p.doku.abgegeben;
    case 'frage': return frageFertig(p.forschung);
    case 'plan': return planFertig(p.forschung);
    case 'gemessen': return gemessen(p.forschung);
    case 'ausgewertet': return ausgewertet(p.forschung);
    default: {
      const n = Number(pr.slice(7));
      return p.sprints.filter(s => s.status === 'fertig').length >= n;
    }
  }
}

export interface MeilensteinStand {
  termin: Termin;
  /** null: ohne Bedingung (nur Datum) */
  erreicht: boolean | null;
  /** braucht eine Freigabe und hat sie (noch) nicht */
  wartetAufFreigabe: boolean;
  freigegeben: boolean;
  /** Datum vorbei und nicht erreicht oder nicht freigegeben */
  ueberfaellig: boolean;
  /** fertig im Sinn des Vorlagenfensters: erreicht und, falls nötig, freigegeben */
  fertig: boolean;
}

export function meilensteinStand(p: Projekt, t: Termin, heute: string): MeilensteinStand {
  const erreicht = t.art === 'abgabe' ? !!p.doku.abgegeben : t.pruefung ? pruefungErfuellt(p, t.pruefung as MeilensteinPruefung) : null;
  const freigegeben = !!t.freigegeben;
  const fertig = t.freigabe ? freigegeben : erreicht === true;
  const ueberfaellig = !!heute && !!t.datum && t.datum < heute && !fertig && (erreicht !== null || !!t.freigabe);
  return { termin: t, erreicht, wartetAufFreigabe: !!t.freigabe && !freigegeben, freigegeben, ueberfaellig, fertig };
}

/** Meilensteine und Abgabe in zeitlicher Reihenfolge, mit Stand */
export function meilensteine(p: Projekt, heute: string): MeilensteinStand[] {
  return p.termine.filter(t => t.art === 'meilenstein' || t.art === 'abgabe')
    .sort((a, b) => (a.datum || '9999').localeCompare(b.datum || '9999'))
    .map(t => meilensteinStand(p, t, heute));
}

/** Phase am Tag `heute`: letzte Phase mit Beginn vor oder an `heute` (aus den Terminen der Vorlage) */
export function aktuellePhase(p: Projekt, heute: string): string {
  if (!p.vorlage?.phasen.length) return '';
  const beginn = p.termine.find(t => t.art === 'beginn')?.datum;
  const starts = [{ name: p.vorlage.phasen[0].name, datum: beginn || '' }, ...p.termine.filter(t => t.art === 'phase').map(t => ({ name: t.titel.replace(/^Phase\s+/, ''), datum: t.datum }))];
  let name = '';
  for (const s of starts) if (!s.datum || s.datum <= heute) name = s.name;
  return name;
}
