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
];

const QUELLE = 'Vorlage der Lehrkraft';
const anf = (id: string, art: 'F' | 'W', text: string, wert = '', einheit = ''): Anforderung =>
  ({ id, art, text, wert, einheit, pruefkriterium: '', quelle: QUELLE, aenderung: '', gesperrt: true });

/**
 * Projekt aus einer Vorlage. `beginn` (JJJJ-MM-TT) legt die Termine fest: Phasen nacheinander, Meilensteine an den
 * Phasengrenzen, Abgabe eine Woche nach der Wettfahrt.
 */
export function ausVorlage(vorlageId: string, name: string, beginn: string): Projekt {
  if (vorlageId !== 'solarfahrzeug') throw new Error('Diese Vorlage gibt es nicht.');
  const v = VORLAGEN[0];
  const p = leeresProjekt({ name, stufe: v.stufe, vorgehen: 'kombiniert' });
  const phasen = [
    { name: 'Planen', wochen: 1 }, { name: 'Konzipieren', wochen: 2 },
    { name: 'Entwerfen und Bauen', wochen: 4 }, { name: 'Ausarbeiten und Wettfahrt', wochen: 1 },
  ];
  p.vorlage = { id: v.id, name: v.name, auftrag: v.auftrag, phasen };
  p.sprintlaenge = 'fest';
  p.steckbrief.thema = 'Solarfahrzeug';

  const termine: Termin[] = [{ id: 'T-01', titel: 'Projektbeginn', datum: beginn, art: 'beginn' }];
  let tag = 0; let nr = 2;
  const t = (titel: string, art: Termin['art'], abTag: number) => termine.push({ id: `T-${String(nr++).padStart(2, '0')}`, titel, datum: beginn ? tageDazu(beginn, abTag) : '', art });
  phasen.forEach((ph, i) => { if (i > 0) t(`Phase ${ph.name}`, 'phase', tag); tag += ph.wochen * 7; });
  t('Anforderungsliste fertig', 'meilenstein', 7);
  t('Lösung festgelegt (Freigabe durch die Lehrkraft)', 'meilenstein', 21);
  t('Erste Probefahrt', 'meilenstein', 35);
  t('Wettfahrt', 'meilenstein', 49);
  t('Dokumentation abgeben', 'abgabe', 56);
  p.termine = termine;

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
