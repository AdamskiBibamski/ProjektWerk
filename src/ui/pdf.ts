/**
 * PDF der Projektdokumentation (Konzept 5.6) mit jsPDF und IBM Plex (aus den WOFF-Dateien im Programm, offline).
 * Wird erst geladen, wenn ⑥ gebraucht wird. Liefert die Messfunktion für den Seitensatz, das PDF und eine SVG-Vorschau
 * derselben Seiten, mit denselben Schriften: So sieht die Vorschau aus wie das PDF.
 */
import type { jsPDF as JsPDF } from 'jspdf';
import { A4, type Messen, type Op, type Schrift, type Seite } from '../core/satz';
import { woffZuTtf } from '../core/woff';
import { esc } from '../core/text';
import sansUrl from '../assets/schriften/IBMPlexSans-Regular.woff?url';
import fettUrl from '../assets/schriften/IBMPlexSans-Bold.woff?url';
import kursivUrl from '../assets/schriften/IBMPlexSans-Italic.woff?url';
import monoUrl from '../assets/schriften/IBMPlexMono-Regular.woff?url';

const SCHRIFTEN: Record<Schrift, { url: string; datei: string; name: string; stil: string; css: string }> = {
  sans: { url: sansUrl, datei: 'PlexSans-Regular.ttf', name: 'PlexSans', stil: 'normal', css: 'font-family:PW Satz;font-weight:400' },
  fett: { url: fettUrl, datei: 'PlexSans-Bold.ttf', name: 'PlexSans', stil: 'bold', css: 'font-family:PW Satz;font-weight:700' },
  kursiv: { url: kursivUrl, datei: 'PlexSans-Italic.ttf', name: 'PlexSans', stil: 'italic', css: 'font-family:PW Satz;font-style:italic' },
  mono: { url: monoUrl, datei: 'PlexMono-Regular.ttf', name: 'PlexMono', stil: 'normal', css: 'font-family:PW Satz Mono' },
};

export interface PdfWerkzeug {
  messen: Messen;
  /** Zeichen, die die Schrift nicht hat, ersetzen (für Satz, PDF und Vorschau gleich) */
  bereinigen(t: string, f: Schrift): string;
  pdf(seiten: readonly Seite[], bilder: Record<string, Uint8Array>, info: { titel: string; autor: string }): Uint8Array;
}

let laden: Promise<PdfWerkzeug> | null = null;
/** jsPDF und die Schriften einmal laden */
export function pdfWerkzeug(): Promise<PdfWerkzeug> {
  laden ??= aufbauen().catch(e => { laden = null; throw e; });
  return laden;
}

const b64 = (d: Uint8Array) => { let s = ''; for (let i = 0; i < d.length; i += 0x8000) s += String.fromCharCode(...d.subarray(i, i + 0x8000)); return btoa(s); };
const ERSATZ: Record<string, string> = { '✕': '×', '✗': '×', '✘': '×', '✔': '✓', ' ': ' ', '​': '' };

async function aufbauen(): Promise<PdfWerkzeug> {
  const { jsPDF } = await import('jspdf');
  const ttf: Record<Schrift, string> = {} as Record<Schrift, string>;
  await Promise.all((Object.keys(SCHRIFTEN) as Schrift[]).map(async f => {
    const r = await fetch(SCHRIFTEN[f].url);
    if (!r.ok) throw new Error('Die Schrift für das PDF ließ sich nicht laden.');
    ttf[f] = b64(woffZuTtf(new Uint8Array(await r.arrayBuffer())));
  }));
  await vorschauSchriften();
  const neu = (): JsPDF => {
    const d = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
    for (const f of Object.keys(SCHRIFTEN) as Schrift[]) { const s = SCHRIFTEN[f]; d.addFileToVFS(s.datei, ttf[f]); d.addFont(s.datei, s.name, s.stil); }
    return d;
  };
  const mess = neu();
  // welche Zeichen hat welche Schrift?
  const zeichen: Record<Schrift, Record<number, unknown>> = {} as Record<Schrift, Record<number, unknown>>;
  for (const f of Object.keys(SCHRIFTEN) as Schrift[]) {
    mess.setFont(SCHRIFTEN[f].name, SCHRIFTEN[f].stil);
    zeichen[f] = (mess.getFont() as unknown as { metadata: { cmap: { unicode: { codeMap: Record<number, unknown> } } } }).metadata.cmap.unicode.codeMap;
  }
  const bereinigen = (t: string, f: Schrift) => {
    let out = '';
    for (const c of t) { const e = ERSATZ[c] ?? c; for (const x of e) out += zeichen[f][x.codePointAt(0)!] !== undefined || x === ' ' ? x : '?'; }
    return out;
  };
  const cache = new Map<string, number>();
  const messen: Messen = (t, f, s) => {
    const k = `${f}|${t}`; let w = cache.get(k);
    if (w === undefined) {
      mess.setFont(SCHRIFTEN[f].name, SCHRIFTEN[f].stil); mess.setFontSize(10);
      w = mess.getTextWidth(bereinigen(t, f));
      if (cache.size > 20000) cache.clear();
      cache.set(k, w);
    }
    return w * s / 10;
  };
  return {
    messen, bereinigen,
    pdf(seiten, bilder, info) {
      const d = neu();
      d.setProperties({ title: info.titel, author: info.autor, creator: 'ProjektWerk', subject: 'Projektdokumentation' });
      d.setLanguage('de-DE');
      seiten.forEach((seite, i) => {
        if (i > 0) d.addPage('a4', 'portrait');
        for (const o of seite.ops) zeichnen(d, o, bilder, bereinigen);
      });
      return new Uint8Array(d.output('arraybuffer'));
    },
  };
}

function zeichnen(d: JsPDF, o: Op, bilder: Record<string, Uint8Array>, bereinigen: (t: string, f: Schrift) => string): void {
  switch (o.t) {
    case 'text':
      d.setFont(SCHRIFTEN[o.f].name, SCHRIFTEN[o.f].stil); d.setFontSize(o.s); d.setTextColor(o.farbe);
      d.text(bereinigen(o.text, o.f), o.x, o.y, { align: o.a === 'm' ? 'center' : o.a === 'r' ? 'right' : 'left', baseline: 'alphabetic' });
      return;
    case 'linie': d.setDrawColor(o.farbe); d.setLineWidth(o.b); d.line(o.x1, o.y1, o.x2, o.y2); return;
    case 'flaeche': d.setFillColor(o.farbe); d.rect(o.x, o.y, o.w, o.h, 'F'); return;
    case 'bild':
      if (bilder[o.name]) d.addImage(bilder[o.name], 'JPEG', o.x, o.y, o.w, o.h, o.name, 'NONE');
      else { d.setDrawColor('#c9ced6'); d.setLineWidth(0.3); d.rect(o.x, o.y, o.w, o.h); }
  }
}

/** Schriften auch für die Vorschau (SVG) aus denselben Dateien, mit vollem Zeichensatz */
let schriftenDa = false;
async function vorschauSchriften(): Promise<void> {
  if (schriftenDa || typeof FontFace === 'undefined') return;
  const faces = [
    new FontFace('PW Satz', `url(${sansUrl})`, { weight: '400' }),
    new FontFace('PW Satz', `url(${fettUrl})`, { weight: '700' }),
    new FontFace('PW Satz', `url(${kursivUrl})`, { weight: '400', style: 'italic' }),
    new FontFace('PW Satz Mono', `url(${monoUrl})`),
  ];
  await Promise.all(faces.map(async f => { await f.load(); document.fonts.add(f); }));
  schriftenDa = true;
}

/** Eine Seite als SVG (Maße in mm); Bilder über `url` */
export function seiteSvg(seite: Seite, url: (name: string) => string, bereinigen: (t: string, f: Schrift) => string, nr: number): string {
  const teile: string[] = [];
  for (const o of seite.ops) {
    if (o.t === 'text') teile.push(`<text x="${r(o.x)}" y="${r(o.y)}" font-size="${r(o.s * 0.3528)}" style="${SCHRIFTEN[o.f].css}" fill="${o.farbe}"${o.a === 'm' ? ' text-anchor="middle"' : o.a === 'r' ? ' text-anchor="end"' : ''} xml:space="preserve">${esc(bereinigen(o.text, o.f))}</text>`);
    else if (o.t === 'linie') teile.push(`<line x1="${r(o.x1)}" y1="${r(o.y1)}" x2="${r(o.x2)}" y2="${r(o.y2)}" stroke="${o.farbe}" stroke-width="${o.b}"/>`);
    else if (o.t === 'flaeche') teile.push(`<rect x="${r(o.x)}" y="${r(o.y)}" width="${r(o.w)}" height="${r(o.h)}" fill="${o.farbe}"/>`);
    else { const u = url(o.name); teile.push(u ? `<image href="${u}" x="${r(o.x)}" y="${r(o.y)}" width="${r(o.w)}" height="${r(o.h)}" preserveAspectRatio="none"/>` : `<rect x="${r(o.x)}" y="${r(o.y)}" width="${r(o.w)}" height="${r(o.h)}" fill="none" stroke="#c9ced6" stroke-width="0.3"/>`); }
  }
  return `<svg class="dokuseite" viewBox="0 0 ${A4.b} ${A4.h}" role="img" aria-label="Seite ${nr}" xmlns="http://www.w3.org/2000/svg"><rect width="${A4.b}" height="${A4.h}" fill="#fff"/>${teile.join('')}</svg>`;
}
const r = (v: number) => Math.round(v * 100) / 100;
