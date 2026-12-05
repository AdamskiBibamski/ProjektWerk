import { describe, expect, it } from 'vitest';
import { lehrSchluesselAnlegen, mitLehrkraft, passwortNeu, schutzAnlegen, SchutzFehler, schutzKopfLesen, type Schluessel } from '../src/core/schutz';
import type { Dateien } from '../src/core/ordner';
import type { Bilder } from '../src/core/paket';
import type { Laufwerk } from '../src/laufwerk';
import { geschuetzt, type SchutzZustand } from '../src/schutzlaufwerk';

const R = 1000;
/** Laufwerk im Speicher: ein Ordner, Texte und Bilder */
function speicherLw() {
  const t: Dateien = {}; const b: Bilder = {};
  const lw: Laufwerk = {
    async stand() { return {}; },
    async texteLesen(_o, pfade) { return Object.fromEntries(pfade.filter(p => t[p] !== undefined).map(p => [p, t[p]])); },
    async bilderLesen(_o, namen) { return Object.fromEntries(namen.filter(n => b[n]).map(n => [n, b[n]])); },
    async schreiben(_o, s, l, bi, ersetzen) { Object.assign(t, s); for (const p of l) delete t[p]; for (const [n, d] of Object.entries(bi)) if (ersetzen || !b[n]) b[n] = d; },
    async istProjekt() { return t['projekt.pw'] !== undefined; },
  };
  return { lw, t, b };
}
function zustand(s: Schluessel | null) {
  const z = { s, neu: 0, weg: 0 };
  const sz: SchutzZustand = { aktuell: () => z.s, kopfNeu(k) { z.neu++; if (z.s) z.s = { kopf: k, k: z.s.k }; }, entfernt() { z.weg++; z.s = null; }, klar: new Set() };
  return { z, sz };
}

describe('Laufwerk mit Passwortschutz', () => {
  it('schreibt verschlüsselt, liest Klartext; ein zweiter PC ohne Schlüssel merkt den Schutz', async () => {
    const { lw, t, b } = speicherLw();
    const lk = await lehrSchluesselAnlegen('lehrkraft-geheim', '2026-01-01T00:00:00', R);
    const s = await schutzAnlegen('team123', [{ jwk: lk.datei.oeffentlich, fp: lk.datei.fp, name: '' }], 'Ada', '2026-01-01T00:00:00', R);
    const a = zustand(s);
    await geschuetzt(lw, a.sz).schreiben('o', { 'projekt.pw': '{"name":"Turm"}', 'backlog/1.json': '{"x":1}' }, [], { 'f.jpg': new Uint8Array([1, 2, 3]) });
    expect(t['projekt.pw']).not.toContain('Turm');
    expect(schutzKopfLesen(t['projekt.pw'])?.kid).toBe(s.kopf.kid);
    expect(b['f.jpg'][0]).toBe(0x50); // 'P' von PWG1
    const gelesen = await geschuetzt(lw, a.sz).texteLesen('o', ['projekt.pw', 'backlog/1.json']);
    expect(gelesen['projekt.pw']).toBe('{"name":"Turm"}');
    expect((await geschuetzt(lw, a.sz).bilderLesen('o', ['f.jpg']))['f.jpg']).toEqual(new Uint8Array([1, 2, 3]));
    // zweiter PC, der das Projekt noch ungeschützt offen hat
    await expect(geschuetzt(lw, zustand(null).sz).texteLesen('o', ['projekt.pw'])).rejects.toBeInstanceOf(SchutzFehler);
    // die Lehrkraft kommt mit ihrem Schlüssel an dasselbe K
    const l = await mitLehrkraft(schutzKopfLesen(t['projekt.pw'])!, lk.privat, lk.datei.fp);
    expect((await geschuetzt(lw, zustand(l).sz).texteLesen('o', ['backlog/1.json']))['backlog/1.json']).toBe('{"x":1}');
  });

  it('bemerkt neues Passwort und ausgeschalteten Schutz; Klartext im geschützten Ordner wird gemerkt', async () => {
    const { lw, t } = speicherLw();
    const lk = await lehrSchluesselAnlegen('lehrkraft-geheim', '2026-01-01T00:00:00', R);
    const s = await schutzAnlegen('team123', [{ jwk: lk.datei.oeffentlich, fp: lk.datei.fp, name: '' }], 'Ada', '2026-01-01T00:00:00', R);
    const a = zustand(s); const b = zustand(s);
    await geschuetzt(lw, a.sz).schreiben('o', { 'projekt.pw': '{}' }, [], {});
    t['tagebuch/x.json'] = '{"klar":true}';
    await geschuetzt(lw, b.sz).texteLesen('o', ['projekt.pw', 'tagebuch/x.json']);
    expect(b.sz.klar.has('tagebuch/x.json')).toBe(true);
    a.z.s = await passwortNeu(s, 'neues-pw', null, 'Ada', '2026-01-02T00:00:00', R);
    await geschuetzt(lw, a.sz).schreiben('o', { 'projekt.pw': '{}' }, [], {});
    await geschuetzt(lw, b.sz).texteLesen('o', ['projekt.pw']);
    expect(b.z.neu).toBe(1);
    a.z.s = null;
    await geschuetzt(lw, a.sz).schreiben('o', { 'projekt.pw': '{}' }, [], {});
    expect(await geschuetzt(lw, b.sz).texteLesen('o', ['projekt.pw'])).toEqual({ 'projekt.pw': '{}' });
    expect(b.z.weg).toBe(1);
  });
});
