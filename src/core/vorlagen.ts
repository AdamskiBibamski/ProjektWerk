/**
 * Mitgelieferte Projektvorlagen (Konzept 5.11). In Etappe 1 als feste Datei im Programm; der Vorlagen-Editor der
 * Lehrkraft und `.pwvorlage` kommen mit Etappe 5. Werte, die von Material, Bausatz und Raum abhängen, stehen als „…“
 * da: Erfunden ist nichts außer dem Aufbau. Gewichte der Bewertung sind ein Vorschlag zum Anpassen.
 * Rein, damit testbar.
 */
import { leeresProjekt, tageDazu, type Anforderung, type Projekt, type Termin } from './modell';
import type { Stufe } from './schritte';

export interface VorlageKurz { id: string; name: string; klasse: string; stufe: Stufe; dauer: string; auftrag: string }

export const VORLAGEN: readonly VorlageKurz[] = [
  {
    id: 'solarfahrzeug', name: 'Solarfahrzeug', klasse: 'Klasse 8', stufe: 'einstieg', dauer: '8 Wochen',
    auftrag: 'Baut ein Fahrzeug, das nur mit Sonnenenergie (Solarzelle) eine Strecke geradeaus fährt.',
  },
  {
    id: 'windkraftanlage', name: 'Windkraftanlage', klasse: 'Klasse 11', stufe: 'profi', dauer: '10 Wochen',
    auftrag: 'Entwickelt eine kleine Windkraftanlage, die bei einem Gebläse im Klassenzimmer möglichst viel elektrische Leistung abgibt.',
  },
];

const QUELLE = 'Vorlage der Lehrkraft';
const anf = (id: string, art: 'F' | 'W', text: string, wert = '', einheit = ''): Anforderung =>
  ({ id, art, text, wert, einheit, pruefkriterium: '', quelle: QUELLE, aenderung: '', gesperrt: true });

type Phase = { name: string; wochen: number };

/** Termine aus dem Beginn: Phasen nacheinander, dann die Meilensteine (Titel, Tag ab Beginn) und die Abgabe */
function termineAus(beginn: string, phasen: Phase[], meilensteine: [string, number][], abgabe: [string, number]): Termin[] {
  const termine: Termin[] = [{ id: 'T-01', titel: 'Projektbeginn', datum: beginn, art: 'beginn' }];
  let tag = 0; let nr = 2;
  const t = (titel: string, art: Termin['art'], abTag: number) => termine.push({ id: `T-${String(nr++).padStart(2, '0')}`, titel, datum: beginn ? tageDazu(beginn, abTag) : '', art });
  phasen.forEach((ph, i) => { if (i > 0) t(`Phase ${ph.name}`, 'phase', tag); tag += ph.wochen * 7; });
  for (const [titel, ab] of meilensteine) t(titel, 'meilenstein', ab);
  t(abgabe[0], 'abgabe', abgabe[1]);
  return termine;
}

/**
 * Projekt aus einer Vorlage. `beginn` (JJJJ-MM-TT) legt die Termine fest: Phasen nacheinander, Meilensteine an den
 * Phasengrenzen bzw. Sprintenden.
 */
export function ausVorlage(vorlageId: string, name: string, beginn: string): Projekt {
  if (vorlageId === 'solarfahrzeug') return solarfahrzeug(name, beginn);
  if (vorlageId === 'windkraftanlage') return windkraftanlage(name, beginn);
  throw new Error('Diese Vorlage gibt es nicht.');
}

function solarfahrzeug(name: string, beginn: string): Projekt {
  const v = VORLAGEN[0];
  const p = leeresProjekt({ name, stufe: v.stufe, vorgehen: 'kombiniert' });
  const phasen: Phase[] = [
    { name: 'Planen', wochen: 1 }, { name: 'Konzipieren', wochen: 2 },
    { name: 'Entwerfen und Bauen', wochen: 4 }, { name: 'Ausarbeiten und Wettfahrt', wochen: 1 },
  ];
  // Pflichtkapitel nach Konzept 5.11
  p.vorlage = { id: v.id, name: v.name, auftrag: v.auftrag, phasen, pflichtkapitel: ['anforderungen', 'loesung', 'fotos', 'tests', 'bedienung', 'reflexion'], abgabeSperre: true };
  p.sprintlaenge = 'fest';
  p.steckbrief.thema = 'Solarfahrzeug';
  p.termine = termineAus(beginn, phasen, [
    ['Anforderungsliste fertig', 7], ['Lösung festgelegt (Freigabe durch die Lehrkraft)', 21], ['Erste Probefahrt', 35], ['Wettfahrt', 49],
  ], ['Dokumentation abgeben', 56]);
  p.anforderungen = [
    anf('A-001', 'F', 'Fährt nur mit der ausgegebenen Solarzelle und dem ausgegebenen Motor'),
    anf('A-002', 'F', 'Abmessungen höchstens (Länge × Breite)', '… × …', 'mm'),
    anf('A-003', 'F', 'Fährt geradeaus über die Teststrecke', '…', 'm'),
    anf('A-004', 'W', 'Möglichst schnell'),
    anf('A-005', 'W', 'Möglichst leicht'),
    anf('A-006', 'W', 'Materialkosten höchstens', '…', '€'),
  ];

  const l = p.loesung;
  l.gesamtfunktion = 'Fahrzeug mit Sonnenenergie bewegen';
  l.funktionen = [
    { id: 'F-01', text: 'Energie wandeln' },
    { id: 'F-02', text: 'Energie übertragen (Getriebe)' },
    { id: 'F-03', text: 'Fahrzeug tragen' },
    { id: 'F-04', text: 'Fahrzeug geradeaus halten' },
  ];
  // je Zeile eine Beispiel-Teillösung, weitere findet das Team
  l.teilloesungen = [
    { id: 'TL-001', funktion: 'F-01', text: 'Solarzelle direkt am Motor' },
    { id: 'TL-002', funktion: 'F-02', text: 'Zahnräder' },
    { id: 'TL-003', funktion: 'F-03', text: 'Rahmen aus Holzleisten' },
    { id: 'TL-004', funktion: 'F-04', text: 'Starre Vorderachse' },
  ];
  l.kriterien = [
    { id: 'K-01', text: 'Möglichst schnell', gewicht: 40, anforderung: 'A-004' },
    { id: 'K-02', text: 'Möglichst leicht', gewicht: 30, anforderung: 'A-005' },
    { id: 'K-03', text: 'Geringe Materialkosten', gewicht: 30, anforderung: 'A-006' },
  ];
  l.gewichteGesperrt = true;
  return p;
}

function windkraftanlage(name: string, beginn: string): Projekt {
  const v = VORLAGEN[1];
  const p = leeresProjekt({ name, stufe: v.stufe, vorgehen: 'kombiniert' });
  const phasen: Phase[] = [
    { name: 'Planen', wochen: 1 }, { name: 'Konzipieren', wochen: 2 },
    { name: 'Entwerfen, Bauen, Messen', wochen: 6 }, { name: 'Ausarbeiten und Präsentieren', wochen: 1 },
  ];
  p.vorlage = { id: v.id, name: v.name, auftrag: v.auftrag, phasen, pflichtkapitel: ['auftrag', 'anforderungen', 'loesung', 'umsetzung', 'tagebuch', 'stueckliste', 'tests', 'produkt', 'bedienung', 'fotos', 'reflexion'], abgabeSperre: true };
  p.sprintlaenge = 'fest';
  p.steckbrief.thema = 'Windkraftanlage';
  p.termine = termineAus(beginn, phasen, [
    ['Anforderungsliste und Backlog', 7], ['Konzept abgenommen (Freigabe durch die Lehrkraft)', 21],
    ['Sprint 1: Rotor drehbar', 35], ['Sprint 2: Leistung gemessen', 49], ['Sprint 3: verbessert', 63], ['Präsentation', 70],
  ], ['Dokumentation abgeben', 70]);
  p.anforderungen = [
    anf('A-001', 'F', 'Rotordurchmesser höchstens', '…', 'mm'),
    anf('A-002', 'F', 'Arbeitet mit dem Gebläse im festen Abstand', '…', 'm'),
    anf('A-003', 'F', 'Generator aus dem Bestand der Schule'),
    anf('A-004', 'F', 'Steht sicher, Rotor gegen Berühren geschützt'),
    anf('A-005', 'W', 'Elektrische Leistung möglichst hoch (gemessen mit Last …)', '…', 'W'),
    anf('A-006', 'W', 'Läuft bei wenig Wind an'),
    anf('A-007', 'W', 'Leise'),
  ];
  const l = p.loesung;
  l.gesamtfunktion = 'Windenergie in elektrische Energie wandeln';
  l.funktionen = [
    { id: 'F-01', text: 'Windenergie aufnehmen (Rotor)' },
    { id: 'F-02', text: 'Drehzahl anpassen' },
    { id: 'F-03', text: 'Energie wandeln (Generator)' },
    { id: 'F-04', text: 'Anlage tragen' },
    { id: 'F-05', text: 'Anlage zum Wind ausrichten' },
  ];
  // Kriterien aus den Wunschforderungen vorgegeben, Gewichte legt das Team selbst fest und begründet sie
  l.kriterien = [
    { id: 'K-01', text: 'Elektrische Leistung', gewicht: 0, anforderung: 'A-005' },
    { id: 'K-02', text: 'Anlaufen bei wenig Wind', gewicht: 0, anforderung: 'A-006' },
    { id: 'K-03', text: 'Geräusch', gewicht: 0, anforderung: 'A-007' },
  ];
  l.kriterienGesperrt = true;
  return p;
}
