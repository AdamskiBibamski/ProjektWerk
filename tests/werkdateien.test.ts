import { describe, it, expect } from 'vitest';
import { leereKarte, bilderImProjekt } from '../src/core/modell';
import { dateienZuProjekt, schreibplan } from '../src/core/ordner';
import { anhangnameOk } from '../src/core/paket';
import { anzeigeName, inStueckliste, masswerkTeile, programmVon, werkdateiName, werkdateinameOk } from '../src/core/werkdateien';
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

describe('Dateien aus Maßwerk, RoboWerk, SimWerk', () => {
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
  });
  it('Teile aus einem Maßwerk-Projekt', () => {
    const t = masswerkTeile('\ufeff' + MWZ);
    expect(t.length).toBe(3);
    expect(t[0]).toEqual({ name: 'Rennauto Klotz', anzahl: 1, werkstoff: 'PLA', dicke: '45', fertigung: '3D-Druck', mass: '200 × 65' });
    expect(t[1].anzahl).toBe(4); expect(t[1].mass).toBe('30,3 × 30'); expect(t[1].fertigung).toBe('Laser');
    expect(t[2].name).toBe('Teil 3');
    expect(masswerkTeile(JSON.stringify({ art: 'fachwerk' }))).toEqual([]);
    expect(() => masswerkTeile('kein json')).toThrow();
  });
  it('in die Stückliste nur einmal je Datei', () => {
    const teile = masswerkTeile(MWZ); const datei = '1a2b3c4d-Rennauto.mwz';
    const erst = inStueckliste([], teile, datei, i => `ST-0${i + 1}`);
    expect(erst.length).toBe(3); expect(erst[1]).toMatchObject({ benennung: 'Rad', anzahl: '4', material: 'Pappel, 4 mm', quelle: 'Maßwerk: Rennauto.mwz' });
    expect(inStueckliste(erst, teile, datei, () => 'x').length).toBe(0);
    expect(inStueckliste(erst, teile, '99999999-Anders.mwz', () => 'x').length).toBe(3);
  });
  it('Verweise überstehen den Projektordner; die Datei zählt zu den Anhängen', () => {
    const p = ausVorlage(SOLARFAHRZEUG, 'Team Blau', '2027-01-11');
    p.karten.push({ ...leereKarte('K-001', 'Rad bauen'), dateien: [{ datei: '1a2b3c4d-Rad.mwz', am: '2027-01-12T10:00:00Z', von: 'lena' }, { datei: 'kaputt.exe', am: '', von: '' }] });
    const d = schreibplan(p, {}, 'lena', '2027-01-12T10:00:00Z').dateien;
    const q = dateienZuProjekt(d).projekt;
    expect(q.karten[0].dateien).toEqual([{ datei: '1a2b3c4d-Rad.mwz', am: '2027-01-12T10:00:00Z', von: 'lena' }]);
    expect(bilderImProjekt(q)).toContain('1a2b3c4d-Rad.mwz');
  });
});
