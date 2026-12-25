import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { pruefen } from '../src/core/check';
import { ausgewertet, gemessen, kennwerte, stufenListe } from '../src/core/forschung';
import { pruefungErfuellt } from '../src/core/meilensteine';
import { kresseMuster, MUSTER_HINWEIS } from '../src/core/muster';
import { dateienZuProjekt, schreibplan } from '../src/core/ordner';
import { entpackenAlles, packen } from '../src/core/paket';
import { ausVorlage, KRESSE, vorlageLesen, vorlageText } from '../src/core/vorlagen';
import { mitBacklog, mitSprints } from '../src/core/schritte';
import { kapitelListe } from '../src/core/doku';

describe('Vorlage „Kresse und Temperatur“ (Klasse 10)', () => {
  const p = ausVorlage(KRESSE, 'Team Keim', '2027-02-01');
  it('legt ein Forschungsvorhaben mit Startwerten an, die Hypothese schreibt das Team', () => {
    expect(p.vorgehen).toBe('forschen'); expect(p.stufe).toBe('fortgeschritten');
    expect(p.forschung.frage).toMatch(/Temperatur/); expect(p.forschung.hypothese).toBe('');
    expect(p.forschung.gleich).toHaveLength(6); expect(p.forschung.wiederholungen).toBe(3);
    expect(pruefungErfuellt(p, 'frage')).toBe(false);
    expect(p.termine.find(t => t.titel.startsWith('Versuchsplan'))?.freigabe).toBe(true);
    expect(p.termine.find(t => t.art === 'abgabe')?.datum).toBe('2027-03-14');
  });
  it('übersteht Schreiben und Lesen als .pwvorlage, auch die Datei im Ordner vorlagen/', () => {
    expect(vorlageLesen(vorlageText(KRESSE))).toEqual(KRESSE);
    expect(vorlageLesen(readFileSync('vorlagen/Kresse_und_Temperatur.pwvorlage', 'utf8'))).toEqual(KRESSE);
  });
});

describe('Kresse in der Klimabox (P10)', () => {
  it('nur Stufen, die die Box erreicht, und der Hinweis auf den Klassenversuch', () => {
    expect(stufenListe(KRESSE.forschung!.stufen)).toEqual(['20', '25', '30']);
    expect(KRESSE.auftrag).toMatch(/Ein Team, eine Temperatur/); expect(KRESSE.auftrag).toMatch(/Daten der Klasse zusammen/);
    expect(JSON.stringify([KRESSE, kresseMuster().forschung])).not.toMatch(/15 °C|Kühlschrank|11,3/);
  });
});

describe('Musterprojekt Kresse', () => {
  const m = kresseMuster();
  it('ist als Beispiel gekennzeichnet', () => {
    expect(m.name).toMatch(/Beispielwerte/); expect(m.doku.untertitel).toBe(MUSTER_HINWEIS);
    expect(m.forschung.auswertung).toMatch(/^Beispielwerte/);
  });
  it('ist vollständig: gemessen, ausgewertet, ohne Fehler im Projektcheck', () => {
    expect(gemessen(m.forschung)).toBe(true); expect(ausgewertet(m.forschung)).toBe(true);
    const kw = kennwerte(m.forschung.messreihe);
    expect(kw.map(w => w.stufe)).toEqual([20, 25, 30]);
    expect(kw.map(w => w.mittel)).toEqual([21, 29, 21]);
    expect(kw[0].max).toBeLessThan(kw[1].min); expect(kw[2].max).toBeLessThan(kw[1].min);
    expect(pruefen(m, '2027-03-05').filter(b => b.art === 'fehler')).toEqual([]);
  });
  it('steckt im Paket beispiele/Musterprojekt_Kresse.pwz', () => {
    const neu = entpackenAlles(packen(schreibplan(m, {}, 'muster', 'x').dateien));
    expect(dateienZuProjekt(neu.dateien).projekt.forschung).toEqual(m.forschung);
    const datei = entpackenAlles(new Uint8Array(readFileSync('beispiele/Musterprojekt_Kresse.pwz')));
    expect(dateienZuProjekt(datei.dateien).projekt.forschung).toEqual(m.forschung);
  });
});

describe('Forschungsvorhaben ohne Sprints', () => {
  it('hat Backlog und Board, aber keine Sprints', () => {
    expect(mitSprints('forschen')).toBe(false); expect(mitBacklog('forschen')).toBe(true);
    expect(mitSprints('kombiniert')).toBe(true); expect(mitSprints('scrum')).toBe(true); expect(mitSprints('vdi')).toBe(false);
  });
  it('Musterprojekt: Arbeitspakete ohne Sprint, Kapitel „Durchführung“, kein Befund zu Sprints', () => {
    const m = kresseMuster();
    expect(m.sprints).toEqual([]); expect(m.karten.every(k => k.sprint === '')).toBe(true);
    expect(kapitelListe(m).find(k => k.id === 'umsetzung')?.titel).toBe('Durchführung');
    expect(pruefen(m, '2027-03-10').filter(b => /^sp-|team-sm/.test(b.id))).toEqual([]);
  });
});

describe('Kürzel der Personen', () => {
  it('ignoriert Zusätze in Klammern und nimmt Vor- und Nachname', async () => {
    const { kuerzel } = await import('../src/core/modell');
    expect(kuerzel({ name: 'Nina (Beispiel)' })).toBe('NI');
    expect(kuerzel({ name: 'Mia Sophie (Beispiel)' })).toBe('MS');
    expect(kuerzel({ name: 'Lena Müller' })).toBe('LM');
    expect(kuerzel({ name: '' })).toBe('?');
  });
});
