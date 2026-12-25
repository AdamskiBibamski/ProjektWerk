/**
 * Werkzeuge je Schritt (Konzept Abschnitt 4, Spalte „Werkzeuge“). Was erst mit einer späteren Etappe kommt, steht
 * gesperrt mit Hinweis da; was im gewählten Vorgehen nicht vorkommt, ist ausgeblendet (nicht ausgegraut).
 */
import { begriff } from '../core/begriffe';
import { mitBacklog, mitSprints, type Schritt, type Stufe, type Vorgehen } from '../core/schritte';
import { programmNamen } from '../core/werkdateien';
import type { SymbolName } from './symbole';

export type WerkzeugId =
  | 'person' | 'termin'
  | 'anforderung' | 'backlog' | 'sortieren' | 'eintrag' | 'stundenabschluss'
  | 'funktion' | 'variante' | 'kriterium' | 'wunsch'
  | 'karte' | 'versuch' | 'standup' | 'foto' | 'anhang'
  | 'test' | 'review' | 'retro'
  | 'quelle' | 'aufbau' | 'messreihe'
  | 'kapitel' | 'deckblatt' | 'plan' | 'reflexion' | 'pdf' | 'praesentation';

export interface Werkzeug { id: WerkzeugId; symbol: SymbolName; name: string; taste?: string; spaeter?: string }

export function werkzeugeImSchritt(s: Schritt, stufe: Stufe, vorgehen: Vorgehen = 'kombiniert'): Werkzeug[] {
  const scrum = mitSprints(vorgehen);
  if (vorgehen === 'forschen') {
    if (s === 'anforderungen') return [{ id: 'quelle', symbol: 'kapitel', name: 'Quelle hinzufügen' }];
    if (s === 'loesung') return [{ id: 'aufbau', symbol: 'foto', name: 'Skizze oder Foto vom Aufbau' }, { id: 'messreihe', symbol: 'messen', name: 'Zur Messreihe' }];
    if (s === 'pruefen') return [{ id: 'messreihe', symbol: 'messen', name: 'Messwerte eintragen' }, { id: 'praesentation', symbol: 'praesentation', name: 'Präsentation', taste: 'P' }, { id: 'reflexion', symbol: 'reflexion', name: 'Reflexion schreiben', taste: 'R' }];
  }
  switch (s) {
    case 'auftrag': return [{ id: 'person', symbol: 'personNeu', name: 'Person ins Team' }, { id: 'termin', symbol: 'termin', name: 'Termin hinzufügen' }];
    case 'anforderungen': return [
      { id: 'anforderung', symbol: 'plus', name: 'Neue Anforderung', taste: 'A' },
      { id: 'sortieren', symbol: 'sortieren', name: 'Sortieren: Festforderungen zuerst' },
      ...(mitBacklog(vorgehen) ? [{ id: 'backlog' as const, symbol: 'backlog' as const, name: 'In den ' + begriff('backlog', stufe) + ' übernehmen'}] : []),
    ];
    case 'loesung': return [
      { id: 'funktion', symbol: 'funktion', name: 'Funktion hinzufügen', taste: 'F' },
      { id: 'variante', symbol: 'variante', name: 'Variante hinzufügen', taste: 'V' },
      { id: 'kriterium', symbol: 'bewertung', name: 'Kriterium hinzufügen' },
      { id: 'wunsch', symbol: 'uebernehmen', name: 'Kriterien aus Wunschforderungen übernehmen' },
    ];
    case 'planen': return [
      { id: 'eintrag', symbol: 'plus', name: 'Neuer Eintrag im ' + begriff('backlog', stufe) },
    ];
    case 'sprintende': return [
      { id: 'review', symbol: 'vorfuehren', name: begriff('review', stufe) },
      { id: 'retro', symbol: 'rueckblick', name: begriff('retro', stufe) },
    ];
    case 'umsetzung': return [
      { id: 'karte', symbol: 'plus', name: 'Neues Arbeitspaket', taste: 'N'},
      { id: 'versuch', symbol: 'versuch', name: 'Neuer Versuch (Forschungsfrage, Messreihe, Auswertung)' },
      ...(scrum ? [{ id: 'standup' as const, symbol: 'stundenbeginn' as const, name: 'Stundenbeginn: ' + begriff('standup', stufe)}] : []),
      { id: 'stundenabschluss', symbol: 'stundenende', name: 'Stundenabschluss' },
      { id: 'foto', symbol: 'foto', name: 'Foto'},
      { id: 'anhang', symbol: 'anhang', name: `Datei aus ${programmNamen('oder')} anhängen` },
    ];
    case 'pruefen': return [
      { id: 'test', symbol: 'check', name: 'Test eintragen', taste: 'T'},
      { id: 'praesentation', symbol: 'praesentation', name: 'Präsentation', taste: 'P' },
      { id: 'reflexion', symbol: 'reflexion', name: 'Reflexion schreiben', taste: 'R' },
    ];
    case 'doku': return [
      { id: 'kapitel', symbol: 'kapitel', name: 'Kapitel an und aus' },
      { id: 'deckblatt', symbol: 'vorlage', name: 'Deckblatt' },
      { id: 'plan', symbol: 'foto', name: 'Zeichnung oder Plan hinzufügen' },
      { id: 'pdf', symbol: 'speichern', name: 'PDF speichern' },
    ];
  }
}
