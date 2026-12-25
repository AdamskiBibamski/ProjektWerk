/** Funde aus der Prüfung aus Nutzersicht (22.12.2026): Regeln, die nicht wieder verloren gehen sollen */
import { describe, expect, it } from 'vitest';
import { wertGanz, wertKurz } from '../src/core/abgleich';
import { belege } from '../src/core/bewertung';
import { abgabeGesperrt, befundeBuendeln, pruefen } from '../src/core/check';
import { meilensteine } from '../src/core/meilensteine';
import { leereKarte } from '../src/core/modell';
import { NOTFAELLE_MAX, notfaelleLesen, notfallDazu, notfallPruefen, type Notfall } from '../src/core/notfall';
import { dateienZuProjekt, schreibplan } from '../src/core/ordner';
import { nameVorschlag, teamnameFehlt } from '../src/core/projekt';
import { ausVorlage, VORLAGEN } from '../src/core/vorlagen';

const solar = () => ausVorlage('solarfahrzeug', 'Solar Team A', '2027-01-11');

describe('Notfall-Ablage', () => {
  const n = (name: string): Notfall => ({ zeit: '2026-12-22T10:00:00Z', projekt: { ...solar(), name }, ort: null, alt: {} });
  it('behält mehrere Sicherungen, neueste zuerst, höchstens fünf', () => {
    let l: Notfall[] = []; for (let i = 1; i <= NOTFAELLE_MAX + 2; i++) l = notfallDazu(l, n(`P${i}`));
    expect(l.map(x => x.projekt.name)).toEqual(['P7', 'P6', 'P5', 'P4', 'P3']);
    expect(notfaelleLesen(JSON.stringify(l))).toHaveLength(5);
  });
  it('überspringt Unlesbares', () => {
    expect(notfallPruefen('{kaputt')).toBeNull(); expect(notfallPruefen('{"projekt":{}}')).toBeNull(); expect(notfaelleLesen('{}')).toEqual([]);
    expect(notfaelleLesen(JSON.stringify([null, n('A'), { zeit: 'x' }]))).toHaveLength(1);
  });
});

describe('Projektcheck', () => {
  it('startet mit wenigen Hinweisen und meldet Pflichtkapitel erst gegen Ende; Abgeben geht trotzdem nicht', () => {
    for (const v of VORLAGEN) expect(befundeBuendeln(pruefen(ausVorlage(v, 'x', '2027-01-11'), '2027-01-11')).length, v.name).toBeLessThanOrEqual(12);
    const p = solar(); expect(pruefen(p, '2027-01-11').some(x => x.id.startsWith('doku-pflicht-'))).toBe(false);
    expect(abgabeGesperrt(p, [])).toMatch(/Pflichtkapitel/);
    expect(pruefen(p, '2027-02-25').some(x => x.id.startsWith('doku-pflicht-'))).toBe(true);
  });
  it('fasst gleiche Hinweise zusammen und lässt einzelne stehen', () => {
    const b = befundeBuendeln(pruefen(solar(), '2027-01-11'));
    const k = b.filter(x => x.id.startsWith('anf-pruef-')); expect(k).toHaveLength(1); expect(k[0].titel).toMatch(/^\d+ Anforderungen haben kein Prüfkriterium: 1, 2/);
    expect(k[0].ziel).toBe('A-001');
  });
  it('meldet auch erledigte Arbeitspakete ohne Verantwortliche', () => {
    const p = solar(); p.karten = [{ ...leereKarte('K-001', 'Rahmen'), spalte: 'erledigt' }];
    expect(pruefen(p).some(x => x.id === 'ka-wer-K-001')).toBe(true);
  });
});

describe('Vorlagen', () => {
  it('„Erste Probefahrt“ ist erst mit einem Testergebnis erreicht, nicht mit irgendeinem Arbeitspaket', () => {
    const p = solar(); const da = () => meilensteine(p, '').find(m => m.termin.titel === 'Erste Probefahrt')!.erreicht;
    p.karten = [{ ...leereKarte('K-001', 'Plakat'), spalte: 'erledigt' }]; expect(da()).toBe(false);
    p.tests = [{ id: 'T-A-001', anforderung: 'A-001', ist: '3 m', ergebnis: 'erfuellt', belege: [], datum: '' } as unknown as typeof p.tests[number]]; expect(da()).toBe(true);
  });
  it('beginnt das Projekt montags, liegt kein Termin am Wochenende', () => {
    for (const v of VORLAGEN) for (const t of ausVorlage(v, 'x', '2027-01-11').termine) expect([0, 6], `${v.name}: ${t.titel}`).not.toContain(new Date(t.datum + 'T12:00:00').getDay());
  });
  it('verlangt einen Teamnamen hinter dem Vorschlag', () => {
    expect(teamnameFehlt(nameVorschlag('Solarfahrzeug'), 'Solarfahrzeug')).toBe(true); expect(teamnameFehlt('Solarfahrzeug Team 3', 'Solarfahrzeug')).toBe(false);
  });
});

describe('Bewertungsraster: Vorgaben sind kein Beleg', () => {
  it('zählt nur Eigenes, auch nach dem Speichern', () => {
    const neu = dateienZuProjekt(schreibplan(solar(), {}, 'lena', 'x').dateien).projekt;
    for (const id of ['2.1-1', '2.2-2', '2.2-3', '2.3-1', '2.3-4']) expect(belege(neu, id).every(b => !b.da), id).toBe(true);
    expect(belege(neu, '2.2-2')[0].text).toMatch(/alle aus der Vorlage/);
    neu.anforderungen.push({ ...neu.anforderungen[0], id: 'A-099', text: 'Hat eine Hupe', quelle: '' });
    const b = belege(neu, '2.2-2')[0]; expect(b.da).toBe(true); expect(b.text).toMatch(/davon \d+ aus der Vorlage/);
  });
  it('kennt die Vorgaben auch bei Projekten aus älteren Versionen', () => {
    const p = solar(); delete p.vorlage!.vorgegeben; expect(belege(p, '2.2-2').every(b => !b.da)).toBe(true);
  });
});

describe('Rückfrage bei zwei Fassungen', () => {
  it('zeigt lange Texte und Listen ganz', () => {
    const lang = 'x'.repeat(500) + 'ENDE'; expect(wertGanz(lang)).toBe(lang); expect(wertKurz(lang)).not.toContain('ENDE');
    expect(wertGanz([{ text: lang }, 'b'])).toBe(lang + '\nb'); expect(wertGanz('')).toBe('(leer)');
  });
});
