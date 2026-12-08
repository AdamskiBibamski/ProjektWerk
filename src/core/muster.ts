/**
 * Musterprojekt „Kresse und Temperatur“ (Klasse 10): ein fertig ausgefülltes Forschungsvorhaben aus der Vorlage, damit
 * Schülerinnen und Schüler sehen, wie ein guter Forschungsbericht aussieht. Alle Messwerte sind ausgedacht und als
 * Beispielwerte gekennzeichnet (Name, Deckblatt, Beobachtung, Auswertung). Rein, damit testbar; `npm run muster`
 * legt daraus `beispiele/Musterprojekt_Kresse.pwz` an.
 */
import { tageDazu, type Karte, type Projekt, type Sprint, type Tagebuch } from './modell';
import { messreiheAusPlan } from './forschung';
import { ausVorlage, KRESSE } from './vorlagen';

export const MUSTER_HINWEIS = 'Musterprojekt: Alle Messwerte sind ausgedachte Beispielwerte, keine echte Messung.';

/** Beispielwerte: Median der Keimlingshöhe (mm) je Schale nach 7 Tagen */
export const KRESSE_WERTE: readonly (readonly [string, string, string, string])[] = [
  ['15', '11', '13', '10'],
  ['20', '21', '19', '23'],
  ['25', '29', '27', '31'],
  ['30', '21', '24', '18'],
];

export function kresseMuster(beginn = '2027-02-01'): Projekt {
  const p = ausVorlage(KRESSE, 'Musterprojekt Kresse (Beispielwerte)', beginn);
  const tag = (n: number) => tageDazu(beginn, n);
  p.id = 'muster-kresse';
  p.doku.untertitel = MUSTER_HINWEIS;
  p.doku.schule = 'Beispielschule';
  p.steckbrief = {
    ...p.steckbrief,
    problem: 'Kresse keimt auf der Fensterbank im Winter langsamer als im Sommer. Wir wollen wissen, ob das an der Temperatur liegt.',
    ziel: 'Wir finden heraus, bei welcher Temperatur Kresse in einer Woche am höchsten wächst.',
    fuerWen: 'unsere Klasse und alle, die Kresse ziehen',
    machbarZeit: 'ja', machbarMaterial: 'ja', machbarKoennen: 'unsicher', machbarNotiz: 'Unsicher: ob die Klimabox die Temperatur hält. Wir prüfen das im Vorversuch.',
  };
  p.team = [
    { id: 'P-01', name: 'Mia (Beispiel)', klasse: '10b', konto: '', rolle: 'scrumMaster', aufgabe: 'Zeitwächter', staerken: 'Planen, Präsentieren' },
    { id: 'P-02', name: 'Jonas (Beispiel)', klasse: '10b', konto: '', rolle: 'mitglied', aufgabe: 'Materialwart, Fotos', staerken: 'Basteln, Messen' },
    { id: 'P-03', name: 'Elif (Beispiel)', klasse: '10b', konto: '', rolle: 'mitglied', aufgabe: 'Protokoll', staerken: 'Rechnen, Dokumentieren' },
  ];
  p.teamvertrag = ['Wer misst, trägt den Wert sofort in die Tabelle ein.', 'Wir gießen jeden Tag, auch wenn jemand fehlt: Wer fehlt, sagt vorher Bescheid.', 'Wir entscheiden gemeinsam und hören einander zu.'];

  const f = p.forschung;
  f.beobachtung = 'Auf der Fensterbank über der Heizung keimte unsere Kresse schneller als auf der kalten Fensterbank im Flur. (Beispiel)';
  f.hypothese = 'Je wärmer es ist, desto höher wachsen die Keimlinge in einer Woche, aber nur bis etwa 25 °C. Bei 30 °C wachsen sie wieder weniger.';
  f.begruendung = 'Keimung und Wachstum laufen über Enzyme. Enzyme arbeiten bei höherer Temperatur schneller, bis zu einem Optimum. Darüber werden sie langsamer oder geschädigt, und die Keimlinge trocknen schneller aus.';
  f.vorwissen = 'Enzyme haben ein Temperaturoptimum; bei Pflanzen liegt es oft zwischen 20 und 30 °C [1]. Kresse keimt schon nach ein bis zwei Tagen und lässt sich nach einer Woche gut messen [2].';
  f.quellen = [
    { id: 'Q-01', titel: 'Biologiebuch der Klasse, Kapitel Enzyme (Beispielangabe)', fundstelle: 'Seitenzahl aus eurem Buch', verlaesslich: 'ja', notiz: 'Temperaturoptimum von Enzymen, Diagramm Reaktionsgeschwindigkeit' },
    { id: 'Q-02', titel: 'Anleitung auf der Samentüte (Beispielangabe)', fundstelle: 'Rückseite der Packung', verlaesslich: 'teilweise', notiz: 'Keimdauer 2 Tage, erntereif nach 7 Tagen; Hersteller will verkaufen, sagt aber nichts über Temperaturen' },
  ];
  f.ablauf = '1. Je Schale zwei Lagen Watte einlegen und mit 10 ml Wasser befeuchten.\n2. 30 Samen gleichmäßig verteilen, Schale beschriften (Temperatur, Nummer).\n3. Je drei Schalen in die Klimabox bei 15, 20, 25 und 30 °C stellen, gleiche Lampe, 12 Stunden Licht.\n4. Jeden Tag 10 ml Wasser dazu, Temperatur mit dem Thermometer prüfen und notieren.\n5. Nach 7 Tagen in jeder Schale 10 Keimlinge zufällig auswählen, Höhe messen, den Median eintragen.';
  f.vorversuch = 'Zwei Schalen drei Tage bei 25 °C: Die Watte trocknete mit 5 ml am Tag aus. Deshalb gießen wir 10 ml. Die Box hielt 25 °C auf etwa 1 °C genau.';

  const m = messreiheAusPlan(f);
  m.reihen = ['Schale 1', 'Schale 2', 'Schale 3'];
  m.werte = KRESSE_WERTE.map(z => [...z]);
  f.messreihe = m;

  f.auswertung = 'Beispielwerte: Von 15 °C bis 25 °C steigt der Mittelwert deutlich, von 11,3 mm auf 29 mm. Bei 30 °C sinkt er auf 21 mm. Die Spannweiten der Stufen überschneiden sich zwischen 25 °C und 30 °C nicht, der Rückgang ist also größer als die Schwankung zwischen den Schalen. Bei 30 °C schwanken die Werte am stärksten (6 mm).';
  f.urteil = 'bestaetigt';
  f.fehlerZufall = 'Beim Messen der gebogenen Keimlinge mit dem Lineal ist der Wert auf etwa 1 mm ungenau. Die Keimlinge einer Schale sind unterschiedlich hoch; deshalb nehmen wir den Median von 10 Keimlingen.';
  f.fehlerSystem = 'Bei 30 °C trocknete die Watte schneller aus; vielleicht wuchsen die Keimlinge dort wegen Wassermangel weniger und nicht wegen der Temperatur. Die Lampe hat die Box zusätzlich erwärmt (bis 1 °C).';
  f.guete = {
    objektiv: 'Wir haben vorher festgelegt, wie gemessen wird (Lineal an der Watte anlegen, bis zur Spitze der Blätter). Zwei Personen haben je Schale gemessen.',
    reliabel: 'Drei Schalen je Temperatur; die Werte einer Stufe liegen höchstens 6 mm auseinander.',
    valide: 'Wir messen die Höhe, nicht die Masse. Höhe ist nur ein Teil von „Wachstum“; bei 30 °C waren die Keimlinge auch dünner.',
  };
  f.fazit = 'In unserem Versuch (Beispielwerte) wuchs Kresse bei 25 °C am höchsten. Wärmer als 25 °C war nicht besser: Bei 30 °C wuchs sie wieder weniger. Unsere Hypothese ist damit bestätigt.';
  f.ausblick = 'Wir würden bei 30 °C mehr gießen, um Wassermangel auszuschließen, und zusätzlich 27,5 °C messen, um das Optimum genauer zu finden. Spannend wäre auch die Masse der Keimlinge statt der Höhe.';

  // Backlog, Sprints und Arbeitspakete: so könnte ein Team das Vorhaben in drei Sprints organisieren
  p.backlog = [
    { id: 'B-01', text: 'Box und Lampe vorbereiten, Temperatur prüfen', anforderungen: [], punkte: 2 },
    { id: 'B-02', text: 'Plakat für die Präsentation', anforderungen: [], punkte: 3 },
  ];
  const s = (n: number, ziel: string, a: number, e: number, status: Sprint['status'], extra: Partial<Sprint> = {}): Sprint => ({
    id: `S-${n}`, ziel, beginn: tag(a), ende: tag(e), phase: '', status, gezeigt: '', rueckmeldung: '', gut: [], schlecht: [], aendern: [], vertrag: [], ...extra,
  });
  p.sprints = [
    s(1, 'Frage, Hypothese und Versuchsplan stehen; der Plan ist freigegeben.', 0, 13, 'fertig', {
      gezeigt: 'Versuchsplan mit vier Temperaturen und drei Schalen je Stufe.', rueckmeldung: 'Lehrkraft: Plan freigegeben; achtet bei 30 °C auf die Wassermenge.',
      gut: [{ id: 'N-01', text: 'Die Hypothese war schnell klar, weil wir Enzyme gerade in Bio hatten.' }],
      schlecht: [{ id: 'N-02', text: 'Wir haben zu spät gemerkt, dass die Box nur bis 30 °C geht.' }],
      aendern: [{ id: 'N-03', text: 'Material vorher ausprobieren (Vorversuch).' }], vertrag: ['ja', 'ja', 'teilweise'],
      abschluss: { am: tag(13), karten: ['K-001', 'K-002', 'K-003'], offen: [] },
    }),
    s(2, 'Alle 12 Schalen sind gemessen und eingetragen.', 14, 27, 'fertig', {
      gezeigt: 'Messtabelle mit allen Werten, Fotos der Schalen am Tag 7.', rueckmeldung: 'Lehrkraft: gut dokumentiert; schreibt auf, warum ihr den Median nehmt.',
      gut: [{ id: 'N-04', text: 'Jeden Tag gegossen, keine Schale vergessen.' }],
      schlecht: [{ id: 'N-05', text: 'Bei 30 °C war die Watte einmal fast trocken.' }],
      aendern: [{ id: 'N-06', text: 'Im Bericht die Fehlerquelle Wasser nennen.' }], vertrag: ['ja', 'teilweise', 'ja'],
      abschluss: { am: tag(27), karten: ['K-004', 'K-005', 'K-006'], offen: [] },
    }),
    s(3, 'Auswertung und Forschungsbericht sind fertig.', 28, 41, 'laeuft'),
  ];
  const k = (n: number, titel: string, sprint: string, spalte: Karte['spalte'], wer: string[], punkte: number, a: number, notiz = ''): Karte => ({
    id: `K-${String(n).padStart(3, '0')}`, titel, spalte, sprint, verantwortlich: wer, anforderungen: [], backlog: '', punkte, notiz, haken: [], fotos: [], dateien: [], seit: tag(a),
    verlauf: [{ am: tag(a - 3 < 0 ? 0 : a - 3), nach: 'inArbeit' }, ...(spalte === 'erledigt' ? [{ am: tag(a), nach: 'erledigt' as const }] : [])],
  });
  p.karten = [
    k(1, 'Quellen zu Enzymen und Keimung lesen', 'S-1', 'erledigt', ['P-03'], 2, 4),
    k(2, 'Hypothese mit Begründung schreiben', 'S-1', 'erledigt', ['P-01', 'P-03'], 2, 6),
    k(3, 'Versuchsplan und Vorversuch', 'S-1', 'erledigt', ['P-02'], 5, 12, 'Wassermenge nach dem Vorversuch von 5 auf 10 ml erhöht.'),
    k(4, 'Schalen ansetzen (12 Stück)', 'S-2', 'erledigt', ['P-02', 'P-01'], 3, 15),
    k(5, 'Täglich gießen und Temperatur notieren', 'S-2', 'erledigt', ['P-01', 'P-02', 'P-03'], 3, 21),
    k(6, 'Keimlinge messen, Median eintragen', 'S-2', 'erledigt', ['P-03', 'P-02'], 3, 22),
    k(7, 'Auswertung und Fehlerbetrachtung schreiben', 'S-3', 'inArbeit', ['P-03', 'P-01'], 5, 30),
    k(8, 'Präsentation vorbereiten', 'S-3', 'zuTun', ['P-01'], 3, 28),
  ];
  const tb = (person: string, n: number, text: string): Tagebuch => ({ id: `${tag(n)}_${person}`, person, datum: tag(n), eintraege: [{ zeit: `${tag(n)}T10:30:00`, art: 'abschluss', gestern: '', heute: '', hindernis: '', text, foto: '' }] });
  p.tagebuch = [
    tb('P-03', 4, 'Zwei Quellen zu Enzymen gelesen und notiert.'),
    tb('P-02', 12, 'Vorversuch ausgewertet: 5 ml Wasser reichen nicht.'),
    tb('P-01', 15, 'Zwölf Schalen angesetzt und beschriftet.'),
    tb('P-03', 22, 'Alle Schalen gemessen, je 10 Keimlinge.'),
  ];
  p.reflexionen = [
    { person: 'P-01', produkt: 'Unser Ergebnis ist klar, aber bei 30 °C wissen wir nicht sicher, ob es an der Wärme oder am Wasser lag.', prozess: 'Als Scrum Master habe ich gelernt, die Aufgaben früh zu verteilen. Der Vorversuch hat uns viel Ärger gespart.' },
  ];
  for (const t of p.termine) if (t.titel === 'Versuchsplan (Freigabe)') t.freigegeben = { von: 'Lehrkraft (Beispiel)', am: tag(13) };
  return p;
}
