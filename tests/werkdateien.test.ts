import { describe, it, expect } from 'vitest';
import { leereKarte, bilderImProjekt, naechsteId, type Teil } from '../src/core/modell';
import { dateienZuProjekt, schreibplan } from '../src/core/ordner';
import { anhangnameOk } from '../src/core/paket';
import { anzeigeName, inStueckliste, masswerkTeile, programmNamen, programmVon, stuecklisteAbgleichen, werkdateiName, werkdateinameOk } from '../src/core/werkdateien';
import { ausVorlage, SOLARFAHRZEUG } from '../src/core/vorlagen';

/* wie masswerk/beispiele/CO2-Rennauto.mwz, gekürzt */
const MWZ = JSON.stringify({
  art: 'projekt', format: 'masswerk', programm: 'Maßwerk', v: 3,
  parts: [
    { pid: 'klotz', meta: { ben: 'Rennauto Klotz', ws: 'PLA', di: '3' }, fertigung: 'druck', dicke: 45, feats: [{ id: 'P', type: 'plate', w: 200, h: 65, r: 0 }] },
    { pid: 'rad', meta: { ben: 'Rad', ws: 'Pappel', di: '4' }, fertigung: 'laser', feats: [{ type: 'plate', w: 30.25, h: 30 }] },
    { pid: 'x', feats: [] },
  ],
  layout: { counts: { rad: 4 } },
});

/* wie Referenzkran_Bausatz.mwz (Heft 8A), gekürzt: jedes gleiche Teil steht einzeln in der Datei, ohne `layout` */
const druck = (ben: string, dicke: number, f: object) => ({ meta: { ben, ws: 'PLA', di: '3' }, fertigung: 'druck', dicke, feats: [f] });
const laser = (ben: string, di: string, ...feats: object[]) => ({ meta: { ben, ws: 'Pappelsperrholz', di }, feats });
const balken = druck('Balken 5', 12.5, { id: 'P', type: 'poly', pts: [[0, 0], [0, 12.5], [62.5, 12.5], [62.5, 0]] });
const ring = { id: 'P', type: 'poly', pts: [[8, 0], [0, -8], [-8, 0], [0, 8]], arc: [8, 8, 8, 8] };
const BAUSATZ = JSON.stringify({
  art: 'projekt', v: 2,
  parts: [
    balken, laser('Ring', '3', { id: 'h1', type: 'hole', x: 0, y: 0, d: 7 }, ring), balken, laser('Ring', '3', ring), laser('Ring', '4', ring), balken,
    laser('Kurbel', '3', { id: 'P', type: 'poly', pts: [[9, 40], [9, 0], [0, -9], [-9, 0], [-9, 40], [0, 49]], arc: [0, 9, 9, 0, 9, 9] }),
    // Bogen ragt über die Eckpunkte hinaus; nach innen gewölbt tut er das nicht
    laser('Halbmond', '3', { id: 'P', type: 'poly', pts: [[-10, 0], [10, 0], [9, 0.001]], arc: [10, 0, 0] }),
    laser('Kerbe innen', '3', { id: 'P', type: 'poly', pts: [[0, 0], [20, 0], [20, 20], [0, 20]], arc: [-12, 0, 0, 0] }),
    druck('Schneckenrad', 12, { id: 'P', type: 'free', x: -15, y: -15, w: 30, h: 30, pts: [[0, 0.5], [0.5, 1], [1, 0.5]] }),
    druck('Achse', 87.5, { id: 'P', type: 'hole', x: 0, y: 0, d: 6.6 }),
  ],
});
const neueId = (l: readonly Teil[]) => naechsteId('ST', l, 2);

describe('Dateien aus MaßWerk, RoboWerk, SimWerk, SteckWerk', () => {
  it('Namen im Projektordner: Kennung, sauberer Name, nur bekannte Endungen', () => {
    expect(werkdateiName('C:\\Daten\\Fahr:gestell.MWZ', 'ABCDEF0123')).toBe('abcdef01-Fahrgestell.mwz');
    expect(werkdateiName('bild.jpg', '12345678')).toBeNull();
    expect(werkdateiName('ohne', '12345678')).toBeNull();
    expect(werkdateinameOk('1a2b3c4d-Linienfolger.rml')).toBe(true);
    expect(werkdateinameOk('1a2b3c4d-../x.py')).toBe(false);
    expect(werkdateinameOk('Linienfolger.rml')).toBe(false);
    expect(anhangnameOk('1a2b3c4d-Versuch.simwerk')).toBe(true);
    expect(anzeigeName('1a2b3c4d-Versuch.simwerk')).toBe('Versuch.simwerk');
    expect(programmVon('x.rcode')).toBe('robowerk'); expect(programmVon('x.mwfw')).toBe('masswerk'); expect(programmVon('x.doc')).toBeNull();
    expect(werkdateiName('Solarmotor.swz', '12345678')).toBe('12345678-Solarmotor.swz'); expect(programmVon('x.swz')).toBe('steckwerk'); expect(anhangnameOk('1a2b3c4d-Solarmotor.swz')).toBe(true);
    expect(programmNamen('oder')).toBe('MaßWerk, RoboWerk, SimWerk oder SteckWerk');
  });
  it('Teile aus einem MaßWerk-Projekt', () => {
    const t = masswerkTeile('\ufeff' + MWZ);
    expect(t.length).toBe(3);
    expect(t[0]).toEqual({ name: 'Rennauto Klotz', anzahl: 1, werkstoff: 'PLA', dicke: '45', fertigung: '3D-Druck', mass: '200 × 65' });
    expect(t[1].anzahl).toBe(4); expect(t[1].mass).toBe('30,3 × 30'); expect(t[1].fertigung).toBe('Laser');
    expect(t[2]).toMatchObject({ name: 'Teil 3', mass: '' });
    expect(masswerkTeile(JSON.stringify({ art: 'fachwerk' }))).toEqual([]);
    expect(() => masswerkTeile('kein json')).toThrow();
  });
  it('im Zusammenbau: gleiche Teile in einer Zeile, Hüllmaß auch bei freien Umrissen, ohne Angabe Laser', () => {
    const t = masswerkTeile(BAUSATZ);
    expect(t.map(x => [x.name, x.anzahl, x.dicke, x.fertigung, x.mass])).toEqual([
      ['Balken 5', 3, '12,5', '3D-Druck', '62,5 × 12,5'],
      ['Ring', 2, '3', 'Laser', '16 × 16'],
      ['Ring', 1, '4', 'Laser', '16 × 16'],
      ['Kurbel', 1, '3', 'Laser', '18 × 58'],
      ['Halbmond', 1, '3', 'Laser', '20 × 10'],
      ['Kerbe innen', 1, '3', 'Laser', '20 × 20'],
      ['Schneckenrad', 1, '12', '3D-Druck', '30 × 30'],
      ['Achse', 1, '87,5', '3D-Druck', 'Ø 6,6'],
    ]);
  });
  it('Standardteile: Kennung statt Dicke, gekaufte sind Kaufteile, auch wenn MaßWerk „druck“ stehen lässt (P14)', () => {
    const norm = (ben: string, dicke: number, art: string, kennung?: string, kauf?: true, ws = 'PLA') => ({ meta: { ben, ws, di: String(dicke) }, fertigung: 'druck', dicke, norm: { ...(kennung ? { kennung } : {}), art, ...(kauf ? { kauf } : {}), form: 'x1' }, feats: [{ id: 'P', type: 'hole', x: 0, y: 0, d: 12.5 }] });
    const datei = '1a2b3c4d-Kran.mwz'; const schraube = (kauf?: true) => norm('STEMFIE-Schraube 1,50', 3.125, 'schraube', 'SPN-SCR-0126', kauf);
    const nurKauf = [schraube(true), schraube(true), schraube(true), norm('Steckachse Ø 2 × 60', 60, 'steckachse', undefined, true, 'Stahl'), norm('STEMFIE-Balken 5', 12.5, 'balken', 'SPN-BEM-0804')];
    const t = masswerkTeile(JSON.stringify({ parts: nurKauf }));
    expect(t.map(x => [x.name, x.anzahl, x.dicke, x.kennung, x.fertigung])).toEqual([
      ['STEMFIE-Schraube 1,50', 3, '', 'SPN-SCR-0126', 'Kaufteil'], ['Steckachse Ø 2 × 60', 1, '', undefined, 'Kaufteil'], ['STEMFIE-Balken 5', 1, '', 'SPN-BEM-0804', '3D-Druck']]);
    expect(inStueckliste([], t, datei, neueId)[0]).toMatchObject({ anzahl: '3', material: 'PLA, SPN-SCR-0126' });
    // dieselbe Schraube gekauft und gedruckt: zwei Zeilen, auch beim zweiten Übernehmen
    const beide = masswerkTeile(JSON.stringify({ parts: [...nurKauf, schraube()] }));
    expect(beide.filter(x => x.name.includes('Schraube')).map(x => [x.name, x.anzahl, x.fertigung])).toEqual([['STEMFIE-Schraube 1,50 (Kaufteil)', 3, 'Kaufteil'], ['STEMFIE-Schraube 1,50', 1, '3D-Druck']]);
    const erst = inStueckliste([], beide, datei, neueId); expect(erst).toHaveLength(4); expect(inStueckliste(erst, beide, datei, neueId)).toEqual(erst);
  });
  it('in die Stückliste nur einmal je Datei', () => {
    const teile = masswerkTeile(MWZ); const datei = '1a2b3c4d-Rennauto.mwz';
    const erst = inStueckliste([], teile, datei, neueId);
    expect(erst.map(t => t.id)).toEqual(['ST-01', 'ST-02', 'ST-03']);
    expect(erst[1]).toMatchObject({ benennung: 'Rad', anzahl: '4', material: 'Pappel, 4 mm', quelle: 'MaßWerk: Rennauto.mwz', datei: 'Rennauto.mwz' });
    expect(inStueckliste(erst, teile, datei, neueId)).toEqual(erst);
    expect(inStueckliste(erst, teile, '99999999-Anders.mwz', neueId).length).toBe(6);
  });
  it('neue Fassung ändert nur die Anzahl; Angaben des Teams bleiben', () => {
    const datei = '1a2b3c4d-Kran.mwz'; const teil = (name: string, anzahl: number, dicke = '3') => ({ name, anzahl, werkstoff: 'Pappel', dicke, fertigung: 'Laser', mass: '' });
    const erst = inStueckliste([], [teil('Ring', 10), teil('Kurbel', 2), teil('Alt', 1)], datei, neueId);
    Object.assign(erst[0], { kosten: '1,20', warum: 'leicht', quelle: 'Schule' }); erst[1].material = 'Birke';
    const neu = [teil('Ring', 12), teil('Kurbel', 2), teil('Haken', 1)];
    const a = stuecklisteAbgleichen(erst, neu, '99999999-Kran.mwz');
    expect(a.zeilen.map(z => [z.teil.name, z.art, z.alt, z.material])).toEqual([['Ring', 'anders', '10', undefined], ['Kurbel', 'gleich', '2', 'Birke'], ['Haken', 'neu', '', undefined]]);
    expect(a.fehlt.map(t => t.benennung)).toEqual(['Alt']);
    const r = inStueckliste(erst, neu, '99999999-Kran.mwz', neueId);
    expect(r[0]).toEqual({ ...erst[0], anzahl: '12' }); expect(r[1]).toEqual(erst[1]); expect(r[2]).toEqual(erst[2]);
    expect(r[3]).toMatchObject({ benennung: 'Haken', anzahl: '1' }); expect(r.length).toBe(4);
  });
  it('Einzelzeilen aus älteren Fassungen gehen in einer Zeile auf, außer mehrere haben eigene Angaben', () => {
    const datei = '1a2b3c4d-Kran.mwz'; const teile = [{ name: 'Ring', anzahl: 3, werkstoff: 'Pappel', dicke: '3', fertigung: 'Laser', mass: '' }];
    const alt = (): Teil[] => [1, 2, 3].map(n => ({ id: `ST-0${n}`, benennung: 'Ring', anzahl: '1', material: 'Pappel, 3 mm', quelle: 'Maßwerk: Kran.mwz', kosten: '' }));
    const eine = alt(); eine[1].kosten = '2,00';
    expect(inStueckliste(eine, teile, datei, neueId)).toEqual([{ ...eine[1], anzahl: '3' }]);
    const zwei = alt(); zwei[0].warum = 'a'; zwei[1].warum = 'b';
    expect(stuecklisteAbgleichen(zwei, teile, datei).zeilen[0].art).toBe('pruefen');
    expect(inStueckliste(zwei, teile, datei, neueId)).toEqual(zwei);
  });
  it('erkennt alte Bezugsquellen „Maßwerk: …“ und neue „MaßWerk: …“', () => {
    const teile = [{ name: 'Ring', anzahl: 3, werkstoff: 'Pappel', dicke: '3', fertigung: 'Laser', mass: '' }];
    for (const name of ['Maßwerk', 'MaßWerk']) {
      const alt: Teil[] = [{ id: 'ST-01', benennung: 'Ring', anzahl: '1', material: 'Pappel, 3 mm', quelle: `${name}: Kran.mwz`, kosten: '' }];
      const r = inStueckliste(alt, teile, '1a2b3c4d-Kran.mwz', neueId);
      expect(r.length).toBe(1); expect(r[0].anzahl).toBe('3');
    }
  });
  it('die Herkunft einer Zeile übersteht den Projektordner', () => {
    const p = ausVorlage(SOLARFAHRZEUG, 'Team Blau', '2027-01-11');
    p.doku.stueckliste = inStueckliste([], masswerkTeile(MWZ), '1a2b3c4d-Rennauto.mwz', neueId);
    const q = dateienZuProjekt(schreibplan(p, {}, 'lena', '2027-01-12T10:00:00Z').dateien).projekt;
    expect(q.doku.stueckliste).toEqual(p.doku.stueckliste);
  });
  it('Verweise überstehen den Projektordner; die Datei zählt zu den Anhängen', () => {
    const p = ausVorlage(SOLARFAHRZEUG, 'Team Blau', '2027-01-11');
    p.karten = [{ ...leereKarte('K-001', 'Rad bauen'), dateien: [{ datei: '1a2b3c4d-Rad.mwz', am: '2027-01-12T10:00:00Z', von: 'lena' }, { datei: 'kaputt.exe', am: '', von: '' }] }];
    const d = schreibplan(p, {}, 'lena', '2027-01-12T10:00:00Z').dateien;
    const q = dateienZuProjekt(d).projekt;
    expect(q.karten[0].dateien).toEqual([{ datei: '1a2b3c4d-Rad.mwz', am: '2027-01-12T10:00:00Z', von: 'lena' }]);
    expect(bilderImProjekt(q)).toContain('1a2b3c4d-Rad.mwz');
  });
});
