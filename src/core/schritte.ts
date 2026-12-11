/**
 * Die sechs Schritte der Schrittleiste (Konzept Abschnitt 4). Die Leiste links ist das Vorgehensmodell: Nummern bleiben
 * in allen Einstellungen gleich, auch wenn ein Schritt ausgeblendet ist (wie Maßwerk bei `dreiD: aus`).
 * Rein und ohne Oberfläche, damit testbar.
 */

export type Schritt = 'auftrag' | 'anforderungen' | 'loesung' | 'umsetzung' | 'pruefen' | 'doku';

/** Vorgehensmodell: VDI 2222 mit Scrum-Grundzügen (Standard), nur VDI 2222, nur Scrum (Konzept 1.2), Forschungsvorhaben (BP 3.2.1 (4)) */
export type Vorgehen = 'kombiniert' | 'vdi' | 'scrum' | 'forschen';

/** Stufe der Oberfläche (Konzept 4.1): Einstieg Kl. 8, Fortgeschritten Kl. 9–10, Profi Kl. 11 */
export type Stufe = 'einstieg' | 'fortgeschritten' | 'profi';

export interface SchrittInfo {
  id: Schritt;
  nr: number;
  /** Name in der Leiste (kurz) */
  name: string;
  /** Tooltip: wozu der Schritt da ist, mit Phase nach VDI 2222 */
  titel: string;
  /** Hauptaktion des Schritts (genau eine Petrol-Aktion im Kopf der Fläche), null = keine */
  hauptaktion: string | null;
  /** Was hier entsteht, für den leeren Zustand */
  inhalt: string;
}

export const SCHRITTE: readonly SchrittInfo[] = [
  { id: 'auftrag', nr: 1, name: 'Auftrag', titel: 'Auftrag: Thema, Ziel, Team und Termine (VDI 2222: Planen)', hauptaktion: null,
    inhalt: 'Hier steht euer Projektsteckbrief: Thema, Ziel, für wen, Team mit Rollen und Stärken, Termine.' },
  { id: 'anforderungen', nr: 2, name: 'Anforderungen', titel: 'Anforderungen: Was muss euer Produkt können? (VDI 2222: Planen, Anforderungsliste)', hauptaktion: 'Neue Anforderung',
    inhalt: 'Hier entsteht eure Anforderungsliste mit Fest- und Wunschforderungen, Werten und Prüfkriterien.' },
  { id: 'loesung', nr: 3, name: 'Lösungsideen', titel: 'Lösungsideen: Funktionen, morphologischer Kasten, Bewertung (VDI 2222: Konzipieren)', hauptaktion: 'Lösung festlegen',
    inhalt: 'Hier sammelt ihr Teillösungen im morphologischen Kasten und wählt mit der Bewertungsmatrix eure Lösung.' },
  { id: 'umsetzung', nr: 4, name: 'Umsetzung', titel: 'Umsetzung: Sprints, Board, Stand-up (VDI 2222: Entwerfen und Ausarbeiten)', hauptaktion: 'Sprint starten',
    inhalt: 'Hier plant ihr Sprints und arbeitet am Board mit euren Arbeitspaketen.' },
  { id: 'pruefen', nr: 5, name: 'Prüfen', titel: 'Prüfen: Tests gegen die Anforderungen, Vorführen, Rückblick', hauptaktion: 'Test eintragen',
    inhalt: 'Hier prüft ihr euer Produkt gegen die Anforderungen und haltet Vorführen und Rückblick fest.' },
  { id: 'doku', nr: 6, name: 'Dokumentation', titel: 'Dokumentation: alles für die Abgabe als PDF', hauptaktion: 'PDF speichern',
    inhalt: 'Hier entsteht aus eurer Arbeit die Projektdokumentation als PDF.' },
];

export const schrittInfo = (id: Schritt): SchrittInfo => SCHRITTE.find(s => s.id === id)!;

/** Forschungsvorhaben: ②, ③, ④, ⑤ und ⑥ heißen nach dem Forschungskreis; Board und Tagebuch ohne Sprints */
const FORSCHEN: Partial<Record<Schritt, Pick<SchrittInfo, 'name' | 'titel' | 'hauptaktion' | 'inhalt'>>> = {
  anforderungen: { name: 'Frage', titel: 'Frage: Beobachtung, Forschungsfrage, Hypothese und Vorwissen (Forschungskreis)', hauptaktion: null,
    inhalt: 'Hier stehen eure Forschungsfrage, eure Hypothese mit Begründung und was ihr schon wisst, mit Quellen.' },
  loesung: { name: 'Versuchsplan', titel: 'Versuchsplan: Variablen, Messplan, Aufbau, Material und Sicherheit (Forschungskreis)', hauptaktion: null,
    inhalt: 'Hier plant ihr den Versuch: Was verändert ihr, was messt ihr, was haltet ihr gleich, wie oft wiederholt ihr?' },
  umsetzung: { name: 'Durchführung', titel: 'Durchführung: Board und Tagebuch, Messen (Forschungskreis)', hauptaktion: 'Neues Arbeitspaket',
    inhalt: 'Hier arbeitet ihr am Board: Aufbauen, Vorversuch, Messen. Das Tagebuch hält fest, was ihr jede Stunde gemacht habt.' },
  pruefen: { name: 'Auswerten', titel: 'Auswerten: Messwerte, Kennwerte, Hypothese bewerten, Fehler und Gütekriterien; Vorführen, Rückblick', hauptaktion: null,
    inhalt: 'Hier tragt ihr die Messwerte ein, wertet sie aus und bewertet eure Hypothese.' },
  doku: { name: 'Bericht', titel: 'Forschungsbericht: alles für die Abgabe als PDF', hauptaktion: 'PDF speichern',
    inhalt: 'Hier entsteht aus eurer Arbeit der Forschungsbericht als PDF.' },
};

/** Schritt mit Namen und Erklärung passend zum Vorgehen */
export function schrittIm(id: Schritt, vorgehen: Vorgehen): SchrittInfo {
  const s = schrittInfo(id); return vorgehen === 'forschen' && FORSCHEN[id] ? { ...s, ...FORSCHEN[id] } : s;
}

/** Arbeitet das Vorgehen mit Sprints, Board-Sprintleiste, Stand-up, Vorführen und Rückblick? */
export const mitSprints = (v: Vorgehen): boolean => v === 'kombiniert' || v === 'scrum';
/** Gibt es einen Backlog (Einträge, die später Arbeitspakete werden)? Auch im Forschungsvorhaben, dort ohne Sprints */
export const mitBacklog = (v: Vorgehen): boolean => v !== 'vdi';
/** Gibt es Anforderungen, Lösungsideen, Tests und Produktbewertung (Produktentwicklung)? */
export const mitProdukt = (v: Vorgehen): boolean => v !== 'forschen';

/** Ist der Schritt im Vorgehensmodell sichtbar? Reines Scrum kennt keine Lösungsideen nach VDI. */
export function schrittSichtbar(id: Schritt, vorgehen: Vorgehen): boolean {
  return !(vorgehen === 'scrum' && id === 'loesung');
}

/** Sichtbare Schritte in Reihenfolge */
export const sichtbareSchritte = (vorgehen: Vorgehen): SchrittInfo[] => SCHRITTE.filter(s => schrittSichtbar(s.id, vorgehen));

/** Schritt, der nach einem Wechsel des Vorgehens gezeigt wird: der bisherige, falls noch sichtbar, sonst der nächste sichtbare davor */
export function schrittNachWechsel(aktuell: Schritt, vorgehen: Vorgehen): Schritt {
  if (schrittSichtbar(aktuell, vorgehen)) return aktuell;
  const davor = SCHRITTE.filter(s => s.nr < schrittInfo(aktuell).nr && schrittSichtbar(s.id, vorgehen));
  return (davor[davor.length - 1] || sichtbareSchritte(vorgehen)[0]).id;
}

/** Schritt zur Ziffer 1–6 (Tastenkürzel Alt+Ziffer); null, wenn es ihn nicht gibt oder er ausgeblendet ist */
export function schrittZurZiffer(ziffer: number, vorgehen: Vorgehen): Schritt | null {
  const s = SCHRITTE.find(x => x.nr === ziffer);
  return s && schrittSichtbar(s.id, vorgehen) ? s.id : null;
}

export const STUFEN: readonly { id: Stufe; name: string; klassen: string }[] = [
  { id: 'einstieg', name: 'Einstieg', klassen: 'Klasse 8' },
  { id: 'fortgeschritten', name: 'Fortgeschritten', klassen: 'Klasse 9–10' },
  { id: 'profi', name: 'Profi', klassen: 'Klasse 11' },
];

export const VORGEHEN: readonly { id: Vorgehen; name: string; kurz: string; erklaerung: string }[] = [
  { id: 'kombiniert', name: 'VDI 2222 mit Scrum', kurz: 'VDI 2222 mit Scrum', erklaerung: 'Phasen nach VDI 2222, darin arbeitet ihr in Sprints mit Board, Stand-up und Rückblick. Empfohlen.' },
  { id: 'vdi', name: 'Nur VDI 2222', kurz: 'VDI 2222', erklaerung: 'Planen, Konzipieren, Entwerfen, Ausarbeiten, ohne Sprints.' },
  { id: 'scrum', name: 'Nur Scrum', kurz: 'Scrum', erklaerung: 'Backlog, Sprints, Board, Vorführen und Rückblick, ohne Lösungsideen nach VDI.' },
  { id: 'forschen', name: 'Forschungsvorhaben', kurz: 'Forschungsvorhaben', erklaerung: 'Forschen statt Produkt: Frage und Hypothese, Versuchsplan, Messen, Auswerten, Forschungsbericht.' },
];
