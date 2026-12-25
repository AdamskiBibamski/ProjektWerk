import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ausBacklog } from '../src/core/arbeitsfluss';
import { heftText, phaseFuerSprint, phasenHeft, sprintHeft } from '../src/core/heft';
import { leererSprint } from '../src/core/modell';
import { dateienZuProjekt, schreibplan } from '../src/core/ordner';
import { ausVorlage, SOLARFAHRZEUG, vorlageLesen, vorlageText, type Vorlage } from '../src/core/vorlagen';

const datei = (n: string) => vorlageLesen(readFileSync(`vorlagen/${n}`, 'utf8'));
const SOLAR = datei('Solarfahrzeug_NIT8B.pwvorlage');
const KRAN = datei('Kran_VDI.pwvorlage');
const rund = (p: ReturnType<typeof ausVorlage>) => dateienZuProjekt(schreibplan(p, {}, 'lena', '2027-01-11T08:00').dateien).projekt;
const neu = (v: Vorlage) => rund(ausVorlage(v, 'Team Blau', '2027-01-11'));

describe('Vorlagen mit Arbeitspaketen (P6)', () => {
  it('ohne Sprints liegen sie auf dem Board, nach Phasen geordnet', () => {
    const p = neu(KRAN);
    expect(p.backlog).toEqual([]);
    expect(p.karten.map(k => k.titel)).toEqual(['Gegengewicht berechnen (mit und ohne Last)', 'Winde: Kurbel, Trommel, Schnecke auslegen', 'Fuß und Turm in Maßwerk zeichnen',
      'Ausleger und Gegenausleger in Maßwerk zeichnen', 'Stückliste mit Schrauben und Laserdatei prüfen', 'Kippversuch']);
    expect(p.karten[0].phase).toBe('Entwerfen');
    expect(p.karten[5].versuch?.heft).toBe('S. 44–47');
  });
  it('mit Sprints warten sie im Backlog; Phase und Heftseite kommen mit aufs Board', () => {
    const p = neu(SOLAR);
    expect(p.karten).toEqual([]);
    const s2 = p.backlog.filter(b => b.phase === 'Sprint 2: Antrieb');
    expect(s2.map(b => b.text)).toEqual(['Übersetzung berechnen', 'Zahnräder in Maßwerk erzeugen und lasern', 'Getriebe auf dem Prüfbrett testen', 'Den Motor vermessen']);
    const tafel = p.backlog.find(b => b.text.startsWith('Tafel'))!;
    ausBacklog(p, 'S-1', [tafel.id, s2[3].id], '2027-01-12');
    const g = rund(p);
    expect(g.karten[0]).toMatchObject({ heft: 'S. 60', phase: 'Sprint 4: Testen und Optimieren', backlog: tafel.id });
    expect(g.karten[1].versuch?.frage).toContain('Motor');
  });
  it('die Datei .pwvorlage behält alles; eine Phase, die es nicht gibt, und leere Titel fallen weg', () => {
    expect(vorlageLesen(vorlageText(SOLAR))).toEqual(SOLAR);
    const v = vorlageLesen(vorlageText({ ...SOLARFAHRZEUG, arbeitspakete: [{ titel: ' ' }, { titel: 'Rahmen bauen', phase: 9, heft: ' ' }] }));
    expect(v.arbeitspakete).toEqual([{ titel: 'Rahmen bauen' }]);
  });
  it('alte Vorlagen ohne das Feld bleiben, wie sie waren', () => {
    const v = vorlageLesen(vorlageText(SOLARFAHRZEUG));
    expect('arbeitspakete' in v).toBe(false);
    const p = neu(v);
    expect(p.backlog.map(b => b.text)).toEqual(SOLARFAHRZEUG.versuche!.map(x => x.titel));
    expect(p.backlog.some(b => 'phase' in b || 'heft' in b)).toBe(false);
  });
});

describe('Heftseite je Sprint und Phase (P7)', () => {
  const sprint = (nr: number, phase = '') => ({ ...leererSprint(`S-${nr}`), phase });
  it('in Sprint 2 steht „Heft S. 24–36“, auch mit der Vorlage ohne Seiten an den Phasen', () => {
    const p = neu(SOLAR); const phase = phaseFuerSprint(p, 2, '2027-01-12');
    expect(phase).toBe('Sprint 2: Antrieb'); // nach dem Namen, auch wenn der Terminplan noch bei Sprint 1 ist
    expect(heftText(sprintHeft(p, sprint(2, phase)))).toBe('Heft S. 24–36');
    for (const x of p.vorlage!.phasen) delete x.heft;
    expect(sprintHeft(p, sprint(2, phase))).toBe('S. 24–36'); // vom Meilenstein „Sprint 2 abgeschlossen“
    expect(sprintHeft({ ...p, termine: [] }, sprint(2, phase))).toBe('');
  });
  it('heißen die Phasen anders, zählt der Terminplan; Sprint 1 ist nicht Sprint 10', () => {
    const p = neu(SOLARFAHRZEUG);
    expect(phaseFuerSprint(p, 1, '2027-01-20')).toBe('Konzipieren');
    p.vorlage!.phasen = [{ name: 'Sprint 10', wochen: 1 }, { name: 'Sprint 1', wochen: 1 }];
    expect(phaseFuerSprint(p, 1, '2027-01-11')).toBe('Sprint 1');
  });
  it('reines Scrum: der zweite Sprint gehört zur zweiten Phase', () => {
    const p = neu({ ...SOLARFAHRZEUG, vorgehen: 'scrum', meilensteine: [], phasen: [{ name: 'Messen', wochen: 2, heft: 'S. 7–23' }, { name: 'Regeln', wochen: 2, heft: 'S. 24–40' }] });
    expect(sprintHeft(p, sprint(2))).toBe('S. 24–40');
  });
  it('ohne Sprints: Seiten der Phase, die gerade dran ist', () => {
    expect(phasenHeft(neu(KRAN), '2027-02-10')).toEqual({ phase: 'Entwerfen', heft: 'S. 19–39' });
  });
});
