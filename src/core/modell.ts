/**
 * Datenmodell eines Projekts (Konzept Abschnitt 6). Ein Projekt ist ein Objekt im Speicher; `ordner.ts` zerlegt es in
 * den Projektordner mit einer kleinen Datei je Eintrag. Rein und ohne Oberfläche, damit testbar.
 *
 * Etappe 1 füllt Auftrag, Anforderungen und Lösungsideen. Arbeitspakete (`Karte`), Sprints und Tagebuch stehen schon
 * im Modell und im Ordner, damit sich das Dateiformat mit Etappe 2 nicht mehr ändert.
 */
import type { Stufe, Vorgehen } from './schritte';

/** Dateiformat des Projektordners; steigt nur bei Änderungen, die ältere Versionen nicht lesen können */
export const DATEIFORMAT = 1;

export type Sprintlaenge = 'fest' | 'phase' | 'frei';
export type Rolle = 'scrumMaster' | 'mitglied';
export type Machbar = '' | 'ja' | 'unsicher' | 'nein';
export type Art = 'F' | 'W';

export interface Steckbrief {
  thema: string;
  /** Problemstellung: Was ist das Problem, das ihr löst? */
  problem: string;
  /** Ziel in einem Satz */
  ziel: string;
  /** Für wen? (Nutzergruppe) */
  fuerWen: string;
  /** „Ist das machbar?“ (BP 2.2 (1)): Zeit, Material, Können, dazu eine Notiz */
  machbarZeit: Machbar;
  machbarMaterial: Machbar;
  machbarKoennen: Machbar;
  machbarNotiz: string;
}

export interface Person {
  id: string;
  name: string;
  klasse: string;
  /** Windows-Anmeldename, beim Eintragen am eigenen PC automatisch */
  konto: string;
  rolle: Rolle;
  /** freie Zusatzrolle: Zeitwächter, Materialwart, Protokoll … */
  aufgabe: string;
  /** Stärken als kurze Wörter (Konzept 5.1, BP 2.3 (6)) */
  staerken: string;
}

export type TerminArt = 'beginn' | 'phase' | 'meilenstein' | 'abgabe';
export interface Termin {
  id: string;
  titel: string;
  /** Datum als JJJJ-MM-TT, leer = noch offen */
  datum: string;
  art: TerminArt;
  /** aus der Vorlage, nur die Lehrkraft ändert ihn */
  gesperrt?: boolean;
}

export interface Anforderung {
  id: string;
  text: string;
  art: Art;
  wert: string;
  einheit: string;
  /** Wie prüfen wir das? */
  pruefkriterium: string;
  quelle: string;
  /** Änderungsvermerk (VDI-Anforderungsliste) */
  aenderung: string;
  /** Text und Art aus der Vorlage: nur die Lehrkraft ändert sie */
  gesperrt?: boolean;
}

export interface Funktion { id: string; text: string }
export interface Teilloesung { id: string; funktion: string; text: string }
/** Kombination im morphologischen Kasten: je Funktion eine Teillösung */
export interface Variante { id: string; name: string; wahl: Record<string, string> }

export interface Kriterium {
  id: string;
  text: string;
  /** Gewicht in Prozent; zusammen 100 */
  gewicht: number;
  /** aus dieser Wunschforderung übernommen */
  anforderung?: string;
}

export interface Loesung {
  /** Gesamtfunktion, z. B. „Fahrzeug mit Sonnenenergie antreiben“ */
  gesamtfunktion: string;
  funktionen: Funktion[];
  teilloesungen: Teilloesung[];
  varianten: Variante[];
  kriterien: Kriterium[];
  /** Punkte 0–4 je Variante und Kriterium */
  punkte: Record<string, Record<string, number>>;
  /** Kriterien und Gewichte aus der Vorlage: das Team vergibt nur Punkte */
  gewichteGesperrt?: boolean;
  /** festgelegte Lösung (Variante) und Begründung */
  gewaehlt: string | null;
  begruendung: string;
}

/** Arbeitspaket auf dem Board (Etappe 2) */
export interface Karte { id: string; titel: string; spalte: 'zuTun' | 'inArbeit' | 'pruefen' | 'erledigt'; sprint: string; verantwortlich: string[]; anforderungen: string[] }
/** Sprint (Etappe 2) */
export interface Sprint { id: string; ziel: string; beginn: string; ende: string; phase: string }
/** Tagebuch je Person und Tag (Etappe 2): nur diese Person schreibt */
export interface Tagebuch { id: string; konto: string; datum: string; eintraege: { zeit: string; text: string }[] }

export interface VorlageInfo {
  id: string;
  name: string;
  /** Auftragstext der Lehrkraft, steht in ① über dem Steckbrief */
  auftrag: string;
  /** Wochen je Phase (Planen, Konzipieren, Entwerfen und Bauen, Ausarbeiten) */
  phasen: { name: string; wochen: number }[];
}

export interface Projekt {
  /** eindeutige Kennung, bleibt beim Umbenennen gleich */
  id: string;
  name: string;
  stufe: Stufe;
  vorgehen: Vorgehen;
  sprintlaenge: Sprintlaenge;
  steckbrief: Steckbrief;
  team: Person[];
  /** Teamvertrag (eduScrum „Definition of Fun“): 3–5 Regeln */
  teamvertrag: string[];
  termine: Termin[];
  anforderungen: Anforderung[];
  loesung: Loesung;
  karten: Karte[];
  sprints: Sprint[];
  tagebuch: Tagebuch[];
  vorlage: VorlageInfo | null;
}

export const leererSteckbrief = (): Steckbrief => ({ thema: '', problem: '', ziel: '', fuerWen: '', machbarZeit: '', machbarMaterial: '', machbarKoennen: '', machbarNotiz: '' });
export const leereLoesung = (): Loesung => ({ gesamtfunktion: '', funktionen: [], teilloesungen: [], varianten: [], kriterien: [], punkte: {}, gewaehlt: null, begruendung: '' });

/** Zufällige Kennung für das Projekt (keine Personendaten) */
export function zufallsId(): string {
  const z = new Uint8Array(8);
  (globalThis.crypto ?? { getRandomValues: (a: Uint8Array) => a.map(() => Math.floor(Math.random() * 256)) }).getRandomValues(z);
  return Array.from(z, b => b.toString(16).padStart(2, '0')).join('');
}

export function leeresProjekt(kopf: { name: string; stufe: Stufe; vorgehen: Vorgehen }, id = zufallsId()): Projekt {
  return {
    id, name: kopf.name, stufe: kopf.stufe, vorgehen: kopf.vorgehen, sprintlaenge: kopf.stufe === 'einstieg' ? 'phase' : 'fest',
    steckbrief: leererSteckbrief(), team: [], teamvertrag: [], termine: [], anforderungen: [], loesung: leereLoesung(),
    karten: [], sprints: [], tagebuch: [], vorlage: null,
  };
}

/**
 * Nächste lesbare Kennung mit Vorsilbe: A-001, F-01, K-014 … (Konzept 6.1: „Karte 14“ sagen können).
 * Zählt über alle vorhandenen Kennungen mit dieser Vorsilbe, damit gelöschte Nummern nicht wiederkommen, solange
 * höhere da sind.
 */
export function naechsteId(vorsilbe: string, vorhanden: readonly { id: string }[], stellen = 3): string {
  let max = 0;
  const muster = new RegExp(`^${vorsilbe}-(\\d+)`);
  for (const e of vorhanden) { const m = muster.exec(e.id); if (m) max = Math.max(max, Number(m[1])); }
  return `${vorsilbe}-${String(max + 1).padStart(stellen, '0')}`;
}

/** Nummer einer Kennung zum Vorlesen: „A-007“ → 7 */
export const nummer = (id: string): number => Number(/-(\d+)/.exec(id)?.[1] ?? 0);

/* ───────── Bewertung (gewichtete Punktbewertung) ───────── */

export const PUNKTE_MAX = 4;

/** Summe der Gewichte in Prozent */
export const gewichtSumme = (l: Loesung): number => l.kriterien.reduce((s, k) => s + (Number.isFinite(k.gewicht) ? k.gewicht : 0), 0);

/**
 * Ergebnis einer Variante in Prozent der Höchstpunktzahl: Σ Gewicht · Punkte / (Σ Gewicht · 4).
 * null, solange nicht alle Punkte vergeben sind oder keine Gewichte da sind.
 */
export function ergebnis(l: Loesung, variante: string): number | null {
  const summe = gewichtSumme(l);
  if (!l.kriterien.length || summe <= 0) return null;
  const p = l.punkte[variante] || {};
  let s = 0;
  for (const k of l.kriterien) {
    const v = p[k.id];
    if (typeof v !== 'number') return null;
    s += k.gewicht * v;
  }
  return Math.round((s / (summe * PUNKTE_MAX)) * 1000) / 10;
}

/** Variante(n) mit dem höchsten Ergebnis; leer, solange keine vollständig bewertet ist */
export function besteVarianten(l: Loesung): string[] {
  let best = -1; let ids: string[] = [];
  for (const v of l.varianten) {
    const e = ergebnis(l, v.id);
    if (e === null) continue;
    if (e > best) { best = e; ids = [v.id]; } else if (e === best) ids.push(v.id);
  }
  return ids;
}

/** Ist die Variante vollständig, d. h. hat sie für jede Funktion eine Teillösung? */
export const varianteVollstaendig = (l: Loesung, v: Variante): boolean =>
  l.funktionen.length > 0 && l.funktionen.every(f => !!v.wahl[f.id] && l.teilloesungen.some(t => t.id === v.wahl[f.id] && t.funktion === f.id));

/* ───────── Termine ───────── */

/** Datum JJJJ-MM-TT um Tage verschieben (ohne Zeitzonen-Fallen: Rechnung in UTC) */
export function tageDazu(datum: string, tage: number): string {
  const [j, m, t] = datum.split('-').map(Number);
  const d = new Date(Date.UTC(j, m - 1, t + tage));
  return d.toISOString().slice(0, 10);
}

/** Datum für Menschen: „Mo 12.01.2027“ */
export function datumLesbar(datum: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datum)) return datum || 'offen';
  const [j, m, t] = datum.split('-').map(Number);
  const wt = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][new Date(Date.UTC(j, m - 1, t)).getUTCDay()];
  return `${wt} ${String(t).padStart(2, '0')}.${String(m).padStart(2, '0')}.${j}`;
}

/** Termine nach Datum, offene ans Ende */
export const termineSortiert = (t: readonly Termin[]): Termin[] =>
  [...t].sort((a, b) => (a.datum || '9999') < (b.datum || '9999') ? -1 : (a.datum || '9999') > (b.datum || '9999') ? 1 : 0);
