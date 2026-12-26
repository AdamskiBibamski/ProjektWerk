/**
 * Eingebaute Vorlagen zu den Arbeitsheften der Klassen 9 bis 11: „Dämmerungsschalter“ (Heft 9A), „mBot-Mission“ (9B),
 * „Klimabox“ (10A), „Windkraftanlage“ (11A) und „Energiemonitor“ (11B). Die Hefte nennen diese Namen auf S. 4, also nicht umbenennen. Anforderungen, Sprints und
 * Arbeitspakete stehen so im Heft. Eine Heftseite am Arbeitspaket steht nur da, wo sie bekannt ist; sonst gilt die des Sprints.
 * Wochen: 85 Stunden im Jahr sind etwa 1,5 Doppelstunden je Woche; der Projektstart steckt in den Doppelstunden von Sprint 1.
 */
import type { Vorlage, VorlageAnforderung, VorlageArbeitspaket } from './vorlagen';

const anf = (art: 'F' | 'W', text: string, wert = '', einheit = ''): VorlageAnforderung => ({ art, text, wert, einheit, pruefkriterium: '', gesperrt: true });
/** Arbeitspakete einer Phase: Titel oder [Titel, Heftseite] */
const pakete = (phase: number, ...liste: (string | [string, string])[]): VorlageArbeitspaket[] =>
  liste.map(x => typeof x === 'string' ? { titel: x, phase } : { titel: x[0], phase, heft: x[1] });

export const KLIMABOX: Vorlage = {
  id: 'klimabox', name: 'Klimabox', klasse: 'Klasse 10', stufe: 'fortgeschritten', vorgehen: 'kombiniert', sprintlaenge: 'phase', dauer: '22 Wochen',
  auftrag: 'Entwickelt eine Klimabox, die eine eingestellte Temperatur zwischen 20 und 30 °C hält und den Verlauf aufzeichnet. Am Ende forscht ihr damit.',
  thema: 'Klimabox',
  phasen: [
    { name: 'Projektstart', wochen: 1, heft: 'S. 4' },
    { name: 'Sprint 1: Messen', wochen: 4, heft: 'S. 7–23' },
    { name: 'Sprint 2: Heizen und Lüften', wochen: 6, heft: 'S. 24–40' },
    { name: 'Sprint 3: Platine', wochen: 4, heft: 'S. 41–47' },
    { name: 'Sprint 4: Besser regeln und forschen', wochen: 7, heft: 'ab S. 48' },
  ],
  meilensteine: [
    { titel: 'Anforderungsliste fertig', tag: 7, pruefung: 'anforderungen', heft: 'S. 4' },
    { titel: 'Sprint 1: Temperatur kalibriert gemessen und aufgezeichnet', tag: 35, pruefung: 'sprint-1', heft: 'S. 7–23' },
    { titel: 'Sprint 2: Box hält die Temperatur mit dem Zweipunktregler', tag: 77, pruefung: 'sprint-2', heft: 'S. 24–40' },
    { titel: 'Sprint 3: Platine gelötet, geprüft und eingebaut', tag: 105, pruefung: 'sprint-3', heft: 'S. 41–47' },
    { titel: 'Sprint 4: P-Regler eingestellt, Versuch ausgewertet', tag: 154, pruefung: 'sprint-4', heft: 'ab S. 48' },
  ],
  abgabe: { titel: 'Dokumentation und Bericht abgeben', tag: 154 },
  anforderungen: [
    anf('F', 'Hält eine einstellbare Temperatur (Sollwert 20 bis 30 °C), Abweichung höchstens', '1', '°C'),
    anf('F', 'Misst die Temperatur kalibriert, Fehler höchstens', '0,5', '°C'),
    anf('W', 'Regelt ohne ständiges Schalten'),
    anf('F', 'Heizung, Lüfter und Sensor sitzen auf einer eigenen Platine'),
    anf('F', 'Speichert die Temperatur alle', '10', 's'),
    anf('F', 'Elektrische Leistung der Heizung höchstens (Netzteil 12 V)', '7', 'W'),
    anf('W', 'Gehäuse gedämmt, Deckel durchsichtig'),
  ],
  gesamtfunktion: 'Temperatur in einer Box messen, regeln und aufzeichnen',
  funktionen: ['Temperatur messen', 'Luft erwärmen', 'Mit Raumluft lüften', 'Temperatur regeln', 'Messwerte speichern', 'Wärme in der Box halten'].map(text => ({ text, ideen: [] })),
  // Gewichte legt das Team fest
  kriterien: [{ text: 'Hält die Temperatur genau', gewicht: 0, anforderung: 1 }, { text: 'Schaltet selten', gewicht: 0, anforderung: 3 }, { text: 'Gut gedämmt und einsehbar', gewicht: 0, anforderung: 7 }],
  gewichteGesperrt: false, kriterienGesperrt: false,
  pflichtkapitel: ['auftrag', 'anforderungen', 'umsetzung', 'plaene', 'rechnungen', 'code', 'tests', 'produkt', 'reflexion'],
  abgabeSperre: false, pruefungenAus: [],
  fertigWenn: ['Alle Festforderungen sind im Testplan mit einem gemessenen Wert geprüft.', 'Kalibrierung und Aufheizkurve sind dokumentiert.', 'Der Versuch mit der Klimabox ist ausgewertet, der Bericht ist geschrieben.'],
  heft: { titel: 'NIT 10A Klimabox', schritte: { anforderungen: 'S. 4: Anforderungen' } },
  arbeitspakete: [
    ...pakete(2, 'Kasten konstruieren und lasern', 'Heißleiter an den Uno anschließen', ['Messwerte speichern und mitteln', 'S. 14'], 'Zahl in Temperatur umrechnen', 'Sensor kalibrieren', 'Aufzeichnung zehn Minuten testen'),
    ...pakete(3, 'Heizleistung berechnen, Widerstand auswählen', ['Schaltung mit MOSFET in SteckWerk und auf dem Steckbrett aufbauen', 'S. 29'], 'Abschaltung bei Störung programmieren und testen', 'Aufheizkurve messen', ['Zweipunktregler schreiben und einstellen', 'S. 38']),
    ...pakete(4, 'Lötplan zeichnen und gegenprüfen lassen', 'Platine zuschneiden und löten', 'Platine ohne Netzteil, dann mit Netzteil prüfen', 'Platine und Uno an der Box befestigen, Kabel sichern'),
    ...pakete(5, ['P-Regler einbauen und Kp einstellen', 'S. 53'], ['KI beauftragen und Vorschlag prüfen', 'S. 57'], 'Forschungsfrage und Versuchsplan', 'Versuch aufbauen, eine Woche messen', 'Auswerten und Bericht schreiben'),
  ],
};

export const WINDKRAFTANLAGE: Vorlage = {
  id: 'windkraftanlage', name: 'Windkraftanlage', klasse: 'Klasse 11', stufe: 'profi', vorgehen: 'kombiniert', sprintlaenge: 'phase', dauer: '15 Wochen',
  auftrag: 'Entwickelt eine kleine Windkraftanlage für den Schulwindkanal, die möglichst viel elektrische Leistung abgibt und ihre Messwerte drahtlos an eine Basisstation überträgt.',
  thema: 'Windkraftanlage',
  phasen: [
    { name: 'Projektstart', wochen: 1, heft: 'S. 4' },
    { name: 'Sprint 1: Rotor und Turm', wochen: 3, heft: 'S. 6–21' },
    { name: 'Sprint 2: Generator', wochen: 3, heft: 'S. 22–32' },
    { name: 'Sprint 3: Messen und funken', wochen: 4, heft: 'S. 33–49' },
    { name: 'Sprint 4: Bilanz und Funktionsmodell', wochen: 4, heft: 'ab S. 50' },
  ],
  meilensteine: [
    { titel: 'Anforderungsliste fertig', tag: 7, pruefung: 'anforderungen', heft: 'S. 4' },
    { titel: 'Konzept abgenommen (Freigabe durch die Lehrkraft)', tag: 10, pruefung: 'loesung', freigabe: true },
    { titel: 'Sprint 1: Rotor und Turm stehen im Windkanal', tag: 28, pruefung: 'sprint-1', heft: 'S. 6–21' },
    { titel: 'Sprint 2: Leistungskennlinie gemessen', tag: 49, pruefung: 'sprint-2', heft: 'S. 22–32' },
    { titel: 'Sprint 3: Messwerte kommen an der Basisstation an', tag: 77, pruefung: 'sprint-3', heft: 'S. 33–49' },
    { titel: 'Sprint 4: Energiebilanz und Funktionsmodell fertig', tag: 105, pruefung: 'sprint-4', heft: 'ab S. 50' },
  ],
  abgabe: { titel: 'Dokumentation abgeben und präsentieren', tag: 105 },
  anforderungen: [
    anf('F', 'Rotor passt in den Schulwindkanal, Durchmesser höchstens', '250', 'mm'),
    anf('F', 'Turm kippt bei höchster Windgeschwindigkeit nicht, Sicherheit mindestens', '1,5'),
    anf('W', 'Blattwinkel verstellbar', '5 bis 30', '°'),
    anf('F', 'Generator liefert messbare Leistung, bei 8 m/s mindestens', '0,5', 'W'),
    anf('F', 'Leistungskennlinie mit je 3 Wiederholungen, Windgeschwindigkeiten mindestens', '6'),
    anf('F', 'Datenlogger speichert v, U, P und n alle', '1', 's'),
    anf('F', 'Überträgt die Messwerte drahtlos zur Basisstation (ESP-NOW)'),
    anf('W', 'Anzeige an der Basisstation'),
  ],
  gesamtfunktion: 'Windenergie in elektrische Energie wandeln',
  funktionen: ['Windenergie aufnehmen (Rotor)', 'Drehzahl anpassen', 'Energie wandeln (Generator)', 'Anlage tragen', 'Messwerte erfassen und übertragen'].map(text => ({ text, ideen: [] })),
  // Kriterien vorgegeben, Gewichte legt das Team selbst fest und begründet sie
  kriterien: [{ text: 'Elektrische Leistung', gewicht: 0, anforderung: 4 }, { text: 'Standsicherheit', gewicht: 0, anforderung: 2 }, { text: 'Blattwinkel gut verstellbar', gewicht: 0, anforderung: 3 }],
  gewichteGesperrt: false, kriterienGesperrt: true,
  pflichtkapitel: ['auftrag', 'anforderungen', 'loesung', 'umsetzung', 'tagebuch', 'stueckliste', 'tests', 'produkt', 'bedienung', 'fotos', 'reflexion'],
  abgabeSperre: true, pruefungenAus: [],
  fertigWenn: ['Die Leistungskennlinie ist gemessen und mit dem Betz-Wert verglichen.', 'Alle Festforderungen sind im Test erfüllt.', 'Die Dokumentation ist abgegeben und die Präsentation gehalten.'],
  heft: { titel: 'NIT 11A Windkraftanlage', schritte: { anforderungen: 'S. 4: Anforderungen' } },
  // „Blattwinkel“, nicht „Anstellwinkel“: Einstellen lässt sich nur der Blattwinkel (Heft S. 12)
  versuche: [
    { titel: 'Blattwinkel und Flügelform', art: 'technik', frage: 'Welcher Blattwinkel und welche Flügelform liefern im Windkanal die größte Leistung?', phase: 2 },
    { titel: 'Leistung im Wind', art: 'nawi', frage: 'Mit welcher Potenz der Windgeschwindigkeit wächst die elektrische Leistung der Anlage?', phase: 4 },
  ],
  arbeitspakete: [
    ...pakete(2, 'Rotor mit verstellbaren Blättern konstruieren und fertigen', 'Turm auslegen und bauen', 'Windgeschwindigkeit im Kanal messen'),
    ...pakete(3, 'Motor als Generator auswählen', 'Übersetzung bauen', 'Drehmoment und Drehzahl messen', ['Schaltung mit Gleichrichter aufbauen', 'S. 30'], ['Beste Last finden, Kennlinie aufnehmen', 'S. 29–31']),
    ...pakete(4, ['Python-Einstieg', 'S. 33–34'], 'Messschaltung mit Spannungsteiler und Hallsensor', ['Datenlogger', 'S. 36–41'], ['Basisstation mit Anzeige', 'S. 42–43']),
    ...pakete(5, 'Energiebilanz messen', 'Sankey-Diagramm zeichnen', 'Funktionsmodell fertigstellen und testen', 'Präsentation vorbereiten'),
  ],
};

/** Datenschutz: Keine Angabe fragt nach einzelnen Räumen oder Personen; gemessen wird ein Gebäudeteil */
export const ENERGIEMONITOR: Vorlage = {
  id: 'energiemonitor', name: 'Energiemonitor', klasse: 'Klasse 11', stufe: 'profi', vorgehen: 'kombiniert', sprintlaenge: 'phase', dauer: '9 Wochen',
  auftrag: 'Entwickelt einen Energiemonitor für einen Gebäudeteil der Schule: Er misst Verbrauch und Außentemperatur, sagt den Tagesverbrauch voraus und hilft euch, Vorschläge mit Zahlen zu begründen.',
  thema: 'Energiemonitor',
  phasen: [
    { name: 'Projektstart', wochen: 1, heft: 'S. 4' },
    { name: 'Sprint 1: Sensorknoten', wochen: 2, heft: 'S. 6–15' },
    { name: 'Sprint 2: Daten verstehen', wochen: 2, heft: 'S. 16–25' },
    { name: 'Sprint 3: Vorhersage', wochen: 2, heft: 'S. 26–34' },
    { name: 'Sprint 4: Bewerten und handeln', wochen: 2, heft: 'ab S. 35' },
  ],
  meilensteine: [
    { titel: 'Anforderungsliste fertig', tag: 7, pruefung: 'anforderungen', heft: 'S. 4' },
    { titel: 'Sprint 1: Sensorknoten misst und funkt', tag: 21, pruefung: 'sprint-1', heft: 'S. 6–15' },
    { titel: 'Sprint 2: Tageswerte ausgewertet', tag: 35, pruefung: 'sprint-2', heft: 'S. 16–25' },
    { titel: 'Sprint 3: Vorhersage mit mittlerem Fehler', tag: 49, pruefung: 'sprint-3', heft: 'S. 26–34' },
    { titel: 'Sprint 4: Vorschläge mit Zahlen begründet', tag: 63, pruefung: 'sprint-4', heft: 'ab S. 35' },
  ],
  abgabe: { titel: 'Dokumentation und Bericht abgeben', tag: 63 },
  anforderungen: [
    anf('F', 'Misst die Energie eines Gebäudeteils, Abweichung höchstens', '2', '%'),
    anf('F', 'Misst die Außentemperatur, Fehler höchstens', '0,5', '°C'),
    anf('F', 'Funkt die Werte zur Basis alle', '15', 'min'),
    anf('F', 'Speichert die Werte mindestens', '4', 'Wochen'),
    anf('F', 'Sagt den Tagesverbrauch voraus und gibt den mittleren Fehler an'),
    anf('F', 'Erhebt keine Daten, die einzelne Personen erkennbar machen'),
    anf('F', 'Zustimmung von Schulleitung und Hausmeister liegt schriftlich vor'),
    anf('W', 'Anzeige im Foyer'),
  ],
  gesamtfunktion: 'Energieverbrauch eines Gebäudeteils erfassen und vorhersagen',
  funktionen: ['Energie erfassen', 'Außentemperatur messen', 'Werte übertragen', 'Werte speichern', 'Verbrauch vorhersagen'].map(text => ({ text, ideen: [] })),
  // Gewichte legt das Team fest
  kriterien: [{ text: 'Misst genau', gewicht: 0, anforderung: 1 }, { text: 'Überträgt zuverlässig', gewicht: 0, anforderung: 3 }, { text: 'Schützt die Daten', gewicht: 0, anforderung: 6 }],
  gewichteGesperrt: false, kriterienGesperrt: false,
  pflichtkapitel: ['auftrag', 'anforderungen', 'umsetzung', 'versuche', 'plaene', 'code', 'tests', 'produkt', 'reflexion'],
  abgabeSperre: false, pruefungenAus: [],
  fertigWenn: ['Die Zustimmung liegt vor, und die Daten lassen keine einzelnen Personen erkennen.', 'Die Vorhersage ist mit Testdaten geprüft, der mittlere Fehler ist angegeben.', 'Der Bericht enthält Vorschläge, die mit Zahlen begründet sind.'],
  heft: { titel: 'NIT 11B Energiemonitor', schritte: { anforderungen: 'S. 4: Anforderungen' } },
  versuche: [
    { titel: 'Forschung: Kälte oder Licht?', art: 'nawi', frage: 'Hängt der Tagesverbrauch stärker von der Außentemperatur oder von der Helligkeit draußen ab?', phase: 4 },
  ],
  arbeitspakete: [
    ...pakete(2, 'Zustimmung einholen, Zähler auswählen', ['Schaltung in SteckWerk und auf dem Steckbrett', 'S. 11'], ['Impulse zählen und funken', 'S. 8–11'], ['Basis im Technikraum aufbauen', 'S. 12–13'], 'Einen Tag lang mit dem Zähler vergleichen'),
    ...pakete(3, 'Rohdaten aufräumen, Tageswerte bilden', 'Streudiagramm Verbrauch über Temperatur', 'r und Ausgleichsgerade berechnen', 'Mögliche Störvariablen suchen', 'Eine KI-Auswertung prüfen'),
    ...pakete(4, 'Trainings- und Testdaten trennen', 'Gerade berechnen, mittleren Fehler bestimmen', ['Modell auf das Board laden', 'S. 34']),
    ...pakete(5, 'Daten-Steckbrief', 'Last und Sonne über einen Tag vergleichen', 'Versorgung in vier Bereichen bewerten', 'Vorschläge mit Zahlen ableiten', 'Bericht schreiben'),
  ],
};

/** Ein Sprint je Phase. Prüfkriterien, Funktionen, Bewertungskriterien und die Forschungsfrage erarbeiten die Teams im Heft selbst: Sie bleiben mit Absicht leer */
export const DAEMMERUNGSSCHALTER: Vorlage = {
  id: 'daemmerungsschalter', name: 'Dämmerungsschalter', klasse: 'Klasse 9', stufe: 'fortgeschritten', vorgehen: 'kombiniert', sprintlaenge: 'phase', dauer: '10 Wochen',
  auftrag: 'Entwickelt einen Dämmerungsschalter: Eine LED geht bei Dunkelheit von selbst an und bei Tageslicht wieder aus. Die Schwelle ist einstellbar, die Schaltung lötet ihr auf eine Streifenrasterplatine.',
  thema: 'Dämmerungsschalter',
  phasen: [
    { name: 'Planen', wochen: 1, heft: 'S. 4–9' },
    { name: 'Konzipieren', wochen: 3, heft: 'S. 10–20' },
    { name: 'Entwerfen', wochen: 3, heft: 'S. 21–31' },
    { name: 'Ausarbeiten', wochen: 3, heft: 'S. 32–47' },
  ],
  // Bedingungen ohne Sprintnummer: Ob Planen schon ein eigener Sprint ist, entscheidet das Team
  meilensteine: [
    { titel: 'Anforderungsliste fertig (Freigabe durch die Lehrkraft)', tag: 7, pruefung: 'anforderungen', freigabe: true, heft: 'S. 5' },
    { titel: 'Konzept als Blockbild: Sensor, Spannungsteiler, Transistor, LED', tag: 28, pruefung: 'loesung', heft: 'S. 20' },
    { titel: 'Schaltung auf dem Steckbrett getestet', tag: 49, pruefung: 'probe', heft: 'S. 28' },
    { titel: 'Gelötete Schaltung eingestellt, jede Festforderung getestet', tag: 70, pruefung: 'tests', heft: 'S. 45' },
  ],
  abgabe: { titel: 'Dokumentation abgeben', tag: 70 },
  anforderungen: [
    { ...anf('F', 'LED geht bei Dunkelheit an, bei Tageslicht aus'), pruefkriterium: 'Sensor abdecken und aufdecken' },
    anf('F', 'Schaltschwelle mit einem Drehwiderstand einstellbar'),
    { ...anf('W', 'Schaltet ohne Flackern'), pruefkriterium: 'Sensor langsam abdecken' },
    anf('F', 'Batterie (Block)', '9', 'V'),
    anf('F', 'Stromstärke durch die LED höchstens', '20', 'mA'),
    anf('F', 'Streifenrasterplatine, gelötet, höchstens', '50 × 100', 'mm'),
    anf('W', 'Ruhestrom bei Tageslicht höchstens', '0,1', 'mA'),
  ],
  gesamtfunktion: 'LED abhängig von der Helligkeit schalten', funktionen: [], kriterien: [],
  gewichteGesperrt: false, kriterienGesperrt: false,
  pflichtkapitel: ['auftrag', 'anforderungen', 'umsetzung', 'versuche', 'plaene', 'rechnungen', 'tests', 'reflexion'],
  abgabeSperre: false, pruefungenAus: [],
  fertigWenn: ['Die gelötete Schaltung ist eingestellt, und jede Festforderung ist im Testplan geprüft.', 'Kennlinien, Schaltplan und Lötplan sind dokumentiert.', 'Zehn Fotowiderstände sind gemessen und ausgewertet.'],
  heft: { titel: 'NIT 9A Dämmerungsschalter', schritte: { anforderungen: 'S. 5: Anforderungen' } },
  // Messen und Auswerten gehört zum Versuch, deshalb steht es nicht noch einmal bei den Arbeitspaketen
  versuche: [{ titel: 'Zehn Fotowiderstände', art: 'nawi', frage: '', phase: 4, heft: 'S. 43' }],
  arbeitspakete: [
    ...pakete(2, 'Bauteile erkennen und sortieren', 'Kennlinie des Fotowiderstands aufnehmen', 'Kennlinie der LED aufnehmen', 'Transistor mit dem Datenblatt verstehen', 'Konzept als Blockbild darstellen'),
    ...pakete(3, 'Widerstände berechnen', 'Schaltplan zeichnen', 'Aufbau in SteckWerk testen (F4, F5)', 'Steckbrett aufbauen', 'Testen und Fehler suchen'),
    ...pakete(4, 'Platine planen und Lötplan drucken', 'Platine löten und prüfen', 'Schwelle einstellen und testen', 'Forschungsfrage und Hypothese formulieren'),
  ],
};

/** Ein anderes Projekt als „mBot im Labyrinth“. Prüfkriterien, Funktionen und Bewertungskriterien erarbeiten die Teams im Heft selbst */
export const MBOT_MISSION: Vorlage = {
  id: 'mbot-mission', name: 'mBot-Mission', klasse: 'Klasse 9', stufe: 'fortgeschritten', vorgehen: 'kombiniert', sprintlaenge: 'phase', dauer: '19 Wochen',
  auftrag: 'Baut und programmiert euren mBot so, dass er nach dem Start allein einen Gegenstand im Feld findet, ihn greift und in den Startbereich bringt. Sensorhalter und Greifer konstruiert und druckt ihr selbst.',
  thema: 'mBot-Mission',
  phasen: [
    { name: 'Projektstart', wochen: 1, heft: 'S. 4' },
    { name: 'Sprint 1: Grundlagen und Steuern', wochen: 5, heft: 'S. 5–25' },
    { name: 'Sprint 2: Wahrnehmen', wochen: 4, heft: 'S. 26–39' },
    { name: 'Sprint 3: Greifen', wochen: 5, heft: 'S. 40–56' },
    { name: 'Sprint 4: Regeln', wochen: 4, heft: 'ab S. 57' },
  ],
  meilensteine: [
    { titel: 'Anforderungsliste fertig', tag: 7, pruefung: 'anforderungen', heft: 'S. 4' },
    { titel: 'Sprint 1: mBot fährt ein Quadrat', tag: 42, pruefung: 'sprint-1', heft: 'S. 5–25' },
    { titel: 'Sprint 2: Sensorhalter gedruckt und getestet', tag: 70, pruefung: 'sprint-2', heft: 'S. 26–39' },
    { titel: 'Sprint 3: Greifer gedruckt und getestet', tag: 105, pruefung: 'sprint-3', heft: 'S. 40–56' },
    { titel: 'Sprint 4: Mission zusammengesetzt und getestet', tag: 133, pruefung: 'sprint-4', heft: 'ab S. 57' },
  ],
  abgabe: { titel: 'Dokumentation abgeben', tag: 133 },
  anforderungen: [
    anf('F', 'Fährt nach dem Start ohne Eingriff'),
    anf('F', 'Findet den Gegenstand im Feld, Erfolg in mindestens', '3 von 5', 'Läufen'),
    anf('F', 'Greift ihn und bringt ihn in den Startbereich'),
    anf('F', 'Hält den Gegenstand, auch wenn man den Roboter anhebt', '10', 's'),
    anf('W', 'Zeit für die Mission (Median aus drei Läufen)', 'möglichst klein'),
    anf('F', 'Sensorhalter und Greifer selbst konstruiert und gedruckt', 'PLA'),
    anf('F', 'Greifer mit einem Servo'),
    anf('W', 'Masse der Anbauten höchstens', '100', 'g'),
  ],
  gesamtfunktion: 'Einen Gegenstand selbstständig finden, greifen und in den Startbereich bringen', funktionen: [], kriterien: [],
  gewichteGesperrt: false, kriterienGesperrt: false,
  pflichtkapitel: ['auftrag', 'anforderungen', 'umsetzung', 'versuche', 'plaene', 'rechnungen', 'code', 'tests', 'reflexion'],
  abgabeSperre: false, pruefungenAus: [],
  fertigWenn: ['Alle Festforderungen sind im Testplan geprüft.', 'Sensorhalter und Greifer sind selbst konstruiert, gedruckt und getestet.', 'Das Programm der Mission ist dokumentiert, die Zeit ist der Median aus drei Läufen.'],
  heft: { titel: 'NIT 9B mBot-Mission', schritte: { anforderungen: 'S. 4: Anforderungen' } },
  versuche: [{ titel: 'Schall und Temperatur', art: 'nawi', frage: 'Misst der Ultraschallsensor bei Kälte einen anderen Abstand als bei Wärme?', phase: 3, heft: 'S. 34' }],
  arbeitspakete: [
    ...pakete(2, 'Ablaufpläne zeichnen', 'Erste Programme in RoboWerk (Grundlagen 1–10)', 'Eigene Funktionen schreiben', 'Geradeaus fahren und drehen', 'Quadrat fahren'),
    ...pakete(3, 'Sensoren auslesen', 'Kennlinie des Ultraschallsensors aufnehmen', 'Sensorhalter konstruieren, Normblatt ableiten', 'Sensorhalter drucken und testen'),
    ...pakete(4, 'Greifprinzip auswählen', 'Servo anschließen und Mitte einstellen', 'Motorkennlinien messen', 'Haftreibungszahl messen, Greifer berechnen', 'Greifer konstruieren, drucken, testen'),
    ...pakete(5, 'Abstand halten, Totband einstellen', 'Der Linie folgen', 'Gegenstand suchen', 'Phasen planen und einzeln testen', 'Mission zusammensetzen und testen'),
  ],
};
