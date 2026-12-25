/**
 * Tabellen aus CSV-Dateien: Messreihen und Stücklisten aus Maßwerk, SteckWerk oder einer Tabellenkalkulation.
 * Semikolon, Tabulator oder Komma als Trenner, Dezimalkomma oder -punkt, UTF-8 (mit oder ohne BOM) oder Windows-1252.
 * Was übernommen wird, schlägt `messVorschlag` bzw. `stueckVorschlag` vor; das Team ändert es in der Vorschau (ui/csv.ts).
 * Rein und ohne Oberfläche, damit testbar.
 */
import { REIHEN_MAX, ZEILEN_MAX, zahl, type Messreihe } from './messreihe';
import type { StueckTeil } from './werkdateien';

export interface Tabelle { kopf: string[]; zeilen: string[][] }

/** Fallbeschleunigung wie in Maßwerk, für Gewichtskraft in N → Masse in g */
export const G_ERDE = 9.81;

/* ───────── Lesen ───────── */

/** Bytes als Text: UTF-8, sonst Windows-1252 (Excel ohne „UTF-8“) */
export function csvText(d: Uint8Array): string {
  try { return new TextDecoder('utf-8', { fatal: true }).decode(d); } catch { return new TextDecoder('windows-1252').decode(d); }
}

/** Zeilen und Zellen; Anführungszeichen schützen Trenner und Zeilenumbrüche */
function zerlegen(s: string, trenner: string): string[][] {
  const zeilen: string[][] = []; let zeile: string[] = [], zelle = '', inAnf = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inAnf) { if (c !== '"') zelle += c; else if (s[i + 1] === '"') { zelle += '"'; i++; } else inAnf = false; }
    else if (c === '"' && !zelle.trim()) { inAnf = true; zelle = ''; }
    else if (c === trenner) { zeile.push(zelle.trim()); zelle = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; zeile.push(zelle.trim()); zeilen.push(zeile); zeile = []; zelle = ''; }
    else zelle += c;
  }
  zeile.push(zelle.trim()); zeilen.push(zeile);
  return zeilen.filter(z => z.some(x => x));
}

const ZAHL = /^[-+]?(\d+([.,]\d*)?|[.,]\d+)(e[-+]?\d+)?$/i;
/** Zahl mit Dezimalkomma; Tausenderpunkte fallen weg („1.234,5“), anderer Text bleibt */
const zelleNorm = (s: string): string => {
  const x = /^[-+]?\d{1,3}(\.\d{3})+,\d+$/.test(s) ? s.replace(/\./g, '') : s;
  return ZAHL.test(x) ? x.replace('.', ',') : x;
};
const istZahlText = (s: string): boolean => ZAHL.test(s);

/** Liest die Tabelle; wirft mit einem Satz für die Meldung, wenn nichts Brauchbares darin steht */
export function csvLesen(text: string): Tabelle {
  if (text.includes('\u0000')) throw new Error('Die Datei ist keine CSV-Tabelle.');
  let s = text.replace(/^\uFEFF/, ''); let trenner = '';
  const angabe = /^sep=(.)\r?\n/i.exec(s); // Excel: Trenner in der ersten Zeile
  if (angabe) { trenner = angabe[1]; s = s.slice(angabe[0].length); }
  const erste = s.split(/[\r\n]/).find(z => z.trim()) ?? '';
  trenner ||= [';', '\t', ','].find(t => zerlegen(erste, t)[0]?.length > 1) ?? ';';
  const roh = zerlegen(s, trenner);
  const breite = Math.max(0, ...roh.map(z => z.length));
  if (!roh.length || breite < 2) throw new Error('In der Datei steht keine Tabelle mit mindestens zwei Spalten.');
  const ohneKopf = roh[0].every(x => !x || istZahlText(x));
  const kopf = Array.from({ length: breite }, (_, i) => (ohneKopf ? '' : roh[0][i] ?? '') || `Spalte ${i + 1}`);
  const zeilen = (ohneKopf ? roh : roh.slice(1)).map(z => Array.from({ length: breite }, (_, i) => zelleNorm(z[i] ?? '')));
  if (!zeilen.length) throw new Error('In der Tabelle stehen keine Werte.');
  // „200,0“ → „200“, wenn die ganze Spalte ganze Zahlen hat; sonst bleiben die Nachkommastellen, wie sie gemessen sind
  for (let i = 0; i < breite; i++) {
    const w = zeilen.map(z => z[i]).filter(Boolean);
    if (w.length && w.every(x => /^[-+]?\d+(,0*)?$/.test(x))) for (const z of zeilen) z[i] = z[i].replace(/,0*$/, '');
  }
  return { kopf, zeilen };
}

/* ───────── Messreihe ───────── */

/** „Kipplast gemessen in N“ oder „U (V)“ → Größe und Einheit */
export function kopfTeile(k: string): { groesse: string; einheit: string } {
  const m = /^(.*?)\s*(?:\bin\s+(\S+)|\(([^()]+)\)|\[([^[\]]+)\])$/.exec(k.trim());
  return m && m[1] ? { groesse: m[1], einheit: (m[2] ?? m[3] ?? m[4]).trim() } : { groesse: k.trim(), einheit: '' };
}

export interface MessWahl {
  /** Spalte mit der Größe, die verändert wurde */
  x: number;
  /** Spalten mit Messwerten */
  y: number[];
  /** Gewichtskraft in N als Masse in g übernehmen (geteilt durch 9,81 N/kg) */
  gramm: boolean;
}

/** Spalte „Messung Nr.“: dann steht jede Messung in einer eigenen Zeile, die Wiederholungen kommen nebeneinander */
export const nummernSpalte = (t: Tabelle): number => t.kopf.findIndex(k => /^(messung|wiederholung|durchgang|versuch)?\s*(nr\.?|nummer)$/i.test(k.trim()) || /^(messung|wiederholung|durchgang)$/i.test(k.trim()));

/** Spalten, in denen Zahlen stehen */
export const zahlSpalten = (t: Tabelle): number[] => t.kopf.map((_, i) => i).filter(i => {
  const w = t.zeilen.map(z => z[i]).filter(Boolean); return w.length > 0 && w.filter(istZahlText).length * 2 > w.length;
});

const inNewton = (t: Tabelle, i: number): boolean => kopfTeile(t.kopf[i]).einheit === 'N';
/** Kann für diese Auswahl umgerechnet werden? */
export const grammMoeglich = (t: Tabelle, y: readonly number[]): boolean => y.some(i => inNewton(t, i));

/** Vorauswahl: aus Maßwerk die gemessenen und gerechneten Werte, sonst die erste Zahlenspalte als x und alle folgenden mit gleicher Einheit */
export function messVorschlag(t: Tabelle): MessWahl {
  const zs = zahlSpalten(t), nr = nummernSpalte(t); const andere = zs.filter(i => i !== nr);
  const y = andere.filter(i => /gemessen|gerechnet/i.test(t.kopf[i]));
  if (nr >= 0 && y.length) {
    const vor = andere.filter(i => i < nr);
    const verschieden = (i: number) => new Set(t.zeilen.map(z => z[i])).size;
    // Rollen: die Zahl der tragenden Seilstücke fasst feste und lose Rollen zusammen; hat sich nur die Last geändert, die Last
    const wahl = vor.find(i => /seilstücke/i.test(t.kopf[i]) && verschieden(i) > 1) ?? vor.find(i => verschieden(i) > 1) ?? vor[0] ?? nr;
    return { x: wahl, y, gramm: y.some(i => /last/i.test(t.kopf[i])) && grammMoeglich(t, y) };
  }
  const x = andere[0] ?? 0; const rest = andere.filter(i => i !== x);
  const einheit = rest.length ? kopfTeile(t.kopf[rest[0]]).einheit : '';
  return { x, y: rest.filter(i => kopfTeile(t.kopf[i]).einheit === einheit).slice(0, REIHEN_MAX), gramm: false };
}

const alsGramm = (s: string): string => { const n = istZahlText(s) ? zahl(s) : null; return n === null ? s : String(Math.round(n / G_ERDE * 1000)); };

/** Messreihe aus der Auswahl; `hinweise` nennen, was nicht oder anders übernommen wird */
export function messreiheAus(t: Tabelle, w: MessWahl): { m: Messreihe; hinweise: string[] } {
  const hinweise: string[] = []; const nr = nummernSpalte(t); const y = w.y.filter(i => i !== w.x);
  const name = (i: number, groesse?: string) => {
    const k = kopfTeile(t.kopf[i]); const e = w.gramm && k.einheit === 'N' ? 'g' : k.einheit;
    return groesse ? (e ? `${groesse} in ${e}` : groesse) : e !== k.einheit ? `${k.groesse} in ${e}` : t.kopf[i];
  };
  const wert = (z: string[], i: number) => (w.gramm && inNewton(t, i) ? alsGramm(z[i]) : z[i]).slice(0, 30);
  let reihen: string[], werte: string[][];
  if (nr >= 0 && nr !== w.x) {
    // eine Zeile je Messung: Zeilen mit denselben Bedingungen (Spalten vor der Nummer) gehören zusammen
    const bed = [...new Set([w.x, ...t.kopf.map((_, i) => i).filter(i => i < nr && !y.includes(i))])];
    const gruppen = new Map<string, string[][]>();
    for (const z of t.zeilen) { const k = JSON.stringify(bed.map(i => z[i])); gruppen.set(k, [...(gruppen.get(k) ?? []), z]); }
    const g = [...gruppen.values()];
    const wdh = y.filter(i => /gemessen/i.test(t.kopf[i]) || (!/gerechnet/i.test(t.kopf[i]) && g.some(z => new Set(z.map(q => q[i]).filter(Boolean)).size > 1)));
    const einzeln = y.filter(i => !wdh.includes(i));
    const n = Math.max(...g.map(z => z.length));
    const platz = wdh.length ? Math.max(1, Math.floor((REIHEN_MAX - einzeln.length) / wdh.length)) : 0; const nn = Math.min(n, platz);
    if (wdh.length && nn < n) hinweise.push(`Es passen höchstens ${REIHEN_MAX} Datenreihen: Von ${n} Messungen je Zeile ${nn === 1 ? 'kommt nur die erste' : `kommen nur die ersten ${nn}`} mit.`);
    const anders = bed.filter(i => i !== w.x && new Set(t.zeilen.map(z => z[i])).size > 1);
    const xs = g.map(z => z[0][w.x]);
    if (anders.length && new Set(xs).size < xs.length) hinweise.push(`„${t.kopf[w.x]}“ kommt mehrfach vor, weil sich auch ${anders.map(i => `„${t.kopf[i]}“`).join(', ')} unterscheidet. Verändert in einer Messreihe nur eine Größe.`);
    reihen = [...wdh.flatMap(i => Array.from({ length: nn }, (_, j) => name(i, wdh.length === 1 ? `Messung ${j + 1}` : `${kopfTeile(t.kopf[i]).groesse} ${j + 1}`))),
      ...einzeln.map(i => name(i, /gerechnet/i.test(t.kopf[i]) && einzeln.filter(j => /gerechnet/i.test(t.kopf[j])).length === 1 ? 'Rechnung' : undefined))];
    werte = g.map(z => [z[0][w.x].slice(0, 30), ...wdh.flatMap(i => Array.from({ length: nn }, (_, j) => z[j] ? wert(z[j], i) : '')),
      ...einzeln.map(i => { const q = z.find(r => r[i]); return q ? wert(q, i) : ''; })]);
  } else {
    reihen = y.map(i => name(i)); werte = t.zeilen.map(z => [z[w.x].slice(0, 30), ...y.map(i => wert(z, i))]).filter(z => z.some(Boolean));
  }
  if (reihen.length > REIHEN_MAX) {
    hinweise.push(`Es passen höchstens ${REIHEN_MAX} Datenreihen, nicht dabei: ${reihen.slice(REIHEN_MAX).map(r => `„${r}“`).join(', ')}.`);
    reihen = reihen.slice(0, REIHEN_MAX); werte = werte.map(z => z.slice(0, REIHEN_MAX + 1));
  }
  if (werte.length > ZEILEN_MAX) {
    hinweise.push(`Es passen höchstens ${ZEILEN_MAX} Zeilen: Von ${werte.length} Zeilen sind ${ZEILEN_MAX} gleichmäßig ausgewählt, die erste und die letzte sind dabei.`);
    const l = werte.length - 1; werte = Array.from({ length: ZEILEN_MAX }, (_, i) => werte[Math.round(i * l / (ZEILEN_MAX - 1))]);
  }
  return { m: { x: t.kopf[w.x].slice(0, 60), reihen: reihen.map(r => r.slice(0, 60)), werte }, hinweise };
}

/* ───────── Stückliste ───────── */

export const STUECK_FELDER = [['benennung', 'Benennung'], ['anzahl', 'Anzahl'], ['material', 'Material, Norm'], ['quelle', 'Bezugsquelle'], ['kosten', 'Kosten in €']] as const;
/** Spalte je Feld der Stückliste, -1 = nicht übernehmen */
export type StueckWahl = Record<(typeof STUECK_FELDER)[number][0], number>;

export function stueckVorschlag(t: Tabelle): StueckWahl {
  const finde = (...muster: RegExp[]) => { for (const m of muster) { const i = t.kopf.findIndex(k => m.test(k.trim())); if (i >= 0) return i; } return -1; };
  return {
    benennung: finde(/^(benennung|bezeichnung)/i, /^(bauteil|teil|name|artikel)/i),
    anzahl: finde(/^(anzahl|menge|stück(zahl)?$)/i),
    material: finde(/^(material|werkstoff)/i, /^wert$/i),
    quelle: finde(/^(bezugsquelle|quelle|lieferant|händler)/i),
    // „Preis“ allein kann ein Stückpreis sein, das wählt das Team selbst
    kosten: finde(/^(kosten|gesamtpreis)/i),
  };
}

/** Teile für die Stückliste; gleiche Teile (Benennung und Material) in einer Zeile, Zeilen ohne Benennung fallen weg */
export function stueckTeile(t: Tabelle, w: StueckWahl): StueckTeil[] {
  const von = (z: string[], i: number, max: number) => (i >= 0 ? z[i] ?? '' : '').slice(0, max);
  const r = new Map<string, StueckTeil>();
  for (const z of t.zeilen) {
    const name = von(z, w.benennung, 200); if (!name) continue;
    const a = von(z, w.anzahl, 20) || '1'; const anzahl = /^\d{1,9}$/.test(a) ? Number(a) : a;
    const neu: StueckTeil = { name, anzahl, werkstoff: von(z, w.material, 120), dicke: '', quelle: von(z, w.quelle, 120), kosten: von(z, w.kosten, 20) };
    const k = JSON.stringify([name, neu.werkstoff]); const da = r.get(k);
    if (!da) { r.set(k, neu); continue; }
    da.anzahl = typeof da.anzahl === 'number' && typeof anzahl === 'number' ? da.anzahl + anzahl : `${da.anzahl} + ${anzahl}`.slice(0, 20);
    if (neu.kosten) { const x = zahl(da.kosten || '0'), y = zahl(neu.kosten); if (x !== null && y !== null) da.kosten = String(Math.round((x + y) * 100) / 100).replace('.', ','); }
  }
  return [...r.values()];
}

/** Programm, aus dem die Stückliste stammt, soweit am Kopf erkennbar */
export const stueckProgramm = (t: Tabelle): string => (t.kopf.join(';') === 'Kennzeichen;Benennung;Wert;Anzahl' ? 'SteckWerk' : 'Datei');
