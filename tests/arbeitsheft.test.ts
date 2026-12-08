import { describe, expect, it } from 'vitest';
import { belege } from '../src/core/bewertung';
import { pruefen } from '../src/core/check';
import { dokuSetzen, kapitelListe } from '../src/core/doku';
import { bilderImProjekt, leereKarte } from '../src/core/modell';
import { dateienZuProjekt, schreibplan } from '../src/core/ordner';
import { alleFolien } from '../src/core/praesentation';
import type { Messen } from '../src/core/satz';
import { ausVorlage, SOLARFAHRZEUG, VORLAGEN, vorlageLesen, vorlageText, type Vorlage } from '../src/core/vorlagen';

const F1 = '0123456789abcdef0123456789abcdef.jpg';
const F2 = 'fedcba9876543210fedcba9876543210.jpg';
const F3 = 'aaaaaaaabbbbbbbbccccccccdddddddd.jpg';
const messen: Messen = (t, _f, s) => t.length * s * 0.18;
const mitHeft = (): Vorlage => ({
  ...structuredClone(SOLARFAHRZEUG),
  heft: { titel: 'Arbeitsheft Solarfahrzeug', schritte: { anforderungen: 'S. 12–15: Prüfkriterien', loesung: 'S. 20' } },
  skizzePflicht: true,
  meilensteine: SOLARFAHRZEUG.meilensteine.map((m, i) => i === 1 ? { ...m, heft: 'S. 24' } : m),
});
const rund = (p: ReturnType<typeof ausVorlage>) => dateienZuProjekt(schreibplan(p, {}, 'lena', '2027-01-11T08:00').dateien).projekt;

describe('Arbeitsheft in der Vorlage', () => {
  it('Heftverweise und Skizzenpflicht überstehen die Datei .pwvorlage; eingebaute Vorlagen bleiben ohne', () => {
    const v = mitHeft();
    expect(vorlageLesen(vorlageText(v))).toEqual(v);
    for (const x of VORLAGEN.filter(v => !v.heft)) { const g = vorlageLesen(vorlageText(x)); expect(g.heft).toBeUndefined(); expect(g.skizzePflicht).toBeUndefined(); }
  });
  it('leere Verweise fallen beim Lesen weg', () => {
    const t = vorlageText({ ...SOLARFAHRZEUG, heft: { titel: '  ', schritte: { auftrag: ' ' } } });
    expect(vorlageLesen(t).heft).toBeUndefined();
  });
  it('Projekt aus der Vorlage trägt die Verweise, auch nach Speichern und Öffnen', () => {
    const p = rund(ausVorlage(mitHeft(), 'Team Blau', '2027-01-11'));
    expect(p.vorlage?.heft?.schritte.anforderungen).toBe('S. 12–15: Prüfkriterien');
    expect(p.vorlage?.skizzePflicht).toBe(true);
    expect(p.termine.find(t => t.heft)?.heft).toBe('S. 24');
  });
});

describe('Ideenskizze, Rechnungen, Werkstoffwahl', () => {
  const projekt = () => {
    const p = ausVorlage(mitHeft(), 'Team Blau', '2027-01-11');
    p.loesung.teilloesungen[0].foto = F1;
    p.loesung.varianten = [{ id: 'V-1', name: 'Variante 1', wahl: Object.fromEntries(p.loesung.funktionen.map(f => [f.id, p.loesung.teilloesungen.find(t => t.funktion === f.id)!.id])) }];
    p.loesung.gewaehlt = 'V-1'; p.loesung.begruendung = 'Die meisten Punkte und leicht zu bauen.';
    p.karten = [{ ...leereKarte('K-001', 'Getriebe auslegen'), rechnungen: [F2] }];
    p.doku.stueckliste.push({ id: 'ST-01', benennung: 'Rahmen', anzahl: '1', material: 'Pappelsperrholz 3 mm', quelle: 'Schule', kosten: '2', warum: 'leicht und lässt sich lasern' });
    return p;
  };
  it('alles übersteht Speichern und Öffnen; Fotos zählen zum Projekt', () => {
    const p = projekt(); p.loesung.skizzen = [F3];
    const g = rund(p);
    expect(g.loesung.teilloesungen[0].foto).toBe(F1);
    expect(g.loesung.skizzen).toEqual([F3]);
    expect(g.karten[0].rechnungen).toEqual([F2]);
    expect(g.doku.stueckliste[0].warum).toBe('leicht und lässt sich lasern');
    expect([...bilderImProjekt(g)].sort()).toEqual([F1, F2, F3].sort());
  });
  it('ohne Skizze meldet der Projektcheck einen Fehler, wenn die Vorlage sie verlangt', () => {
    const p = projekt();
    expect(pruefen(p).some(b => b.id === 'loe-skizze' && b.art === 'fehler')).toBe(true);
    p.loesung.skizzen = [F3];
    expect(pruefen(p).some(b => b.id === 'loe-skizze')).toBe(false);
    delete p.vorlage!.skizzePflicht; delete p.loesung.skizzen;
    expect(pruefen(p).some(b => b.id === 'loe-skizze')).toBe(false);
  });
  it('Kapitel „Berechnungen“, Werkstoffwahl in der Doku, Folie mit der Skizze, Belege im Raster', () => {
    const p = projekt(); p.loesung.skizzen = [F3];
    const k = kapitelListe(p).find(x => x.id === 'rechnungen')!;
    expect(k.leer).toBe(false);
    const text = dokuSetzen(p, messen, () => ({ b: 400, h: 300 }), { stand: '11.01.2027' }).seiten
      .flatMap(s => s.ops).map(o => 'text' in o ? o.text : '').join(' ');
    expect(text).toContain('Berechnungen');
    expect(text).toContain('Werkstoffwahl');
    expect(text).toContain('Ideenskizze');
    const f = alleFolien(p).find(x => x.id === 'skizze')!;
    expect(f.leer).toBe(false);
    expect(belege(p, '2.2-4').some(b => b.da && /Ideenskizze/.test(b.text))).toBe(true);
    expect(belege(p, '2.2-5').some(b => b.da && /Rechnung/.test(b.text))).toBe(true);
    expect(belege(p, '2.2-7').some(b => b.da && /begründet/.test(b.text))).toBe(true);
    expect(kapitelListe({ ...p, karten: [] }).find(x => x.id === 'rechnungen')!.leer).toBe(true);
  });
});
