/**
 * Dateien aus der Werk-Familie (Konzept 5.4, Etappe 6): MaßWerk (.mwz, .mwteil, .mwfw), RoboWerk (.rml, .rcode, .py),
 * SimWerk (.simwerk) und SteckWerk (.swz) hängen an Arbeitspaketen und Tests. Die Datei wird in den Projektordner kopiert
 * (`anhaenge/`, wie die Fotos), damit alle im Team und die Abgabe sie haben. Aus MaßWerk-Projekten liest ProjektWerk
 * die Teile (Name, Anzahl, Werkstoff, Dicke, Fertigung) für die Stückliste der Doku. Rein, damit testbar.
 */
import type { Teil } from './modell';

export type Programm = 'masswerk' | 'robowerk' | 'simwerk' | 'steckwerk';
export const PROGRAMME: Record<Programm, { name: string; endungen: readonly string[]; was: string }> = {
  masswerk: { name: 'MaßWerk', endungen: ['mwz', 'mwteil', 'mwfw'], was: 'Zeichnung, Teile, Fachwerk' },
  robowerk: { name: 'RoboWerk', endungen: ['rml', 'rcode', 'py'], was: 'Programm für den Roboter' },
  simwerk: { name: 'SimWerk', endungen: ['simwerk'], was: 'Versuch in der Simulation' },
  steckwerk: { name: 'SteckWerk', endungen: ['swz'], was: 'Schaltung, Schaltplan, Messreihe' },
};
/** Namen aller Programme als Aufzählung: „MaßWerk, RoboWerk, SimWerk und SteckWerk“ */
export const programmNamen = (wort: 'und' | 'oder'): string => {
  const n = Object.values(PROGRAMME).map(x => x.name);
  return `${n.slice(0, -1).join(', ')} ${wort} ${n[n.length - 1]}`;
};
export const ENDUNGEN = Object.values(PROGRAMME).flatMap(x => x.endungen);
/** größte Datei, die angehängt wird (das Tauschlaufwerk soll klein bleiben) */
export const MAX_BYTES = 8 * 1024 * 1024;

/** Verweis im Arbeitspaket oder Test: Dateiname in `anhaenge/`, wann und von wem angehängt */
export interface Werkdatei { datei: string; am: string; von: string }

const NAME = new RegExp(`^[0-9a-f]{8}-[^\\\\/:*?"<>|\\u0000-\\u001f]{1,80}\\.(${ENDUNGEN.join('|')})$`, 'i');
/** gültiger Name einer Werkdatei in `anhaenge/`: „1a2b3c4d-Fahrgestell.mwz“ */
export const werkdateinameOk = (n: string): boolean => NAME.test(n) && !n.includes('..');

/** Name im Projektordner: Kennung aus der Prüfsumme, dann der Name, den die Datei hatte (ohne verbotene Zeichen) */
export function werkdateiName(original: string, pruef8: string): string | null {
  const m = /^(.*)\.([A-Za-z0-9]+)$/.exec(original.split(/[\\/]/).pop() || '');
  if (!m || !ENDUNGEN.includes(m[2].toLowerCase())) return null;
  const stamm = m[1].replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '').replace(/\.+$/, '').trim().slice(0, 70) || 'Datei';
  return `${pruef8.slice(0, 8).toLowerCase()}-${stamm}.${m[2].toLowerCase()}`;
}

/** Name, wie ihn Menschen kennen: ohne die Kennung vorn */
export const anzeigeName = (datei: string): string => datei.replace(/^[0-9a-f]{8}-/, '');
export const endungVon = (datei: string): string => (/\.([^.]+)$/.exec(datei)?.[1] ?? '').toLowerCase();
export function programmVon(datei: string): Programm | null {
  const e = endungVon(datei);
  return (Object.keys(PROGRAMME) as Programm[]).find(p => PROGRAMME[p].endungen.includes(e)) ?? null;
}

/* ───────── Teile aus MaßWerk ───────── */

/** Teil für die Stückliste; `anzahl` ist Text, wenn eine CSV-Datei keine ganze Zahl nennt („2 m“) */
export interface StueckTeil { name: string; anzahl: number | string; werkstoff: string; dicke: string; /** Kennung eines Standardteils, z. B. SPN-SCR-0126 */ kennung?: string; quelle?: string; kosten?: string }
export interface MasswerkTeil extends StueckTeil { anzahl: number; fertigung: string; mass: string }

const FERTIGUNG: Record<string, string> = { laser: 'Laser', druck: '3D-Druck', '3d': '3D-Druck', hand: 'Handfertigung', cnc: 'CNC' };
const KAUFTEIL = 'Kaufteil';
const zahl = (v: unknown): string => typeof v === 'number' && isFinite(v) ? String(Math.round(v * 10) / 10).replace('.', ',') : typeof v === 'string' ? v.trim() : '';

type Kasten = [x0: number, y0: number, x1: number, y1: number];
type Punkt = [number, number];
const istZahl = (v: unknown): v is number => typeof v === 'number' && isFinite(v);

/** Hüllrechteck eines Linienzugs. `arc` je Kante: Radius des Bogens, positiv nach außen gewölbt, 0 = gerade (wie in MaßWerk). */
function zugKasten(pts: Punkt[], arc: unknown): Kasten {
  const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
  if (Array.isArray(arc)) {
    const flaeche = pts.reduce((a, [x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; return a + x * v - u * y; }, 0);
    pts.forEach(([ax, ay], i) => {
      const bogen: unknown = arc[i]; if (!istZahl(bogen) || !bogen) return;
      const [bx, by] = pts[(i + 1) % pts.length]; const l = Math.hypot(bx - ax, by - ay); if (!l) return;
      const r = Math.max(Math.abs(bogen), l / 2), h = Math.sqrt(Math.max(0, r * r - l * l / 4));
      const seite = (bogen > 0 ? 1 : -1) * (flaeche > 0 ? 1 : -1); // +1: Mittelpunkt links der Kante
      const nx = (by - ay) / l * seite, ny = -(bx - ax) / l * seite; // vom Mittelpunkt weg, zum Bogen hin
      const mx = (ax + bx) / 2, my = (ay + by) / 2, cx = mx - nx * h, cy = my - ny * h;
      // äußerste Punkte des Kreises zählen nur, wenn sie auf dem Bogen liegen (jenseits der Sehne)
      for (const [ex, ey] of [[r, 0], [-r, 0], [0, r], [0, -r]]) {
        if ((cx + ex - mx) * nx + (cy + ey - my) * ny > 0) { xs.push(cx + ex); ys.push(cy + ey); }
      }
    });
  }
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

/** Hüllrechteck einer Form aus MaßWerk; null, wenn sie keine Form ist (Hilfslinie, Gravur) oder Angaben fehlen */
function formKasten(f: Record<string, unknown>): Kasten | null {
  const pts = Array.isArray(f.pts) ? f.pts.filter((q): q is Punkt => Array.isArray(q) && istZahl(q[0]) && istZahl(q[1])) : [];
  switch (f.type) {
    // freie Formen haben ihre Punkte als Anteil (0 bis 1) von Breite und Höhe
    case 'plate': case 'cut': case 'free': return istZahl(f.w) && istZahl(f.h) ? [0, 0, f.w, f.h] : null;
    case 'hole': return istZahl(f.d) ? [0, 0, f.d, f.d] : null;
    case 'slot': {
      if (!istZahl(f.x1) || !istZahl(f.y1) || !istZahl(f.x2) || !istZahl(f.y2) || !istZahl(f.w)) return null;
      return [0, 0, Math.abs(f.x2 - f.x1) + f.w, Math.abs(f.y2 - f.y1) + f.w];
    }
    case 'poly': return pts.length >= 3 ? zugKasten(pts, f.arc) : null;
    default: return null;
  }
}

/** Angabe „Standardteil“ (Schraube, Mutter, Achse …, ab MaßWerk 0.37.0). Bei `kauf` lässt MaßWerk `fertigung: 'druck'` stehen */
const normVon = (t: Record<string, unknown>): { kauf: boolean; kennung: string } | null => {
  const n = t.norm as Record<string, unknown> | null | undefined;
  return n && typeof n === 'object' ? { kauf: n.kauf === true, kennung: typeof n.kennung === 'string' ? n.kennung.trim().slice(0, 40) : '' } : null;
};

/** „200 × 65“, runde Teile „Ø 16“; der Umriss ist wie in MaßWerk die größte Form des Teils */
function umrissMass(feats: Record<string, unknown>[]): string {
  let best: { b: number; h: number; rund: boolean } | null = null;
  for (const f of feats) {
    const k = f && typeof f === 'object' ? formKasten(f) : null; if (!k) continue;
    const b = k[2] - k[0], h = k[3] - k[1];
    if (!best || b * h > best.b * best.h + 1e-9) best = { b, h, rund: f.type === 'hole' };
  }
  return !best ? '' : best.rund ? `Ø ${zahl(best.b)}` : `${zahl(best.b)} × ${zahl(best.h)}`;
}

/**
 * Teile aus einem MaßWerk-Projekt (.mwz) oder einer Teiledatei (.mwteil). Anzahl aus der Laser-Anordnung, sonst 1.
 * Im Zusammenbau steht jedes gleiche Teil einzeln in der Datei: Teile mit gleichem Namen, Werkstoff und gleicher Dicke
 * werden eine Zeile, die Anzahlen zählen zusammen. MaßWerk schreibt die Fertigung nur bei 3D-Druck, sonst ist es Laser.
 * Standardteile zeigen ihre Kennung statt der Dicke: Dort stünde nur die Höhe des Schraubenkopfs. Zusammengefasst wird nach
 * Name, Werkstoff und Kennung. Gekaufte sind „Kaufteil“. Gibt es dasselbe Teil gekauft und gedruckt, bleiben es zwei Zeilen; die gekaufte
 * heißt dann „… (Kaufteil)“, damit auch die Stückliste beide auseinanderhält.
 * Andere Dateien (Fachwerk, ganz alte Formate) ergeben eine leere Liste. Wirft bei Text, der kein JSON ist.
 */
export function masswerkTeile(text: string): MasswerkTeil[] {
  let o: Record<string, unknown>;
  try { o = JSON.parse(text.replace(/^\uFEFF/, '')); } catch { throw new Error('Die MaßWerk-Datei ist nicht lesbar.'); }
  if (!o || typeof o !== 'object') return [];
  const teile = Array.isArray(o.parts) ? o.parts : o.art === 'teil' && Array.isArray(o.teile) ? o.teile : [];
  const counts = (o.layout && typeof o.layout === 'object' ? (o.layout as Record<string, unknown>).counts : null) as Record<string, unknown> | null;
  const r = new Map<string, MasswerkTeil>();
  teile.forEach((t: unknown, i: number) => {
    if (!t || typeof t !== 'object') return;
    const x = t as Record<string, unknown>; const meta = (x.meta && typeof x.meta === 'object' ? x.meta : {}) as Record<string, unknown>;
    const n = counts && typeof x.pid === 'string' && typeof counts[x.pid] === 'number' ? Math.max(1, Math.round(counts[x.pid] as number)) : 1;
    const norm = normVon(x);
    const neu: MasswerkTeil = {
      name: (typeof meta.ben === 'string' && meta.ben.trim()) || `Teil ${i + 1}`,
      anzahl: n,
      werkstoff: typeof meta.ws === 'string' ? meta.ws.trim() : '',
      dicke: norm ? '' : zahl(x.dicke ?? meta.di),
      ...(norm?.kennung ? { kennung: norm.kennung } : {}),
      fertigung: norm?.kauf ? KAUFTEIL : typeof x.fertigung === 'string' && x.fertigung ? FERTIGUNG[x.fertigung] ?? x.fertigung : FERTIGUNG.laser,
      mass: umrissMass(Array.isArray(x.feats) ? x.feats as Record<string, unknown>[] : []),
    };
    const k = JSON.stringify([neu.name, neu.werkstoff, neu.dicke, neu.kennung, neu.fertigung === KAUFTEIL]); const da = r.get(k);
    if (!da) { r.set(k, neu); return; }
    da.anzahl += n;
    if (da.mass !== neu.mass) da.mass = 'verschieden';
  });
  const liste = [...r.values()];
  const selbst = new Set(liste.filter(t => t.fertigung !== KAUFTEIL).map(t => t.name));
  return liste.map(t => t.fertigung === KAUFTEIL && selbst.has(t.name) ? { ...t, name: `${t.name} (${KAUFTEIL})` } : t);
}

/* ───────── Abgleich mit der Stückliste ───────── */

/**
 * Was die Übernahme mit einem Teil macht: `neu` = neue Zeile, `anders` = Anzahl ändern (oder gleiche Zeilen
 * zusammenfassen), `gleich` = nichts, `pruefen` = steht mehrfach da und mehrere Zeilen haben eigene Angaben des Teams,
 * bleibt deshalb unberührt.
 */
export interface Abgleich<T extends StueckTeil = StueckTeil> {
  teil: T; art: 'neu' | 'anders' | 'gleich' | 'pruefen';
  /** Zeile, die bleibt und die Anzahl bekommt */
  id: string;
  /** Anzahl bisher (Summe der Zeilen), leer bei `neu` */
  alt: string;
  /** Zeilen, die in `id` aufgehen */
  weg: string[];
  /** Material in der Stückliste, wenn es von der Datei abweicht (es bleibt stehen) */
  material?: string;
}

const materialText = (t: StueckTeil): string => [t.werkstoff, t.dicke ? `${t.dicke} mm` : '', t.kennung].filter(Boolean).join(', ');
const quelleText = (datei: string, programm = 'MaßWerk'): string => `${programm}: ${anzeigeName(datei)}`.slice(0, 120);
const herkunft = (datei: string): string => anzeigeName(datei).slice(0, 120);
/** Zeilen aus dieser Datei; `datei` bleibt auch, wenn das Team die Bezugsquelle ändert (ältere Projekte: nur die Quelle) */
const ausDatei = (t: Teil, datei: string): boolean => t.datei ? t.datei === herkunft(datei)
  // vor 0.17.0 stand in der Bezugsquelle „Maßwerk“ mit kleinem w
  : [quelleText(datei), quelleText(datei, 'Maßwerk')].includes(t.quelle);

/** Vergleicht die Teile einer Datei mit den Zeilen, die schon aus derselben Datei (gleicher Name) stammen */
export function stuecklisteAbgleichen<T extends StueckTeil>(vorhanden: readonly Teil[], teile: readonly T[], datei: string): { zeilen: Abgleich<T>[]; /** aus dieser Datei übernommen, aber nicht mehr darin */ fehlt: Teil[] } {
  const offen = new Set(vorhanden.filter(t => ausDatei(t, datei)));
  const funde = teile.map(t => [...offen].filter(z => z.benennung === t.name && z.material === materialText(t)));
  for (const f of funde) for (const z of f) offen.delete(z);
  // Material vom Team geändert (oder neue Dicke in MaßWerk): dann genügt der Name, wenn er eindeutig ist
  teile.forEach((t, i) => {
    if (funde[i].length || teile.some((u, j) => j !== i && u.name === t.name)) return;
    funde[i] = [...offen].filter(z => z.benennung === t.name);
    for (const z of funde[i]) offen.delete(z);
  });
  const zeilen = teile.map((teil, i): Abgleich<T> => {
    const f = funde[i]; if (!f.length) return { teil, art: 'neu', id: '', alt: '', weg: [] };
    const mengen = f.map(z => /^\d+$/.test(z.anzahl.trim()) ? Number(z.anzahl) : null);
    const alt = mengen.includes(null) ? f.map(z => z.anzahl.trim() || '–').join(' + ') : String(mengen.reduce<number>((a, x) => a + (x ?? 0), 0));
    const eigene = f.filter(z => z.kosten.trim() || z.warum?.trim());
    if (eigene.length > 1) return { teil, art: 'pruefen', id: '', alt, weg: [] };
    const ziel = eigene[0] ?? f[0]; const weg = f.filter(z => z !== ziel).map(z => z.id);
    return { teil, art: weg.length || alt !== String(teil.anzahl) ? 'anders' : 'gleich', id: ziel.id, alt, weg, ...(ziel.material !== materialText(teil) ? { material: ziel.material } : {}) };
  });
  return { zeilen, fehlt: [...offen] };
}

/** Stückliste nach der Übernahme. Bei vorhandenen Zeilen ändert sich nur die Anzahl; Kosten, „Warum“, Material und Quelle bleiben. */
export function inStueckliste(vorhanden: readonly Teil[], teile: readonly StueckTeil[], datei: string, neueId: (liste: readonly Teil[]) => string, programm = 'MaßWerk'): Teil[] {
  const { zeilen } = stuecklisteAbgleichen(vorhanden, teile, datei);
  const weg = new Set(zeilen.flatMap(z => z.weg));
  const menge = new Map(zeilen.filter(z => z.art === 'anders').map(z => [z.id, String(z.teil.anzahl)]));
  const r = vorhanden.filter(t => !weg.has(t.id)).map(t => menge.has(t.id) ? { ...t, anzahl: menge.get(t.id)! } : t);
  for (const { teil, art } of zeilen) {
    if (art === 'neu') r.push({ id: neueId(r), benennung: teil.name, anzahl: String(teil.anzahl), material: materialText(teil), quelle: teil.quelle || quelleText(datei, programm), kosten: teil.kosten ?? '', datei: herkunft(datei) });
  }
  return r;
}
