/**
 * Werkzeuge je Schritt (Konzept Abschnitt 4, Spalte „Werkzeuge“). In Etappe 0 stehen sie gesperrt da, damit Aufbau und
 * Platz bei 1024 × 640 geprüft werden können; die Funktionen kommen mit den Etappen 1 und 2.
 */
import { begriff } from '../core/begriffe';
import type { Schritt, Stufe } from '../core/schritte';
import type { SymbolName } from './symbole';

export interface Werkzeug { symbol: SymbolName; name: string; taste?: string }

export function werkzeugeImSchritt(s: Schritt, stufe: Stufe): Werkzeug[] {
  switch (s) {
    case 'auftrag': return [{ symbol: 'personNeu', name: 'Person ins Team' }, { symbol: 'termin', name: 'Termin' }];
    case 'anforderungen': return [{ symbol: 'plus', name: 'Neue Anforderung', taste: 'A' }, { symbol: 'backlog', name: 'In den ' + begriff('backlog', stufe) + ' übernehmen' }, { symbol: 'sortieren', name: 'Sortieren' }];
    case 'loesung': return [{ symbol: 'funktion', name: 'Funktion' }, { symbol: 'kasten', name: 'Teillösung im morphologischen Kasten' }, { symbol: 'bewertung', name: 'Bewertungsmatrix' }];
    case 'umsetzung': return [{ symbol: 'plus', name: 'Neues Arbeitspaket', taste: 'N' }, { symbol: 'standup', name: begriff('standup', stufe) }, { symbol: 'foto', name: 'Foto' }, { symbol: 'anhang', name: 'Datei anhängen (zum Beispiel aus Maßwerk)' }];
    case 'pruefen': return [{ symbol: 'check', name: 'Test eintragen', taste: 'T' }, { symbol: 'vorfuehren', name: begriff('review', stufe) }, { symbol: 'rueckblick', name: begriff('retro', stufe) }];
    case 'doku': return [{ symbol: 'kapitel', name: 'Kapitel' }, { symbol: 'vorlage', name: 'Deckblatt' }, { symbol: 'reflexion', name: 'Reflexion' }];
  }
}
