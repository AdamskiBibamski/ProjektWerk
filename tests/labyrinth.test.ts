import { describe, expect, it } from 'vitest';
import { pruefungErfuellt } from '../src/core/meilensteine';
import { ausVorlage, LABYRINTH, vorlageLesen, vorlageText } from '../src/core/vorlagen';
import { ausBacklog } from '../src/core/arbeitsfluss';
import type { Projekt } from '../src/core/modell';
/** wie „Sprint starten“: die Versuche der Vorlage aus dem Backlog aufs Board */
const aufsBoard = (p: Projekt) => { ausBacklog(p, '', p.backlog.map(b => b.id), '2027-01-11'); return p; };

describe('Vorlage mBot im Labyrinth (Klasse 9)', () => {
  const p = aufsBoard(ausVorlage(LABYRINTH, 'Team Gyro', '2027-06-07'));
  it('legt Projekt, Anforderungen, Funktionen und Versuche an', () => {
    expect(p.stufe).toBe('fortgeschritten'); expect(p.vorgehen).toBe('kombiniert');
    expect(p.anforderungen).toHaveLength(8);
    expect(p.anforderungen.filter(a => a.art === 'F')).toHaveLength(6);
    expect(p.loesung.funktionen.map(f => f.text)).toContain('Genau drehen');
    expect(p.loesung.kriterien.every(k => k.anforderung)).toBe(true);
    expect(p.karten.map(k => k.versuch?.art)).toEqual(['technik', 'technik', 'technik']);
  });
  it('hat keine offenen Werte: der Meilenstein „Anforderungsliste“ ist sofort erfüllbar', () => {
    expect(pruefungErfuellt(p, 'anforderungen')).toBe(true);
  });
  it('Termine folgen den Doppelstunden: Prüfungsfahrt und Abgabe nach 24 Tagen', () => {
    expect(p.termine.find(t => t.titel === 'Prüfungsfahrt')?.datum).toBe('2027-07-01');
    expect(p.termine.find(t => t.art === 'abgabe')?.datum).toBe('2027-07-01');
    expect(p.termine.filter(t => t.heft)).toHaveLength(6);
  });
  it('übersteht Schreiben und Lesen als .pwvorlage', () => {
    expect(vorlageLesen(vorlageText(LABYRINTH))).toEqual(LABYRINTH);
  });
});
