import { describe, expect, it } from 'vitest';
import { pruefen } from '../src/core/check';
import { kapitelListe, dokuSetzen } from '../src/core/doku';
import { leereForschung, messreiheAusPlan } from '../src/core/forschung';
import { pruefungErfuellt } from '../src/core/meilensteine';
import { leeresProjekt, type Projekt } from '../src/core/modell';
import { alleFolien } from '../src/core/praesentation';
import { belege } from '../src/core/bewertung';

const messen = (t: string, _f: string, s: number) => t.length * s * 0.18;

function projekt(): Projekt {
  const p = leeresProjekt({ name: 'Kresse', stufe: 'profi', vorgehen: 'forschen' });
  p.forschung = {
    ...leereForschung(), frage: 'Wie hängt das Wachstum der Kresse von der Temperatur ab?', hypothese: 'Je wärmer, desto länger.', begruendung: 'Enzyme.',
    aendern: 'Temperatur in °C', messen: 'Länge in mm', gleich: ['Wasser'], stufen: '10, 20, 30', wiederholungen: 3, ablauf: 'säen, messen',
  };
  return p;
}

describe('Forschungsbericht und Projektcheck', () => {
  it('zeigt Kapitel des Berichts statt Produktkapiteln', () => {
    const ids = kapitelListe(projekt()).map(k => k.id);
    expect(ids.slice(0, 6)).toEqual(['auftrag', 'einleitung', 'methode', 'ergebnisse', 'diskussion', 'fazit']);
    for (const weg of ['anforderungen', 'loesung', 'tests', 'produkt', 'stueckliste', 'bedienung']) expect(ids).not.toContain(weg);
    const vdi = leeresProjekt({ name: 'x', stufe: 'einstieg', vorgehen: 'kombiniert' });
    expect(kapitelListe(vdi).map(k => k.id)).not.toContain('einleitung');
  });
  it('setzt den Bericht mit Kennwerten und Diagramm', () => {
    const p = projekt(); p.forschung.messreihe = messreiheAusPlan(p.forschung);
    p.forschung.messreihe.werte = [['10', '5', '6', '7'], ['20', '12', '13', '11'], ['30', '20', '22', '21']];
    const d = dokuSetzen(p, messen, () => null, { stand: 'heute', heute: '2027-01-01' });
    const texte = d.seiten.flatMap(s => s.ops.filter(o => o.t === 'text').map(o => (o as { text: string }).text));
    expect(texte).toContain('Forschungsbericht');
    expect(texte).toContain('Kennwerte je Stufe');
    expect(texte).toContain('Mittelwert');
    expect(d.kapitelSeiten.ergebnisse).toBeGreaterThan(0);
  });
  it('Projektcheck: keine Anforderungs-Hinweise, dafür Hinweise zum Versuchsplan', () => {
    const p = projekt(); p.forschung.wiederholungen = 1; p.forschung.gleich = [];
    const ids = pruefen(p).map(b => b.id);
    expect(ids).not.toContain('anf-leer'); expect(ids).not.toContain('fu-leer');
    expect(ids).toContain('fo-wdh'); expect(ids).toContain('fo-gleich');
    p.forschung.messreihe = messreiheAusPlan(p.forschung);
    p.forschung.messreihe.werte = p.forschung.messreihe.werte.map(z => [z[0], '4']);
    expect(pruefen(p).map(b => b.id)).toContain('fo-ausw');
  });
  it('Meilensteine, Präsentation und Bewertungsraster kennen die Forschung', () => {
    const p = projekt();
    expect(pruefungErfuellt(p, 'frage')).toBe(true); expect(pruefungErfuellt(p, 'plan')).toBe(true); expect(pruefungErfuellt(p, 'gemessen')).toBe(false);
    const folien = alleFolien(p).map(f => f.id);
    expect(folien).toContain('frage'); expect(folien).not.toContain('anforderungen'); expect(folien).not.toContain('tests');
    expect(belege(p, '2.1-1').map(b => b.text)).toContain('Frage und begründete Hypothese');
  });
});
