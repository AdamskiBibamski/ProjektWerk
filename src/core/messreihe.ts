/**
 * Messreihe: eine Spalte x und beliebig viele Datenreihen (Spalten y1 … yn), zum Beispiel „Messung“ und „Simulation“
 * oder „Flügel A“ und „Flügel B“. Werte bleiben Text (Komma oder Punkt), gerechnet wird nur fürs Diagramm.
 *
 * Datei: Mit einer Datenreihe bleibt das alte Format `{ x, y, werte: [[x, y], …] }`, damit Projekte aus 0.9 und älter
 * gleich bleiben und dort lesbar sind. Ab zwei Reihen: `{ x, reihen: [...], werte: [[x, y1, y2, …], …] }`.
 * `diagramm` und `klassenbreite` stehen nur in der Datei, wenn sie gewählt sind.
 * Rein und ohne Oberfläche, damit testbar.
 */
export interface Messreihe {
  /** Name der ersten Spalte (unabhängige Größe), z. B. „Windgeschwindigkeit in m/s“ */
  x: string;
  /** Namen der Datenreihen, mindestens eine */
  reihen: string[];
  /** Zeilen: [x, y1, …, yn], immer so lang wie 1 + reihen.length */
  werte: string[][];
  /** Diagrammart; fehlt = Linien */
  diagramm?: 'histogramm';
  /** Klassenbreite im Histogramm, wie eingetippt; fehlt = Vorschlag */
  klassenbreite?: string;
}

export const REIHEN_MAX = 6;
export const ZEILEN_MAX = 200;

const t = (v: unknown, max: number) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '').slice(0, max);

export function leereMessreihe(reihen = 1): Messreihe {
  const n = Math.max(1, Math.min(REIHEN_MAX, reihen));
  return { x: '', reihen: Array.from({ length: n }, () => ''), werte: [Array.from({ length: n + 1 }, () => '')] };
}

/** liest altes und neues Format; null, wenn nichts Brauchbares */
export function messreiheLesen(v: unknown): Messreihe | null {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  const o = v as Record<string, unknown>;
  const reihen = Array.isArray(o.reihen) && o.reihen.length
    ? o.reihen.slice(0, REIHEN_MAX).map(r => t(r, 60))
    : [t(o.y, 60)];
  const n = reihen.length;
  const werte = (Array.isArray(o.werte) ? o.werte : []).filter(Array.isArray).slice(0, ZEILEN_MAX)
    .map(w => Array.from({ length: n + 1 }, (_, i) => t((w as unknown[])[i], 30)));
  const breite = t(o.klassenbreite, 20).trim();
  return { x: t(o.x, 60), reihen, werte, ...(o.diagramm === 'histogramm' ? { diagramm: 'histogramm' as const } : {}), ...(breite ? { klassenbreite: breite } : {}) };
}

/** so kommt die Messreihe in die Datei (siehe oben) */
export function messreiheDatei(m: Messreihe): Record<string, unknown> {
  const art = { ...(m.diagramm ? { diagramm: m.diagramm } : {}), ...(m.klassenbreite ? { klassenbreite: m.klassenbreite } : {}) };
  if (m.reihen.length <= 1) return { x: m.x, y: m.reihen[0] ?? '', werte: m.werte.map(w => [w[0] ?? '', w[1] ?? '']), ...art };
  return { x: m.x, reihen: [...m.reihen], werte: m.werte.map(w => [...w]), ...art };
}

/** Datenreihe anhängen (leere Spalte in jeder Zeile) */
export function reiheDazu(m: Messreihe, name = ''): void {
  if (m.reihen.length >= REIHEN_MAX) return;
  m.reihen.push(name); for (const w of m.werte) w.push('');
}

/** Datenreihe entfernen; die letzte bleibt immer */
export function reiheWeg(m: Messreihe, i: number): void {
  if (m.reihen.length <= 1 || i < 0 || i >= m.reihen.length) return;
  m.reihen.splice(i, 1); for (const w of m.werte) w.splice(i + 1, 1);
}

export function zeileDazu(m: Messreihe): void { if (m.werte.length < ZEILEN_MAX) m.werte.push(Array.from({ length: m.reihen.length + 1 }, () => '')); }

/** Zahl aus einem Eintrag wie „1,5“, „-2“, „3.0 V“; null, wenn keine Zahl */
export function zahl(s: string): number | null {
  const m = s.trim().replace(/\s/g, '').replace(',', '.').match(/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?/i);
  if (!m) return null; const n = Number(m[0]); return Number.isFinite(n) ? n : null;
}

export interface Datenreihe { name: string; punkte: [number, number][] }

/** Punkte je Datenreihe, nach x sortiert; nur Zeilen, in denen x und y Zahlen sind */
export function datenreihen(m: Messreihe): Datenreihe[] {
  return m.reihen.map((name, i) => ({
    name: name || (m.reihen.length > 1 ? `Reihe ${i + 1}` : 'y'),
    punkte: m.werte.map(w => [zahl(w[0] ?? ''), zahl(w[i + 1] ?? '')] as const)
      .filter((p): p is readonly [number, number] => p[0] !== null && p[1] !== null)
      .map(p => [p[0], p[1]] as [number, number]).sort((a, b) => a[0] - b[0]),
  }));
}

/** genug für ein Diagramm: mindestens eine Reihe mit zwei Punkten */
export const diagrammMoeglich = (m: Messreihe) => datenreihen(m).some(r => r.punkte.length >= 2);

/** hat die Messreihe irgendeinen Messwert? */
export const hatWerte = (m: Messreihe | null | undefined) => !!m && m.werte.some(w => w.slice(1).some(x => x.trim()));

/** Wertebereich über alle Reihen (y ab 0, wenn alles positiv) */
export function bereich(r: Datenreihe[]): { x0: number; x1: number; y0: number; y1: number } | null {
  const alle = r.flatMap(x => x.punkte); if (!alle.length) return null;
  const xs = alle.map(p => p[0]), ys = alle.map(p => p[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(0, ...ys), y1: Math.max(...ys) };
}
