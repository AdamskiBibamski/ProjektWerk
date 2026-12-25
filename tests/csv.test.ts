import { describe, expect, it } from 'vitest';
import { csvLesen, csvText, grammMoeglich, kopfTeile, messreiheAus, messVorschlag, stueckProgramm, stueckTeile, stueckVorschlag } from '../src/core/csv';
import { datenreihen, messreiheDatei, messreiheLesen } from '../src/core/messreihe';
import { naechsteId, type Teil } from '../src/core/modell';
import { inStueckliste } from '../src/core/werkdateien';

/* so schreibt Maßwerk (`messCsv` in core/hebel.ts); Werte wie im Musterprojekt Kran, als Gewichtskraft */
const KIPPEN = '\ufeff' + [
  'Ausladung in mm;Messung Nr.;Kipplast gemessen in N;Kipplast gerechnet in N;Mittelwert in N;Spannweite in N;Abweichung in %',
  '200,0;1;6,87;7,37;6,90;0,29;-6,4', '200,0;2;7,06;7,37;;;', '200,0;3;6,77;7,37;;;',
  '250,0;1;4,61;4,91;4,61;0,20;-6,2', '250,0;2;4,51;4,91;;;', '250,0;3;4,71;4,91;;;',
  '300,0;1;3,43;3,69;3,45;0,15;-6,4', '300,0;2;3,53;3,69;;;', '300,0;3;3,38;3,69;;;',
].join('\r\n') + '\r\n';
const ROLLEN_KOPF = 'Feste Rollen;Lose Rollen;Seil fest;Tragende Seilstücke n;Last in g;Reibung;Messung Nr.;Zugkraft gemessen in N;Zugkraft gerechnet in N;Mittelwert in N;Spannweite in N;Abweichung in %';
const auto = (s: string) => { const t = csvLesen(s); return messreiheAus(t, messVorschlag(t)); };

describe('CSV lesen', () => {
  it('BOM, Dezimalkomma, leere Zellen, Leerzeilen, Anführungszeichen', () => {
    const t = csvLesen('\ufeffx;"a ""b""; c";y\r\n1,5;"zwei\nZeilen";\r\n;;\r\n\r\n1.234,50;;2.5\r\n');
    expect(t.kopf).toEqual(['x', 'a "b"; c', 'y']);
    expect(t.zeilen).toEqual([['1,5', 'zwei\nZeilen', ''], ['1234,50', '', '2,5']]);
  });
  it('andere Trenner, Tabelle ohne Kopfzeile, Excel ohne UTF-8', () => {
    expect(csvLesen('t,U\n1,2.5\n2,3.5').zeilen).toEqual([['1', '2,5'], ['2', '3,5']]);
    expect(csvLesen('t\tU\n1\t2,5').zeilen).toEqual([['1', '2,5']]);
    expect(csvLesen('sep=,\nt,U\n1,2').kopf).toEqual(['t', 'U']);
    expect(csvLesen('1;2\n3;4')).toEqual({ kopf: ['Spalte 1', 'Spalte 2'], zeilen: [['1', '2'], ['3', '4']] });
    expect(csvText(new Uint8Array([0x4c, 0xe4, 0x6e, 0x67, 0x65]))).toBe('Länge');
    expect(csvText(new TextEncoder().encode('Länge'))).toBe('Länge');
  });
  it('sagt, wenn keine Tabelle darin steht', () => {
    expect(() => csvLesen('')).toThrow(); expect(() => csvLesen('nur Text')).toThrow(); expect(() => csvLesen('a;b\n')).toThrow(); expect(() => csvLesen('PK\u0000;b\n1;2')).toThrow();
  });
  it('Größe und Einheit aus dem Kopf', () => {
    expect(kopfTeile('Kipplast gemessen in N')).toEqual({ groesse: 'Kipplast gemessen', einheit: 'N' });
    expect(kopfTeile('U (V)')).toEqual({ groesse: 'U', einheit: 'V' });
    expect(kopfTeile('Tragende Seilstücke n')).toEqual({ groesse: 'Tragende Seilstücke n', einheit: '' });
  });
});

describe('Messreihe aus CSV', () => {
  it('Kippversuch aus Maßwerk: drei Zeilen, drei Messungen und Rechnung in g', () => {
    const { m, hinweise } = auto(KIPPEN);
    expect(m).toEqual({
      x: 'Ausladung in mm', reihen: ['Messung 1 in g', 'Messung 2 in g', 'Messung 3 in g', 'Rechnung in g'],
      werte: [['200', '700', '720', '690', '751'], ['250', '470', '460', '480', '501'], ['300', '350', '360', '345', '376']],
    });
    expect(hinweise).toEqual([]);
    expect(messreiheLesen(messreiheDatei(m))).toEqual(m);
  });
  it('ohne Umrechnung bleiben die Werte in N, mit Nachkommastellen', () => {
    const t = csvLesen(KIPPEN); const m = messreiheAus(t, { ...messVorschlag(t), gramm: false }).m;
    expect(m.reihen[0]).toBe('Messung 1 in N'); expect(m.werte[0]).toEqual(['200', '6,87', '7,06', '6,77', '7,37']);
  });
  it('ungleich viele Messungen lassen Zellen leer; bei mehr als sechs Reihen bleibt die Rechnung dabei', () => {
    const kopf = KIPPEN.split('\r\n')[0]; const z = (a: number, n: number) => Array.from({ length: n }, (_, i) => `${a},0;${i + 1};1,00;2,00;;;`);
    expect(auto([kopf, ...z(200, 2), ...z(250, 1)].join('\n')).m.werte[1]).toEqual(['250', '102', '', '204']);
    const r = auto([kopf, ...z(200, 8)].join('\n'));
    expect(r.m.reihen).toEqual(['Messung 1 in g', 'Messung 2 in g', 'Messung 3 in g', 'Messung 4 in g', 'Messung 5 in g', 'Rechnung in g']);
    expect(r.hinweise[0]).toContain('ersten 5');
  });
  it('Rollen aus Maßwerk: Zugkraft über tragende Seilstücke, bleibt in N; Hinweis bei zwei veränderten Größen', () => {
    const r = auto([ROLLEN_KOPF, '1;0;oben;1;200;ja;1;2,10;2,07;2,15;0,10;3,9', '1;0;oben;1;200;ja;2;2,20;2,07;;;', '1;1;oben;2;200;ja;1;1,15;1,09;1,15;0,00;5,5'].join('\n'));
    expect(r.m).toEqual({ x: 'Tragende Seilstücke n', reihen: ['Messung 1 in N', 'Messung 2 in N', 'Rechnung in N'], werte: [['1', '2,10', '2,20', '2,07'], ['2', '1,15', '', '1,09']] });
    expect(r.hinweise).toEqual([]);
    const last = auto([ROLLEN_KOPF, '1;0;oben;1;100;ja;1;1,1;1,0;;;', '1;0;oben;1;200;ja;1;2,1;2,0;;;'].join('\n'));
    expect(last.m.x).toBe('Last in g'); expect(last.m.werte.map(z => z[0])).toEqual(['100', '200']);
    const beide = auto([ROLLEN_KOPF, '1;0;oben;1;100;ja;1;1,1;1,0;;;', '1;0;oben;1;200;ja;1;2,1;2,0;;;', '1;1;oben;2;200;ja;1;1,1;1,0;;;'].join('\n'));
    expect(beide.m.werte.length).toBe(3); expect(beide.hinweise[0]).toContain('„Last in g“');
  });
  it('Kennlinie aus SteckWerk: I über U, P auf Wunsch', () => {
    const t = csvLesen('\ufeffU (V);I (mA);P (mW)\r\n0,01;98,5;0,985\r\n0,5;90;45\r\n0,58;0;0\r\n'); const w = messVorschlag(t);
    const m = messreiheAus(t, w).m;
    expect(m).toEqual({ x: 'U (V)', reihen: ['I (mA)'], werte: [['0,01', '98,5'], ['0,5', '90'], ['0,58', '0']] });
    expect(datenreihen(m)[0].punkte[0]).toEqual([0.01, 98.5]);
    expect(messreiheAus(t, { ...w, y: [1, 2] }).m.reihen).toEqual(['I (mA)', 'P (mW)']);
    expect(grammMoeglich(t, [1, 2])).toBe(false);
  });
  it('höchstens 200 Zeilen (Anfang und Ende bleiben) und 6 Reihen', () => {
    const r = auto('U (V);I (mA)\n' + Array.from({ length: 240 }, (_, i) => `${i};${i * 2}`).join('\n'));
    expect(r.m.werte.length).toBe(200); expect(r.m.werte[0]).toEqual(['0', '0']); expect(r.m.werte[199]).toEqual(['239', '478']);
    expect(new Set(r.m.werte.map(z => z[0])).size).toBe(200); expect(r.hinweise[0]).toContain('240');
    const t = csvLesen('x;a;b;c;d;e;f;g\n1;2;3;4;5;6;7;8'); const v = messreiheAus(t, { x: 0, y: [1, 2, 3, 4, 5, 6, 7], gramm: false });
    expect(v.m.reihen.length).toBe(6); expect(v.m.werte[0].length).toBe(7); expect(v.hinweise[0]).toContain('„g“');
  });
  it('Text und Lücken in Messwerten machen keine Fehler', () => {
    const { m } = auto('t in s;v in m/s\n1;2,5\n2;\n3;Ausreißer\n4;3,5');
    expect(m.werte).toEqual([['1', '2,5'], ['2', ''], ['3', 'Ausreißer'], ['4', '3,5']]);
    expect(datenreihen(m)[0].punkte).toEqual([[1, 2.5], [4, 3.5]]);
  });
});

describe('Stückliste aus CSV', () => {
  const neueId = (l: readonly Teil[]) => naechsteId('ST', l, 2);
  it('SteckWerk: Wert wird Material, neue Fassung ändert nur die Anzahl', () => {
    const t = csvLesen('\ufeffKennzeichen;Benennung;Wert;Anzahl\r\nR1, R2;Widerstand;220 Ω;2\r\nR3;Widerstand;10 kΩ;1\r\nM1;Motor;;1\r\n');
    expect(stueckProgramm(t)).toBe('SteckWerk');
    const teile = stueckTeile(t, stueckVorschlag(t));
    const l = inStueckliste([], teile, 'Solar_Stückliste.csv', neueId, 'SteckWerk');
    expect(l.map(x => [x.benennung, x.anzahl, x.material, x.quelle])).toEqual([['Widerstand', '2', '220 Ω', 'SteckWerk: Solar_Stückliste.csv'], ['Widerstand', '1', '10 kΩ', 'SteckWerk: Solar_Stückliste.csv'], ['Motor', '1', '', 'SteckWerk: Solar_Stückliste.csv']]);
    l[0].kosten = '0,20'; teile[0].anzahl = 3;
    expect(inStueckliste(l, teile, 'Solar_Stückliste.csv', neueId, 'SteckWerk')).toEqual([{ ...l[0], anzahl: '3' }, l[1], l[2]]);
  });
  it('eigene Tabelle: Quelle und Kosten, gleiche Teile zusammen, Anzahl als Text', () => {
    const t = csvLesen('Teil;Menge;Werkstoff;Lieferant;Kosten\nRad;2;Holz;Schule;1,50\nRad;2;Holz;Schule;0,50\nSchnur;2 m;;;\n;5;;;\n');
    expect(stueckTeile(t, stueckVorschlag(t))).toEqual([
      { name: 'Rad', anzahl: 4, werkstoff: 'Holz', dicke: '', quelle: 'Schule', kosten: '2' },
      { name: 'Schnur', anzahl: '2 m', werkstoff: '', dicke: '', quelle: '', kosten: '' },
    ]);
    expect(stueckProgramm(t)).toBe('Datei');
  });
});
