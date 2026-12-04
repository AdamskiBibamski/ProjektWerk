import { describe, it, expect } from 'vitest';
import { abgleichen, dateiName, feldName, konfliktLoesen, kennungUmbenennen, zusammen } from '../src/core/abgleich';
import { leereKarte, leeresProjekt, type Projekt } from '../src/core/modell';
import { schreibplan, type Dateien } from '../src/core/ordner';

const kopie = <T>(x: T): T => JSON.parse(JSON.stringify(x));
function start(): { p: Projekt; d: Dateien } {
  const p = leeresProjekt({ name: 'Windrad', stufe: 'profi', vorgehen: 'kombiniert' }, 'abc');
  p.team = [{ id: 'P-01', name: 'Lena', klasse: '11a', konto: 'lena', rolle: 'scrumMaster', aufgabe: '', staerken: '' }];
  p.karten = [{ ...leereKarte('K-001', 'Rotor bauen'), sprint: 'S-1' }, leereKarte('K-002', 'Mast bauen')];
  return { p, d: schreibplan(p, {}, 'lena', '2027-02-01T10:00:00Z').dateien };
}
/** „anderer PC“ ändert und speichert: Ergebnis ist der neue Stand auf dem Laufwerk */
function andererSpeichert(d: Dateien, p: Projekt, fn: (q: Projekt) => void, wer = 'tim'): Dateien {
  const q = kopie(p); fn(q);
  return schreibplan(q, d, wer, '2027-02-01T10:05:00Z').dateien;
}

describe('Werte zusammenführen', () => {
  it('Felder: jeder seins, gleiche Änderung kein Konflikt, verschiedene Konflikt', () => {
    const b = { a: 1, b: 1, c: 1 };
    expect(zusammen(b, { a: 2, b: 1, c: 3 }, { a: 1, b: 5, c: 3 })).toEqual({ wert: { a: 2, b: 5, c: 3 }, konflikte: [] });
    const r = zusammen(b, { a: 2, b: 1, c: 1 }, { a: 4, b: 1, c: 1 });
    expect(r.konflikte).toEqual([{ pfad: 'a', mein: 2, ihr: 4 }]);
    expect(zusammen(b, { a: 2, b: 1, c: 1 }, { a: 4, b: 1, c: 1 }, 'ihr').wert).toEqual({ a: 4, b: 1, c: 1 });
  });
  it('Listen mit Kennung: Einträge einzeln, neue von beiden, gelöschte bleiben weg', () => {
    const b = [{ id: 'x', t: 'A' }, { id: 'y', t: 'B' }];
    const l = [{ id: 'x', t: 'A2' }, { id: 'y', t: 'B' }, { id: 'l', t: 'neu lokal' }];
    const p = [{ id: 'x', t: 'A' }, { id: 'p', t: 'neu Platte' }];
    const r = zusammen(b, l, p);
    expect(r.konflikte).toEqual([]);
    expect(r.wert).toEqual([{ id: 'x', t: 'A2' }, { id: 'p', t: 'neu Platte' }, { id: 'l', t: 'neu lokal' }]);
  });
});

describe('Abgleich im Team', () => {
  it('Änderungen anderer an anderen Dateien werden übernommen, eigene bleiben', () => {
    const { p, d } = start();
    const platte = andererSpeichert(d, p, q => { q.karten[1].spalte = 'inArbeit'; });
    const ich = kopie(p); ich.karten[0].notiz = 'Blätter lasern';
    const r = abgleichen(d, ich, platte);
    expect(r.konflikte).toEqual([]);
    expect(r.vonPlatte).toEqual(['karten/K-002.json']);
    expect(r.projekt.karten[1].spalte).toBe('inArbeit');
    expect(r.projekt.karten[0].notiz).toBe('Blätter lasern');
    // danach schreibt dieser PC nur seine eigene Datei, mit höherer Fassung
    const plan = schreibplan(r.projekt, r.basis, 'lena', 'x');
    expect(Object.keys(plan.schreiben)).toEqual(['karten/K-001.json']);
  });
  it('gleiche Datei, verschiedene Felder: zusammengeführt ohne Rückfrage', () => {
    const { p, d } = start();
    const platte = andererSpeichert(d, p, q => { q.karten[0].spalte = 'erledigt'; });
    const ich = kopie(p); ich.karten[0].notiz = 'fertig gelasert';
    const r = abgleichen(d, ich, platte);
    expect(r.konflikte).toEqual([]);
    expect(r.projekt.karten[0]).toMatchObject({ spalte: 'erledigt', notiz: 'fertig gelasert' });
    const plan = schreibplan(r.projekt, r.basis, 'lena', 'x');
    expect(JSON.parse(plan.schreiben['karten/K-001.json']).fassung).toBe(3);
  });
  it('gleiches Feld verschieden geändert: Konflikt, nichts wird überschrieben, Lösung in beide Richtungen', () => {
    const { p, d } = start();
    const platte = andererSpeichert(d, p, q => { q.karten[0].titel = 'Rotor mit 3 Blättern'; q.karten[0].spalte = 'inArbeit'; });
    const ich = kopie(p); ich.karten[0].titel = 'Rotor mit 5 Blättern';
    const r = abgleichen(d, ich, platte);
    expect(r.konflikte).toHaveLength(1);
    const k = r.konflikte[0];
    expect(k).toMatchObject({ datei: 'karten/K-001.json', wer: 'tim', geloescht: null });
    expect(k.unterschiede).toEqual([{ pfad: 'titel', mein: 'Rotor mit 5 Blättern', ihr: 'Rotor mit 3 Blättern' }]);
    expect(r.projekt.karten[0].titel).toBe('Rotor mit 5 Blättern');
    expect(dateiName(k.datei, r.projekt)).toBe('Arbeitspaket 1 „Rotor mit 5 Blättern“');
    const mein = konfliktLoesen(r.projekt, r.basis, k, 'mein');
    expect(mein.projekt.karten[0]).toMatchObject({ titel: 'Rotor mit 5 Blättern', spalte: 'inArbeit' });
    const ihr = konfliktLoesen(r.projekt, r.basis, k, 'ihr');
    expect(ihr.projekt.karten[0]).toMatchObject({ titel: 'Rotor mit 3 Blättern', spalte: 'inArbeit' });
    // nach der Lösung ist die Datei des anderen die Basis: Speichern überschreibt wissentlich mit höherer Fassung
    expect(JSON.parse(schreibplan(mein.projekt, mein.basis, 'lena', 'x').schreiben['karten/K-001.json']).fassung).toBe(3);
    expect(abgleichen(mein.basis, mein.projekt, platte).konflikte).toEqual([]);
  });
  it('gelöscht gegen geändert ist ein Konflikt', () => {
    const { p, d } = start();
    const platte = andererSpeichert(d, p, q => { q.karten = q.karten.filter(k => k.id !== 'K-002'); });
    const ich = kopie(p); ich.karten[1].notiz = 'noch wichtig';
    const r = abgleichen(d, ich, platte);
    expect(r.konflikte).toHaveLength(1);
    expect(r.konflikte[0].geloescht).toBe('ihr');
    expect(konfliktLoesen(r.projekt, r.basis, r.konflikte[0], 'ihr').projekt.karten.map(k => k.id)).toEqual(['K-001']);
  });
  it('gleichzeitig angelegt mit derselben Nummer: das eigene bekommt die nächste', () => {
    const { p, d } = start();
    const platte = andererSpeichert(d, p, q => { q.karten.push(leereKarte('K-003', 'Generator testen')); });
    const ich = kopie(p); ich.karten.push(leereKarte('K-003', 'Fundament gießen'));
    const r = abgleichen(d, ich, platte);
    expect(r.umbenannt).toEqual([['K-003', 'K-004']]);
    expect(r.projekt.karten.map(k => `${k.id} ${k.titel}`)).toEqual(expect.arrayContaining(['K-003 Generator testen', 'K-004 Fundament gießen']));
    expect(r.konflikte).toEqual([]);
  });
  it('Tagebuch: Einträge beider PCs bleiben erhalten', () => {
    const { p, d } = start();
    const eintrag = (zeit: string, text: string) => ({ zeit, art: 'abschluss' as const, gestern: '', heute: '', hindernis: '', text, foto: '' });
    const mit = (q: Projekt, e: ReturnType<typeof eintrag>) => { const t = q.tagebuch.find(x => x.id === '2027-02-01_P-01'); if (t) t.eintraege.push(e); else q.tagebuch.push({ id: '2027-02-01_P-01', person: 'P-01', datum: '2027-02-01', eintraege: [e] }); };
    const platte = andererSpeichert(d, p, q => mit(q, eintrag('10:00', 'Stand-up am PC 2')));
    const ich = kopie(p); mit(ich, eintrag('10:01', 'Abschluss am PC 1'));
    const r = abgleichen(d, ich, platte);
    expect(r.konflikte).toEqual([]);
    expect(r.projekt.tagebuch[0].eintraege.map(e => e.text)).toEqual(['Stand-up am PC 2', 'Abschluss am PC 1']);
  });
  it('Team und Steckbrief werden feldweise zusammengeführt', () => {
    const { p, d } = start();
    const platte = andererSpeichert(d, p, q => { q.team.push({ id: 'P-02', name: 'Tim', klasse: '11a', konto: 'tim', rolle: 'mitglied', aufgabe: '', staerken: '' }); });
    const ich = kopie(p); ich.steckbrief.ziel = 'Strom aus Wind'; ich.team[0].staerken = 'löten';
    const r = abgleichen(d, ich, platte);
    expect(r.konflikte).toEqual([]);
    expect(r.projekt.team.map(m => `${m.name}:${m.staerken}`)).toEqual(['Lena:löten', 'Tim:']);
    expect(r.projekt.steckbrief.ziel).toBe('Strom aus Wind');
  });
  it('Kennung umbenennen ändert auch Verweise', () => {
    const { p } = start();
    p.sprints = [{ id: 'S-1', ziel: '', beginn: '', ende: '', phase: '', status: 'laeuft', gezeigt: '', rueckmeldung: '', gut: [], schlecht: [], aendern: [{ id: 'N-1', text: 'x', karte: 'K-001' }], vertrag: [] }];
    const q = kennungUmbenennen(p, 'K-001', 'K-009');
    expect(q.karten[0].id).toBe('K-009');
    expect(q.sprints[0].aendern[0].karte).toBe('K-009');
    expect(feldName('team[P-02].name')).toBe('Team: Name');
  });
});
