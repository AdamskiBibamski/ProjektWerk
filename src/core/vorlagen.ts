/**
 * Projektvorlagen der Lehrkraft (Konzept 5.8, 5.11, 6.2): Thema, Auftrag, Phasen, Meilensteine (auch mit Freigabe),
 * vorgegebene Anforderungen, Funktionen und Kriterien, Pflichtkapitel, Abgabe-Sperre. Vier Vorlagen sind eingebaut;
 * eigene Vorlagen schreibt der Vorlagen-Editor als `.pwvorlage` (JSON). Werte, die von Material, Bausatz und Raum
 * abhängen, stehen als „…“ da: Erfunden ist nichts außer dem Aufbau. Rein, damit testbar.
 */
import { leereKarte, leererVersuch, leeresProjekt, tageDazu, type Anforderung, type Art, type BacklogEintrag, type Karte, type Phasenplan, type VersuchArt, type HeftVerweise, type Kriterium, type Projekt, type Sprintlaenge, type Termin } from './modell';
import { heftLesen } from './ordner';
import { leereForschung, WIEDERHOLUNGEN_MAX } from './forschung';
import { MEILENSTEIN_PRUEFUNGEN, type MeilensteinPruefung } from './meilensteine';
import { mitSprints, STUFEN, VORGEHEN, type Stufe, type Vorgehen } from './schritte';

export const VORLAGE_FORMAT = 'projektwerk-vorlage';

export interface VorlageMeilenstein {
  titel: string;
  /** Tag ab Projektbeginn (0 = erster Tag) */
  tag: number;
  /** woran ProjektWerk sieht, dass er erreicht ist (Häkchen im Vorlagenfenster) */
  pruefung?: MeilensteinPruefung;
  /** die Lehrkraft gibt ihn frei (PIN am PC oder in der Klassenübersicht) */
  freigabe?: boolean;
  /** wo es im Arbeitsheft steht, zum Beispiel „S. 12–15“ */
  heft?: string;
}
export interface VorlageAnforderung { art: Art; text: string; wert: string; einheit: string; pruefkriterium: string; gesperrt: boolean }

/** Inhalt einer `.pwvorlage` */
export interface Vorlage {
  id: string;
  name: string;
  klasse: string;
  stufe: Stufe;
  vorgehen: Vorgehen;
  sprintlaenge: Sprintlaenge;
  /** Dauer in Worten, z. B. „8 Wochen“ */
  dauer: string;
  auftrag: string;
  thema: string;
  /** `heft`: Seiten im Arbeitsheft für diese Phase bzw. ihren Sprint */
  phasen: Phasenplan[];
  meilensteine: VorlageMeilenstein[];
  abgabe: { titel: string; tag: number };
  anforderungen: VorlageAnforderung[];
  gesamtfunktion: string;
  /** Funktionen, je mit Beispiel-Ideen für den morphologischen Kasten */
  funktionen: { text: string; ideen: string[] }[];
  /** Bewertungskriterien; `anforderung` ist die Nummer (1, 2 …) der Anforderung in der Liste, 0 = keine */
  kriterien: { text: string; gewicht: number; anforderung: number }[];
  /** Kriterien mit Gewichten vorgegeben (Team vergibt nur Punkte) */
  gewichteGesperrt: boolean;
  /** nur die Kriterien vorgegeben (Team legt Gewichte fest) */
  kriterienGesperrt: boolean;
  pflichtkapitel: string[];
  abgabeSperre: boolean;
  pruefungenAus: string[];
  /** „Fertig, wenn …“ im Vorlagenfenster */
  fertigWenn: string[];
  /** Arbeitsheft zur Vorlage: Titel und je Schritt, wo es im Heft steht; fehlt = keins */
  heft?: HeftVerweise;
  /** „Lösung festlegen“ braucht eine Ideenskizze (Foto) */
  skizzePflicht?: boolean;
  /** vorgegebene Versuche (BP 2.1): jedes Team bekommt dazu ein Arbeitspaket mit Versuch; fehlt = keine */
  versuche?: VorlageVersuch[];
  /** vorgegebene Arbeitspakete: mit Sprints im Backlog, sonst auf dem Board; fehlt = keine */
  arbeitspakete?: VorlageArbeitspaket[];
  /** Forschungsvorhaben: Startwerte für Frage und Versuchsplan; das Team kann alles ändern und schreibt die Hypothese selbst */
  forschung?: VorlageForschung;
}

export interface VorlageForschung {
  art: VersuchArt; frage: string; aendern: string; messen: string; messgeraet: string; gleich: string[]; stufen: string; wiederholungen: number;
  material: string; sicherheit: string;
}

export interface VorlageVersuch { titel: string; art: VersuchArt; frage: string; phase?: number; heft?: string }
/** `phase`: Nummer (1, 2 …) der Phase in der Liste, zu der das Arbeitspaket gehört; fehlt = keine */
export interface VorlageArbeitspaket { titel: string; phase?: number; heft?: string }

const nr3 = (i: number) => String(i + 1).padStart(3, '0');
const nr2 = (i: number) => String(i + 1).padStart(2, '0');

export const SOLARFAHRZEUG: Vorlage = {
  id: 'solarfahrzeug', name: 'Solarfahrzeug', klasse: 'Klasse 8', stufe: 'einstieg', vorgehen: 'kombiniert', sprintlaenge: 'fest', dauer: '8 Wochen',
  auftrag: 'Baut ein Fahrzeug, das nur mit Sonnenenergie (Solarzelle) eine Strecke geradeaus fährt.',
  thema: 'Solarfahrzeug',
  phasen: [{ name: 'Planen', wochen: 1 }, { name: 'Konzipieren', wochen: 2 }, { name: 'Entwerfen und Bauen', wochen: 4 }, { name: 'Ausarbeiten und Wettfahrt', wochen: 1 }],
  meilensteine: [
    { titel: 'Anforderungsliste fertig', tag: 7, pruefung: 'anforderungen' },
    { titel: 'Lösung festgelegt (Freigabe durch die Lehrkraft)', tag: 21, pruefung: 'loesung', freigabe: true },
    { titel: 'Erste Probefahrt', tag: 35, pruefung: 'umsetzung' },
    { titel: 'Wettfahrt', tag: 49, pruefung: 'tests' },
  ],
  abgabe: { titel: 'Dokumentation abgeben', tag: 56 },
  anforderungen: [
    { art: 'F', text: 'Fährt nur mit der ausgegebenen Solarzelle und dem ausgegebenen Motor', wert: '', einheit: '', pruefkriterium: '', gesperrt: true },
    { art: 'F', text: 'Abmessungen höchstens (Länge × Breite)', wert: '… × …', einheit: 'mm', pruefkriterium: '', gesperrt: true },
    { art: 'F', text: 'Fährt geradeaus über die Teststrecke', wert: '…', einheit: 'm', pruefkriterium: '', gesperrt: true },
    { art: 'W', text: 'Möglichst schnell', wert: '', einheit: '', pruefkriterium: '', gesperrt: true },
    { art: 'W', text: 'Möglichst leicht', wert: '', einheit: '', pruefkriterium: '', gesperrt: true },
    { art: 'W', text: 'Materialkosten höchstens', wert: '…', einheit: '€', pruefkriterium: '', gesperrt: true },
  ],
  gesamtfunktion: 'Fahrzeug mit Sonnenenergie bewegen',
  // je Zeile eine Beispiel-Idee, weitere findet das Team
  funktionen: [
    { text: 'Energie wandeln', ideen: ['Solarzelle direkt am Motor'] },
    { text: 'Energie übertragen (Getriebe)', ideen: ['Zahnräder'] },
    { text: 'Fahrzeug tragen', ideen: ['Rahmen aus Holzleisten'] },
    { text: 'Fahrzeug geradeaus halten', ideen: ['Starre Vorderachse'] },
  ],
  kriterien: [{ text: 'Möglichst schnell', gewicht: 40, anforderung: 4 }, { text: 'Möglichst leicht', gewicht: 30, anforderung: 5 }, { text: 'Geringe Materialkosten', gewicht: 30, anforderung: 6 }],
  gewichteGesperrt: true, kriterienGesperrt: false,
  // Pflichtkapitel nach Konzept 5.11
  pflichtkapitel: ['anforderungen', 'loesung', 'fotos', 'tests', 'bedienung', 'reflexion'],
  abgabeSperre: true, pruefungenAus: [],
  fertigWenn: ['Das Fahrzeug fährt die Teststrecke mit der Solarzelle.', 'Alle Festforderungen sind im Test erfüllt.', 'Die Dokumentation ist abgegeben.'],
  versuche: [
    { titel: 'Solarzelle untersuchen', art: 'nawi', frage: 'Wie hängt die Stromstärke der Solarzelle von der Beleuchtungsstärke und vom Einfallswinkel ab?' },
    { titel: 'Übersetzung wählen', art: 'technik', frage: 'Welche Übersetzung bringt unser Fahrzeug am schnellsten über die Teststrecke?' },
  ],
};

export const WINDKRAFTANLAGE: Vorlage = {
  id: 'windkraftanlage', name: 'Windkraftanlage', klasse: 'Klasse 11', stufe: 'profi', vorgehen: 'kombiniert', sprintlaenge: 'fest', dauer: '10 Wochen',
  auftrag: 'Entwickelt eine kleine Windkraftanlage, die bei einem Gebläse im Klassenzimmer möglichst viel elektrische Leistung abgibt.',
  thema: 'Windkraftanlage',
  phasen: [{ name: 'Planen', wochen: 1 }, { name: 'Konzipieren', wochen: 2 }, { name: 'Entwerfen, Bauen, Messen', wochen: 6 }, { name: 'Ausarbeiten und Präsentieren', wochen: 1 }],
  meilensteine: [
    { titel: 'Anforderungsliste und Backlog', tag: 7, pruefung: 'backlog' },
    { titel: 'Konzept abgenommen (Freigabe durch die Lehrkraft)', tag: 21, pruefung: 'loesung', freigabe: true },
    { titel: 'Sprint 1: Rotor drehbar', tag: 35, pruefung: 'sprint-1' },
    { titel: 'Sprint 2: Leistung gemessen', tag: 49, pruefung: 'sprint-2' },
    { titel: 'Sprint 3: verbessert', tag: 63, pruefung: 'sprint-3' },
    { titel: 'Präsentation', tag: 70, pruefung: 'produkt' },
  ],
  abgabe: { titel: 'Dokumentation abgeben', tag: 70 },
  anforderungen: [
    { art: 'F', text: 'Rotordurchmesser höchstens', wert: '…', einheit: 'mm', pruefkriterium: '', gesperrt: true },
    { art: 'F', text: 'Arbeitet mit dem Gebläse im festen Abstand', wert: '…', einheit: 'm', pruefkriterium: '', gesperrt: true },
    { art: 'F', text: 'Generator aus dem Bestand der Schule', wert: '', einheit: '', pruefkriterium: '', gesperrt: true },
    { art: 'F', text: 'Steht sicher, Rotor gegen Berühren geschützt', wert: '', einheit: '', pruefkriterium: '', gesperrt: true },
    { art: 'W', text: 'Elektrische Leistung möglichst hoch (gemessen mit Last …)', wert: '…', einheit: 'W', pruefkriterium: '', gesperrt: true },
    { art: 'W', text: 'Läuft bei wenig Wind an', wert: '', einheit: '', pruefkriterium: '', gesperrt: true },
    { art: 'W', text: 'Leise', wert: '', einheit: '', pruefkriterium: '', gesperrt: true },
  ],
  gesamtfunktion: 'Windenergie in elektrische Energie wandeln',
  funktionen: [
    { text: 'Windenergie aufnehmen (Rotor)', ideen: [] }, { text: 'Drehzahl anpassen', ideen: [] }, { text: 'Energie wandeln (Generator)', ideen: [] },
    { text: 'Anlage tragen', ideen: [] }, { text: 'Anlage zum Wind ausrichten', ideen: [] },
  ],
  // Kriterien aus den Wunschforderungen vorgegeben, Gewichte legt das Team selbst fest und begründet sie
  kriterien: [{ text: 'Elektrische Leistung', gewicht: 0, anforderung: 5 }, { text: 'Anlaufen bei wenig Wind', gewicht: 0, anforderung: 6 }, { text: 'Geräusch', gewicht: 0, anforderung: 7 }],
  gewichteGesperrt: false, kriterienGesperrt: true,
  pflichtkapitel: ['auftrag', 'anforderungen', 'loesung', 'umsetzung', 'tagebuch', 'stueckliste', 'tests', 'produkt', 'bedienung', 'fotos', 'reflexion'],
  abgabeSperre: true, pruefungenAus: [],
  fertigWenn: ['Die Leistungskennlinie ist gemessen und mit dem Betz-Wert verglichen.', 'Alle Festforderungen sind im Test erfüllt.', 'Die Dokumentation ist abgegeben und die Präsentation gehalten.'],
  versuche: [
    { titel: 'Leistung im Wind', art: 'nawi', frage: 'Mit welcher Potenz der Windgeschwindigkeit wächst die elektrische Leistung der Anlage?' },
    { titel: 'Anstellwinkel und Flügelform', art: 'technik', frage: 'Welcher Anstellwinkel und welche Flügelform liefern im Windkanal die größte Leistung?' },
  ],
};

/** eingebaute Vorlagen */
/** Einstiegsprojekt (Konzept Etappe 6): die Methode in zwei Doppelstunden kennenlernen, mit Mitmach-Rundgang */
export const METHODE: Vorlage = {
  id: 'methode-papierturm', name: 'Papierturm (Methode kennenlernen)', klasse: 'ab Klasse 8', stufe: 'einstieg', vorgehen: 'vdi', sprintlaenge: 'fest', dauer: '2 Doppelstunden',
  auftrag: 'Baut aus 10 Blatt Papier und 1 m Klebeband einen Turm, der möglichst hoch ist und einen Tennisball trägt. Ihr lernt dabei die sechs Schritte eines Projekts kennen.',
  thema: 'Papierturm',
  phasen: [{ name: 'Planen und Ideen finden', wochen: 1 }, { name: 'Bauen, Testen, Dokumentieren', wochen: 1 }],
  meilensteine: [
    { titel: 'Lösung festgelegt', tag: 0, pruefung: 'loesung' },
    { titel: 'Turm getestet', tag: 7, pruefung: 'tests' },
  ],
  abgabe: { titel: 'Kurze Doku zeigen', tag: 7 },
  anforderungen: [
    { art: 'F', text: 'Nur aus 10 Blatt Papier (A4) und 1 m Klebeband', wert: '', einheit: '', pruefkriterium: 'Material nachzählen', gesperrt: true },
    { art: 'F', text: 'Trägt einen Tennisball auf der Spitze', wert: '10', einheit: 's', pruefkriterium: 'Ball auflegen, Zeit stoppen', gesperrt: true },
    { art: 'F', text: 'Steht frei, ohne festgeklebt zu sein', wert: '', einheit: '', pruefkriterium: 'Ansehen', gesperrt: true },
    { art: 'W', text: 'Möglichst hoch', wert: '', einheit: 'cm', pruefkriterium: 'Mit dem Zollstock messen', gesperrt: true },
  ],
  gesamtfunktion: 'Tennisball möglichst hoch tragen',
  funktionen: [
    { text: 'Last tragen', ideen: ['Gerollte Röhren'] },
    { text: 'Standfestigkeit sichern', ideen: ['Breiter Fuß'] },
    { text: 'Teile verbinden', ideen: ['Klebeband rundherum'] },
  ],
  kriterien: [{ text: 'Höhe', gewicht: 60, anforderung: 4 }, { text: 'Standfestigkeit', gewicht: 40, anforderung: 3 }],
  gewichteGesperrt: false, kriterienGesperrt: false,
  pflichtkapitel: ['anforderungen', 'loesung', 'tests', 'reflexion'],
  abgabeSperre: false, pruefungenAus: [],
  fertigWenn: ['Der Turm trägt den Tennisball.', 'Ihr habt seine Höhe gemessen und im Test eingetragen.', 'Jede und jeder hat einen Satz zur Reflexion geschrieben.'],
};

/**
 * Klasse 9, NwT „Gesteuert und geregelt am mBot“ (RoboWerk, lernverlauf/7_labyrinth.md): Abschlussprojekt Labyrinth,
 * 8 Doppelstunden, Ersatz einer Klassenarbeit. Werte und Regeln aus den Regeln der Prüfungsfahrt und dem Bewertungsraster;
 * Tage ab Beginn bei zwei Doppelstunden pro Woche (DS 1 Tag 0, DS 2 Tag 3, DS 3 Tag 7 …).
 */
export const LABYRINTH: Vorlage = {
  id: 'mbot-labyrinth', name: 'mBot im Labyrinth', klasse: 'Klasse 9', stufe: 'fortgeschritten', vorgehen: 'kombiniert', sprintlaenge: 'frei', dauer: '8 Doppelstunden (4 Wochen)',
  auftrag: 'Programmiert euren mBot so, dass er allein durch ein unbekanntes Labyrinth fährt und am Ziel anhält. Er hält Kurs mit dem Gyroskop, schaut sich mit dem Ultraschall um und entscheidet nach einer Strategie. Das Prüfungslabyrinth hat dieselben Maße und Regeln wie das Übungslabyrinth, ist aber anders angeordnet.',
  thema: 'Autonomer Roboter im Labyrinth',
  phasen: [{ name: 'Planen und Konzipieren', wochen: 1 }, { name: 'Entwerfen und Ausarbeiten', wochen: 2 }, { name: 'Dokumentieren und Prüfungsfahrt', wochen: 1 }],
  meilensteine: [
    { titel: 'Strategie festgelegt, Backlog angelegt', tag: 3, pruefung: 'loesung', heft: 'Labyrinth DS 1: Ablaufplan' },
    { titel: 'Sprint 1: Drehen und Umschauen', tag: 9, pruefung: 'sprint-1', heft: 'RoboWerk: Labyrinth 1 und 2' },
    { titel: 'Sprint 2: Entscheiden und Ziel erkennen', tag: 16, pruefung: 'sprint-2', heft: 'RoboWerk: Labyrinth 3 und 4' },
    { titel: 'Sprint 3: Erprobt und nachjustiert', tag: 20, pruefung: 'sprint-3', heft: 'Labyrinth DS 6: Fehlerprotokoll' },
    { titel: 'Dokumentation abgabefertig', tag: 21, pruefung: 'reflexion', heft: 'Labyrinth DS 7' },
    { titel: 'Prüfungsfahrt', tag: 24, pruefung: 'tests', heft: 'Labyrinth DS 8: Regeln und Bewertungsraster' },
  ],
  abgabe: { titel: 'Dokumentation abgeben', tag: 24 },
  anforderungen: [
    { art: 'F', text: 'Findet ohne feste Zugfolge durch ein unbekanntes Labyrinth (Raster 30 × 30 cm, alle Wände hängen zusammen)', wert: '', einheit: '', pruefkriterium: 'Fahrt im Prüfungslabyrinth, das anders angeordnet ist als das Übungslabyrinth', gesperrt: true },
    { art: 'F', text: 'Erkennt das Ziel (schwarzes Band), hält an, schaltet die LEDs auf Grün und spielt einen Ton', wert: '', einheit: '', pruefkriterium: 'Fahrt bis ins Ziel: Er bleibt auf dem Band stehen und meldet es', gesperrt: true },
    { art: 'F', text: 'Erkennt eine Sackgasse und dreht um', wert: '', einheit: '', pruefkriterium: 'Fahrt in eine Sackgasse im Übungslabyrinth', gesperrt: true },
    { art: 'F', text: 'Hält Kurs geregelt mit dem Gyroskop, nicht nur über die Zeit gesteuert', wert: '', einheit: '', pruefkriterium: 'Programm zeigen und Kursabweichung über eine Zelle messen', gesperrt: true },
    { art: 'F', text: 'Dreht reproduzierbar, Abweichung höchstens', wert: '5', einheit: '°', pruefkriterium: 'Zehnmal um 90° drehen lassen und den Winkel messen', gesperrt: true },
    { art: 'F', text: 'Erreicht das Ziel, ohne eine Wand zu verschieben, in höchstens', wert: '3', einheit: 'min', pruefkriterium: 'Zwei Versuche bei der Prüfungsfahrt, der bessere zählt; Stoppuhr', gesperrt: true },
    { art: 'W', text: 'Möglichst schnell im Ziel', wert: '', einheit: 's', pruefkriterium: 'Zeit vom Start bis zum Ziel mit der Stoppuhr', gesperrt: true },
    { art: 'W', text: 'Programm übersichtlich in Funktionen gegliedert, einstellbare Werte stehen benannt oben', wert: '', einheit: '', pruefkriterium: 'Programm ansehen: dreheUm, schaueNach, fahreEineZelle; zellZeit, freiAbstand, kp oben', gesperrt: true },
  ],
  gesamtfunktion: 'Selbstständig vom Start durch ein unbekanntes Labyrinth zum Ziel fahren',
  // je Zeile eine Idee aus dem Kurs; weitere findet das Team (zum Beispiel Linke-Hand-Regel, Zelle über Zeit oder geregelt)
  funktionen: [
    { text: 'Ziel erkennen', ideen: ['Linienfolger erkennt das schwarze Band'] },
    { text: 'Zur Seite schauen', ideen: ['schaueNach(grad): drehen, warten, messen, zurückdrehen'] },
    { text: 'Richtung wählen', ideen: ['Rechte-Hand-Regel: rechts, geradeaus, links, umdrehen'] },
    { text: 'Genau drehen', ideen: ['dreheUm(grad) mit dem Gyroskop'] },
    { text: 'Eine Zelle weiterfahren', ideen: ['Über die zellZeit gesteuert'] },
  ],
  kriterien: [{ text: 'Zuverlässig im unbekannten Labyrinth', gewicht: 0, anforderung: 1 }, { text: 'Schnell im Ziel', gewicht: 0, anforderung: 7 }, { text: 'Übersichtliches Programm', gewicht: 0, anforderung: 8 }],
  gewichteGesperrt: false, kriterienGesperrt: true,
  // Teile der Dokumentation aus DS 7: Strategie, Regelkreis, Messreihen, Begründung der Werte, was noch nicht funktioniert
  pflichtkapitel: ['anforderungen', 'loesung', 'umsetzung', 'versuche', 'plaene', 'code', 'tests', 'reflexion'],
  abgabeSperre: true, pruefungenAus: [],
  fertigWenn: [
    'Die Strategie ist beschrieben: Was tut der Roboter in jeder Zelle, in welcher Reihenfolge, und warum?',
    'Der Regelkreis eurer Kursregelung ist gezeichnet, alle Glieder beschriftet (Zeichnungen und Pläne).',
    'Mindestens zwei Messreihen mit Diagramm sind drin, dazu die Begründung für kp, freiAbstand und zellZeit.',
    'Das Programm ist angehängt, und ihr schreibt ehrlich, was noch nicht funktioniert und woran es liegt.',
    'Die Prüfungsfahrt ist im Testplan eingetragen.',
  ],
  heft: {
    titel: 'Begleitheft „Gesteuert und geregelt am mBot“, Abschnitt Labyrinth',
    schritte: {
      auftrag: 'DS 1: Aufgabe, Regeln der Prüfungsfahrt, Bewertungsraster',
      loesung: 'DS 1: Ablaufplan „Was der Roboter in jeder Zelle tut“, Trockentest',
      umsetzung: 'DS 2–5: RoboWerk-Aufgaben Labyrinth 1 bis 4',
      pruefen: 'DS 6: Fehlerprotokoll · DS 8: Prüfungsfahrt',
      doku: 'DS 7: Was in die Dokumentation gehört',
    },
  },
  versuche: [
    { titel: 'zellZeit bestimmen', art: 'technik', frage: 'Bei welcher zellZeit fährt unser Roboter genau eine Zelle (30 cm) weit?', heft: 'Labyrinth DS 2: Messprotokoll' },
    { titel: 'Umschauen prüfen', art: 'technik', frage: 'Wie zuverlässig meldet unser Roboter die Abstände nach rechts, vorne und links im Gang, vor einer Wand, in einer Ecke, an einer Kreuzung und in einer Sackgasse?', heft: 'Labyrinth DS 3: Messprotokoll' },
    { titel: 'freiAbstand wählen', art: 'technik', frage: 'Ab welchem Abstand gilt eine Richtung bei unserem Roboter sicher als frei?', heft: 'Labyrinth DS 4' },
  ],
};

export const KRESSE: Vorlage = {
  id: 'kresse-temperatur', name: 'Kresse und Temperatur', klasse: 'Klasse 10', stufe: 'fortgeschritten', vorgehen: 'forschen', sprintlaenge: 'fest', dauer: '6 Wochen',
  auftrag: 'Untersucht in einem eigenen Forschungsvorhaben, wie die Temperatur das Wachstum von Kresse beeinflusst. Stellt eine begründete Hypothese auf, plant einen fairen Versuch mit der Klimabox, messt mit Wiederholungen und wertet mit Mittelwert, Median und Spannweite aus. Am Ende steht euer Forschungsbericht.',
  thema: 'Kresse und Temperatur',
  phasen: [{ name: 'Fragen', wochen: 1 }, { name: 'Planen', wochen: 1 }, { name: 'Messen', wochen: 2 }, { name: 'Auswerten und Berichten', wochen: 2 }],
  meilensteine: [
    { titel: 'Frage und Hypothese', tag: 6, pruefung: 'frage' },
    { titel: 'Versuchsplan (Freigabe)', tag: 13, pruefung: 'plan', freigabe: true },
    { titel: 'Vorversuch', tag: 16 },
    { titel: 'Messung abgeschlossen', tag: 27, pruefung: 'gemessen' },
    { titel: 'Auswertung', tag: 34, pruefung: 'ausgewertet' },
  ],
  abgabe: { titel: 'Forschungsbericht abgeben', tag: 41 },
  anforderungen: [], gesamtfunktion: '', funktionen: [], kriterien: [], gewichteGesperrt: false, kriterienGesperrt: false,
  pflichtkapitel: ['einleitung', 'methode', 'ergebnisse', 'diskussion', 'fazit', 'quellen', 'reflexion'],
  abgabeSperre: false, pruefungenAus: [],
  fertigWenn: [
    'Frage und Hypothese stehen da, die Hypothese ist mit Fachwissen begründet (Biologie: Enzyme, Keimung), mit mindestens zwei Quellen.',
    'Der Versuchsplan ist freigegeben: Was ihr verändert, was ihr messt, was gleich bleibt, vier Temperaturen mit je drei Schalen.',
    'Alle Messwerte stehen in der Tabelle; Kennwerte und Diagramm sind im Bericht.',
    'Ihr bewertet die Hypothese mit Zahlen aus euren Messungen und nennt zufällige und systematische Fehler.',
    'Jede und jeder hat die eigene Reflexion geschrieben.',
  ],
  forschung: {
    art: 'nawi', frage: 'Wie hängt das Wachstum von Kresse von der Temperatur ab?',
    aendern: 'Temperatur in °C', messen: 'Höhe der Keimlinge nach 7 Tagen in mm (Median aus 10 Keimlingen je Schale)', messgeraet: 'Lineal mit Millimeterteilung',
    gleich: ['Saatgut (Sorte, Packung)', 'Anzahl Samen: 30 je Schale', 'Untergrund: zwei Lagen Watte', 'Wassermenge: 10 ml am Tag', 'Licht: Dauer und Abstand zur Lampe', 'Schalengröße'],
    stufen: '15, 20, 25, 30 °C', wiederholungen: 3,
    material: 'Kressesamen, 12 Petrischalen, Watte, Messzylinder (25 ml), Klimabox mit Thermostat (oder Kühlschrank, Raum, Wärmeschrank), Thermometer, Lineal, Pinzette, Beschriftungsstift',
    sicherheit: 'Netzteil der Klimabox trocken halten, Wasser nur außerhalb der Box nachfüllen. Saatgut kann gebeizt sein: nicht essen, danach Hände waschen.',
  },
};

export const VORLAGEN: readonly Vorlage[] = [SOLARFAHRZEUG, WINDKRAFTANLAGE, LABYRINTH, KRESSE, METHODE];

/** leere Vorlage als Anfang im Editor */
export function leereVorlage(): Vorlage {
  return {
    id: 'eigene-' + Math.random().toString(36).slice(2, 8), name: 'Neue Vorlage', klasse: '', stufe: 'einstieg', vorgehen: 'kombiniert', sprintlaenge: 'fest', dauer: '',
    auftrag: '', thema: '', phasen: [{ name: 'Planen', wochen: 1 }, { name: 'Konzipieren', wochen: 2 }, { name: 'Entwerfen und Bauen', wochen: 4 }, { name: 'Ausarbeiten', wochen: 1 }],
    meilensteine: [], abgabe: { titel: 'Dokumentation abgeben', tag: 56 }, anforderungen: [], gesamtfunktion: '', funktionen: [], kriterien: [],
    gewichteGesperrt: false, kriterienGesperrt: false, pflichtkapitel: [], abgabeSperre: false, pruefungenAus: [], fertigWenn: [],
  };
}

/** Termine aus dem Beginn: Phasen nacheinander, dann die Meilensteine und die Abgabe */
function termineAus(v: Vorlage, beginn: string): Termin[] {
  const termine: Termin[] = [{ id: 'T-01', titel: 'Projektbeginn', datum: beginn, art: 'beginn' }];
  let tag = 0; let nr = 2;
  const datum = (abTag: number) => beginn ? tageDazu(beginn, abTag) : '';
  const neu = (t: Omit<Termin, 'id'>) => termine.push({ id: `T-${String(nr++).padStart(2, '0')}`, ...t });
  v.phasen.forEach((ph, i) => { if (i > 0) neu({ titel: `Phase ${ph.name}`, datum: datum(tag), art: 'phase' }); tag += ph.wochen * 7; });
  for (const m of v.meilensteine) neu({ titel: m.titel, datum: datum(m.tag), art: 'meilenstein', ...(m.pruefung ? { pruefung: m.pruefung } : {}), ...(m.freigabe ? { freigabe: true } : {}), ...(m.heft ? { heft: m.heft } : {}) });
  neu({ titel: v.abgabe.titel, datum: datum(v.abgabe.tag), art: 'abgabe' });
  return termine;
}

/**
 * Projekt aus einer Vorlage (eingebaut: Kennung, sonst die Vorlage selbst). `beginn` (JJJJ-MM-TT) legt die Termine
 * fest: Phasen nacheinander, Meilensteine und Abgabe ab dem Beginn.
 */
export function ausVorlage(vorlage: string | Vorlage, name: string, beginn: string): Projekt {
  const v = typeof vorlage === 'string' ? VORLAGEN.find(x => x.id === vorlage) : vorlage;
  if (!v) throw new Error('Diese Vorlage gibt es nicht.');
  const p = leeresProjekt({ name, stufe: v.stufe, vorgehen: v.vorgehen });
  p.vorlage = {
    id: v.id, name: v.name, auftrag: v.auftrag, phasen: v.phasen.map(x => ({ ...x })),
    ...(v.pflichtkapitel.length ? { pflichtkapitel: [...v.pflichtkapitel] } : {}),
    ...(v.abgabeSperre ? { abgabeSperre: true } : {}),
    ...(v.pruefungenAus.length ? { pruefungenAus: [...v.pruefungenAus] } : {}),
    ...(v.fertigWenn.length ? { fertigWenn: [...v.fertigWenn] } : {}),
    ...(v.klasse ? { klasse: v.klasse } : {}),
    ...(v.heft && (v.heft.titel || Object.keys(v.heft.schritte).length) ? { heft: { titel: v.heft.titel, schritte: { ...v.heft.schritte } } } : {}),
    ...(v.skizzePflicht ? { skizzePflicht: true } : {}),
  };
  p.sprintlaenge = v.sprintlaenge;
  p.steckbrief.thema = v.thema;
  p.termine = termineAus(v, beginn);
  p.anforderungen = v.anforderungen.map((a, i): Anforderung => ({
    id: `A-${nr3(i)}`, art: a.art, text: a.text, wert: a.wert, einheit: a.einheit, pruefkriterium: a.pruefkriterium,
    quelle: 'Vorlage der Lehrkraft', aenderung: '', ...(a.gesperrt ? { gesperrt: true } : {}),
  }));
  const l = p.loesung;
  l.gesamtfunktion = v.gesamtfunktion;
  l.funktionen = v.funktionen.map((f, i) => ({ id: `F-${nr2(i)}`, text: f.text }));
  let tl = 0;
  l.teilloesungen = v.funktionen.flatMap((f, i) => f.ideen.map(text => ({ id: `TL-${nr3(tl++)}`, funktion: `F-${nr2(i)}`, text })));
  l.kriterien = v.kriterien.map((k, i): Kriterium => ({
    id: `K-${nr2(i)}`, text: k.text, gewicht: k.gewicht,
    ...(k.anforderung > 0 && k.anforderung <= v.anforderungen.length ? { anforderung: `A-${nr3(k.anforderung - 1)}` } : {}),
  }));
  if (v.gewichteGesperrt) l.gewichteGesperrt = true;
  if (v.kriterienGesperrt) l.kriterienGesperrt = true;
  // Versuche und Arbeitspakete der Vorlage, nach Phasen geordnet: mit Sprints warten sie im Backlog und kommen mit „Sprint starten“ aufs Board, ohne Sprints liegen sie gleich dort
  const versuch = (x: VorlageVersuch) => ({ ...leererVersuch(x.art, x.frage), ...(x.heft ? { heft: x.heft } : {}) });
  const phase = (nr: number | undefined) => nr && v.phasen[nr - 1] ? { phase: v.phasen[nr - 1].name } : {};
  const pakete = [
    ...(v.versuche ?? []).map(x => ({ nr: x.phase, titel: x.titel, dazu: { versuch: versuch(x), ...phase(x.phase) } })),
    ...(v.arbeitspakete ?? []).map(x => ({ nr: x.phase, titel: x.titel, dazu: { ...phase(x.phase), ...(x.heft ? { heft: x.heft } : {}) } })),
  ].sort((a, b) => (a.nr || 99) - (b.nr || 99));
  if (!mitSprints(v.vorgehen)) p.karten = pakete.map((x, i): Karte => ({ ...leereKarte(`K-${nr3(i)}`, x.titel), seit: beginn, ...x.dazu }));
  else p.backlog = pakete.map((x, i): BacklogEintrag => ({ id: `B-${nr3(i)}`, text: x.titel, anforderungen: [], punkte: 0, ...x.dazu }));
  if (v.forschung) {
    const f = v.forschung;
    p.forschung = { ...leereForschung(f.art), frage: f.frage, aendern: f.aendern, messen: f.messen, messgeraet: f.messgeraet, gleich: [...f.gleich], stufen: f.stufen, wiederholungen: f.wiederholungen, material: f.material, sicherheit: f.sicherheit };
  }
  return p;
}

/* ───────── Datei `.pwvorlage` ───────── */

/** Vorlage als Text der Datei */
export const vorlageText = (v: Vorlage): string => JSON.stringify({ format: VORLAGE_FORMAT, version: 1, vorlage: v }, null, 2) + '\n';

/** Text einer `.pwvorlage` lesen und prüfen; wirft mit verständlichem Text */
export function vorlageLesen(text: string): Vorlage {
  let roh: unknown;
  try { roh = JSON.parse(text.replace(/^﻿/, '')); } catch { throw new Error('Die Datei ist keine ProjektWerk-Vorlage oder beschädigt.'); }
  const o = obj(roh);
  if (o.format !== VORLAGE_FORMAT) throw new Error('Die Datei ist keine ProjektWerk-Vorlage.');
  const v = obj(o.vorlage); const l = leereVorlage();
  const name = s(v.name, 120);
  if (!name) throw new Error('Der Vorlage fehlt ein Name.');
  const art = (x: unknown): Art => x === 'W' ? 'W' : 'F';
  const phasen = liste(v.phasen).map(obj).map((x): Phasenplan => ({ name: s(x.name, 80), wochen: zahl(x.wochen, 1, 52, 1), ...(s(x.heft, 120).trim() ? { heft: s(x.heft, 120).trim() } : {}) })).filter(x => x.name).slice(0, 12);
  /** Nummer der Phase; was es in der Liste nicht gibt, fällt weg */
  const phase = (x: unknown): { phase?: number } => { const n = zahl(x, 0, 99, 0); return n > 0 && n <= phasen.length ? { phase: n } : {}; };
  const arbeitspakete = liste(v.arbeitspakete).map(obj).map((x): VorlageArbeitspaket => ({ titel: s(x.titel, 200).trim(), ...phase(x.phase), ...(s(x.heft, 120).trim() ? { heft: s(x.heft, 120).trim() } : {}) }))
    .filter(x => x.titel).slice(0, 60);
  const versuche = liste(v.versuche).map(obj).map((x): VorlageVersuch => ({
    titel: s(x.titel, 200).trim(), art: eins<VersuchArt>(x.art, ['nawi', 'technik'], 'nawi'), frage: s(x.frage, 300).trim(), ...phase(x.phase), ...(s(x.heft, 120).trim() ? { heft: s(x.heft, 120).trim() } : {}),
  })).filter(x => x.titel || x.frage).slice(0, 20);
  return {
    id: s(v.id, 40).replace(/[^\p{L}\p{N}_-]+/gu, '') || l.id, name, klasse: s(v.klasse, 60),
    stufe: eins<Stufe>(v.stufe, STUFEN.map(x => x.id), 'einstieg'),
    vorgehen: eins<Vorgehen>(v.vorgehen, VORGEHEN.map(x => x.id), 'kombiniert'),
    sprintlaenge: eins<Sprintlaenge>(v.sprintlaenge, ['fest', 'phase', 'frei'], 'fest'),
    dauer: s(v.dauer, 40), auftrag: s(v.auftrag, 4000), thema: s(v.thema, 120),
    phasen,
    meilensteine: liste(v.meilensteine).map(obj).map((x): VorlageMeilenstein => {
      const pr = s(x.pruefung, 30) as MeilensteinPruefung;
      return { titel: s(x.titel, 120), tag: zahl(x.tag, 0, 400, 0), ...((MEILENSTEIN_PRUEFUNGEN as readonly string[]).includes(pr) ? { pruefung: pr } : {}), ...(x.freigabe === true ? { freigabe: true } : {}), ...(s(x.heft, 120).trim() ? { heft: s(x.heft, 120).trim() } : {}) };
    }).filter(x => x.titel).slice(0, 30),
    abgabe: (() => { const a = obj(v.abgabe); return { titel: s(a.titel, 120) || l.abgabe.titel, tag: zahl(a.tag, 0, 400, l.abgabe.tag) }; })(),
    anforderungen: liste(v.anforderungen).map(obj).map(x => ({ art: art(x.art), text: s(x.text, 500), wert: s(x.wert, 60), einheit: s(x.einheit, 30), pruefkriterium: s(x.pruefkriterium, 500), gesperrt: x.gesperrt !== false }))
      .filter(x => x.text).slice(0, 200),
    gesamtfunktion: s(v.gesamtfunktion, 300),
    funktionen: liste(v.funktionen).map(obj).map(x => ({ text: s(x.text, 200), ideen: liste(x.ideen).map(i => s(i, 200)).filter(Boolean).slice(0, 12) })).filter(x => x.text).slice(0, 20),
    kriterien: liste(v.kriterien).map(obj).map(x => ({ text: s(x.text, 200), gewicht: zahl(x.gewicht, 0, 100, 0), anforderung: zahl(x.anforderung, 0, 200, 0) })).filter(x => x.text).slice(0, 20),
    gewichteGesperrt: v.gewichteGesperrt === true, kriterienGesperrt: v.kriterienGesperrt === true,
    pflichtkapitel: liste(v.pflichtkapitel).map(x => s(x, 40)).filter(Boolean),
    abgabeSperre: v.abgabeSperre === true,
    pruefungenAus: liste(v.pruefungenAus).map(x => s(x, 40)).filter(Boolean),
    fertigWenn: liste(v.fertigWenn).map(x => s(x, 300)).filter(Boolean).slice(0, 12),
    ...(heftLesen(v.heft) ? { heft: heftLesen(v.heft)! } : {}),
    ...(v.skizzePflicht === true ? { skizzePflicht: true } : {}),
    ...(versuche.length ? { versuche } : {}),
    ...(arbeitspakete.length ? { arbeitspakete } : {}),
    ...(v.forschung && typeof v.forschung === 'object' ? { forschung: forschungLesenV(obj(v.forschung)) } : {}),
  };
}

function forschungLesenV(x: Record<string, unknown>): VorlageForschung {
  return {
    art: eins<VersuchArt>(x.art, ['nawi', 'technik'], 'nawi'), frage: s(x.frage, 300), aendern: s(x.aendern, 200), messen: s(x.messen, 200), messgeraet: s(x.messgeraet, 200),
    gleich: liste(x.gleich).map(g => s(g, 200)).filter(Boolean).slice(0, 20), stufen: s(x.stufen, 200), wiederholungen: zahl(x.wiederholungen, 1, WIEDERHOLUNGEN_MAX, 3),
    material: s(x.material, 2000), sicherheit: s(x.sicherheit, 1000),
  };
}

/** Dateiname für eine Vorlage */
export const vorlageDateiname = (v: Vorlage): string => `${(v.name || 'Vorlage').replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '_').slice(0, 60)}.pwvorlage`;

const obj = (v: unknown): Record<string, unknown> => v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {};
const liste = (v: unknown): unknown[] => Array.isArray(v) ? v : [];
const s = (v: unknown, max = 2000): string => typeof v === 'string' ? v.slice(0, max) : '';
const zahl = (v: unknown, min: number, max: number, std: number): number => typeof v === 'number' && isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : std;
const eins = <T extends string>(v: unknown, erlaubt: readonly T[], std: T): T => (erlaubt as readonly unknown[]).includes(v) ? v as T : std;
