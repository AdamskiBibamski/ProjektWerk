/**
 * Dateien aus der Werk-Familie (Konzept 5.4, Etappe 6): Maßwerk (.mwz, .mwteil, .mwfw), RoboWerk (.rml, .rcode, .py)
 * und SimWerk (.simwerk) hängen an Arbeitspaketen und Tests. Die Datei wird in den Projektordner kopiert
 * (`anhaenge/`, wie die Fotos), damit alle im Team und die Abgabe sie haben. Aus Maßwerk-Projekten liest ProjektWerk
 * die Teile (Name, Anzahl, Werkstoff, Dicke, Fertigung) für die Stückliste der Doku. Rein, damit testbar.
 */
import type { Teil } from './modell';

export type Programm = 'masswerk' | 'robowerk' | 'simwerk';
export const PROGRAMME: Record<Programm, { name: string; endungen: readonly string[]; was: string }> = {
  masswerk: { name: 'Maßwerk', endungen: ['mwz', 'mwteil', 'mwfw'], was: 'Zeichnung, Teile, Fachwerk' },
  robowerk: { name: 'RoboWerk', endungen: ['rml', 'rcode', 'py'], was: 'Programm für den Roboter' },
  simwerk: { name: 'SimWerk', endungen: ['simwerk'], was: 'Versuch in der Simulation' },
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

/* ───────── Teile aus Maßwerk ───────── */

export interface MasswerkTeil { name: string; anzahl: number; werkstoff: string; dicke: string; fertigung: string; mass: string }

const FERTIGUNG: Record<string, string> = { laser: 'Laser', druck: '3D-Druck', '3d': '3D-Druck', hand: 'Handfertigung', cnc: 'CNC' };
const zahl = (v: unknown): string => typeof v === 'number' && isFinite(v) ? String(Math.round(v * 10) / 10).replace('.', ',') : typeof v === 'string' ? v.trim() : '';

/**
 * Teile aus einem Maßwerk-Projekt (.mwz) oder einer Teiledatei (.mwteil). Anzahl aus der Laser-Anordnung, sonst 1.
 * Andere Dateien (Fachwerk, ganz alte Formate) ergeben eine leere Liste. Wirft bei Text, der kein JSON ist.
 */
export function masswerkTeile(text: string): MasswerkTeil[] {
  let o: Record<string, unknown>;
  try { o = JSON.parse(text.replace(/^﻿/, '')); } catch { throw new Error('Die Maßwerk-Datei ist nicht lesbar.'); }
  if (!o || typeof o !== 'object') return [];
  const teile = Array.isArray(o.parts) ? o.parts : o.art === 'teil' && Array.isArray(o.teile) ? o.teile : [];
  const counts = (o.layout && typeof o.layout === 'object' ? (o.layout as Record<string, unknown>).counts : null) as Record<string, unknown> | null;
  const r: MasswerkTeil[] = [];
  teile.forEach((t: unknown, i: number) => {
    if (!t || typeof t !== 'object') return;
    const x = t as Record<string, unknown>; const meta = (x.meta && typeof x.meta === 'object' ? x.meta : {}) as Record<string, unknown>;
    const feats = Array.isArray(x.feats) ? x.feats as Record<string, unknown>[] : [];
    const platte = feats.find(f => f && f.type === 'plate');
    const n = counts && typeof x.pid === 'string' && typeof counts[x.pid] === 'number' ? Math.max(1, Math.round(counts[x.pid] as number)) : 1;
    r.push({
      name: (typeof meta.ben === 'string' && meta.ben.trim()) || `Teil ${i + 1}`,
      anzahl: n,
      werkstoff: typeof meta.ws === 'string' ? meta.ws.trim() : '',
      dicke: zahl(x.dicke ?? meta.di),
      fertigung: typeof x.fertigung === 'string' ? FERTIGUNG[x.fertigung] ?? x.fertigung : '',
      mass: platte && typeof platte.w === 'number' && typeof platte.h === 'number' ? `${zahl(platte.w)} × ${zahl(platte.h)}` : '',
    });
  });
  return r;
}

/** Zeilen für die Stückliste der Doku; Teile, die es dort schon aus derselben Datei gibt, kommen nicht doppelt */
export function inStueckliste(vorhanden: readonly Teil[], teile: readonly MasswerkTeil[], datei: string, neueId: (i: number) => string): Teil[] {
  const quelle = `Maßwerk: ${anzeigeName(datei)}`;
  const da = new Set(vorhanden.filter(t => t.quelle === quelle).map(t => t.benennung));
  return teile.filter(t => !da.has(t.name)).map((t, i) => ({
    id: neueId(i), benennung: t.name, anzahl: String(t.anzahl),
    material: [t.werkstoff, t.dicke ? `${t.dicke} mm` : ''].filter(Boolean).join(', '), quelle, kosten: '',
  }));
}
