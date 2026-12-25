/**
 * Seitensatz für die Projektdokumentation (Konzept 5.6): Text, Tabellen, Bilder und Diagramme werden auf A4-Seiten
 * verteilt. Ergebnis ist eine Liste von Zeichenbefehlen je Seite in Millimetern. Daraus zeichnet `ui/pdf.ts` das PDF
 * und die Vorschau zeigt dieselben Seiten als SVG. So sieht die Vorschau Seite für Seite aus wie das PDF.
 * Die Breite von Text misst eine Funktion von außen (im Programm jsPDF mit IBM Plex). Rein, damit testbar.
 */

import { anzahlTicks, grenzenSchritt, grenzeText, type Histogramm } from './histogramm';
import { bereich, type Datenreihe } from './messreihe';
export type Schrift = 'sans' | 'fett' | 'kursiv' | 'mono';
export type Ausrichtung = 'l' | 'm' | 'r';

export type Op =
  | { t: 'text'; x: number; y: number; s: number; f: Schrift; text: string; farbe: string; a: Ausrichtung }
  | { t: 'linie'; x1: number; y1: number; x2: number; y2: number; b: number; farbe: string }
  | { t: 'flaeche'; x: number; y: number; w: number; h: number; farbe: string }
  | { t: 'bild'; name: string; x: number; y: number; w: number; h: number };

export interface Seite { ops: Op[] }

/** Breite eines Texts in mm bei Schriftgröße `s` (pt) */
export type Messen = (text: string, f: Schrift, s: number) => number;
export interface Mass { b: number; h: number }

export const A4 = { b: 210, h: 297 };
export const RAND = { l: 22, r: 20, o: 20, u: 24 };
/** Farben der Datenreihen im Diagramm (Okabe-Ito, auf Weiß gut lesbar) */
export const REIHENFARBEN = ['#1f8288', '#c25700', '#a8478b', '#0072b2', '#00805c', '#5d6175'];
export const FARBE = { text: '#1a1d21', grau: '#5d6175', hell: '#8a8f9c', linie: '#c9ced6', kopf: '#eef0f5', akzent: '#1f8288', fehlt: '#b7791f' };
const PT = 0.3528;

export interface Spalte { titel: string; b: number; a?: Ausrichtung; f?: Schrift }
export type Zelle = string | { text: string; f?: Schrift; farbe?: string };

export class Satz {
  seiten: Seite[] = [];
  y = RAND.o;
  readonly links = RAND.l;
  readonly breite = A4.b - RAND.l - RAND.r;
  readonly unten = A4.h - RAND.u;
  constructor(private readonly messen: Messen) { this.neueSeite(); }

  get seite(): Seite { return this.seiten[this.seiten.length - 1]; }
  get seitenNr(): number { return this.seiten.length; }
  op(o: Op): void { this.seite.ops.push(o); }

  neueSeite(): void { this.seiten.push({ ops: [] }); this.y = RAND.o; }
  /** passt `h` mm noch auf die Seite? Sonst neue Seite */
  platz(h: number): void { if (this.y + h > this.unten && this.y > RAND.o + 0.1) this.neueSeite(); }
  abstand(mm: number): void { this.y += mm; }

  zeilenhoehe = (s: number) => s * PT * 1.38;
  m = (t: string, f: Schrift, s: number) => this.messen(t, f, s);

  /** Text in Zeilen umbrechen; Absätze bleiben, zu lange Wörter werden geteilt */
  umbrechen(text: string, breite: number, f: Schrift, s: number): string[] {
    const out: string[] = [];
    for (const absatz of text.replace(/\r/g, '').replace(/\t/g, '    ').split('\n')) {
      if (f === 'mono') { out.push(...this.hart(absatz, breite, f, s)); continue; }
      if (!absatz.trim()) { out.push(''); continue; }
      let zeile = '';
      for (let w of absatz.trim().split(/ +/)) {
        const probe = zeile ? `${zeile} ${w}` : w;
        if (this.m(probe, f, s) <= breite) { zeile = probe; continue; }
        if (zeile) out.push(zeile);
        zeile = '';
        if (this.m(w, f, s) > breite) { const teile = this.hart(w, breite, f, s); w = teile.pop() ?? ''; out.push(...teile); }
        zeile = w;
      }
      out.push(zeile);
    }
    return out;
  }
  /** zeichenweise umbrechen (Programmcode, sehr lange Wörter) */
  private hart(t: string, breite: number, f: Schrift, s: number): string[] {
    const out: string[] = [];
    while (this.m(t, f, s) > breite && t.length > 1) {
      let lo = 1, hi = t.length - 1;
      while (lo < hi) { const mid = Math.ceil((lo + hi) / 2); if (this.m(t.slice(0, mid), f, s) <= breite) lo = mid; else hi = mid - 1; }
      out.push(t.slice(0, lo)); t = t.slice(lo);
    }
    out.push(t);
    return out;
  }

  /** Grundlinie der ersten Zeile, wenn die Zeile bei `oben` beginnt */
  grundlinie = (oben: number, s: number) => oben + (this.zeilenhoehe(s) - s * PT) / 2 + s * PT * 0.8;

  /** Absatz mit Umbruch über Seiten */
  text(t: string, o: { s?: number; f?: Schrift; farbe?: string; einzug?: number; nach?: number; a?: Ausrichtung } = {}): void {
    const s = o.s ?? 10, f = o.f ?? 'sans', einzug = o.einzug ?? 0, lh = this.zeilenhoehe(s);
    const zeilen = this.umbrechen(t, this.breite - einzug, f, s);
    for (const z of zeilen) {
      this.platz(lh);
      if (z) {
        const x = o.a === 'm' ? this.links + einzug + (this.breite - einzug) / 2 : o.a === 'r' ? this.links + this.breite : this.links + einzug;
        this.op({ t: 'text', x, y: this.grundlinie(this.y, s), s, f, text: z, farbe: o.farbe ?? FARBE.text, a: o.a ?? 'l' });
      }
      this.y += lh;
    }
    this.y += o.nach ?? 2;
  }

  /** Aufzählung mit Punkt */
  punkte(liste: readonly string[], o: { s?: number } = {}): void {
    const s = o.s ?? 10, lh = this.zeilenhoehe(s), ein = 5;
    for (const e of liste) {
      const zeilen = this.umbrechen(e, this.breite - ein, 'sans', s);
      zeilen.forEach((z, i) => {
        this.platz(lh);
        if (i === 0) this.op({ t: 'text', x: this.links + 1, y: this.grundlinie(this.y, s), s, f: 'sans', text: '•', farbe: FARBE.akzent, a: 'l' });
        this.op({ t: 'text', x: this.links + ein, y: this.grundlinie(this.y, s), s, f: 'sans', text: z, farbe: FARBE.text, a: 'l' });
        this.y += lh;
      });
    }
    this.y += 2;
  }

  /** Überschrift; bleibt mit dem Folgenden zusammen (nie allein unten auf der Seite) */
  ueberschrift(t: string, ebene: 1 | 2 | 3): void {
    const s = ebene === 1 ? 17 : ebene === 2 ? 12.5 : 10.5;
    const vor = ebene === 1 ? 0 : ebene === 2 ? 5 : 3;
    if (this.y > RAND.o + 0.1) this.y += vor;
    this.platz(this.zeilenhoehe(s) + 28);
    for (const z of this.umbrechen(t, this.breite, 'fett', s)) {
      this.op({ t: 'text', x: this.links, y: this.grundlinie(this.y, s), s, f: 'fett', text: z, farbe: ebene === 3 ? FARBE.text : FARBE.akzent, a: 'l' });
      this.y += this.zeilenhoehe(s);
    }
    if (ebene === 1) { this.y += 1; this.op({ t: 'linie', x1: this.links, y1: this.y, x2: this.links + this.breite, y2: this.y, b: 0.5, farbe: FARBE.akzent }); this.y += 5; }
    else this.y += ebene === 2 ? 1.5 : 1;
  }

  /** Zweispaltige Liste „Bezeichnung: Wert“ */
  felder(paare: readonly [string, string][], o: { breiteLinks?: number } = {}): void {
    const s = 10, lh = this.zeilenhoehe(s), bl = o.breiteLinks ?? 42;
    for (const [k, v] of paare) {
      const zl = this.umbrechen(k, bl - 3, 'fett', s);
      const zr = v.trim() ? this.umbrechen(v, this.breite - bl, 'sans', s) : ['–'];
      const n = Math.max(zl.length, zr.length);
      if (n * lh < 40) this.platz(n * lh);
      for (let i = 0; i < n; i++) {
        this.platz(lh);
        if (zl[i]) this.op({ t: 'text', x: this.links, y: this.grundlinie(this.y, s), s, f: 'fett', text: zl[i], farbe: FARBE.grau, a: 'l' });
        if (zr[i]) this.op({ t: 'text', x: this.links + bl, y: this.grundlinie(this.y, s), s, f: 'sans', text: zr[i], farbe: v.trim() ? FARBE.text : FARBE.hell, a: 'l' });
        this.y += lh;
      }
      this.y += 1.2;
    }
    this.y += 2;
  }

  /**
   * Tabelle: Kopf grau hinterlegt und auf jeder neuen Seite wiederholt; Kopf und Zellen haben denselben Innenabstand,
   * damit alles bündig steht. Zu lange Zeilen werden über Seiten geteilt.
   */
  tabelle(spalten: readonly Spalte[], zeilen: readonly (readonly Zelle[])[], o: { s?: number; letzteFett?: boolean } = {}): void {
    const s = o.s ?? 8.8, lh = this.zeilenhoehe(s), pad = 1.8, padY = 1.3;
    const summe = spalten.reduce((a, c) => a + c.b, 0);
    const w = spalten.map(c => c.b / summe * this.breite);
    const xs = w.map((_, i) => this.links + w.slice(0, i).reduce((a, b) => a + b, 0));
    const xText = (i: number, a: Ausrichtung) => a === 'r' ? xs[i] + w[i] - pad : a === 'm' ? xs[i] + w[i] / 2 : xs[i] + pad;
    const kopfZeilen = spalten.map((c, i) => this.umbrechen(c.titel, w[i] - 2 * pad, 'fett', s));
    const kopfH = Math.max(...kopfZeilen.map(z => z.length)) * lh + 2 * padY;
    const kopf = () => {
      this.op({ t: 'flaeche', x: this.links, y: this.y, w: this.breite, h: kopfH, farbe: FARBE.kopf });
      kopfZeilen.forEach((zl, i) => zl.forEach((z, k) => this.op({ t: 'text', x: xText(i, spalten[i].a ?? 'l'), y: this.grundlinie(this.y + padY + k * lh, s), s, f: 'fett', text: z, farbe: FARBE.grau, a: spalten[i].a ?? 'l' })));
      this.y += kopfH;
      this.op({ t: 'linie', x1: this.links, y1: this.y, x2: this.links + this.breite, y2: this.y, b: 0.35, farbe: FARBE.grau });
    };
    this.platz(kopfH + lh + 2 * padY);
    kopf();
    zeilen.forEach((zeile, zi) => {
      const fett = o.letzteFett && zi === zeilen.length - 1;
      const zellen = spalten.map((c, i) => {
        const z = zeile[i] ?? '';
        const text = typeof z === 'string' ? z : z.text;
        const f: Schrift = typeof z !== 'string' && z.f ? z.f : fett ? 'fett' : c.f ?? 'sans';
        return { zeilen: this.umbrechen(text, w[i] - 2 * pad, f, s), f, farbe: typeof z !== 'string' && z.farbe ? z.farbe : FARBE.text };
      });
      let ab = 0; const n = Math.max(1, ...zellen.map(z => z.zeilen.length));
      while (ab < n) {
        let passt = Math.floor((this.unten - this.y - 2 * padY) / lh);
        if (passt < Math.min(n - ab, 2)) { this.neueSeite(); kopf(); passt = Math.floor((this.unten - this.y - 2 * padY) / lh); }
        const bis = Math.min(n, ab + Math.max(1, passt));
        zellen.forEach((z, i) => z.zeilen.slice(ab, bis).forEach((t, k) => {
          if (t) this.op({ t: 'text', x: xText(i, spalten[i].a ?? 'l'), y: this.grundlinie(this.y + padY + k * lh, s), s, f: z.f, text: t, farbe: z.farbe, a: spalten[i].a ?? 'l' });
        }));
        this.y += (bis - ab) * lh + 2 * padY;
        this.op({ t: 'linie', x1: this.links, y1: this.y, x2: this.links + this.breite, y2: this.y, b: 0.2, farbe: FARBE.linie });
        ab = bis;
      }
    });
    this.y += 5;
  }

  /** Bild in den Rahmen eingepasst, mit Unterschrift */
  bild(name: string, mass: Mass | null, unterschrift: string, o: { maxB?: number; maxH?: number } = {}): void {
    const maxB = o.maxB ?? this.breite, maxH = o.maxH ?? 150;
    const m = mass ?? { b: 4, h: 3 };
    const f = Math.min(maxB / m.b, maxH / m.h);
    const bw = m.b * f, bh = m.h * f;
    const uz = unterschrift ? this.umbrechen(unterschrift, this.breite, 'kursiv', 8.5) : [];
    this.platz(bh + uz.length * this.zeilenhoehe(8.5) + 3);
    this.op({ t: 'bild', name, x: this.links + (this.breite - bw) / 2, y: this.y, w: bw, h: bh });
    this.y += bh + 1.5;
    for (const z of uz) { this.op({ t: 'text', x: this.links + this.breite / 2, y: this.grundlinie(this.y, 8.5), s: 8.5, f: 'kursiv', text: z, farbe: FARBE.grau, a: 'm' }); this.y += this.zeilenhoehe(8.5); }
    this.y += 4;
  }

  /** Bilder nebeneinander (zwei je Reihe) */
  bilderRaster(bilder: readonly { name: string; mass: Mass | null; unterschrift: string }[], spalten = 2, maxH = 68): void {
    const gap = 6, bw = (this.breite - gap * (spalten - 1)) / spalten, s = 8, lh = this.zeilenhoehe(s);
    for (let i = 0; i < bilder.length; i += spalten) {
      const reihe = bilder.slice(i, i + spalten).map(b => {
        const m = b.mass ?? { b: 4, h: 3 }; const f = Math.min(bw / m.b, maxH / m.h);
        return { ...b, w: m.b * f, h: m.h * f, zeilen: this.umbrechen(b.unterschrift, bw, 'kursiv', s) };
      });
      const hb = Math.max(...reihe.map(r => r.h)), hu = Math.max(...reihe.map(r => r.zeilen.length)) * lh;
      this.platz(hb + hu + 4);
      reihe.forEach((r, k) => {
        const x0 = this.links + k * (bw + gap);
        this.op({ t: 'bild', name: r.name, x: x0 + (bw - r.w) / 2, y: this.y + (hb - r.h), w: r.w, h: r.h });
        r.zeilen.forEach((z, j) => this.op({ t: 'text', x: x0 + bw / 2, y: this.grundlinie(this.y + hb + 1.2 + j * lh, s), s, f: 'kursiv', text: z, farbe: FARBE.grau, a: 'm' }));
      });
      this.y += hb + hu + 6;
    }
  }

  /** Liniendiagramm einer Messreihe mit einer oder mehreren Datenreihen; ab zwei Reihen mit Legende */
  diagramm(x: string, y: string, reihen: readonly Datenreihe[]): void {
    const b = 120, h = 64, x0 = this.links + 14, s = 7.5;
    const mit = reihen.filter(r => r.punkte.length);
    const ber = bereich(mit); if (!ber) return;
    const legende = mit.length > 1 ? Math.ceil(mit.length / 3) * 4.5 : 0;
    this.platz(h + 16 + legende);
    const top = this.y + 2, y0 = top + h;
    const { x0: xmin, x1: xmax, y0: ymin, y1: ymax } = ber;
    const px = (v: number) => x0 + (xmax === xmin ? b / 2 : (v - xmin) / (xmax - xmin) * b);
    const py = (v: number) => y0 - (ymax === ymin ? h / 2 : (v - ymin) / (ymax - ymin) * h);
    this.op({ t: 'linie', x1: x0, y1: y0, x2: x0 + b, y2: y0, b: 0.3, farbe: FARBE.grau });
    this.op({ t: 'linie', x1: x0, y1: top, x2: x0, y2: y0, b: 0.3, farbe: FARBE.grau });
    const zahl = (v: number) => String(Math.round(v * 100) / 100).replace('.', ',');
    this.op({ t: 'text', x: x0 - 1.5, y: top + 2.5, s, f: 'sans', text: zahl(ymax), farbe: FARBE.grau, a: 'r' });
    this.op({ t: 'text', x: x0 - 1.5, y: y0, s, f: 'sans', text: zahl(ymin), farbe: FARBE.grau, a: 'r' });
    this.op({ t: 'text', x: x0, y: y0 + 4, s, f: 'sans', text: zahl(xmin), farbe: FARBE.grau, a: 'l' });
    this.op({ t: 'text', x: x0 + b, y: y0 + 4, s, f: 'sans', text: zahl(xmax), farbe: FARBE.grau, a: 'r' });
    this.op({ t: 'text', x: x0 + b / 2, y: y0 + 8, s, f: 'fett', text: x, farbe: FARBE.grau, a: 'm' });
    this.op({ t: 'text', x: x0, y: top - 1.5, s, f: 'fett', text: y, farbe: FARBE.grau, a: 'l' });
    /* Marke: gefülltes oder offenes Quadrat, damit die Reihen auch schwarz-weiß gedruckt unterscheidbar sind */
    const marke = (cx: number, cy: number, i: number, farbe: string) => {
      const r = 0.9;
      if (i % 2 === 0) { this.op({ t: 'flaeche', x: cx - r, y: cy - r, w: 2 * r, h: 2 * r, farbe }); return; }
      for (const [a1, b1, a2, b2] of [[-r, -r, r, -r], [r, -r, r, r], [r, r, -r, r], [-r, r, -r, -r]]) this.op({ t: 'linie', x1: cx + a1, y1: cy + b1, x2: cx + a2, y2: cy + b2, b: 0.3, farbe });
    };
    mit.forEach((r, i) => {
      const farbe = REIHENFARBEN[i % REIHENFARBEN.length];
      for (let j = 1; j < r.punkte.length; j++) this.op({ t: 'linie', x1: px(r.punkte[j - 1][0]), y1: py(r.punkte[j - 1][1]), x2: px(r.punkte[j][0]), y2: py(r.punkte[j][1]), b: 0.45, farbe });
      for (const [a, c] of r.punkte) marke(px(a), py(c), i, farbe);
    });
    this.y = y0 + 13;
    if (mit.length > 1) {
      const sp = (this.breite - 14) / 3;
      mit.forEach((r, i) => {
        const lx = x0 + (i % 3) * sp, ly = this.y + Math.floor(i / 3) * 4.5;
        const farbe = REIHENFARBEN[i % REIHENFARBEN.length];
        this.op({ t: 'linie', x1: lx, y1: ly - 1, x2: lx + 6, y2: ly - 1, b: 0.45, farbe }); marke(lx + 3, ly - 1, i, farbe);
        this.op({ t: 'text', x: lx + 8, y: ly, s, f: 'sans', text: r.name, farbe: FARBE.text, a: 'l' });
      });
      this.y += legende + 2;
    }
  }

  /** Histogramm: Anzahl der Messwerte je Klasse, Reihen nebeneinander; darunter je Reihe Anzahl, Mittelwert, Median */
  histogramm(x: string, hg: Histogramm): void {
    const b = 120, h = 60, x0 = this.links + 14, s = 7.5;
    const titel = this.umbrechen(x, b, 'fett', s).slice(0, 2); const ticks = anzahlTicks(hg.max); const oben = ticks[ticks.length - 1];
    this.platz(h + 20 + titel.length * 3.6 + hg.reihen.length * 4.5);
    const top = this.y + 4, y0 = top + h, kb = b / hg.klassen.length;
    const py = (v: number) => y0 - v / oben * h;
    for (const v of ticks) {
      if (v) this.op({ t: 'linie', x1: x0, y1: py(v), x2: x0 + b, y2: py(v), b: 0.1, farbe: FARBE.linie });
      this.op({ t: 'text', x: x0 - 1.5, y: py(v) + 1, s, f: 'sans', text: String(v), farbe: FARBE.grau, a: 'r' });
    }
    /* gerade Reihen gefüllt, ungerade nur umrandet: so bleiben sie auch schwarz-weiß gedruckt unterscheidbar */
    const balken = (bx: number, by: number, w: number, bh: number, i: number) => {
      const farbe = REIHENFARBEN[i % REIHENFARBEN.length];
      if (i % 2 === 0) { this.op({ t: 'flaeche', x: bx, y: by, w, h: bh, farbe }); return; }
      const d = 0.25; const l = bx + d, r = bx + w - d, o = by + d, u = by + bh - d;
      this.op({ t: 'flaeche', x: bx, y: by, w, h: bh, farbe: '#ffffff' });
      for (const [x1, y1, x2, y2] of [[l, o, r, o], [r, o, r, u], [r, u, l, u], [l, u, l, o]]) this.op({ t: 'linie', x1, y1, x2, y2, b: 0.5, farbe });
    };
    const rand = hg.reihen.length > 1 ? kb * 0.08 : 0.25; const w = (kb - 2 * rand) / hg.reihen.length;
    hg.klassen.forEach((k, j) => k.anzahl.forEach((n, r) => { if (n) balken(x0 + j * kb + rand + r * w + 0.15, py(n), w - 0.3, y0 - py(n), hg.reihen[r].i); }));
    this.op({ t: 'linie', x1: x0, y1: y0, x2: x0 + b, y2: y0, b: 0.3, farbe: FARBE.grau });
    this.op({ t: 'linie', x1: x0, y1: top, x2: x0, y2: y0, b: 0.3, farbe: FARBE.grau });
    const st = grenzenSchritt(hg.klassen.length, 10);
    for (let j = 0; j <= hg.klassen.length; j++) {
      this.op({ t: 'linie', x1: x0 + j * kb, y1: y0, x2: x0 + j * kb, y2: y0 + 1, b: 0.2, farbe: FARBE.grau });
      if (j % st === 0) this.op({ t: 'text', x: x0 + j * kb, y: y0 + 4.2, s, f: 'sans', text: grenzeText(j < hg.klassen.length ? hg.klassen[j].von : hg.klassen[j - 1].bis), farbe: FARBE.grau, a: 'm' });
    }
    this.op({ t: 'text', x: x0, y: top - 1.8, s, f: 'fett', text: 'Anzahl', farbe: FARBE.grau, a: 'l' });
    titel.forEach((z, i) => this.op({ t: 'text', x: x0 + b / 2, y: y0 + 8.4 + i * 3.6, s, f: 'fett', text: z, farbe: FARBE.grau, a: 'm' }));
    this.y = y0 + 10 + titel.length * 3.6;
    for (const r of hg.reihen) {
      balken(x0, this.y - 2.3, 3, 2.6, r.i);
      const [name, ...mehr] = this.umbrechen(r.name, 50, 'sans', s);
      this.op({ t: 'text', x: x0 + 5, y: this.y, s, f: 'sans', text: mehr.length ? `${name} …` : name, farbe: FARBE.text, a: 'l' });
      this.op({ t: 'text', x: x0 + 62, y: this.y, s, f: 'sans', text: `n = ${r.n} · Mittelwert ${grenzeText(Math.round(r.mittel * 100) / 100)} · Median ${grenzeText(Math.round(r.median * 100) / 100)}`, farbe: FARBE.text, a: 'l' });
      this.y += 4.5;
    }
    this.y += 2;
  }

  /** Forschung: je Stufe Einzelwerte (grau), Spannweite (Strich mit Enden), Mittelwert (Punkt); mit `box` Quartile und Median */
  kennwertDiagramm(x: string, y: string, kw: readonly { stufe: number; mittel: number; median: number; min: number; max: number; q1: number; q3: number; n: number; werte: readonly number[] }[], o: { verbinden: boolean; box: boolean }): void {
    if (!kw.length) return;
    const b = 120, h = 64, x0 = this.links + 14, s = 7.5;
    this.platz(h + 22);
    const top = this.y + 4, y0 = top + h;
    const alle = kw.flatMap(w => w.werte); const lo = Math.min(...alle), hi = Math.max(...alle);
    const ab0 = lo >= 0 && lo <= hi * 0.6;
    const roh = ((hi - (ab0 ? 0 : lo)) || 1) / 4; const e = 10 ** Math.floor(Math.log10(roh)); const r = roh / e;
    const st = (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * e;
    const ymin = ab0 ? 0 : Math.floor(lo / st) * st; const ymax = Math.max(ymin + st, Math.ceil(hi / st) * st);
    const xa = kw[0].stufe, xb = kw[kw.length - 1].stufe; const rand = kw.length > 1 ? 6 : 0;
    const px = (v: number) => kw.length > 1 ? x0 + rand + (v - xa) / (xb - xa) * (b - 2 * rand) : x0 + b / 2;
    const py = (v: number) => y0 - (v - ymin) / (ymax - ymin) * h;
    const zahl = (v: number) => String(Math.round(v * 100) / 100).replace('.', ',');
    for (let v = ymin; v <= ymax + st / 2; v += st) {
      this.op({ t: 'linie', x1: x0, y1: py(v), x2: x0 + b, y2: py(v), b: 0.1, farbe: FARBE.linie });
      this.op({ t: 'text', x: x0 - 1.5, y: py(v) + 1, s, f: 'sans', text: zahl(v), farbe: FARBE.grau, a: 'r' });
    }
    this.op({ t: 'linie', x1: x0, y1: y0, x2: x0 + b, y2: y0, b: 0.3, farbe: FARBE.grau });
    this.op({ t: 'linie', x1: x0, y1: top, x2: x0, y2: y0, b: 0.3, farbe: FARBE.grau });
    const akzent = REIHENFARBEN[0];
    if (o.verbinden) for (let i = 1; i < kw.length; i++) this.op({ t: 'linie', x1: px(kw[i - 1].stufe), y1: py(kw[i - 1].mittel), x2: px(kw[i].stufe), y2: py(kw[i].mittel), b: 0.35, farbe: akzent });
    for (const w of kw) {
      const cx = px(w.stufe);
      this.op({ t: 'linie', x1: cx, y1: py(w.max), x2: cx, y2: py(w.min), b: 0.3, farbe: FARBE.text });
      for (const v of [w.min, w.max]) this.op({ t: 'linie', x1: cx - 1.2, y1: py(v), x2: cx + 1.2, y2: py(v), b: 0.3, farbe: FARBE.text });
      if (o.box && w.n >= 4) {
        const l = cx - 2, rr = cx + 2, a = py(w.q3), u = py(w.q1);
        for (const [x1, y1, x2, y2] of [[l, a, rr, a], [rr, a, rr, u], [rr, u, l, u], [l, u, l, a]]) this.op({ t: 'linie', x1, y1, x2, y2, b: 0.3, farbe: akzent });
        this.op({ t: 'linie', x1: l, y1: py(w.median), x2: rr, y2: py(w.median), b: 0.5, farbe: FARBE.text });
      }
      w.werte.forEach((v, j) => { const vx = cx - 4.5 + (j - (w.n - 1) / 2) * 0.8; this.op({ t: 'flaeche', x: vx - 0.4, y: py(v) - 0.4, w: 0.8, h: 0.8, farbe: FARBE.hell }); });
      this.op({ t: 'flaeche', x: cx - 1.1, y: py(w.mittel) - 1.1, w: 2.2, h: 2.2, farbe: akzent });
      this.op({ t: 'text', x: cx, y: y0 + 4, s, f: 'sans', text: zahl(w.stufe), farbe: FARBE.grau, a: 'm' });
    }
    this.op({ t: 'text', x: x0 + b / 2, y: y0 + 8.5, s, f: 'fett', text: x, farbe: FARBE.grau, a: 'm' });
    this.op({ t: 'text', x: x0, y: top - 1.5, s, f: 'fett', text: y, farbe: FARBE.grau, a: 'l' });
    const ly = y0 + 13.5; let lx = x0;
    const leg = (text: string, zeichne: (x: number) => void) => { zeichne(lx); this.op({ t: 'text', x: lx + 4, y: ly, s, f: 'sans', text, farbe: FARBE.text, a: 'l' }); lx += 8 + this.messen(text, 'sans', s); };
    leg('Mittelwert', x1 => this.op({ t: 'flaeche', x: x1, y: ly - 2.1, w: 2.2, h: 2.2, farbe: akzent }));
    leg('Spannweite (kleinster bis größter Wert)', x1 => this.op({ t: 'linie', x1: x1 + 1, y1: ly - 3, x2: x1 + 1, y2: ly, b: 0.3, farbe: FARBE.text }));
    leg('Einzelwerte', x1 => this.op({ t: 'flaeche', x: x1 + 0.6, y: ly - 1.4, w: 0.8, h: 0.8, farbe: FARBE.hell }));
    if (o.box) leg('Kasten: Q1 bis Q3, Strich: Median', x1 => this.op({ t: 'linie', x1, y1: ly - 1, x2: x1 + 2.5, y2: ly - 1, b: 0.5, farbe: akzent }));
    this.y = ly + 4;
  }

  /** Fußzeile auf allen Seiten ab `ab` (1-basiert): Projektname links, Seitenzahl rechts */
  fusszeilen(links: string, ab = 2): void {
    const n = this.seiten.length; const y = A4.h - 13;
    this.seiten.forEach((sei, i) => {
      if (i + 1 < ab) return;
      sei.ops.push({ t: 'linie', x1: this.links, y1: y - 4, x2: this.links + this.breite, y2: y - 4, b: 0.2, farbe: FARBE.linie });
      sei.ops.push({ t: 'text', x: this.links, y, s: 8, f: 'sans', text: links, farbe: FARBE.hell, a: 'l' });
      sei.ops.push({ t: 'text', x: this.links + this.breite, y, s: 8, f: 'sans', text: `Seite ${i + 1} von ${n}`, farbe: FARBE.hell, a: 'r' });
    });
  }
}

/** Breite und Höhe eines JPEG aus seinem Kopf (SOF-Marke); null, wenn keins */
export function jpegMass(d: Uint8Array): Mass | null {
  if (d.length < 4 || d[0] !== 0xff || d[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < d.length) {
    if (d[i] !== 0xff) { i++; continue; }
    const m = d[i + 1]; const len = (d[i + 2] << 8) | d[i + 3];
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { h: (d[i + 5] << 8) | d[i + 6], b: (d[i + 7] << 8) | d[i + 8] };
    i += 2 + len;
  }
  return null;
}
