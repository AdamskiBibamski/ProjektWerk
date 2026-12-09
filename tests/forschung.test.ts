import { describe, expect, it } from 'vitest';
import { forschungskreis, quartile, ausgewertet, forschungDateien, frageFertig, gemessen, kennwerte, leereForschung, median, messreiheAusPlan, messstand, planFertig, stufenListe, zahlText } from '../src/core/forschung';
import { leeresProjekt } from '../src/core/modell';
import { dateienZuProjekt, schreibplan } from '../src/core/ordner';

const plan = () => ({
  ...leereForschung(), frage: 'Wie hängt das Wachstum der Kresse von der Temperatur ab?', hypothese: 'Je wärmer, desto schneller.', begruendung: 'Enzyme arbeiten bei Wärme schneller.',
  aendern: 'Temperatur in °C', messen: 'Keimlingslänge in mm', gleich: ['Wassermenge', 'Licht'], stufen: '10, 15, 20 und 25 °C', wiederholungen: 3, ablauf: 'Säen, gießen, nach 5 Tagen messen.',
});

describe('Forschungsvorhaben', () => {
  it('liest Stufen aus Text mit Einheit, Komma und „und“', () => {
    expect(stufenListe('10, 15, 20 und 25 °C')).toEqual(['10', '15', '20', '25']);
    expect(stufenListe('0,5; 1,5; 2')).toEqual(['0,5', '1,5', '2']);
    expect(stufenListe('')).toEqual([]);
  });
  it('legt die Messreihe passend zum Plan an', () => {
    const m = messreiheAusPlan(plan());
    expect(m.x).toBe('Temperatur in °C');
    expect(m.reihen).toEqual(['Wiederholung 1', 'Wiederholung 2', 'Wiederholung 3']);
    expect(m.werte.map(z => z[0])).toEqual(['10', '15', '20', '25']);
    expect(m.werte[0]).toHaveLength(4);
  });
  it('rechnet Kennwerte je Stufe und fasst gleiche Stufen zusammen', () => {
    expect(quartile([1, 2, 3, 4, 5, 6, 7])).toEqual([2, 6]); expect(quartile([1, 2, 3, 4])).toEqual([1.5, 3.5]);
    expect(median([3, 1, 2])).toBe(2); expect(median([4, 1, 3, 2])).toBe(2.5);
    const m = messreiheAusPlan({ ...plan(), stufen: '20, 10' });
    m.werte = [['20', '30', '34', ''], ['10', '12', '14', '13'], ['20', '35', 'x', '']];
    const k = kennwerte(m);
    expect(k.map(w => w.stufe)).toEqual([10, 20]);
    expect(k[0]).toMatchObject({ n: 3, mittel: 13, median: 13, min: 12, max: 14 });
    expect(k[1]).toMatchObject({ n: 3, median: 34, min: 30, max: 35 });
    expect(zahlText(k[1].mittel)).toBe('33');
    expect(zahlText(2 / 3)).toBe('0,67');
  });
  it('kennt den Stand für Meilensteine', () => {
    const f = plan();
    expect(frageFertig(f)).toBe(true); expect(planFertig(f)).toBe(true);
    expect(planFertig({ ...f, gleich: [] })).toBe(false);
    f.messreihe = messreiheAusPlan(f);
    expect(messstand(f)).toEqual({ da: 0, geplant: 12 }); expect(gemessen(f)).toBe(false);
    f.messreihe.werte = f.messreihe.werte.map((z, i) => [z[0], String(i + 1), String(i + 2), String(i + 3)]);
    expect(gemessen(f)).toBe(true);
    expect(ausgewertet(f)).toBe(false);
    expect(ausgewertet({ ...f, auswertung: 'steigt', urteil: 'bestaetigt', fehlerZufall: 'Schwankungen' })).toBe(true);
  });
  it('schreibt nichts, solange nichts eingetragen ist, und übersteht Schreiben und Lesen', () => {
    expect(forschungDateien(leereForschung())).toEqual({});
    const p = leeresProjekt({ name: 'Kresse', stufe: 'fortgeschritten', vorgehen: 'forschen' });
    p.forschung = { ...plan(), quellen: [{ id: 'Q1', titel: 'Schulbuch', fundstelle: 'S. 12', verlaesslich: 'ja', notiz: '' }], urteil: 'unklar', guete: { objektiv: 'Lineal', reliabel: '', valide: '' } };
    p.forschung.messreihe = messreiheAusPlan(p.forschung);
    const d = schreibplan(p, {}, 'lena', 'x').dateien;
    expect(Object.keys(d).filter(k => k.startsWith('forschung/')).sort()).toEqual(['forschung/auswertung.json', 'forschung/frage.json', 'forschung/messreihe.json', 'forschung/plan.json']);
    const q = dateienZuProjekt(d).projekt;
    expect(q.vorgehen).toBe('forschen');
    expect(q.forschung).toEqual(p.forschung);
  });
});

describe('Forschungskreis', () => {
  it('hat sechs Stationen in der Reihenfolge der Schritte', () => {
    const k = forschungskreis(leereForschung(), false);
    expect(k.map(x => x.id)).toEqual(['frage', 'hypothese', 'planen', 'messen', 'auswerten', 'berichten']);
    expect(k.map(x => x.schritt)).toEqual(['anforderungen', 'anforderungen', 'loesung', 'umsetzung', 'pruefen', 'doku']);
    expect(k.every(x => !x.fertig)).toBe(true);
  });
  it('hakt Frage ab, sobald sie dasteht, Hypothese erst mit Begründung', () => {
    const f = leereForschung(); f.frage = 'Wie hängt … ab?'; f.hypothese = 'Je wärmer, desto höher';
    let k = forschungskreis(f, false);
    expect(k[0].fertig).toBe(true); expect(k[1].fertig).toBe(false);
    f.begruendung = 'Enzyme'; k = forschungskreis(f, true);
    expect(k[1].fertig).toBe(true); expect(k[5].fertig).toBe(true);
  });
});
