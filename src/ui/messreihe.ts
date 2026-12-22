/**
 * Messreihe in den Eigenschaften (Test in ⑤, Versuch in ④): Spalte x, eine oder mehrere Datenreihen, Wertetabelle und
 * Diagramm. Die Reihen unterscheiden sich in Farbe und Form der Marke (Kreis, Quadrat, Dreieck …).
 */
import { bereich, datenreihen, leereMessreihe, reiheDazu, reiheWeg, REIHEN_MAX, zeileDazu, ZEILEN_MAX, zahl, type Messreihe } from '../core/messreihe';
import { esc } from '../core/text';
import type { Formular } from './formular';
import { symbolHtml } from './symbole';

export interface MessreiheOpt {
  /** Änderung an der Messreihe im Projekt (Rückgängig-fähig); fokus: Kennung des Felds danach */
  aendern: (was: string, fn: (m: Messreihe) => void, fokus?: string) => void;
  /** Messreihe anlegen bzw. ganz entfernen */
  setzen: (was: string, m: Messreihe | null, fokus?: string) => void;
  /** Beispiele in den Feldern (Lernmodus) */
  beispiel?: { x: string; y: string };
  titel?: string;
  /** eigenes Diagramm statt Linien je Datenreihe (Forschung: Kennwerte je Stufe) */
  diagramm?: string;
  /** Name einer Zeile im Knopf, z. B. „Stufe“ */
  zeile?: string;
  /** Name einer weiteren Datenreihe im Knopf, z. B. „Wiederholung“; dann ohne Felder für Spalten- und Reihennamen */
  reihe?: string;
}

export function messreiheAbschnitt(f: Formular, k: string, m: Messreihe | null, o: MessreiheOpt): string {
  const titel = o.titel ?? 'Messreihe';
  if (!m) return `<p class="zeilenknoepfe">${f.knopf(`${k}-mneu`, `${symbolHtml('messen', 15)}${esc(titel)} anlegen`, () => o.setzen(`${titel} angelegt`, leereMessreihe(), `${k}-mx`))}</p>`;
  const n = m.reihen.length; const name = (i: number) => m.reihen[i] || (n > 1 ? `Reihe ${i + 1}` : 'y');
  const kopf = `<tr><th class="zahl">${esc(m.x || 'x')}</th>${m.reihen.map((_, i) => `<th class="zahl"><span class="rmarke r${i}" aria-hidden="true"></span>${esc(name(i))}</th>`).join('')}<th class="aktion"></th></tr>`;
  // Messwerte müssen Zahlen sein; in der Spalte x dürfen auch Namen stehen („Kork“), wenn ein eigenes Diagramm sie zeigt
  const falsch = (v: string, j: number) => !!v.trim() && zahl(v) === null && (j > 0 || !o.diagramm);
  const anzahlFalsch = m.werte.reduce((s, w) => s + w.filter((v, j) => j > 0 && falsch(v, j)).length, 0);
  const zeilen = m.werte.map((w, z) => `<tr>${w.map((v, j) => `<td class="zahl">${f.inp(`${k}-w${z}c${j}`, v, x => o.aendern('Messwert geändert', q => { q.werte[z][j] = x.trim(); }), { max: 20, label: `${j === 0 ? (m.x || 'x') : name(j - 1)}, Zeile ${z + 1}`, klasse: 'mess' + (falsch(v, j) ? ' ungueltig' : ''), ...(falsch(v, j) ? { titel: 'Keine Zahl: zählt nicht mit' } : {}) })}</td>`).join('')}
    <td class="aktion">${f.sym(`${k}-ww${z}`, 'loeschen', 'Zeile löschen', () => o.aendern('Messwert gelöscht', q => { q.werte.splice(z, 1); }))}</td></tr>`).join('');
  const reihen = m.reihen.map((r, i) => `<span class="mreihe"><span class="rmarke r${i}" aria-hidden="true"></span>${f.inp(`${k}-r${i}`, r, x => o.aendern('Datenreihe umbenannt', q => { q.reihen[i] = x.trim(); }), { max: 40, label: `Name der Datenreihe ${i + 1}`, ph: i === 0 ? (o.beispiel?.y ?? 'Was misst ihr? mit Einheit') : 'z. B. Simulation' })}${n > 1 ? f.sym(`${k}-rw${i}`, 'loeschen', `Datenreihe „${name(i)}“ löschen`, () => o.aendern('Datenreihe gelöscht', q => reiheWeg(q, i))) : ''}</span>`).join('');
  const kopfFelder = o.reihe ? '' : `<label class="feld klein-feld"><span>Was verändert ihr? (erste Spalte)</span>${f.inp(`${k}-mx`, m.x, x => o.aendern('Messreihe: Spalte geändert', q => { q.x = x.trim(); }), { max: 40, label: 'Name der ersten Spalte', ph: o.beispiel?.x ?? 'mit Einheit' })}</label>
    <div class="feld klein-feld"><span>${n > 1 ? 'Datenreihen' : 'Was messt ihr?'}</span><div class="mreihen">${reihen}</div></div>`;
  return `<div class="feld messfeld">${o.reihe ? '' : `<span>${esc(titel)}</span>`}
    ${kopfFelder}
    ${m.werte.length ? `<div class="mtab"><table class="tabelle messreihe"${n > 2 ? ` style="min-width:${(n + 1) * 62 + 30}px"` : ''}><thead>${kopf}</thead><tbody>${zeilen}</tbody></table></div>` : ''}
    ${anzahlFalsch ? `<p class="fehlertext" role="status">${anzahlFalsch === 1 ? 'Ein Messwert ist keine Zahl und zählt' : `${anzahlFalsch} Messwerte sind keine Zahlen und zählen`} nicht mit. Tragt nur die Zahl ein, zum Beispiel 12,5.</p>` : ''}
    ${o.diagramm ?? diagrammSvg(m)}
    <p class="zeilenknoepfe">${f.knopf(`${k}-wneu`, `${symbolHtml('plus', 15)}${esc(o.zeile ?? 'Messwert')}`, () => { const z = m.werte.length; o.aendern('Messwert hinzugefügt', q => zeileDazu(q), `${k}-w${z}c0`); }, { aus: m.werte.length >= ZEILEN_MAX ? `Höchstens ${ZEILEN_MAX} Zeilen` : false })}
      ${f.knopf(`${k}-rneu`, `${symbolHtml('plus', 15)}${esc(o.reihe ?? 'Datenreihe')}`, () => o.aendern(`${o.reihe ?? 'Datenreihe'} hinzugefügt`, q => { reiheDazu(q); if (o.reihe) q.reihen[q.reihen.length - 1] = `${o.reihe} ${q.reihen.length}`; }, o.reihe ? `${k}-w0c${n + 1}` : `${k}-r${n}`), { aus: n >= REIHEN_MAX ? `Höchstens ${REIHEN_MAX} Datenreihen` : false, titel: 'Weitere Spalte, zum Beispiel eine zweite Messung, eine Simulation oder eine andere Bauform' })}
      ${f.sym(`${k}-mweg`, 'loeschen', `${titel} löschen`, () => o.setzen(`${titel} gelöscht`, null))}</p></div>`;
}

/** Liniendiagramm aller Datenreihen; leer, solange keine Reihe zwei Zahlenpaare hat */
export function diagrammSvg(m: Messreihe): string {
  const r = datenreihen(m).map((x, i) => ({ ...x, i })).filter(x => x.punkte.length);
  if (!r.some(x => x.punkte.length >= 2)) return '';
  const b = bereich(r)!; const B = 260, H = 130, R = 28;
  const sx = (x: number) => R + ((x - b.x0) / ((b.x1 - b.x0) || 1)) * (B - R - 8);
  const sy = (y: number) => H - 18 - ((y - b.y0) / ((b.y1 - b.y0) || 1)) * (H - 30);
  const fmt = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');
  const marke = (x: number, y: number, i: number) => {
    const cx = sx(x).toFixed(1), cy = sy(y).toFixed(1);
    switch (i % 3) {
      case 0: return `<circle cx="${cx}" cy="${cy}" r="3"/>`;
      case 1: return `<rect x="${(sx(x) - 3).toFixed(1)}" y="${(sy(y) - 3).toFixed(1)}" width="6" height="6"/>`;
      default: return `<path d="M${cx} ${(sy(y) - 3.5).toFixed(1)}l3.5 6.5h-7z"/>`;
    }
  };
  const label = r.length > 1 ? r.map(x => x.name).join(', ') : r[0].name;
  return `<figure class="mdiagramm-rahmen"><svg class="mdiagramm" viewBox="0 0 ${B} ${H}" role="img" aria-label="Diagramm: ${esc(label)} über ${esc(m.x || 'x')}">
    <line x1="${R}" y1="${H - 18}" x2="${B - 4}" y2="${H - 18}" class="achse"/><line x1="${R}" y1="6" x2="${R}" y2="${H - 18}" class="achse"/>
    <text x="${R - 4}" y="${sy(b.y1) + 4}" text-anchor="end">${fmt(b.y1)}</text><text x="${R - 4}" y="${sy(b.y0) + 4}" text-anchor="end">${fmt(b.y0)}</text>
    <text x="${sx(b.x0)}" y="${H - 4}" text-anchor="middle">${fmt(b.x0)}</text><text x="${sx(b.x1)}" y="${H - 4}" text-anchor="middle">${fmt(b.x1)}</text>
    ${r.map(x => `<g class="reihe r${x.i}"><polyline points="${x.punkte.map(([a, c]) => `${sx(a).toFixed(1)},${sy(c).toFixed(1)}`).join(' ')}" class="linie"/>${x.punkte.map(([a, c]) => marke(a, c, x.i)).join('')}</g>`).join('')}
  </svg>${r.length > 1 ? `<figcaption class="mlegende">${r.map(x => `<span><span class="rmarke r${x.i}" aria-hidden="true"></span>${esc(x.name)}</span>`).join('')}</figcaption>` : ''}</figure>`;
}
