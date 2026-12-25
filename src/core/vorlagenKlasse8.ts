/**
 * Eingebaute Vorlagen zu den Arbeitsheften der Klasse 8: Papierturm als ein Sprint (Heft 8.0), Kran (8A) und
 * Solarfahrzeug (8B). Dieselben Vorlagen liegen als Datei in `vorlagen/`; ein Test vergleicht beide, also immer
 * beide Stellen ändern.
 */
import type { Vorlage } from './vorlagen';

export const PAPIERTURM_SPRINT: Vorlage = {
  id: 'nit8-papierturm-sprint', name: 'Papierturm: ein Sprint (Heft NIT 8.0)', klasse: 'Klasse 8', stufe: 'einstieg', vorgehen: 'kombiniert', sprintlaenge: 'frei',
  dauer: '1 Doppelstunde',
  auftrag: 'Baut aus höchstens 10 Blatt A4-Papier und 1 m Klebeband einen Turm, der möglichst hoch ist und frei steht. Er darf nicht am Tisch oder an der Wand befestigt sein. Ihr arbeitet in einem einzigen Sprint: Ziel festlegen, bauen, gegen die Anforderungen testen, Rückblick. Getestet wird am Ende vor der Klasse.',
  thema: 'Papierturm',
  phasen: [
    { name: 'Ein Sprint: planen, bauen, testen', wochen: 1 },
  ],
  meilensteine: [
    { titel: 'Anforderungen übernommen, je mit Prüfkriterium', tag: 0, pruefung: 'anforderungen', heft: 'S. 30–31' },
    { titel: 'Sprint abgeschlossen', tag: 0, pruefung: 'sprint-1', heft: 'S. 28–31' },
    { titel: 'Turm getestet', tag: 0, pruefung: 'tests', heft: 'S. 31' },
  ],
  abgabe: { titel: 'Test und Rückblick zeigen', tag: 0 },
  anforderungen: [
    { art: 'F', text: 'Höhe', wert: '50', einheit: 'cm', pruefkriterium: 'Mit dem Zollstock vom Boden bis zur Spitze messen; erfüllt ab 50 cm', gesperrt: true },
    { art: 'F', text: 'Steht frei, ohne Halt', wert: '30', einheit: 's', pruefkriterium: 'Hände weg, Stoppuhr; erfüllt, wenn der Turm 30 s steht', gesperrt: true },
    { art: 'F', text: 'Material: höchstens 10 Blatt A4 und 1 m Klebeband', wert: '', einheit: '', pruefkriterium: 'Blätter zählen, Klebeband vorher abmessen', gesperrt: true },
    { art: 'W', text: 'Höhe über 80 cm', wert: '80', einheit: 'cm', pruefkriterium: 'Mit dem Zollstock messen', gesperrt: true },
    { art: 'W', text: 'Trägt oben einen Tennisball', wert: '10', einheit: 's', pruefkriterium: 'Ball auflegen, Stoppuhr; erfüllt, wenn er 10 s liegen bleibt', gesperrt: true },
  ],
  gesamtfunktion: 'Turm aus Papier möglichst hoch frei stellen',
  funktionen: [
    { text: 'Last tragen', ideen: ['Gerollte Röhren'] },
    { text: 'Standfestigkeit sichern', ideen: ['Breiter Fuß'] },
    { text: 'Teile verbinden', ideen: ['Klebeband rundherum'] },
  ],
  kriterien: [
    { text: 'Höhe', gewicht: 60, anforderung: 4 },
    { text: 'Standfestigkeit', gewicht: 40, anforderung: 2 },
  ],
  gewichteGesperrt: false, kriterienGesperrt: false, pflichtkapitel: ['anforderungen', 'umsetzung', 'tests', 'reflexion'], abgabeSperre: false,
  pruefungenAus: [],
  fertigWenn: [
    'Das Sprintziel ist ein Satz, den man mit Ja oder Nein beantworten kann.',
    'Jede Anforderung hat im Testplan einen gemessenen Ist-Wert.',
    'Die Retro ist ausgefüllt, mit genau einer konkreten Maßnahme.',
  ],
  heft: { titel: 'NIT 8.0 Werkstattstart', schritte: { auftrag: 'S. 31: Der Papierturm', anforderungen: 'S. 30: Anforderungen festlegen · S. 31: Liste', umsetzung: 'S. 28–29: Sprint und Board', pruefen: 'S. 28: Test und Retro · S. 31: Aufgabe' } },
};

export const KRAN: Vorlage = {
  id: 'nit8-kran-vdi', name: 'Der Kran (Heft NIT 8A)', klasse: 'Klasse 8', stufe: 'einstieg', vorgehen: 'vdi', sprintlaenge: 'phase', dauer: '8 Wochen',
  auftrag: 'Baut im Team einen Kran aus 3-mm-Sperrholz mit Handkurbel. Er hebt 200 g bei 250 mm Ausladung um 250 mm an und steht mit und ohne Last sicher. Bestimmt seine Lastkurve: gerechnet und gemessen. Ihr stellt den Kran am Tag der offenen Tür im Februar mit einer Tafel aus.',
  thema: 'Kran',
  phasen: [
    { name: 'Planen', wochen: 1, heft: 'S. 1–9' },
    { name: 'Konzipieren', wochen: 2, heft: 'S. 10–18' },
    { name: 'Entwerfen', wochen: 3, heft: 'S. 19–39' },
    { name: 'Ausarbeiten', wochen: 2, heft: 'S. 40–49' },
  ],
  meilensteine: [
    { titel: 'Anforderungsliste fertig', tag: 7, pruefung: 'anforderungen', heft: 'S. 9' },
    { titel: 'Lösung festgelegt (Freigabe durch die Lehrkraft)', tag: 21, pruefung: 'loesung', freigabe: true, heft: 'S. 16–18' },
    { titel: 'Entwurf fertig: Gegengewicht und Winde berechnet, Teile gezeichnet', tag: 42, pruefung: 'umsetzung', heft: 'S. 19–39' },
    { titel: 'Kran gebaut, Kippversuch ausgewertet', tag: 56, pruefung: 'tests', heft: 'S. 40–47' },
  ],
  abgabe: { titel: 'Tafel und Dokumentation abgeben', tag: 56 },
  anforderungen: [
    { art: 'F', text: 'Hebt eine Last bei 250 mm Ausladung um 250 mm an', wert: '200', einheit: 'g', pruefkriterium: '200 g bei 250 mm einhängen, 250 mm hochkurbeln; der Kran kippt nicht', gesperrt: true },
    { art: 'F', text: 'Steht mit Last und ohne Last sicher', wert: '2', einheit: '', pruefkriterium: 'Standsicherheit S ≥ 2 in beiden Fällen gerechnet (Maßwerk: beide Ampeln grün); Kipplast gemessen ≥ 400 g bei 250 mm', gesperrt: true },
    { art: 'F', text: 'Hält die Last, wenn man die Kurbel loslässt', wert: '30', einheit: 's', pruefkriterium: 'Kurbel loslassen, Stoppuhr; erfüllt, wenn die Last 30 s nicht sinkt', gesperrt: true },
    { art: 'F', text: 'Kraft an der Kurbel', wert: '2', einheit: 'N', pruefkriterium: 'Mit dem Federkraftmesser am Kurbelgriff messen; erfüllt bis 2 N', gesperrt: true },
    { art: 'F', text: 'Grundfläche höchstens 200 mm × 200 mm', wert: '200', einheit: 'mm', pruefkriterium: 'Fuß mit dem Lineal messen', gesperrt: true },
    { art: 'F', text: 'Werkstoff: Sperrholz 3 mm; Schrauben, Achsen und Schnecke aus dem 3D-Drucker', wert: '3', einheit: 'mm', pruefkriterium: 'Dicke mit dem Messschieber messen; Stückliste prüfen', gesperrt: true },
    { art: 'F', text: 'Löcher im Raster 12,5 mm, verschraubt und wieder zerlegbar', wert: '12,5', einheit: 'mm', pruefkriterium: 'Lochabstand über zehn Löcher messen (112,5 mm); Ausleger mit der Hand abschrauben', gesperrt: true },
  ],
  gesamtfunktion: 'Eine Last heben, ohne umzukippen',
  funktionen: [
    { text: 'Last tragen', ideen: ['Fester Haken', 'Lose Rolle'] },
    { text: 'Seil führen', ideen: ['Rolle an der Auslegerspitze'] },
    { text: 'Kraft verstärken', ideen: ['Kurbel mit Seiltrommel', 'Schnecke'] },
    { text: 'Last halten', ideen: ['Selbsthemmende Schnecke', 'Sperrklinke'] },
    { text: 'Kippen verhindern', ideen: ['Gegengewicht', 'Breiter Fuß'] },
  ],
  kriterien: [
    { text: 'Standsicherheit', gewicht: 40, anforderung: 2 },
    { text: 'Last halten', gewicht: 30, anforderung: 3 },
    { text: 'Kleine Kurbelkraft', gewicht: 20, anforderung: 4 },
    { text: 'Gut zu bauen', gewicht: 10, anforderung: 0 },
  ],
  gewichteGesperrt: false, kriterienGesperrt: false,
  pflichtkapitel: ['auftrag', 'anforderungen', 'loesung', 'rechnungen', 'plaene', 'tests', 'reflexion'],
  abgabeSperre: false, pruefungenAus: [],
  fertigWenn: [
    'Jede Festforderung ist im Testplan mit einem gemessenen Wert geprüft.',
    'Die Rechnungen für Gegengewicht und Winde hängen als Foto an ihrem Arbeitspaket.',
    'Die Lastkurve ist gerechnet und gemessen.',
    'Die Stückliste nennt auch Schrauben, Muttern, Achsen und Hülsen mit Länge und Anzahl.',
  ],
  heft: { titel: 'NIT 8A Der Kran', schritte: { auftrag: 'S. 1: Ein Kran, der nicht umkippt', anforderungen: 'S. 9: Anforderungen an unseren Kran', loesung: 'S. 10–18: Konzipieren, morphologischer Kasten, Bewertung, Review', umsetzung: 'S. 19–41: Entwerfen (Lochraster, Kippen, Gegengewicht, Winde) und Bauen', pruefen: 'S. 44–47: Kippversuch und Hypothese', doku: 'S. 49: Tafel und Doku' } },
  skizzePflicht: true,
  versuche: [
    { titel: 'Kippversuch', art: 'technik', frage: 'Bei welcher Last kippt unser Kran bei 200, 250 und 300 mm Ausladung – und stimmt die Vorhersage?', phase: 4, heft: 'S. 44–47' },
  ],
  arbeitspakete: [
    { titel: 'Gegengewicht berechnen (mit und ohne Last)', phase: 3 },
    { titel: 'Winde: Kurbel, Trommel, Schnecke auslegen', phase: 3 },
    { titel: 'Fuß und Turm in Maßwerk zeichnen', phase: 3 },
    { titel: 'Ausleger und Gegenausleger in Maßwerk zeichnen', phase: 3 },
    { titel: 'Stückliste mit Schrauben und Laserdatei prüfen', phase: 3 },
  ],
};

export const SOLARFAHRZEUG_HEFT: Vorlage = {
  id: 'nit8-solarfahrzeug', name: 'Das Solarfahrzeug (Heft NIT 8B)', klasse: 'Klasse 8', stufe: 'einstieg', vorgehen: 'kombiniert', sprintlaenge: 'phase',
  dauer: '15 Wochen',
  auftrag: 'Baut im Team ein Solarfahrzeug. Solarmodul und Motor stammen aus dem Bausatz; Getriebe, Räder und Chassis konstruiert und lasert ihr selbst, aus 2 × A4 Pappelsperrholz 2 mm und 1 × A5 Acrylglas 2 mm. Es fährt ohne Akku 2 m geradeaus unter der Rennlampe, die auf einem Wagen mitfährt, so schnell wie möglich. Ihr stellt es beim Schulfest im Sommer mit einer Tafel aus.',
  thema: 'Solarfahrzeug',
  phasen: [
    { name: 'Projektstart', wochen: 1, heft: 'S. 1–4' },
    { name: 'Sprint 1: Energiequelle', wochen: 4, heft: 'S. 5–23' },
    { name: 'Sprint 2: Antrieb', wochen: 3, heft: 'S. 24–36' },
    { name: 'Sprint 3: Fahrwerk', wochen: 3, heft: 'S. 37–48' },
    { name: 'Sprint 4: Testen und Optimieren', wochen: 3, heft: 'S. 49–59' },
    { name: 'Abschluss', wochen: 1, heft: 'S. 60' },
  ],
  meilensteine: [
    { titel: 'Rennregeln und Backlog fertig', tag: 7, pruefung: 'backlog', heft: 'S. 4' },
    { titel: 'Sprint 1: Kennlinie der Zelle unter der Rennlampe gemessen', tag: 35, pruefung: 'sprint-1', heft: 'S. 5–23' },
    { titel: 'Sprint 2: Motor vermessen, Getriebe in zwei Stufen berechnet (Freigabe durch die Lehrkraft vor dem Lasern)', tag: 56, pruefung: 'sprint-2', freigabe: true, heft: 'S. 24–36' },
    { titel: 'Sprint 3: Fahrzeug gebaut, erster Lauf', tag: 77, pruefung: 'sprint-3', heft: 'S. 37–48' },
    { titel: 'Sprint 4: Änderung getestet, Median aus fünf Läufen', tag: 98, pruefung: 'tests', heft: 'S. 49–59' },
  ],
  abgabe: { titel: 'Tafel und Dokumentation abgeben', tag: 105 },
  anforderungen: [
    { art: 'F', text: 'Fährt nur mit Solarmodul und Motor aus dem Bausatz, ohne Akku', wert: '', einheit: '', pruefkriterium: 'Sichtprüfung: keine weitere Energiequelle eingebaut', gesperrt: true },
    { art: 'F', text: 'Fährt die Rennstrecke unter der Lampe ohne Anschieben', wert: '2', einheit: 'm', pruefkriterium: 'Start im Stand an der Startlinie; erfüllt, wenn es die Ziellinie in drei von drei Läufen erreicht', gesperrt: true },
    { art: 'F', text: 'Bleibt in der Spur', wert: '10', einheit: 'cm', pruefkriterium: 'Seitliche Abweichung an der Ziellinie mit dem Lineal messen; erfüllt bis 10 cm', gesperrt: true },
    { art: 'F', text: 'Getriebe, Räder und Chassis selbst konstruiert und gelasert, nur aus dem ausgegebenen Material (2 × A4 Pappelsperrholz 2 mm, 1 × A5 Acrylglas 2 mm)', wert: '', einheit: '', pruefkriterium: 'Zeichnungen und Laserdateien hängen an den Arbeitspaketen; kein weiteres Plattenmaterial verbaut', gesperrt: true },
    { art: 'F', text: 'Grundfläche höchstens 300 mm × 200 mm', wert: '300 × 200', einheit: 'mm', pruefkriterium: 'Mit dem Lineal messen', gesperrt: true },
    { art: 'W', text: 'Masse möglichst klein', wert: '150', einheit: 'g', pruefkriterium: 'Mit der Küchenwaage wiegen', gesperrt: true },
    { art: 'W', text: 'Zeit für 2 m möglichst klein (Median aus fünf Läufen)', wert: '', einheit: 's', pruefkriterium: 'Fünf Läufe stoppen, Median bilden', gesperrt: true },
  ],
  gesamtfunktion: 'Fahrzeug mit dem Licht der Rennlampe bewegen',
  funktionen: [
    { text: 'Energie wandeln', ideen: ['Solarmodul direkt am Motor'] },
    { text: 'Drehzahl anpassen (Getriebe)', ideen: ['Eine Stufe: Ritzel 10 auf Rad 50 Zähne (i = 5), Modul 1', 'Zwei Stufen aus Acrylglas: Ritzel 10 auf Rad 30, Ritzel 10 auf Rad 50 (i = 15), Modul 1'] },
    { text: 'Fahrzeug tragen', ideen: ['Chassis aus Sperrholz mit Aussparungen und hochkant geleimten Randleisten', 'Chassis aus Acrylglas, genau geschnitten, aber schwerer'] },
    { text: 'Räder lagern', ideen: ['Lagerböcke aus Acrylglas mit Loch 2,2 mm, Stellringe außen', 'Kunststoff-Gleitlager in gelaserten Bohrungen'] },
    { text: 'Geradeaus fahren', ideen: ['Starre Vorderachse'] },
  ],
  kriterien: [
    { text: 'Zeit für 2 m', gewicht: 50, anforderung: 7 },
    { text: 'Masse', gewicht: 30, anforderung: 6 },
    { text: 'Gut zu bauen', gewicht: 20, anforderung: 0 },
  ],
  gewichteGesperrt: false, kriterienGesperrt: false,
  pflichtkapitel: ['auftrag', 'anforderungen', 'backlog', 'umsetzung', 'versuche', 'plaene', 'rechnungen', 'stueckliste', 'tests', 'reflexion'],
  abgabeSperre: false, pruefungenAus: [],
  fertigWenn: [
    'Jede Festforderung ist im Testplan mit einem gemessenen Wert geprüft.',
    'Kennlinie der Zelle, Motormessung und Übersetzungsrechnung hängen als Foto an ihren Arbeitspaketen.',
    'Die Zeit für 2 m ist als Median aus fünf Läufen eingetragen, vor und nach einer Änderung.',
  ],
  heft: { titel: 'NIT 8B Das Solarfahrzeug', schritte: { auftrag: 'S. 1–2: Mit Licht ins Rennen', anforderungen: 'S. 4: Unsere Rennregeln', loesung: 'S. 24–36: Antrieb berechnen', umsetzung: 'S. 37–48: Fahrwerk und Zusammenbau', pruefen: 'S. 50–55: Testen', doku: 'S. 60: Tafel für das Schulfest und Doku' } },
  skizzePflicht: true,
  versuche: [
    { titel: 'Kennlinie der Solarzelle', art: 'nawi', frage: 'Welche Stromstärke liefert unsere Zelle unter der Rennlampe bei welcher Spannung?', phase: 2, heft: 'S. 16–17' },
    { titel: 'Solarzelle unter der Lampe', art: 'nawi', frage: 'Wie hängt der Kurzschlussstrom unserer Zelle vom Abstand zur Lampe ab?', phase: 2, heft: 'S. 20–21' },
    { titel: 'Den Motor vermessen', art: 'technik', frage: 'Welche Kennwerte hat der Motor unseres Bausatzes bei 2 V?', phase: 3, heft: 'S. 29' },
    { titel: 'Probestück für Bohrungen', art: 'technik', frage: 'Welche Löcher klemmen, in welchen dreht sich die Achse?', phase: 4, heft: 'S. 44' },
    { titel: 'Ausrollversuch', art: 'technik', frage: 'Welche Räder und Lager rollen am weitesten?', phase: 4, heft: 'S. 47' },
    { titel: 'Eine Änderung testen', art: 'technik', frage: 'Macht unsere Änderung das Fahrzeug schneller (Median aus fünf Läufen)?', phase: 5, heft: 'S. 53–55' },
  ],
  arbeitspakete: [
    { titel: 'Übersetzung berechnen', phase: 3 },
    { titel: 'Zahnräder in Maßwerk erzeugen und lasern', phase: 3 },
    { titel: 'Getriebe auf dem Prüfbrett testen', phase: 3 },
    { titel: 'Fahrwerk skizzieren und Stückliste anlegen', phase: 4 },
    { titel: 'Chassis, Räder, Lager zeichnen und lasern', phase: 4 },
    { titel: 'Fahrzeug zusammenbauen, erster Lauf', phase: 4 },
    { titel: 'Testplan schreiben', phase: 5 },
    { titel: 'Fünf Läufe messen, Median bilden', phase: 5 },
    { titel: 'Tafel für das Schulfest', phase: 5, heft: 'S. 60' },
  ],
};
