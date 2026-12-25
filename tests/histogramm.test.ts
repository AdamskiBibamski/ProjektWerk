import { describe, expect, it } from 'vitest';
import { anzahlTicks, breiteVorschlag, histogramm, zeichenbar } from '../src/core/histogramm';
import { messreiheDatei, messreiheLesen, type Messreihe } from '../src/core/messreihe';
import { Satz } from '../src/core/satz';

/** Fünf Läufe vor und nach der Änderung (Heft 8B, S. 53–55) */
const laeufe = (mehr: Partial<Messreihe> = {}): Messreihe => ({
  x: 'Lauf', reihen: ['vorher', 'nachher'], diagramm: 'histogramm',
  werte: [['Lauf 1', '5,2', '4,1'], ['Lauf 2', '5,0', '4,4'], ['Lauf 3', '5,6', '4,0'], ['Lauf 4', '4,8', '4,3'], ['Lauf 5', '7,4', '4,2']], ...mehr,
});

describe('Histogramm (P5)', () => {
  it('zählt je Klasse und Reihe; Text in der ersten Spalte stört nicht', () => {
    const h = histogramm(laeufe({ klassenbreite: '1' }))!;
    expect(h.klassen.map(k => [k.von, k.bis, ...k.anzahl])).toEqual([[4, 5, 1, 5], [5, 6, 3, 0], [6, 7, 0, 0], [7, 8, 1, 0]]);
    expect(h.reihen.map(r => [r.name, r.n, r.median])).toEqual([['vorher', 5, 5.2], ['nachher', 5, 4.2]]);
    expect(h.reihen[0].mittel).toBeCloseTo(5.6); expect(h.max).toBe(5);
  });
  it('Grenzwerte zählen zur höheren Klasse, auch bei Dezimalbrüchen und negativen Werten', () => {
    const m: Messreihe = { x: '', reihen: [''], werte: ['0,1', '0,2', '0,3', '0,6', '0,7', '-0,1'].map(v => ['', v]), klassenbreite: '0,1' };
    const h = histogramm(m)!;
    expect(h.klassen.filter(k => k.anzahl[0]).map(k => k.von)).toEqual([-0.1, 0.1, 0.2, 0.3, 0.6, 0.7]);
    expect(h.klassen.reduce((s, k) => s + k.anzahl[0], 0)).toBe(6);
  });
  it('ungültige oder zu feine Klassenbreite: Vorschlag und Hinweis', () => {
    for (const b of ['0', '-1', 'abc', '0,001']) { const h = histogramm(laeufe({ klassenbreite: b }))!; expect(h.hinweis).not.toBe(''); expect(h.breite).toBe(breiteVorschlag(laeufe())); }
    expect(histogramm(laeufe())!.hinweis).toBe('');
  });
  it('gleiche Werte, fehlende Werte, zu wenige Werte', () => {
    expect(histogramm({ x: '', reihen: ['a'], werte: [['', '3'], ['', '3']] })!.klassen).toEqual([{ von: 3, bis: 4, anzahl: [2] }]);
    expect(histogramm({ x: '', reihen: ['a', 'b'], werte: [['', '', '1'], ['', '', '2']] })!.reihen.map(r => r.i)).toEqual([1]);
    expect(histogramm({ x: '', reihen: ['a'], werte: [['', '3']] })).toBeNull();
    expect(zeichenbar(laeufe())).toBe(true); expect(zeichenbar(laeufe({ diagramm: undefined }))).toBe(false);
  });
  it('Datei: Art und Breite bleiben erhalten; ohne Wahl bleibt die Datei wie bisher', () => {
    const m = laeufe({ klassenbreite: '0,5' });
    expect(messreiheLesen(JSON.parse(JSON.stringify(messreiheDatei(m))))).toEqual(m);
    expect(Object.keys(messreiheDatei({ x: '', reihen: ['y'], werte: [] }))).toEqual(['x', 'y', 'werte']);
    expect(messreiheLesen({ x: '', y: '', werte: [], diagramm: 'torte' })).not.toHaveProperty('diagramm');
  });
  it('PDF: Klassengrenzen, Mittelwert und Median, keine Quartile', () => {
    const s = new Satz((t, _f, g) => t.length * g * 0.18); s.histogramm('Zeit für 2 m in s', histogramm(laeufe({ klassenbreite: '1' }))!);
    const texte = s.seiten.flatMap(x => x.ops).flatMap(o => o.t === 'text' ? [o.text] : []);
    expect(texte).toEqual(expect.arrayContaining(['Anzahl', '4', '8', 'Zeit für 2 m in s', 'n = 5 · Mittelwert 5,6 · Median 5,2']));
    expect(texte.join(' ')).not.toMatch(/Quartil/);
  });
  it('Teilstriche sind ganze Zahlen', () => { expect(anzahlTicks(3)).toEqual([0, 1, 2, 3]); expect(anzahlTicks(12)).toEqual([0, 5, 10, 15]); });
});
