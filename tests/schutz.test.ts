import { describe, it, expect } from 'vitest';
import {
  bilderEnt, bilderVer, dateienEnt, dateienVer, fingerabdruck, lehrSchluesselAnlegen, lehrSchluesselLesen, lehrSchluesselOeffnen,
  lehrkraefteNeu, lehrFps, lehrGleich, mitLehrkraft, mitPasswort, oeffentlicheLesen, oeffentlichLesen, passwortNeu, schutzAnlegen, schutzKopfLesen, SchutzFehler, textEnt, textVer,
} from '../src/core/schutz';
import { dateienZuProjekt, schreibplan } from '../src/core/ordner';
import { ausVorlage, SOLARFAHRZEUG } from '../src/core/vorlagen';

const R = 1000; // wenige Runden, damit die Tests schnell sind
const jetzt = '2027-01-12T10:00:00Z';

describe('Passwortschutz', () => {
  it('Team öffnet mit Passwort, Lehrkraft mit ihrem Schlüssel; falsches Passwort scheitert', async () => {
    const lk = await lehrSchluesselAnlegen('lehrer-passwort-1', jetzt, R);
    const s = await schutzAnlegen('Turm2027', [{ jwk: lk.datei.oeffentlich, fp: lk.datei.fp, name: '' }], 'lena', jetzt, R);
    const p = ausVorlage(SOLARFAHRZEUG, 'Team Blau', '2027-01-11');
    const klar = schreibplan(p, {}, 'lena', jetzt).dateien;
    const ver = await dateienVer(klar, s);
    // nichts Lesbares mehr im Ordner, aber projekt.pw trägt den Kopf
    expect(Object.values(ver).join('')).not.toContain('Team Blau');
    const kopf = schutzKopfLesen(ver['projekt.pw'])!;
    expect(kopf.kid).toBe(s.kopf.kid);
    expect(schutzKopfLesen(klar['projekt.pw'])).toBeNull();

    const team = await mitPasswort(kopf, 'Turm2027');
    expect((await dateienEnt(ver, team)).dateien).toEqual(klar);
    await expect(mitPasswort(kopf, 'falsch!!')).rejects.toBeInstanceOf(SchutzFehler);

    const privat = await lehrSchluesselOeffnen(lehrSchluesselLesen(JSON.stringify(lk.datei))!, 'lehrer-passwort-1');
    const lehr = await mitLehrkraft(kopf, privat, lk.datei.fp);
    expect(dateienZuProjekt((await dateienEnt(ver, lehr)).dateien).projekt.name).toBe('Team Blau');
    await expect(lehrSchluesselOeffnen(lk.datei, 'falsch-falsch')).rejects.toThrow('Schlüssel-Passwort');
  });

  it('Passwort ändern: Dateien bleiben lesbar, altes Passwort gilt nicht mehr', async () => {
    const lk = await lehrSchluesselAnlegen('lehrer-passwort-1', jetzt, R);
    const s = await schutzAnlegen('erstes-pw', [{ jwk: lk.datei.oeffentlich, fp: lk.datei.fp, name: '' }], 'lena', jetzt, R);
    const ver = await dateienVer({ 'karten/K-001.json': '{"id":"K-001"}' }, s);
    const n = await passwortNeu(s, 'zweites-pw', null, 'tim', jetzt, R);
    expect(n.kopf.kid).toBe(s.kopf.kid);
    await expect(mitPasswort(n.kopf, 'erstes-pw')).rejects.toThrow();
    const t = await mitPasswort(n.kopf, 'zweites-pw');
    expect((await dateienEnt(ver, t)).dateien['karten/K-001.json']).toBe('{"id":"K-001"}');
  });

  it('vertauschte oder veränderte Dateien fallen auf; Unverschlüsseltes geht durch und wird gemeldet', async () => {
    const lk = await lehrSchluesselAnlegen('lehrer-passwort-1', jetzt, R);
    const s = await schutzAnlegen('Turm2027', [{ jwk: lk.datei.oeffentlich, fp: lk.datei.fp, name: '' }], 'lena', jetzt, R);
    const ver = await dateienVer({ 'karten/K-001.json': 'a', 'karten/K-002.json': 'b' }, s);
    const vertauscht = { 'karten/K-001.json': ver['karten/K-002.json'], 'karten/K-002.json': ver['karten/K-002.json'], 'karten/K-003.json': '{"klar":1}' };
    const r = await dateienEnt(vertauscht, s);
    expect(r.kaputt).toEqual(['karten/K-001.json']); expect(r.klar).toEqual(['karten/K-003.json']);
    await expect(dateienEnt(ver, null)).rejects.toBeInstanceOf(SchutzFehler);
  });

  it('Anhänge verschlüsselt und zurück; anderer Lehrkraft-Schlüssel wird erkannt', async () => {
    const a = await lehrSchluesselAnlegen('lehrer-passwort-1', jetzt, R);
    const b = await lehrSchluesselAnlegen('lehrer-passwort-2', jetzt, R);
    const s = await schutzAnlegen('Turm2027', [{ jwk: a.datei.oeffentlich, fp: a.datei.fp, name: '' }], 'lena', jetzt, R);
    const foto = new Uint8Array([255, 216, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]);
    const v = await bilderVer({ 'ab12.jpg': foto }, s);
    expect(v['ab12.jpg']).not.toEqual(foto);
    expect((await bilderEnt(v, s)).bilder['ab12.jpg']).toEqual(foto);
    await expect(mitLehrkraft(s.kopf, b.privat, b.datei.fp)).rejects.toThrow('andere Schlüssel');
    expect(a.datei.fp).toMatch(/^[0-9A-F]{4}( [0-9A-F]{4}){3}$/);
    expect(await fingerabdruck(oeffentlichLesen(a.datei)!)).toBe(a.datei.fp);
    expect(oeffentlichLesen({ kty: 'EC', crv: 'P-256', x: a.datei.oeffentlich.x, y: a.datei.oeffentlich.y })).not.toBeNull();
  });

  it('mehrere Lehrkräfte: jede öffnet; Liste aus der Einstellungsdatei; neue Liste ohne Passwort', async () => {
    const a = await lehrSchluesselAnlegen('lehrer-passwort-1', jetzt, R);
    const b = await lehrSchluesselAnlegen('lehrer-passwort-2', jetzt, R);
    const c = await lehrSchluesselAnlegen('notfall-passwort', jetzt, R);
    const liste = await oeffentlicheLesen([{ name: 'Frau Berger', ...a.datei.oeffentlich }, b.datei, b.datei.oeffentlich, { kaputt: 1 }]);
    expect(liste.map(l => [l.name, l.fp])).toEqual([['Frau Berger', a.datei.fp], ['', b.datei.fp]]);
    expect((await oeffentlicheLesen(a.datei.oeffentlich)).length).toBe(1);
    const s = await schutzAnlegen('Turm2027', liste, 'lena', jetzt, R);
    expect(lehrFps(s.kopf)).toEqual([a.datei.fp, b.datei.fp]);
    expect(s.kopf.lehrkraft.name).toBe('Frau Berger');
    for (const x of [a, b]) {
      const o = await mitLehrkraft(s.kopf, x.privat, x.datei.fp);
      expect(await textEnt('backlog/B-001.json', await textVer('backlog/B-001.json', '{"x":1}', s), o)).toBe('{"x":1}');
    }
    await expect(mitLehrkraft(s.kopf, c.privat, c.datei.fp)).rejects.toThrow('Frau Berger');
    // Schul-IT tauscht B gegen den Notfall-Schlüssel C: K und Passwort bleiben
    const neu = [liste[0], { jwk: c.datei.oeffentlich, fp: c.datei.fp, name: 'Notfall' }];
    expect(lehrGleich(s.kopf, neu)).toBe(false);
    const n = await lehrkraefteNeu(s, neu);
    expect(lehrGleich(n.kopf, neu)).toBe(true);
    expect(n.kopf.kid).toBe(s.kopf.kid);
    await mitLehrkraft(n.kopf, c.privat, c.datei.fp);
    await expect(mitLehrkraft(n.kopf, b.privat, b.datei.fp)).rejects.toThrow();
    await mitPasswort(n.kopf, 'Turm2027');
    // Kopf bleibt für ältere Versionen lesbar (lehrkraft = erster Schlüssel) und übersteht das Lesen
    const text = JSON.stringify({ format: 'projektwerk', geschuetzt: n.kopf });
    expect(lehrFps(schutzKopfLesen(text)!)).toEqual([a.datei.fp, c.datei.fp]);
  });
});
