/**
 * Zuletzt geöffnete Projekte (Datei-Menü und Startbild): Projektordner und Pakete, neueste zuerst. Gemerkt werden nur
 * Pfade am PC, nie Inhalte. Rein, damit testbar.
 */
export interface ZuletztEintrag { art: 'ordner' | 'paket'; pfad: string }

/** So viele Projekte bleiben in der Liste */
export const ZULETZT_MAX = 5;

/** Pfad zum Vergleichen: Windows unterscheidet weder Groß- und Kleinschreibung noch `/` und `\` */
const normal = (p: string): string => p.trim().replace(/\//g, '\\').replace(/\\+$/, '').toLowerCase();
const gleich = (a: ZuletztEintrag, b: ZuletztEintrag): boolean => a.art === b.art && normal(a.pfad) === normal(b.pfad);
const gueltig = (x: unknown): x is ZuletztEintrag => {
  const e = x as ZuletztEintrag | null;
  return !!e && typeof e === 'object' && typeof e.pfad === 'string' && !!e.pfad.trim() && e.pfad.length <= 1000
    && (e.art === 'ordner' || (e.art === 'paket' && /\.pwz$/i.test(e.pfad)));
};

/** Liste aus dem Speicher; Kaputtes und Doppeltes fällt weg */
export function zuletztLesen(text: string | null): ZuletztEintrag[] {
  let l: unknown;
  try { l = JSON.parse(text || '[]'); } catch { return []; }
  if (!Array.isArray(l)) return [];
  const r: ZuletztEintrag[] = [];
  for (const x of l) if (gueltig(x) && !r.some(y => gleich(x, y))) r.push({ art: x.art, pfad: x.pfad });
  return r.slice(0, ZULETZT_MAX);
}

/** geöffnet oder gespeichert: nach vorn, höchstens `ZULETZT_MAX` */
export const zuletztDazu = (liste: readonly ZuletztEintrag[], e: ZuletztEintrag): ZuletztEintrag[] =>
  [{ art: e.art, pfad: e.pfad }, ...liste.filter(x => !gleich(x, e))].slice(0, ZULETZT_MAX);

export const zuletztWeg = (liste: readonly ZuletztEintrag[], e: ZuletztEintrag): ZuletztEintrag[] => liste.filter(x => !gleich(x, e));

/** Name des Projektordners bzw. der Paketdatei und der Ordner, in dem sie liegen */
export function zuletztName(e: ZuletztEintrag): { name: string; ordner: string } {
  const t = e.pfad.split(/[\\/]/).filter(Boolean);
  return { name: t[t.length - 1] || e.pfad, ordner: t.length > 1 ? t[t.length - 2] : '' };
}
