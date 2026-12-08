import { describe, expect, it } from 'vitest';
import {
  angelegt, begonnenAm, beitraege, burndown, burnup, erledigtAm, kennzahlen, schaetzKurz, schaetzWert, spalteAm, sprintKarten, zugMerken,
} from '../src/core/arbeitsfluss';
import { dokuSetzen } from '../src/core/doku';
import { leereKarte, leererSprint, leeresProjekt, type Karte, type Projekt, type Spalte } from '../src/core/modell';
import { dateienZuProjekt, schreibplan } from '../src/core/ordner';
import type { Messen } from '../src/core/satz';

const messen: Messen = (t, _f, s) => t.length * s * 0.18;

/** Karte mit Verlauf: angelegt, dann Züge [Tag, Spalte] */
function karte(id: string, punkte: number, wer: string[], anlage: string, zuege: [string, Spalte][], sprint = 'S-1'): Karte {
  const k: Karte = { ...leereKarte(id, `Paket ${id}`), punkte, verantwortlich: wer, sprint, ...angelegt(anlage) };
  for (const [am, nach] of zuege) { zugMerken(k, nach, am); k.spalte = nach; k.seit = am; }
  return k;
}

function projekt(): Projekt {
  const p = leeresProjekt({ name: 'Solarboot', stufe: 'fortgeschritten', vorgehen: 'kombiniert' }, 'x');
  p.team = [{ id: 'P-01', name: 'Lena Kraus', klasse: '9a', konto: 'lena', rolle: 'scrumMaster', aufgabe: '', staerken: '' },
    { id: 'P-02', name: 'Tim Ott', klasse: '9a', konto: '', rolle: 'mitglied', aufgabe: '', staerken: '' }];
  p.sprints = [{ ...leererSprint('S-1'), ziel: 'Rumpf schwimmt', beginn: '2027-01-11', ende: '2027-01-15', status: 'laeuft' }];
  p.karten = [
    karte('K-001', 3, ['P-01'], '2027-01-11', [['2027-01-11', 'inArbeit'], ['2027-01-12', 'erledigt']]),
    karte('K-002', 5, ['P-02'], '2027-01-11', [['2027-01-12', 'inArbeit'], ['2027-01-14', 'erledigt']]),
    karte('K-003', 2, ['P-01', 'P-02'], '2027-01-11', [['2027-01-13', 'inArbeit']]),
    karte('K-004', 0, [], '2027-01-13', []),
  ];
  return p;
}

describe('Arbeitsfluss', () => {
  it('Schätzung: im Einstieg klein/mittel/groß als 1/3/5, sonst Story Points', () => {
    expect(schaetzKurz(3, 'einstieg')).toBe('M');
    expect(schaetzKurz(8, 'einstieg')).toBe('L');
    expect(schaetzWert(2, 'einstieg')).toBe(1);
    expect(schaetzKurz(8, 'profi')).toBe('8');
    expect(schaetzKurz(0, 'profi')).toBe('');
  });

  it('Verlauf: Spalte an einem Tag, begonnen und erledigt', () => {
    const k = projekt().karten[1];
    expect(spalteAm(k, '2027-01-10')).toBeNull();
    expect(spalteAm(k, '2027-01-11')).toBe('zuTun');
    expect(spalteAm(k, '2027-01-13')).toBe('inArbeit');
    expect(spalteAm(k, '2027-01-14')).toBe('erledigt');
    expect(begonnenAm(k)).toBe('2027-01-12');
    expect(erledigtAm(k)).toBe('2027-01-14');
  });

  it('ältere Karte ohne Verlauf: `seit` zählt, der erste Zug nimmt den alten Stand mit', () => {
    const k: Karte = { ...leereKarte('K-009', 'alt'), spalte: 'inArbeit', seit: '2027-01-05' };
    expect(spalteAm(k, '2027-01-04')).toBe('zuTun');
    expect(spalteAm(k, '2027-01-06')).toBe('inArbeit');
    zugMerken(k, 'erledigt', '2027-01-08'); k.spalte = 'erledigt';
    expect(k.verlauf).toEqual([{ am: '2027-01-05', nach: 'inArbeit' }, { am: '2027-01-08', nach: 'erledigt' }]);
    expect(begonnenAm(k)).toBe('2027-01-05');
  });

  it('Burndown: offene Story Points je Tag, nach heute leer, später angelegte Pakete erst ab ihrem Tag', () => {
    const p = projekt();
    const bd = burndown(p, p.sprints[0], '2027-01-14')!;
    expect(bd.tage).toEqual(['2027-01-11', '2027-01-12', '2027-01-13', '2027-01-14', '2027-01-15']);
    expect(bd.offen).toEqual([10, 7, 7, 2, null]); // K-004 ist ungeschätzt (0)
    expect(bd.start).toBe(10);
    expect(bd.einheit.punkte).toBe(true);
  });

  it('ohne Schätzung zählt jedes Arbeitspaket als 1', () => {
    const p = projekt(); for (const k of p.karten) k.punkte = 0;
    expect(burndown(p, p.sprints[0], '2027-01-15')!.offen).toEqual([3, 2, 3, 2, 2]);
    expect(kennzahlen(p).einheit.name).toBe('Arbeitspakete');
  });

  it('wer hat was gemacht: gemeinsame Pakete werden geteilt, ohne Verantwortliche extra', () => {
    const p = projekt(); p.karten[2].spalte = 'erledigt';
    const b = beitraege(p);
    expect(b.map(x => [x.person?.name ?? 'ohne', x.erledigt.length, x.punkte])).toEqual([['Lena Kraus', 2, 4], ['Tim Ott', 2, 6], ['ohne', 0, 0]]);
  });

  it('Sprint-Abschluss: unfertige Pakete bleiben im Burndown des alten Sprints', () => {
    const p = projekt(); const s = p.sprints[0];
    s.status = 'fertig'; s.abschluss = { am: '2027-01-15', karten: ['K-001', 'K-002', 'K-003', 'K-004'], offen: ['K-003', 'K-004'] };
    p.karten[2].sprint = 'S-2'; p.karten[3].sprint = 'S-2';
    expect(sprintKarten(p, s).map(k => k.id)).toEqual(['K-001', 'K-002', 'K-003', 'K-004']);
    expect(burndown(p, s, '2027-02-01')!.offen.at(-1)).toBe(2);
  });

  it('ohne Sprints: erledigt über die Zeit', () => {
    const p = projekt(); p.vorgehen = 'vdi'; p.sprints = [];
    const bu = burnup(p, '2027-01-14')!;
    expect(bu.erledigt.at(-1)).toBe(8);
    expect(bu.gesamt.at(-1)).toBe(10);
  });

  it('Datei: Punkte, Verlauf und Abschluss kommen zurück; alte Größe S/M/L wird zu 1/3/5', () => {
    const p = projekt(); p.sprints[0].abschluss = { am: '2027-01-15', karten: ['K-001'], offen: [] };
    const d = schreibplan(p, {}, 'lena', 'x').dateien;
    const roh = d['karten/K-004.json']; const alt0 = typeof roh === 'string' ? JSON.parse(roh) : roh;
    const alt = { ...alt0, groesse: 'L' }; delete alt.punkte; const altText = JSON.stringify(alt);
    const q = dateienZuProjekt({ ...d, 'karten/K-004.json': altText }).projekt;
    expect(q.karten[1].punkte).toBe(5);
    expect(q.karten[1].verlauf).toEqual(p.karten[1].verlauf);
    expect(q.karten[3].punkte).toBe(5);
    expect(q.sprints[0].abschluss).toEqual({ am: '2027-01-15', karten: ['K-001'], offen: [] });
  });

  it('Doku: Kapitel Umsetzung zeigt Kennzahlen, Personen, Zeitleiste, Burndown und Sprint kurz', () => {
    const text = dokuSetzen(projekt(), messen, () => null, { stand: '15.01.2027', heute: '2027-01-14' }).seiten
      .flatMap(s => s.ops).map(o => 'text' in o ? o.text : '').join(' | ');
    for (const t of ['4 Arbeitspakete, 2 erledigt', '10 Story Points, davon 8 erledigt', 'Wer hat was gemacht?', 'Lena Kraus', 'ohne Verantwortliche',
      'Zeitleiste: was wann', 'Burndown je Sprint', 'Sprint 1: Rumpf schwimmt', '2 von 4 Arbeitspaketen erledigt']) expect(text).toContain(t);
  });
});

describe('Belege im Testplan', () => {
  it('alte Datei: Textfeld und Fotos werden je ein Beleg; beim Schreiben bleibt das alte Format zusätzlich da', async () => {
    const { leeresProjekt, testZu } = await import('../src/core/modell');
    const p = leeresProjekt({ name: 'X', stufe: 'profi', vorgehen: 'kombiniert' }, 'x');
    p.anforderungen = [{ id: 'A-001', text: 'fährt 5 m', art: 'F', wert: '5', einheit: 'm', pruefkriterium: '', quelle: '', aenderung: '' }];
    const t = testZu(p, 'A-001'); t.ergebnis = 'erfuellt';
    t.belege = [{ id: 'B1', text: '5,2 m', foto: '' }, { id: 'B2', text: 'Ziel erreicht', foto: 'abcdef12.jpg' }];
    const d = schreibplan(p, {}, 'lena', 'x').dateien;
    const roh = JSON.parse(d['tests/T-A-001.json']);
    expect(roh.beleg).toBe('5,2 m\nZiel erreicht'); expect(roh.fotos).toEqual(['abcdef12.jpg']);
    expect(dateienZuProjekt(d).projekt.tests[0].belege).toEqual(t.belege);
    const alt = JSON.stringify({ ...roh, belege: undefined, beleg: 'dreimal gefahren', fotos: ['00000001.jpg', '00000002.jpg'] });
    expect(dateienZuProjekt({ ...d, 'tests/T-A-001.json': alt }).projekt.tests[0].belege).toEqual([
      { id: 'B1', text: 'dreimal gefahren', foto: '' }, { id: 'B2', text: '', foto: '00000001.jpg' }, { id: 'B3', text: '', foto: '00000002.jpg' }]);
    const text = dokuSetzen(p, messen, () => ({ b: 4, h: 3 }), { stand: '1.1.2027' }).seiten.flatMap(s => s.ops).map(o => 'text' in o ? o.text : '').join(' | ');
    expect(text).toContain('2 Belege'); expect(text).toContain('5,2 m'); expect(text).toContain('Ziel erreicht');
  });
});

describe('Sprints in kurz', () => {
  it('Überschriften ohne „Sprint (Arbeitsabschnitt)s“, im Einstieg deutsche Wörter', () => {
    const p = projekt(); p.stufe = 'einstieg'; p.sprints[0].gezeigt = 'Rumpf im Becken';
    const text = dokuSetzen(p, messen, () => null, { stand: '15.01.2027', heute: '2027-01-14' }).seiten.flatMap(s => s.ops).map(o => 'text' in o ? o.text : '').join(' | ');
    expect(text).toContain('Sprints (Arbeitsabschnitte): Ziel, Ergebnis, Rückblick');
    expect(text).toContain('Sprint 1 · 11.01.–15.01.2027');
    expect(text).toContain('Vorführen');
    expect(text).not.toContain('Arbeitsabschnitt)s');
  });
});
