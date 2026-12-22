import { describe, it, expect } from 'vitest';
import { abgabeGesperrt, pdfGesperrt, pruefen } from '../src/core/check';
import { abgabeName, dokuSetzen, kapitelListe, pdfName, zahlAus } from '../src/core/doku';
import { tageDazu, leereKarte, leeresProjekt, reflexionAenderbar, reflexionVon, type Projekt } from '../src/core/modell';
import { dateienZuProjekt, schreibplan } from '../src/core/ordner';
import { jpegMass, Satz, type Messen } from '../src/core/satz';
import { ausVorlage } from '../src/core/vorlagen';

/** einfache Messung: jedes Zeichen gleich breit */
const messen: Messen = (t, _f, s) => t.length * s * 0.18;
const texte = (seite: { ops: { t: string; text?: string }[] }) => seite.ops.filter(o => o.t === 'text').map(o => o.text!);

function projekt(): Projekt {
  const p = leeresProjekt({ name: 'Windrad Süd', stufe: 'profi', vorgehen: 'kombiniert' }, 'abc');
  p.team = [{ id: 'P-01', name: 'Lena', klasse: '11a', konto: 'lena', rolle: 'scrumMaster', aufgabe: '', staerken: '' },
    { id: 'P-02', name: 'Tim', klasse: '11a', konto: '', rolle: 'mitglied', aufgabe: '', staerken: '' }];
  p.steckbrief.ziel = 'Strom aus Wind';
  p.anforderungen = Array.from({ length: 60 }, (_, i) => ({ id: `A-${String(i + 1).padStart(3, '0')}`, text: `Anforderung Nummer ${i + 1} mit etwas Text`, art: 'F' as const, wert: '', einheit: '', pruefkriterium: '', quelle: '', aenderung: '' }));
  p.karten = [leereKarte('K-001', 'Rotor bauen')];
  return p;
}

describe('Dokumentation', () => {
  it('Doku und Reflexion gehen in den Projektordner und kommen zurück', () => {
    const p = projekt();
    p.doku.stueckliste = [{ id: 'ST-01', benennung: 'Generator', anzahl: '1', material: '', quelle: 'Schule', kosten: '0' }];
    p.doku.bedienung = 'Gebläse an.'; p.doku.kapitel = { code: false };
    reflexionVon(p, 'P-01').produkt = 'Gut gelungen';
    const d = schreibplan(p, {}, 'lena', 'x').dateien;
    expect(Object.keys(d)).toEqual(expect.arrayContaining(['doku/doku.json', 'reflexion/P-01.json']));
    const q = dateienZuProjekt(d).projekt;
    expect(q.doku).toEqual(p.doku);
    expect(q.reflexionen).toEqual([{ person: 'P-01', produkt: 'Gut gelungen', prozess: '' }]);
    // leere Doku: keine Datei
    expect(Object.keys(schreibplan(projekt(), {}, 'lena', 'x').dateien).some(k => k.startsWith('doku/'))).toBe(false);
  });
  it('Reflexion ändert nur die Person selbst (ohne Konto jeder)', () => {
    const p = projekt();
    expect(reflexionAenderbar(p.team[0], 'lena')).toBe(true);
    expect(reflexionAenderbar(p.team[0], 'Tim')).toBe(false);
    expect(reflexionAenderbar(p.team[1], 'lena')).toBe(true);
  });
  it('Kapitel: nach Vorgehen, leer, aus, Pflicht', () => {
    const p = projekt(); p.doku.kapitel = { anforderungen: false };
    const k = kapitelListe(p);
    expect(k.map(x => x.id)).toContain('backlog');
    expect(k.find(x => x.id === 'anforderungen')).toMatchObject({ an: false, drin: false });
    expect(k.find(x => x.id === 'bedienung')).toMatchObject({ leer: true, drin: false });
    expect(kapitelListe({ ...p, vorgehen: 'vdi' }).map(x => x.id)).not.toContain('backlog');
    const v = ausVorlage('solarfahrzeug', 'Team Blau', '2027-01-11');
    const kv = kapitelListe(v);
    expect(kv.find(x => x.id === 'bedienung')).toMatchObject({ pflicht: true, leer: true, drin: true });
    expect(v.vorlage?.abgabeSperre).toBe(true);
  });
  it('Satz: Deckblatt, Inhalt mit Seitenzahlen, Tabelle über Seiten mit Kopf, Fußzeile', () => {
    const p = projekt();
    const r = dokuSetzen(p, messen, () => null, { stand: '04.12.2026' });
    expect(texte(r.seiten[0])).toEqual(expect.arrayContaining(['Projektdokumentation', 'Windrad Süd']));
    const inhalt = texte(r.seiten[1]);
    expect(inhalt).toContain('Inhalt');
    expect(inhalt).toContain('Anforderungsliste');
    const sa = r.kapitelSeiten.anforderungen!;
    expect(inhalt).toContain(String(sa));
    expect(texte(r.seiten[sa - 1])).toContain('2 Anforderungsliste');
    // 60 Anforderungen passen nicht auf eine Seite: Kopf wiederholt
    expect(texte(r.seiten[sa])).toContain('Anforderung');
    expect(texte(r.seiten[sa]).filter(t => t === 'Prüfkriterium')).toHaveLength(1);
    const n = r.seiten.length;
    expect(texte(r.seiten[n - 1])).toContain(`Seite ${n} von ${n}`);
    expect(texte(r.seiten[0]).some(t => t.startsWith('Seite '))).toBe(false);
    // nichts ragt über den Rand
    for (const s of r.seiten) for (const o of s.ops) if (o.t === 'text') expect(o.y).toBeLessThan(297);
  });
  it('Umbruch: Absätze, lange Wörter, Programmcode behält Einrückung', () => {
    const s = new Satz(messen);
    expect(s.umbrechen('eins zwei drei vier', 18 * 10 * 0.18 / 1.5, 'sans', 10)).toEqual(['eins zwei', 'drei vier']);
    expect(s.umbrechen('a\n\nb', 100, 'sans', 10)).toEqual(['a', '', 'b']);
    expect(s.umbrechen('x'.repeat(30), 10 * 10 * 0.18, 'sans', 10)).toEqual(['x'.repeat(10), 'x'.repeat(10), 'x'.repeat(10)]);
    expect(s.umbrechen('  if (a) {', 100, 'mono', 8)).toEqual(['  if (a) {']);
  });
  it('Hilfen: JPEG-Maße, Zahlen, Dateinamen', () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xc0, 0, 11, 8, 0, 30, 0, 40, 3, 0, 0, 0, 0]);
    expect(jpegMass(jpeg)).toEqual({ b: 40, h: 30 });
    expect(zahlAus('3,50 €')).toBe(3.5);
    expect(zahlAus('–')).toBeNull();
    const p = projekt();
    expect(abgabeName(p)).toBe('11a_Windrad_Sued.pwz');
    expect(pdfName(p)).toBe('Windrad_Sued_Dokumentation.pdf');
  });
  it('Projektcheck und Abgabe-Sperre: Pflichtkapitel, Reflexion, Fehler', () => {
    const v = ausVorlage('solarfahrzeug', 'Team Blau', '2027-01-11');
    v.team = [{ id: 'P-01', name: 'Mia', klasse: '9b', konto: 'mia', rolle: 'mitglied', aufgabe: '', staerken: '' }];
    let b = pruefen(v, '2026-12-04');
    expect(b.some(x => x.id === 'doku-pflicht-bedienung')).toBe(false); // erst, wenn die Abgabe näher kommt
    expect(b.some(x => x.id.startsWith('refl-'))).toBe(false);
    expect(abgabeGesperrt(v, b)).toMatch(/Pflichtkapitel/);
    expect(pdfGesperrt(v, b)).toBeNull();
    // kurz vor der Abgabe fehlt die Reflexion
    const abgabe = v.termine.find(t => t.art === 'abgabe')!.datum;
    b = pruefen(v, tageDazu(abgabe, -5));
    expect(b.some(x => x.id === 'refl-P-01')).toBe(true);
    // roter Befund bei Sperre: kein PDF
    const rot = [{ id: 'x', art: 'fehler' as const, titel: '', warum: '', schritt: 'pruefen' as const }];
    expect(pdfGesperrt(v, rot)).toMatch(/Fehler/);
    expect(pdfGesperrt({ ...v, vorlage: null }, rot)).toBeNull();
  });
});
