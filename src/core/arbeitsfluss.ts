/**
 * Arbeitsfluss im Team (Konzept 5.4, BP 2.3): Schätzung, Verlauf der Karten, Burndown je Sprint und wer wie viel
 * erledigt hat. Rein und ohne Oberfläche; Board, Doku und Bewertungsraster rechnen hiermit.
 *
 * Schätzung: Im Einstieg wählen die Teams klein, mittel, groß (zählt 1, 3, 5 Punkte), ab Fortgeschritten Story Points.
 * Gespeichert sind immer Punkte (`Karte.punkte`). Ist im Projekt nichts geschätzt, zählt jedes Arbeitspaket als 1.
 */
import {
  leereKarte, naechsteId, nummer, type Karte, type Person, type Projekt, type Spalte, type Sprint, type BacklogEintrag,
} from './modell';
import type { Stufe } from './schritte';

/* ───────── Schätzung ───────── */

/** Größen im Einstieg und was sie zählen */
export const GROESSEN_EINSTIEG: readonly (readonly [number, string])[] = [[0, '–'], [1, 'klein'], [3, 'mittel'], [5, 'groß']];
/** Auswahl je Stufe: [Punkte, Anzeige] */
export function schaetzAuswahl(stufe: Stufe): readonly (readonly [number, string])[] {
  return stufe === 'einstieg' ? GROESSEN_EINSTIEG : [[0, '–'], ...[1, 2, 3, 5, 8, 13].map(n => [n, String(n)] as const)];
}
/** gespeicherte Punkte auf die Auswahl der Stufe abbilden (Wechsel der Stufe verliert nichts) */
export function schaetzWert(punkte: number, stufe: Stufe): number {
  if (!punkte || stufe !== 'einstieg') return punkte;
  return punkte <= 2 ? 1 : punkte <= 3 ? 3 : 5;
}
/** kurz für die Marke auf der Karte: „S“, „M“, „L“ im Einstieg, sonst die Punkte */
export function schaetzKurz(punkte: number, stufe: Stufe): string {
  if (!punkte) return '';
  if (stufe !== 'einstieg') return String(punkte);
  return ({ 1: 'S', 3: 'M', 5: 'L' } as Record<number, string>)[schaetzWert(punkte, stufe)];
}
export const schaetzName = (stufe: Stufe): string => stufe === 'einstieg' ? 'Größe (Schätzung)' : 'Story Points';

/** Einheit der Auswertung: Punkte, sobald etwas geschätzt ist, sonst Arbeitspakete */
export interface Einheit { punkte: boolean; wert(k: Karte): number; name: string; kurz: string }
export function einheit(p: Projekt): Einheit {
  const punkte = p.karten.some(k => k.punkte > 0);
  return punkte
    ? { punkte, wert: k => k.punkte, name: p.stufe === 'einstieg' ? 'Punkte' : 'Story Points', kurz: 'Pkt.' }
    : { punkte, wert: () => 1, name: 'Arbeitspakete', kurz: 'AP' };
}

/* ───────── Verlauf einer Karte ───────── */

const begonnen = (s: Spalte) => s !== 'zuTun';

/** Ab wann es die Karte gibt: erster Eintrag „Zu tun“ im Verlauf; sonst unbekannt (gilt als immer da) */
export const angelegtAm = (k: Karte): string => k.verlauf?.[0]?.nach === 'zuTun' ? k.verlauf[0].am : '';

/** In welcher Spalte lag die Karte am Ende des Tags `tag`? `null`: gab es noch nicht */
export function spalteAm(k: Karte, tag: string): Spalte | null {
  const v = k.verlauf ?? [];
  if (v.length) {
    if (angelegtAm(k) && tag < angelegtAm(k)) return null;
    let s: Spalte = 'zuTun';
    for (const x of v) if (x.am <= tag) s = x.nach;
    return s;
  }
  // ältere Karte ohne Verlauf: nur `seit` ist bekannt
  if (!k.seit) return k.spalte;
  return k.seit <= tag ? k.spalte : 'zuTun';
}

/** Tag, an dem die Arbeit begann (erster Zug aus „Zu tun“); leer = nie begonnen oder unbekannt */
export function begonnenAm(k: Karte): string {
  const v = k.verlauf ?? [];
  const x = v.find(s => begonnen(s.nach)); if (x) return x.am;
  return !v.length && begonnen(k.spalte) ? k.seit : '';
}

/** Tag, an dem die Karte (zuletzt) nach „Erledigt“ kam; leer = nicht erledigt */
export function erledigtAm(k: Karte): string {
  if (k.spalte !== 'erledigt') return '';
  const v = k.verlauf ?? [];
  for (let i = v.length - 1; i >= 0; i--) if (v[i].nach === 'erledigt') return v[i].am;
  return k.seit;
}

/** Kartenzug in den Verlauf schreiben (nur bei Spaltenwechsel, höchstens 200 Einträge) */
export function zugMerken(k: Karte, nach: Spalte, am: string, wer = ''): void {
  const v = k.verlauf ?? [];
  // ältere Karte: den bekannten Stand vorweg, damit der Verlauf nicht bei „Zu tun“ anfängt
  if (!v.length && k.seit && k.spalte !== 'zuTun') v.push({ am: k.seit, nach: k.spalte });
  v.push({ am, nach, ...(wer ? { wer } : {}) });
  k.verlauf = v.slice(-200);
}

/** neue Karte: angelegt am … in „Zu tun“ */
export const angelegt = (am: string): Pick<Karte, 'seit' | 'verlauf'> => ({ seit: am, verlauf: [{ am, nach: 'zuTun' }] });

/* ───────── Tage ───────── */

const tagZahl = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / 864e5;
const tagText = (n: number) => new Date(n * 864e5).toISOString().slice(0, 10);
export const tageZwischen = (a: string, b: string): number => Math.round(tagZahl(b) - tagZahl(a));
/** alle Tage von a bis b (höchstens 400) */
export function tage(a: string, b: string): string[] {
  if (!a || !b || b < a) return a ? [a] : [];
  const n = Math.min(400, tageZwischen(a, b)); const s = tagZahl(a);
  return Array.from({ length: n + 1 }, (_, i) => tagText(s + i));
}

/* ───────── Sprint ───────── */

/** Karten, die zum Sprint gehörten: im Sprint erledigt, beim Abschluss unfertig weitergewandert, oder jetzt drin */
export function sprintKarten(p: Projekt, s: Sprint): Karte[] {
  const ids = new Set([...(s.abschluss?.karten ?? []), ...p.karten.filter(k => k.sprint === s.id).map(k => k.id)]);
  if (s.status === 'laeuft') for (const k of p.karten) if (!k.sprint) ids.add(k.id);
  return p.karten.filter(k => ids.has(k.id));
}

export interface Burndown {
  tage: string[];
  /** offen am Ende jedes Tags; `null` für Tage nach heute */
  offen: (number | null)[];
  /** Umfang am ersten Tag (für die Ideallinie) */
  start: number;
  /** größter Umfang (für die Achse) */
  max: number;
  /** Tag, an dem der Sprint enden sollte (Index in `tage`) */
  ende: number;
  einheit: Einheit;
}

/** Burndown eines Sprints: offene Punkte (oder Arbeitspakete) je Tag gegen die Ideallinie. `null` ohne Beginn und Ende */
export function burndown(p: Projekt, s: Sprint, heute: string): Burndown | null {
  if (!s.beginn || !s.ende || s.ende < s.beginn) return null;
  const e = einheit(p); const karten = sprintKarten(p, s);
  const schluss = s.abschluss?.am && s.abschluss.am > s.ende ? s.abschluss.am : s.ende;
  const t = tage(s.beginn, schluss);
  const offenAm = (tag: string) => karten.reduce((n, k) => { const sp = spalteAm(k, tag); return sp && sp !== 'erledigt' ? n + e.wert(k) : n; }, 0);
  const umfangAm = (tag: string) => karten.reduce((n, k) => spalteAm(k, tag) ? n + e.wert(k) : n, 0);
  const offen = t.map(tag => tag > heute && s.status !== 'fertig' ? null : offenAm(tag));
  const start = umfangAm(s.beginn) || karten.reduce((n, k) => n + e.wert(k), 0);
  return { tage: t, offen, start, max: Math.max(start, ...offen.map(x => x ?? 0), 1), ende: t.indexOf(s.ende), einheit: e };
}

/** Ohne Sprints (nur VDI 2222): erledigt über die Zeit für das ganze Projekt */
export function burnup(p: Projekt, heute: string): { tage: string[]; erledigt: number[]; gesamt: number[]; einheit: Einheit } | null {
  const z = zeitraum(p, heute); if (!z) return null;
  const e = einheit(p); const t = tage(z.von, z.bis);
  return {
    tage: t, einheit: e,
    erledigt: t.map(tag => p.karten.reduce((n, k) => spalteAm(k, tag) === 'erledigt' ? n + e.wert(k) : n, 0)),
    gesamt: t.map(tag => p.karten.reduce((n, k) => spalteAm(k, tag) ? n + e.wert(k) : n, 0)),
  };
}

/** Zeitraum der Arbeit: frühester bekannter Tag bis zum letzten (höchstens heute) */
export function zeitraum(p: Projekt, heute: string): { von: string; bis: string } | null {
  const d: string[] = [];
  for (const k of p.karten) { if (k.seit) d.push(k.seit); for (const v of k.verlauf ?? []) d.push(v.am); }
  for (const s of p.sprints) { if (s.beginn) d.push(s.beginn); if (s.ende) d.push(s.ende); if (s.abschluss?.am) d.push(s.abschluss.am); }
  const ok = d.filter(x => /^\d{4}-\d{2}-\d{2}$/.test(x)).sort(); if (!ok.length) return null;
  const von = ok[0]; const letzter = ok[ok.length - 1];
  // läuft noch etwas, reicht der Zeitraum bis heute
  const bis = p.karten.some(k => k.spalte !== 'erledigt') && heute > letzter ? heute : letzter;
  return { von, bis };
}

/* ───────── Wer hat was gemacht ───────── */

export interface Beitrag {
  person: Person | null;
  erledigt: Karte[];
  offen: Karte[];
  /** erledigte Punkte; gemeinsame Pakete werden geteilt */
  punkte: number;
}

/** je Person: erledigte und offene Pakete, erledigte Punkte (bei zwei Verantwortlichen je die Hälfte); zuletzt „ohne Verantwortliche“ */
export function beitraege(p: Projekt): Beitrag[] {
  const e = einheit(p);
  const anteil = (k: Karte) => e.wert(k) / Math.max(1, k.verantwortlich.filter(id => p.team.some(m => m.id === id)).length);
  const aus: Beitrag[] = p.team.map(m => {
    const k = p.karten.filter(x => x.verantwortlich.includes(m.id));
    const erledigt = k.filter(x => x.spalte === 'erledigt');
    return { person: m, erledigt, offen: k.filter(x => x.spalte !== 'erledigt'), punkte: erledigt.reduce((n, x) => n + anteil(x), 0) };
  });
  const ohne = p.karten.filter(k => !k.verantwortlich.some(id => p.team.some(m => m.id === id)));
  if (ohne.length) { const erledigt = ohne.filter(x => x.spalte === 'erledigt'); aus.push({ person: null, erledigt, offen: ohne.filter(x => x.spalte !== 'erledigt'), punkte: erledigt.reduce((n, x) => n + e.wert(x), 0) }); }
  return aus;
}

/** Zahlen auf einen Blick */
export function kennzahlen(p: Projekt): { pakete: number; erledigt: number; summe: number; summeErledigt: number; ohneSchaetzung: number; einheit: Einheit } {
  const e = einheit(p); const fertig = p.karten.filter(k => k.spalte === 'erledigt');
  return {
    pakete: p.karten.length, erledigt: fertig.length, einheit: e,
    summe: p.karten.reduce((n, k) => n + e.wert(k), 0), summeErledigt: fertig.reduce((n, k) => n + e.wert(k), 0),
    ohneSchaetzung: e.punkte ? p.karten.filter(k => !k.punkte).length : 0,
  };
}

/** Punkte hübsch: 2,5 statt 2.5 */
export const zahlText = (n: number): string => String(Math.round(n * 10) / 10).replace('.', ',');

/** Kartennummern als Text „3, 5, 8“ */
export const nummern = (k: readonly Karte[]): string => k.map(x => nummer(x.id)).sort((a, b) => a - b).join(', ');

/** Was ein Backlog-Eintrag seinem Arbeitspaket mitgibt: Anforderungen, Schätzung, Versuch, Phase und Heftseite */
export const ausEintrag = (b: BacklogEintrag): Partial<Karte> => ({
  anforderungen: [...b.anforderungen], backlog: b.id, punkte: b.punkte, ...(b.versuch ? { versuch: structuredClone(b.versuch) } : {}),
  ...(b.phase ? { phase: b.phase } : {}), ...(b.heft ? { heft: b.heft } : {}),
});

/** Einträge des Backlogs als Arbeitspakete aufs Board legen (in `sprint`, leer = ohne Sprint); ein Versuch aus der Vorlage kommt mit */
export function ausBacklog(q: Projekt, sprint: string, ids: readonly string[], am: string): void {
  for (const bid of ids) {
    const b = q.backlog.find(x => x.id === bid); if (!b || q.karten.some(c => c.backlog === bid)) continue;
    q.karten.push({ ...leereKarte(naechsteId('K', q.karten), b.text), sprint, ...ausEintrag(b), ...angelegt(am),
      haken: q.stufe === 'profi' ? q.dod.map(t => ({ text: t, ok: false })) : [] });
  }
}
