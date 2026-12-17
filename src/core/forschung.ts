/**
 * Forschungsvorhaben (BP 3.2.1 (1)–(8), (4) „eigene Forschungsvorhaben planen und durchführen“): ein Projekt, das
 * forscht statt ein Produkt zu entwickeln. Eine Frage, eine Hypothese, ein Versuchsplan, eine Messreihe, eine Auswertung.
 * Die Schritte ② Frage, ③ Versuchsplan und ⑤ Auswerten zeigen diesen Block; Board und Tagebuch bleiben, Sprints gibt es nicht.
 *
 * Messreihe für die Statistik: erste Spalte die Stufe der veränderten Größe (z. B. 20 °C), jede Datenreihe eine
 * Wiederholung (Schale 1, 2, 3). Zeilen mit gleicher Stufe zählen zusammen, so geht auch „eine Zeile je Messung“.
 * Rein und ohne Oberfläche, damit testbar.
 */
import { leereMessreihe, messreiheDatei, messreiheLesen, zahl, type Messreihe } from './messreihe';
import type { Urteil, VersuchArt } from './modell';

export type Verlaesslich = '' | 'ja' | 'teilweise' | 'nein';
export interface Quelle { id: string; titel: string; fundstelle: string; verlaesslich: Verlaesslich; notiz: string }
export interface Guete { objektiv: string; reliabel: string; valide: string }

export interface Forschung {
  art: VersuchArt;
  /** ② Frage: Anlass, Frage, Hypothese mit Begründung, Vorwissen mit Quellen */
  beobachtung: string;
  frage: string;
  hypothese: string;
  begruendung: string;
  vorwissen: string;
  quellen: Quelle[];
  /** ③ Versuchsplan: Variablen */
  aendern: string;
  messen: string;
  messgeraet: string;
  gleich: string[];
  /** ③ Messplan: Stufen der veränderten Größe (Text, z. B. „15, 20, 25, 30 °C“), Wiederholungen je Stufe, Ablauf */
  stufen: string;
  wiederholungen: number;
  ablauf: string;
  /** ③ Aufbau (Fotos oder Skizzen), Material, Sicherheit, Vorversuch */
  aufbau: string[];
  material: string;
  sicherheit: string;
  vorversuch: string;
  /** ④/⑤ Messreihe: Stufen × Wiederholungen */
  messreihe: Messreihe | null;
  /** ⑤ Auswerten */
  auswertung: string;
  urteil: Urteil;
  entscheidung: string;
  fehlerZufall: string;
  fehlerSystem: string;
  guete: Guete;
  fazit: string;
  ausblick: string;
}

export const VERLAESSLICH: readonly (readonly [Exclude<Verlaesslich, ''>, string])[] = [['ja', 'verlässlich'], ['teilweise', 'teilweise'], ['nein', 'fraglich']];
export const WIEDERHOLUNGEN_MAX = 6;

export const leereForschung = (art: VersuchArt = 'nawi'): Forschung => ({
  art, beobachtung: '', frage: '', hypothese: '', begruendung: '', vorwissen: '', quellen: [],
  aendern: '', messen: '', messgeraet: '', gleich: [], stufen: '', wiederholungen: 3, ablauf: '',
  aufbau: [], material: '', sicherheit: '', vorversuch: '', messreihe: null,
  auswertung: '', urteil: '', entscheidung: '', fehlerZufall: '', fehlerSystem: '', guete: { objektiv: '', reliabel: '', valide: '' }, fazit: '', ausblick: '',
});

/** Messreihe passend zum Plan: erste Spalte die veränderte Größe, je Wiederholung eine Datenreihe, je Stufe eine Zeile */
export function messreiheAusPlan(f: Forschung): Messreihe {
  const n = Math.max(1, Math.min(WIEDERHOLUNGEN_MAX, f.wiederholungen || 1));
  const m = leereMessreihe(n);
  m.x = f.aendern; m.reihen = n === 1 ? [f.messen] : Array.from({ length: n }, (_, i) => `Wiederholung ${i + 1}`);
  const st = stufenListe(f.stufen);
  m.werte = (st.length ? st : ['']).map(x => [x, ...Array.from({ length: n }, () => '')]);
  return m;
}

/** Stufen aus „15, 20, 25 °C“ oder „0,5; 1,5; 2“: die Zahlen als Text, Einheit fällt weg. Komma zwischen Ziffern ist Dezimalkomma. */
export function stufenListe(t: string): string[] {
  return t.split(/[;/]|,(?!\d)|\s+und\s+/).map(x => x.trim()).map(x => /-?\d+(?:[.,]\d+)?/.exec(x)?.[0] ?? '').filter(Boolean).slice(0, 50);
}

/* ───────── Statistik je Stufe (3.2.1 (6)) ───────── */

export interface Kennwerte { stufe: number; n: number; mittel: number; median: number; min: number; max: number; q1: number; q3: number; werte: number[] }

export function median(w: readonly number[]): number {
  const s = [...w].sort((a, b) => a - b); const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** Quartile wie im Schulbuch: Median der unteren und der oberen Hälfte (bei ungerader Anzahl ohne den Median) */
export function quartile(w: readonly number[]): [number, number] {
  const s = [...w].sort((a, b) => a - b); const h = s.length >> 1;
  if (s.length < 2) return [s[0], s[0]];
  return [median(s.slice(0, h)), median(s.slice(s.length - h))];
}

/** Kennwerte je Stufe: alle Zahlen einer Zeile (und weiterer Zeilen mit derselben Stufe) zusammen; nach Stufe sortiert */
export function kennwerte(m: Messreihe | null): Kennwerte[] {
  if (!m) return [];
  const je = new Map<number, number[]>();
  for (const z of m.werte) {
    const x = zahl(z[0] ?? ''); if (x === null) continue;
    const ys = z.slice(1).map(v => zahl(v)).filter((v): v is number => v !== null);
    if (!ys.length) continue;
    je.set(x, [...(je.get(x) ?? []), ...ys]);
  }
  return [...je.entries()].sort((a, b) => a[0] - b[0]).map(([stufe, w]) => ({
    stufe, n: w.length, mittel: w.reduce((a, b) => a + b, 0) / w.length, median: median(w), min: Math.min(...w), max: Math.max(...w), q1: quartile(w)[0], q3: quartile(w)[1], werte: w,
  }));
}

/** Zahl für Tabelle und Text: höchstens zwei Nachkommastellen, Komma */
export const zahlText = (v: number, stellen = 2): string => {
  const f = 10 ** stellen; return String(Math.round(v * f) / f).replace('.', ',');
};

/** Wie viele Messwerte sind schon da, wie viele sieht der Plan vor? */
export function messstand(f: Forschung): { da: number; geplant: number } {
  const geplant = stufenListe(f.stufen).length * Math.max(1, f.wiederholungen || 1);
  const da = f.messreihe ? f.messreihe.werte.reduce((s, z) => s + (zahl(z[0] ?? '') === null ? 0 : z.slice(1).filter(v => zahl(v) !== null).length), 0) : 0;
  return { da, geplant };
}

/* ───────── Stand für Meilensteine und Projektcheck ───────── */

const voll = (t: string) => t.trim().length > 0;
export const frageFertig = (f: Forschung) => voll(f.frage) && voll(f.hypothese) && (f.art === 'technik' || voll(f.begruendung));
export const planFertig = (f: Forschung) => voll(f.aendern) && voll(f.messen) && f.gleich.some(voll) && stufenListe(f.stufen).length >= 2 && voll(f.ablauf);
export function gemessen(f: Forschung): boolean { const m = messstand(f); return m.geplant > 0 ? m.da >= m.geplant : m.da >= 4; }
export const ausgewertet = (f: Forschung) => voll(f.auswertung) && (f.art === 'nawi' ? !!f.urteil : voll(f.entscheidung)) && (voll(f.fehlerZufall) || voll(f.fehlerSystem));

/* ───────── Forschungskreis ───────── */

export type KreisId = 'frage' | 'hypothese' | 'planen' | 'messen' | 'auswerten' | 'berichten';
export interface KreisPunkt { id: KreisId; name: string; schritt: 'anforderungen' | 'loesung' | 'umsetzung' | 'pruefen' | 'doku'; fertig: boolean; tipp: string }

/** Die sechs Stationen des Forschungskreises mit Stand; `abgegeben`: Bericht ist abgegeben */
export function forschungskreis(f: Forschung, abgegeben: boolean): KreisPunkt[] {
  const m = messstand(f); const nawi = f.art === 'nawi';
  return [
    { id: 'frage', name: 'Frage', schritt: 'anforderungen', fertig: voll(f.frage), tipp: 'Schreibt eure Forschungsfrage auf: Was wollt ihr herausfinden?' },
    { id: 'hypothese', name: 'Hypothese', schritt: 'anforderungen', fertig: frageFertig(f), tipp: nawi ? 'Stellt eine Hypothese auf und begründet sie mit eurem Fachwissen.' : 'Schreibt auf, was ihr erwartet.' },
    { id: 'planen', name: 'Planen', schritt: 'loesung', fertig: planFertig(f), tipp: 'Legt fest, was ihr verändert, was ihr messt und was gleich bleibt, und schreibt den Ablauf auf.' },
    { id: 'messen', name: 'Messen', schritt: 'umsetzung', fertig: gemessen(f), tipp: m.geplant ? `Messt und tragt die Werte unter Auswerten ein: ${m.da} von ${m.geplant} sind da.` : 'Messt und tragt die Werte in ⑤ Auswerten ein.' },
    { id: 'auswerten', name: 'Auswerten', schritt: 'pruefen', fertig: ausgewertet(f), tipp: nawi ? 'Deutet die Kennwerte, urteilt über die Hypothese und nennt mögliche Fehler.' : 'Vergleicht die Ergebnisse, entscheidet euch und nennt mögliche Fehler.' },
    { id: 'berichten', name: 'Berichten', schritt: 'doku', fertig: abgegeben, tipp: 'Schreibt Fazit und Ausblick und gebt den Forschungsbericht ab. Aus dem Ausblick kann eine neue Frage werden.' },
  ];
}

/* ───────── Dateien ───────── */

const s = (v: unknown, max = 2000): string => typeof v === 'string' ? v.slice(0, max) : typeof v === 'number' ? String(v) : '';
const obj = (v: unknown): Record<string, unknown> => v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {};
const liste = (v: unknown): unknown[] => Array.isArray(v) ? v : [];

/** Inhalt der Dateien im Ordner `forschung/`; leer, solange nichts eingetragen ist */
export function forschungDateien(f: Forschung): Record<string, Record<string, unknown>> {
  const d: Record<string, Record<string, unknown>> = {};
  const leer = leereForschung(f.art);
  const anders = (keys: (keyof Forschung)[]) => keys.some(k => JSON.stringify(f[k]) !== JSON.stringify(leer[k]));
  const frage: (keyof Forschung)[] = ['art', 'beobachtung', 'frage', 'hypothese', 'begruendung', 'vorwissen', 'quellen'];
  const plan: (keyof Forschung)[] = ['aendern', 'messen', 'messgeraet', 'gleich', 'stufen', 'wiederholungen', 'ablauf', 'aufbau', 'material', 'sicherheit', 'vorversuch'];
  const ausw: (keyof Forschung)[] = ['auswertung', 'urteil', 'entscheidung', 'fehlerZufall', 'fehlerSystem', 'guete', 'fazit', 'ausblick'];
  const nimm = (keys: (keyof Forschung)[]) => Object.fromEntries(keys.map(k => [k, f[k]]));
  if (anders(frage) || f.art !== 'nawi') d['forschung/frage.json'] = nimm(frage);
  if (anders(plan)) d['forschung/plan.json'] = nimm(plan);
  if (f.messreihe) d['forschung/messreihe.json'] = messreiheDatei(f.messreihe);
  if (anders(ausw)) d['forschung/auswertung.json'] = nimm(ausw);
  return d;
}

/** liest die Dateien aus `forschung/` (fehlende Dateien: leer) */
export function forschungLesen(json: (pfad: string) => Record<string, unknown> | null): Forschung {
  const fr = json('forschung/frage.json') ?? {}; const pl = json('forschung/plan.json') ?? {}; const au = json('forschung/auswertung.json') ?? {};
  const g = obj(au.guete);
  const wdh = typeof pl.wiederholungen === 'number' && Number.isFinite(pl.wiederholungen) ? Math.round(pl.wiederholungen) : 3;
  return {
    art: fr.art === 'technik' ? 'technik' : 'nawi',
    beobachtung: s(fr.beobachtung, 1000), frage: s(fr.frage, 300), hypothese: s(fr.hypothese, 600), begruendung: s(fr.begruendung, 1500), vorwissen: s(fr.vorwissen, 3000),
    quellen: liste(fr.quellen).map(obj).filter(q => s(q.id)).slice(0, 30).map(q => ({
      id: s(q.id, 20), titel: s(q.titel, 300), fundstelle: s(q.fundstelle, 300),
      verlaesslich: (['ja', 'teilweise', 'nein'] as const).find(x => x === q.verlaesslich) ?? '', notiz: s(q.notiz, 1000),
    })),
    aendern: s(pl.aendern, 200), messen: s(pl.messen, 200), messgeraet: s(pl.messgeraet, 200),
    gleich: liste(pl.gleich).map(x => s(x, 200)).filter(x => x.trim()).slice(0, 20),
    stufen: s(pl.stufen, 200), wiederholungen: Math.max(1, Math.min(WIEDERHOLUNGEN_MAX, wdh)), ablauf: s(pl.ablauf, 2000),
    aufbau: liste(pl.aufbau).map(x => s(x, 120)).filter(Boolean).slice(0, 12),
    material: s(pl.material, 2000), sicherheit: s(pl.sicherheit, 1000), vorversuch: s(pl.vorversuch, 2000),
    messreihe: messreiheLesen(json('forschung/messreihe.json')),
    auswertung: s(au.auswertung, 3000), urteil: (['bestaetigt', 'widerlegt', 'unklar'] as const).find(x => x === au.urteil) ?? '',
    entscheidung: s(au.entscheidung, 1000), fehlerZufall: s(au.fehlerZufall, 1500), fehlerSystem: s(au.fehlerSystem, 1500),
    guete: { objektiv: s(g.objektiv, 600), reliabel: s(g.reliabel, 600), valide: s(g.valide, 600) },
    fazit: s(au.fazit, 2000), ausblick: s(au.ausblick, 1500),
  };
}
