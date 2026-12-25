import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { kapitelInfo } from '../src/core/doku';
import { phaseFuerSprint, sprintHeft } from '../src/core/heft';
import { leererSprint, PRODUKTKRITERIEN } from '../src/core/modell';
import { dateienZuProjekt, schreibplan } from '../src/core/ordner';
import { ausVorlage, ENERGIEMONITOR, KLIMABOX, KRAN, PAPIERTURM_SPRINT, SOLARFAHRZEUG_HEFT, VORLAGEN, vorlageLesen, vorlageText, WINDKRAFTANLAGE } from '../src/core/vorlagen';

const HEFTE = [KLIMABOX, WINDKRAFTANLAGE, ENERGIEMONITOR];
/** Erste Seite je Sprint, wie im Auftrag aus den Heften */
const SEITEN: Record<string, number[]> = { Klimabox: [7, 24, 41, 48], Windkraftanlage: [6, 22, 33, 50], Energiemonitor: [6, 16, 26, 35] };

describe('Vorlagen zu den Heften 10A, 11A, 11B (P9, P11, P12)', () => {
  it('stehen unter genau diesen Namen in der Auswahl; Kennungen sind eindeutig', () => {
    for (const n of Object.keys(SEITEN)) expect(VORLAGEN.filter(v => v.name === n)).toHaveLength(1);
    expect(new Set(VORLAGEN.map(v => v.id)).size).toBe(VORLAGEN.length);
  });
  it.each(HEFTE.map(v => [v.name, v] as const))('%s: vier Sprints mit Heftseite, Arbeitspakete, gültige Verweise', (name, v) => {
    expect(vorlageLesen(vorlageText(v))).toEqual(v);
    const p = dateienZuProjekt(schreibplan(ausVorlage(v, 'Team Blau', '2027-01-11'), {}, 'lena', '2027-01-11T08:00').dateien).projekt;
    SEITEN[name].forEach((seite, i) => {
      const phase = phaseFuerSprint(p, i + 1, '2027-01-11');
      expect(phase).toMatch(new RegExp(`^Sprint ${i + 1}: `));
      expect(Number(/\d+/.exec(sprintHeft(p, { ...leererSprint(`S-${i + 1}`), phase }))![0])).toBe(seite);
      expect(p.backlog.filter(b => b.phase === phase).length).toBeGreaterThanOrEqual(4);
    });
    // Phasen und Abgabe passen zusammen; alles im Backlog hat eine Phase
    expect(v.phasen.reduce((n, x) => n + x.wochen * 7, 0)).toBe(v.abgabe.tag);
    expect(v.dauer).toBe(`${v.abgabe.tag / 7} Wochen`);
    expect(p.backlog.every(b => !!b.phase)).toBe(true);
    for (const k of v.kriterien) expect(v.anforderungen[k.anforderung - 1]).toBeDefined();
    for (const k of v.pflichtkapitel) expect(kapitelInfo(k)).toBeDefined();
  });
  it('Klimabox: Reparierbarkeit und Ökologischer Fußabdruck sind Teil der Produktbewertung', () => {
    expect(KLIMABOX.pflichtkapitel).toContain('produkt');
    expect(PRODUKTKRITERIEN.map(k => k.name)).toEqual(expect.arrayContaining(['Reparierbarkeit', 'Ökologischer Fußabdruck']));
  });
  it('Windkraftanlage: Blattwinkel statt Anstellwinkel, erst bauen, dann untersuchen', () => {
    expect(vorlageText(WINDKRAFTANLAGE)).not.toMatch(/Anstellwinkel|Gebläse/);
    const p = ausVorlage(WINDKRAFTANLAGE, 'T', '2027-01-11');
    expect(p.backlog.filter(b => b.phase === 'Sprint 1: Rotor und Turm').map(b => b.text)).toEqual(['Rotor mit verstellbaren Blättern konstruieren und fertigen',
      'Turm auslegen und bauen', 'Windgeschwindigkeit im Kanal messen', 'Blattwinkel und Flügelform']);
  });
  it('Energiemonitor: gemessen wird ein Gebäudeteil, keine Angabe zu einzelnen Räumen oder Personen', () => {
    const vorgaben = ENERGIEMONITOR.anforderungen.map(a => a.text).join('\n');
    expect(vorgaben).toMatch(/Energie eines Gebäudeteils/);
    expect(vorgaben).toMatch(/keine Daten, die einzelne Personen erkennbar machen/);
    expect(vorlageText(ENERGIEMONITOR)).not.toMatch(/Klassenzimmer|Raumnummer|je Raum|je Person/);
    expect(ENERGIEMONITOR.pflichtkapitel).not.toContain('tagebuch');
  });
});

describe('Vorlagen zu den Heften der Klasse 8 (P8)', () => {
  it.each([['Papierturm_Mini-Sprint', PAPIERTURM_SPRINT], ['Kran_VDI', KRAN], ['Solarfahrzeug_NIT8B', SOLARFAHRZEUG_HEFT]] as const)('%s ist eingebaut und gleicht der Datei in vorlagen/', (datei, v) => {
    expect(VORLAGEN).toContain(v);
    expect(vorlageLesen(readFileSync(`vorlagen/${datei}.pwvorlage`, 'utf8'))).toEqual(v);
  });
  it('Kran in der neuen Fassung: 3-mm-Sperrholz, 200 g, nicht der alte mit 4 mm', () => {
    expect(vorlageText(KRAN)).toContain('3-mm-Sperrholz');
    expect(vorlageText(KRAN)).not.toMatch(/4[- ]mm/);
  });
  it('Papierturm: genau ein Sprint, mit Heftseite; alle Termine am ersten Tag', () => {
    const p = ausVorlage(PAPIERTURM_SPRINT, 'T', '2027-01-11'); const phase = phaseFuerSprint(p, 1, '2027-01-11');
    expect(sprintHeft(p, { ...leererSprint('S-1'), phase })).toBe('S. 28–31');
    expect(new Set(p.termine.map(t => t.datum))).toEqual(new Set(['2027-01-11']));
  });
});
