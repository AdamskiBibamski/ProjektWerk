/**
 * Messreihe in den Eigenschaften (Test in ⑤, Versuch in ④): Spalte x, eine oder mehrere Datenreihen, Wertetabelle und
 * Diagramm (Linien oder Histogramm). Die Reihen unterscheiden sich in Farbe und Form der Marke (Kreis, Quadrat, Dreieck …).
 */
import { bereich, datenreihen, leereMessreihe, reiheDazu, reiheWeg, REIHEN_MAX, zeileDazu, ZEILEN_MAX, zahl, type Messreihe } from '../core/messreihe';
import { achsenName, anzahlTicks, breiteVorschlag, grenzenSchritt, grenzeText, histogramm } from '../core/histogramm';
import { zahlText } from '../core/forschung';
import { esc } from '../core/text';
import type { Formular } from './formular';
import { symbolHtml } from './symbole';

export interface MessreiheOpt {
  /** Änderung an der Messreihe im Projekt (Rückgängig-fähig); fokus: Kennung des Felds danach */
  aendern: (was: string, fn: (m: Messreihe) => void, fokus?: string) => void;
  /** Messreihe anlegen bzw. ganz entfernen */
  setzen: (was: string, m: Messreihe | null, fokus?: string) => void;
  /** „Aus Datei …“: Messwerte aus einer CSV-Datei; ohne Angabe kein Knopf */
  ausDatei?: () => void;
  /** Beispiele in den Feldern (Lernmodus) */
  beispiel?: { x: string; y: string };
  titel?: string;
  /** gemessene Größe, für die Achse im Histogramm */
  groesse?: string;
  /** eigenes Diagramm statt Linien je Datenreihe (Forschung: Kennwerte je Stufe) */
  diagramm?: string;
  /** Name einer Zeile im Knopf, z. B. „Stufe“ */
  zeile?: string;
  /** Name einer weiteren Datenreihe im Knopf, z. B. „Wiederholung“; dann ohne Felder für Spalten- und Reihennamen */
  reihe?: string;
}

export function messreiheAbschnitt(f: Formular, k: string, m: Messreihe | null, o: MessreiheOpt): string {
  const titel = o.titel ?? 'Messreihe';
  const csv = !o.ausDatei ? '' : f.knopf(`${k}-mcsv`, `${symbolHtml('oeffnen', 15)}Aus Datei …`, o.ausDatei, { titel: 'Messwerte aus einer CSV-Datei übernehmen, zum Beispiel aus Maßwerk oder SteckWerk' });
  if (!m) return `<p class="zeilenknoepfe">${f.knopf(`${k}-mneu`, `${symbolHtml('messen', 15)}${esc(titel)} anlegen`, () => o.setzen(`${titel} angelegt`, leereMessreihe(), `${k}-mx`))}${csv}</p>`;
  const n = m.reihen.length; const name = (i: number) => m.reihen[i] || (n > 1 ? `Reihe ${i + 1}` : 'y');
  const kopf = `<tr><th class="zahl">${esc(m.x || 'x')}</th>${m.reihen.map((_, i) => `<th class="zahl"><span class="rmarke r${i}" aria-hidden="true"></span>${esc(name(i))}</th>`).join('')}<th class="aktion"></th></tr>`;
  // Messwerte müssen Zahlen sein; in der Spalte x dürfen auch Namen stehen („Kork“), wenn ein eigenes Diagramm oder das Histogramm sie nicht als Zahl braucht
  const falsch = (v: string, j: number) => !!v.trim() && zahl(v) === null && (j > 0 || (!o.diagramm && m.diagramm !== 'histogramm'));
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
    ${o.diagramm ?? `${artwahl(f, k, m, o)}${diagrammBild(m, o.groesse)}`}
    <p class="zeilenknoepfe">${f.knopf(`${k}-wneu`, `${symbolHtml('plus', 15)}${esc(o.zeile ?? 'Messwert')}`, () => { const z = m.werte.length; o.aendern('Messwert hinzugefügt', q => zeileDazu(q), `${k}-w${z}c0`); }, { aus: m.werte.length >= ZEILEN_MAX ? `Höchstens ${ZEILEN_MAX} Zeilen` : false })}
      ${f.knopf(`${k}-rneu`, `${symbolHtml('plus', 15)}${esc(o.reihe ?? 'Datenreihe')}`, () => o.aendern(`${o.reihe ?? 'Datenreihe'} hinzugefügt`, q => { reiheDazu(q); if (o.reihe) q.reihen[q.reihen.length - 1] = `${o.reihe} ${q.reihen.length}`; }, o.reihe ? `${k}-w0c${n + 1}` : `${k}-r${n}`), { aus: n >= REIHEN_MAX ? `Höchstens ${REIHEN_MAX} Datenreihen` : false, titel: 'Weitere Spalte, zum Beispiel eine zweite Messung, eine Simulation oder eine andere Bauform' })}
      ${csv}${f.sym(`${k}-mweg`, 'loeschen', `${titel} löschen`, () => o.setzen(`${titel} gelöscht`, null))}</p></div>`;
}

/** Diagrammart und Klassenbreite */
function artwahl(f: Formular, k: string, m: Messreihe, o: MessreiheOpt): string {
  if (!m.werte.length) return '';
  const hist = m.diagramm === 'histogramm'; const hinweis = hist ? histogramm(m)?.hinweis : '';
  return `<div class="feld klein-feld"><span>Diagramm</span>${f.wahl(`${k}-mart`, hist ? 'histogramm' : 'linien', [['linien', 'Linien'], ['histogramm', 'Histogramm']], w => {
    if (w) o.aendern(`Diagramm: ${w === 'histogramm' ? 'Histogramm' : 'Linien'}`, q => { if (w === 'histogramm') q.diagramm = 'histogramm'; else delete q.diagramm; });
  }, 'Diagrammart')}</div>
  ${hist ? `<label class="feld klein-feld"><span>Klassenbreite</span>${f.inp(`${k}-mbreite`, m.klassenbreite ?? '', x => o.aendern('Klassenbreite geändert', q => { if (x.trim()) q.klassenbreite = x.trim(); else delete q.klassenbreite; }), { max: 20, label: 'Klassenbreite', ph: `Vorschlag: ${grenzeText(breiteVorschlag(m))}` })}</label>
    ${hinweis ? `<p class="fehlertext klein" role="status">${esc(hinweis)}</p>` : ''}
    <p class="leer-text klein">${histogramm(m) ? 'Jeder Balken zählt die Messwerte in seiner Klasse. Ein Wert genau auf der Grenze zählt zur höheren Klasse.' : 'Das Histogramm erscheint ab zwei Messwerten in einer Datenreihe.'}</p>` : ''}`;
}

/** Diagramm in der gewählten Art */
export const diagrammBild = (m: Messreihe, groesse = ''): string => m.diagramm === 'histogramm' ? histogrammSvg(m, groesse) : diagrammSvg(m);

/** Histogramm: Reihen je Klasse nebeneinander, ungerade Reihen hohl; darunter Anzahl, Mittelwert und Median */
export function histogrammSvg(m: Messreihe, groesse = ''): string {
  const h = histogramm(m); if (!h) return '';
  const B = 260, H = 140, L = 24, R = 10, O = 16, U = 18; const ticks = anzahlTicks(h.max); const oben = ticks[ticks.length - 1];
  const kb = (B - L - R) / h.klassen.length; const sy = (v: number) => H - U - v / oben * (H - O - U);
  const rand = h.reihen.length > 1 ? kb * 0.08 : 0.5; const w = (kb - 2 * rand) / h.reihen.length; const st = grenzenSchritt(h.klassen.length, 6);
  const x = achsenName(m, groesse);
  const balken = h.klassen.map((k, j) => k.anzahl.map((n, r) => {
    if (!n) return ''; const q = h.reihen[r]; const hohl = q.i % 2 === 1; const d = hohl ? 0.75 : 0;
    return `<rect class="hbalken r${q.i}${hohl ? ' hohl' : ''}" x="${(L + j * kb + rand + r * w + 0.5 + d).toFixed(1)}" y="${(sy(n) + d).toFixed(1)}" width="${Math.max(0.5, w - 1 - 2 * d).toFixed(1)}" height="${(H - U - sy(n) - d).toFixed(1)}"><title>${esc(`${q.name}: ${n} ${n === 1 ? 'Messwert' : 'Messwerte'} von ${grenzeText(k.von)} bis unter ${grenzeText(k.bis)}`)}</title></rect>`;
  }).join('')).join('');
  const grenzen = [...h.klassen.map(k => k.von), h.klassen[h.klassen.length - 1].bis];
  return `<figure class="mdiagramm-rahmen"><svg class="mdiagramm" viewBox="0 0 ${B} ${H}" role="img" aria-label="${esc(`Histogramm: ${x}, Klassenbreite ${grenzeText(h.breite)}`)}">
    ${ticks.map(v => `${v ? `<line x1="${L}" y1="${sy(v).toFixed(1)}" x2="${B - R}" y2="${sy(v).toFixed(1)}" class="hilfslinie"/>` : ''}<text x="${L - 4}" y="${(sy(v) + 3.5).toFixed(1)}" text-anchor="end">${v}</text>`).join('')}
    <text x="4" y="10">Anzahl</text>${balken}
    <line x1="${L}" y1="${H - U}" x2="${B - R}" y2="${H - U}" class="achse"/>
    ${grenzen.map((g, j) => `<line x1="${(L + j * kb).toFixed(1)}" y1="${H - U}" x2="${(L + j * kb).toFixed(1)}" y2="${H - U + 3}" class="achse"/>${j % st ? '' : `<text x="${(L + j * kb).toFixed(1)}" y="${H - 5}" text-anchor="middle">${grenzeText(g)}</text>`}`).join('')}
  </svg><figcaption class="mhist"><span class="mhist-x">${esc(x)}</span>${h.reihen.map(r => `<span class="mhist-reihe"><span class="hmarke r${r.i}${r.i % 2 ? ' hohl' : ''}" aria-hidden="true"></span><span><b>${esc(r.name)}</b> n = ${r.n} · Mittelwert ${zahlText(r.mittel)} · Median ${zahlText(r.median)}</span></span>`).join('')}</figcaption></figure>`;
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
