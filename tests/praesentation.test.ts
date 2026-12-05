import { describe, expect, it } from 'vitest';
import { dateienZuProjekt, schreibplan } from '../src/core/ordner';
import { leeresProjekt } from '../src/core/modell';
import { alleFolien, folieSchalten, notizSetzen, redezeit, vortragsFolien } from '../src/core/praesentation';

function projekt() {
  const p = leeresProjekt({ name: 'Turm', stufe: 'einstieg', vorgehen: 'kombiniert' });
  p.steckbrief.problem = 'Türme fallen um.'; p.steckbrief.ziel = 'Ein Turm, der hält.';
  p.anforderungen = Array.from({ length: 11 }, (_, i) => ({ id: `A-${String(i + 1).padStart(3, '0')}`, art: i % 2 ? 'W' as const : 'F' as const, text: `Anforderung ${i + 1}`, wert: '', einheit: '', pruefkriterium: '', quelle: '', aenderung: '' }));
  p.karten = Array.from({ length: 6 }, (_, i) => ({ id: `K-00${i + 1}`, titel: `Paket ${i + 1}`, spalte: 'erledigt' as const, sprint: '', verantwortlich: [], anforderungen: [], backlog: '', groesse: '' as const, notiz: '', haken: [], fotos: [`0000000${i}.jpg`], dateien: [], seit: '' }));
  return p;
}

describe('Präsentation', () => {
  it('baut Folien aus dem Projekt; leere sind aus, Titel und Ende immer da', () => {
    const p = projekt();
    const alle = alleFolien(p);
    expect(alle[0].id).toBe('titel'); expect(alle[alle.length - 1].id).toBe('ende');
    const an = vortragsFolien(p).map(f => f.id);
    expect(an).toEqual(['titel', 'auftrag', 'anforderungen', 'umsetzung', 'fotos-1', 'fotos-2', 'ende']);
    const anf = alle.find(f => f.id === 'anforderungen')!.bloecke[0];
    expect(anf.art === 'tabelle' && anf.zeilen.length).toBe(8);
    expect(anf.art === 'tabelle' && anf.zeilen[0].zellen[2]).toBe('Fest');
    expect(anf.art === 'tabelle' && anf.rest).toBe('und 3 weitere');
    expect(redezeit(vortragsFolien(p))).toBe(6);
  });

  it('Folien schalten und Notizen bleiben im Projektordner erhalten', () => {
    const p = projekt();
    const alle = alleFolien(p);
    folieSchalten(p.doku.praesentation, alle.find(f => f.id === 'auftrag')!, false);
    folieSchalten(p.doku.praesentation, alle.find(f => f.id === 'team')!, true);
    notizSetzen(p.doku.praesentation, 'titel', 'Lena begrüßt.');
    notizSetzen(p.doku.praesentation, 'ende', '  ');
    expect(p.doku.praesentation).toEqual({ aus: ['auftrag'], an: ['team'], notizen: { titel: 'Lena begrüßt.' } });
    const q = dateienZuProjekt(schreibplan(p, {}, 'Lena', '2026-12-05T10:00:00').dateien).projekt;
    expect(q.doku.praesentation).toEqual(p.doku.praesentation);
    const ids = vortragsFolien(q).map(f => f.id);
    expect(ids).toContain('team'); expect(ids).not.toContain('auftrag');
  });
});
