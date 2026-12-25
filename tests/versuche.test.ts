import { describe, expect, it } from 'vitest';
import { belege } from '../src/core/bewertung';
import { pruefen } from '../src/core/check';
import { dokuSetzen, kapitelListe } from '../src/core/doku';
import { befundeFiltern } from '../src/core/lehrkraft';
import {
  datenreihen, diagrammMoeglich, hatWerte, leereMessreihe, messreiheDatei, messreiheLesen, reiheDazu, reiheWeg, zahl, zeileDazu, REIHEN_MAX,
} from '../src/core/messreihe';
import { leereKarte, leererVersuch, testZu, type Projekt } from '../src/core/modell';
import { dateienZuProjekt, schreibplan } from '../src/core/ordner';
import { alleFolien } from '../src/core/praesentation';
import type { Messen } from '../src/core/satz';
import { ausVorlage, SOLARFAHRZEUG, vorlageLesen, vorlageText, WINDKRAFTANLAGE, type Vorlage } from '../src/core/vorlagen';
import { ausBacklog } from '../src/core/arbeitsfluss';
/** wie „Sprint starten“: die Versuche der Vorlage aus dem Backlog aufs Board */
const aufsBoard = (p: Projekt) => { ausBacklog(p, '', p.backlog.map(b => b.id), '2027-01-11'); return p; };

const messen: Messen = (t, _f, s) => t.length * s * 0.18;
const rund = (p: Projekt) => dateienZuProjekt(schreibplan(p, {}, 'lena', '2027-01-11T08:00').dateien).projekt;
const datei = (p: Projekt, pfad: string) => schreibplan(p, {}, 'lena', '2027-01-11T08:00').dateien[pfad] as string;

describe('Messreihe mit mehreren Datenreihen', () => {
  it('liest das alte Format und schreibt es mit einer Reihe wieder so', () => {
    const alt = { x: 'Abstand in m', y: 'Leistung in W', werte: [['1', '0,8'], ['2', '0,3']] };
    const m = messreiheLesen(alt)!;
    expect(m).toEqual({ x: 'Abstand in m', reihen: ['Leistung in W'], werte: [['1', '0,8'], ['2', '0,3']] });
    expect(messreiheDatei(m)).toEqual(alt);
  });
  it('Reihen dazu und weg; jede Zeile bleibt passend lang; die letzte Reihe bleibt', () => {
    const m = leereMessreihe(); m.x = 'v in m/s'; m.reihen[0] = 'Messung';
    m.werte[0] = ['2', '0,4']; zeileDazu(m); m.werte[1] = ['4', '3,1'];
    reiheDazu(m, 'Simulation'); m.werte[0][2] = '0,5'; m.werte[1][2] = '3,6';
    expect(m.werte.every(w => w.length === 3)).toBe(true);
    const neu = messreiheLesen(JSON.parse(JSON.stringify(messreiheDatei(m))))!;
    expect(neu).toEqual(m);
    expect(datenreihen(neu).map(r => r.punkte)).toEqual([[[2, 0.4], [4, 3.1]], [[2, 0.5], [4, 3.6]]]);
    reiheWeg(m, 0); expect(m.reihen).toEqual(['Simulation']); expect(m.werte[0]).toEqual(['2', '0,5']);
    reiheWeg(m, 0); expect(m.reihen).toHaveLength(1);
    for (let i = 0; i < 10; i++) reiheDazu(m); expect(m.reihen).toHaveLength(REIHEN_MAX);
  });
  it('Zahlen mit Komma und Einheit; Diagramm erst ab zwei Punkten', () => {
    expect([zahl('1,5 V'), zahl('-2'), zahl('3.0'), zahl('abc'), zahl('')]).toEqual([1.5, -2, 3, null, null]);
    const m = messreiheLesen({ x: 'x', reihen: ['A', 'B'], werte: [['1', '2', ''], ['2', '', '5']] })!;
    expect(diagrammMoeglich(m)).toBe(false); expect(hatWerte(m)).toBe(true);
    expect(hatWerte(leereMessreihe())).toBe(false);
  });
  it('Test mit zwei Datenreihen übersteht den Projektordner', () => {
    const p = aufsBoard(ausVorlage(WINDKRAFTANLAGE, 'Team Rot', '2027-01-11'));
    const t = testZu(p, 'A-001'); t.messreihe = { x: 'v in m/s', reihen: ['Flügel A', 'Flügel B'], werte: [['3', '0,5', '0,7'], ['5', '2,1', '2,9']] };
    expect(rund(p).tests[0].messreihe).toEqual(t.messreihe);
    expect(JSON.parse(datei(p, 'tests/T-A-001.json')).messreihe.reihen).toEqual(['Flügel A', 'Flügel B']);
  });
});

describe('Versuch am Arbeitspaket', () => {
  const mitVersuch = () => {
    const p = aufsBoard(ausVorlage(SOLARFAHRZEUG, 'Team Blau', '2027-01-11'));
    const v = p.karten[0].versuch!;
    v.vermutung = 'Je heller, desto mehr Strom, weil mehr Licht mehr Ladungen löst.';
    v.aendern = 'Beleuchtungsstärke in lx'; v.messen = 'Stromstärke in mA'; v.gleich = 'Winkel, Lampe';
    v.messreihe = { x: 'E in lx', reihen: ['I in mA', 'I bei 45°'], werte: [['200', '12', '8'], ['400', '25', '17'], ['800', '49', '35']] };
    return p;
  };
  it('Vorlage legt die Versuche als Arbeitspakete an; Versuch übersteht den Projektordner', () => {
    const p = aufsBoard(ausVorlage(SOLARFAHRZEUG, 'Team Blau', '2027-01-11'));
    expect(p.karten.map(k => [k.id, k.titel, k.versuch?.art])).toEqual([['K-001', 'Solarzelle untersuchen', 'nawi'], ['K-002', 'Übersetzung wählen', 'technik']]);
    expect(p.karten[0].versuch!.frage).toMatch(/Beleuchtungsstärke/);
    const q = mitVersuch(); q.karten[0].versuch!.urteil = 'bestaetigt'; q.karten[0].versuch!.heft = 'S. 30';
    expect(rund(q).karten[0]).toEqual(q.karten[0]);
    expect(rund(q).karten[0].versuch!.messreihe!.reihen).toHaveLength(2);
    const ohne = rund(q).karten.find(k => k.id === 'K-002')!; delete ohne.versuch;
    expect(JSON.parse(datei({ ...q, karten: [ohne] }, 'karten/K-002.json')).versuch).toBeUndefined();
  });
  it('Versuche in der .pwvorlage, mit Heftverweis', () => {
    const v: Vorlage = { ...structuredClone(SOLARFAHRZEUG), versuche: [{ titel: 'Kresse', art: 'nawi', frage: 'Wie hängt das Wachstum von der Temperatur ab?', heft: 'S. 40' }] };
    expect(vorlageLesen(vorlageText(v))).toEqual(v);
    expect(aufsBoard(ausVorlage(v, 'T', '2027-01-11')).karten[0].versuch!.heft).toBe('S. 40');
    const leer = vorlageLesen(vorlageText({ ...v, versuche: [{ titel: ' ', art: 'nawi', frage: '' }] }));
    expect(leer.versuche).toBeUndefined();
  });
  it('Projektcheck führt durch den Forschungskreis', () => {
    const p = aufsBoard(ausVorlage(SOLARFAHRZEUG, 'Team Blau', '2027-01-11'));
    const k = p.karten[0]; const ids = () => pruefen(p).filter(b => b.id.startsWith('vs-')).map(b => `${b.id}:${b.art}`);
    k.versuch!.frage = '';
    expect(ids()).toContain('vs-frage-K-001:hinweis');
    k.versuch!.frage = 'Wie …?'; k.versuch!.messreihe = { x: 'x', reihen: ['y'], werte: [['1', '2']] };
    expect(ids()).toContain('vs-vermutung-K-001:hinweis');
    k.spalte = 'erledigt';
    expect(ids()).toEqual(expect.arrayContaining(['vs-plan-K-001:hinweis', 'vs-ausw-K-001:fehler']));
    Object.assign(k.versuch!, { vermutung: 'v', aendern: 'a', messen: 'm', auswertung: 'steigt', urteil: 'widerlegt' });
    expect(ids().filter(x => x.includes('K-001'))).toEqual([]);
    const t = p.karten[1]; t.spalte = 'erledigt'; Object.assign(t.versuch!, { aendern: 'Übersetzung', messen: 'Zeit', auswertung: '1:5 am schnellsten' });
    expect(ids()).toContain('vs-ausw-K-002:fehler');
    t.versuch!.entscheidung = 'Wir bauen 1:5.';
    expect(ids()).toEqual([]);
    k.versuch!.auswertung = '';
    expect(befundeFiltern(pruefen(p), ['versuche']).some(b => b.id.startsWith('vs-'))).toBe(false);
  });
  it('Doku-Kapitel „Versuche“ mit Diagramm und Legende, Folie je Versuch, Beleg zu 2.1', () => {
    const p = mitVersuch();
    expect(kapitelListe(p).find(x => x.id === 'versuche')!.leer).toBe(false);
    expect(kapitelListe({ ...p, karten: [] }).find(x => x.id === 'versuche')!.leer).toBe(true);
    const text = dokuSetzen(p, messen, () => null, { stand: '11.01.2027' }).seiten.flatMap(s => s.ops).map(o => 'text' in o ? o.text : '').join(' | ');
    for (const t of ['Versuche', 'Forschungsfrage', 'Hypothese', 'Wir verändern', 'I bei 45°', 'Technischer Versuch (gestalten)']) expect(text).toContain(t);
    const f = alleFolien(p).find(x => x.id === 'versuch-K-001')!;
    expect(f.leer).toBe(false);
    expect(f.bloecke[0]).toMatchObject({ art: 'versuch', messreihe: { reihen: ['I in mA', 'I bei 45°'] } });
    expect(alleFolien(p).find(x => x.id === 'versuch-K-002')!.leer).toBe(false);
    const b = belege(p, '2.1-1');
    expect(b[0]).toMatchObject({ da: true, text: '2 Versuche (1 naturwissenschaftlich, 1 technisch), alle aus der Vorlage' });
    expect(b.find(x => /Messreihe/.test(x.text))!.da).toBe(true);
    expect(belege({ ...p, karten: [{ ...leereKarte('K-009', 'x') }] }, '2.1-1')[0].da).toBe(false);
  });
  it('leerer Versuch hat alle Felder', () => {
    expect(leererVersuch('technik', 'Welche?')).toMatchObject({ art: 'technik', frage: 'Welche?', messreihe: null, urteil: '' });
  });
});

describe('Versuche der Vorlage', () => {
  it('warten im Backlog und kommen erst mit dem Sprint aufs Board; ohne Sprints liegen sie gleich dort', () => {
    const p = ausVorlage(SOLARFAHRZEUG, 'Team Blau', '2027-01-11');
    expect(p.karten).toEqual([]);
    expect(p.backlog.map(b => [b.text, b.versuch?.art])).toEqual([['Solarzelle untersuchen', 'nawi'], ['Übersetzung wählen', 'technik']]);
    const q = rund(p);
    expect(q.backlog[0].versuch).toEqual(p.backlog[0].versuch);
    const vdi = ausVorlage({ ...SOLARFAHRZEUG, vorgehen: 'vdi' }, 'Team Grün', '2027-01-11');
    expect(vdi.backlog).toEqual([]); expect(vdi.karten.map(k => k.titel)).toEqual(['Solarzelle untersuchen', 'Übersetzung wählen']);
  });
});
