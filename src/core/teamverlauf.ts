/**
 * Verlauf im Team (Konzept 6.1, Ordner `verlauf/`): Jeder PC schreibt je Tag eine eigene Datei mit seinen Änderungen
 * („Arbeitspaket 3 nach „Erledigt““), nie die eines anderen; so gibt es dort keine Konflikte. Daraus entstehen der
 * Reiter „Verlauf“ (wer hat wann was geändert), der Verlauf je Arbeitspaket und „wer arbeitet gerade mit“.
 * Rein und ohne Oberfläche, damit testbar.
 */
import type { Projekt } from './modell';
import { projektZuInhalten, stabil, EINSTIEG, type Dateien } from './ordner';

export const VERLAUF = 'verlauf';
export interface VerlaufEintrag {
  zeit: string;
  /** Windows-Anmeldename */
  wer: string;
  was: string;
  /** Kennungen der betroffenen Einträge (K-003, A-001, projekt …) */
  ziele: string[];
}

const sicher = (s: string) => s.replace(/[^A-Za-z0-9_-]+/g, '_').slice(0, 40) || 'unbekannt';
export const verlaufDatei = (datum: string, konto: string, pc: string): string => `${VERLAUF}/${datum}_${sicher(konto)}_${sicher(pc)}.json`;

/** Kennung zu einer Projektdatei: „karten/K-003.json“ → „K-003“, „tests/T-A-001.json“ → „A-001“ */
export function zielDerDatei(pfad: string): string {
  if (pfad === EINSTIEG) return 'projekt';
  const id = pfad.replace(/^.*\//, '').replace(/\.json$/, '');
  if (pfad.startsWith('tests/')) return id.replace(/^T-/, '');
  if (pfad.startsWith('loesung/')) return 'loesung';
  if (pfad.startsWith('pruefen/')) return 'produkt';
  if (pfad.startsWith('doku/')) return 'doku';
  if (pfad.startsWith('forschung/')) return 'forschung';
  if (pfad.startsWith('reflexion/')) return `reflexion-${id}`;
  return id;
}

/** Fingerabdruck je Datei, um nach einer Änderung zu sehen, welche Dateien betroffen sind */
export function fingerabdruck(p: Projekt): Record<string, string> {
  return Object.fromEntries(Object.entries(projektZuInhalten(p)).map(([k, v]) => [k, stabil({ ...v, pos: 0 })]));
}
export function betroffen(vorher: Record<string, string>, nachher: Record<string, string>): string[] {
  const z = new Set<string>();
  for (const k of new Set([...Object.keys(vorher), ...Object.keys(nachher)])) if (vorher[k] !== nachher[k]) z.add(zielDerDatei(k));
  return [...z];
}

/** Einträge aus allen Verlaufsdateien, neueste zuerst */
export function verlaufLesen(dateien: Dateien): VerlaufEintrag[] {
  const alle: VerlaufEintrag[] = [];
  for (const [pfad, t] of Object.entries(dateien)) {
    if (!pfad.startsWith(VERLAUF + '/')) continue;
    try {
      const o = JSON.parse(t);
      for (const e of Array.isArray(o?.eintraege) ? o.eintraege : []) {
        if (typeof e?.zeit === 'string' && typeof e?.was === 'string') alle.push({ zeit: e.zeit, wer: typeof e.wer === 'string' ? e.wer : '', was: e.was.slice(0, 300), ziele: Array.isArray(e.ziele) ? e.ziele.filter((x: unknown) => typeof x === 'string') : [] });
      }
    } catch { /* kaputte Verlaufsdatei: überspringen */ }
  }
  return alle.sort((a, b) => a.zeit < b.zeit ? 1 : a.zeit > b.zeit ? -1 : 0);
}

/** Verlaufsdatei dieses PCs um Einträge ergänzen */
export function verlaufAnhaengen(alt: string | undefined, neu: readonly VerlaufEintrag[]): string {
  let eintraege: unknown[] = [];
  try { const o = alt ? JSON.parse(alt) : null; if (Array.isArray(o?.eintraege)) eintraege = o.eintraege; } catch { /* neu beginnen */ }
  return JSON.stringify({ format: 'projektwerk-verlauf', eintraege: [...eintraege, ...neu] }, null, 1) + '\n';
}

/** Wer hat in den letzten Minuten etwas geändert (außer mir)? Anmeldenamen, zuletzt Aktive zuerst */
export function werArbeitet(e: readonly VerlaufEintrag[], jetzt: string, ich: string, minuten = 10): string[] {
  const grenze = new Date(new Date(jetzt).getTime() - minuten * 60000).toISOString();
  const wer: string[] = [];
  for (const x of e) if (x.zeit >= grenze && x.wer && x.wer !== ich && !wer.includes(x.wer)) wer.push(x.wer);
  return wer;
}

/** Anmeldename → Name im Team (über das Feld „Konto“), sonst der Anmeldename */
export function nameZuKonto(p: Projekt | null, konto: string): string {
  const m = p?.team.find(x => x.konto && x.konto.toLowerCase() === konto.toLowerCase());
  return m?.name || konto || 'jemand';
}
