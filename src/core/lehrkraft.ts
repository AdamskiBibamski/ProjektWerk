/**
 * Einstellungen der Lehrkraft (Konzept 3.2, 5.7, 6.3): Lern- oder Prüfungsmodus, PIN, Abgabe-Sperre, abgeschaltete
 * Prüfungen, Tauschordner der Klasse. Am PC gemerkt (hinter der PIN) oder von der Schul-IT in
 * `projektwerk-einstellungen.json` vorgegeben; mit `"festgelegt": true` gilt die Datei und die Lehrkraft ändert am PC
 * nichts. Wie in MaßWerk: gleiche Suchorte, PIN als SHA-256 mit Präfix. Rein, damit testbar.
 */
import type { Befund } from './check';
import type { Vorgehen } from './schritte';

export type Modus = 'lernen' | 'pruefen';

export interface LehrEinstellungen {
  modus: Modus;
  /** SHA-256 (hex) von „projektwerk:“ + PIN; leer = noch keine PIN */
  pinHash: string;
  /** PDF und Abgabe erst ohne Fehler im Projektcheck, auch ohne Vorlage */
  abgabeSperre: boolean;
  /** abgeschaltete Prüfungen (Kennungen aus PRUEFGRUPPEN) */
  pruefungenAus: string[];
  /** Tauschordner der Klasse für Klassenübersicht und Vorlagen; leer = keiner */
  tauschordner: string;
  /** Vorgehen, das bei neuen Projekten vorgewählt ist */
  vorgehen: Vorgehen;
  /** längste Kante von Fotos in Pixeln */
  fotosMax: number;
  notfallSicherung: boolean;
}

export const LEHR_STANDARD: LehrEinstellungen = {
  modus: 'lernen', pinHash: '', abgabeSperre: false, pruefungenAus: [], tauschordner: '', vorgehen: 'kombiniert', fotosMax: 1600, notfallSicherung: true,
};

/** Prüfungen des Projektchecks, die die Lehrkraft abschalten kann; `vor`: Anfänge der Kennungen der Befunde */
export const PRUEFGRUPPEN: readonly { id: string; name: string; vor: readonly string[] }[] = [
  { id: 'steckbrief', name: 'Steckbrief vollständig (Thema, Problem, Ziel, für wen)', vor: ['sb-thema', 'sb-problem', 'sb-ziel', 'sb-fuerwen'] },
  { id: 'machbar', name: 'Machbarkeit eingeschätzt', vor: ['sb-machbar'] },
  { id: 'team', name: 'Team, Namen und Rollen', vor: ['team-'] },
  { id: 'teamvertrag', name: 'Teamvertrag mit mindestens drei Regeln', vor: ['teamvertrag'] },
  { id: 'termine', name: 'Abgabetermin und Termine mit Datum', vor: ['termin-'] },
  { id: 'anforderungen', name: 'Anforderungen mit Wert und Prüfkriterium', vor: ['anf-'] },
  { id: 'loesung', name: 'Funktionen, Varianten und Bewertung', vor: ['fu-', 'var-', 'bew-', 'loe-'] },
  { id: 'forschung', name: 'Forschungsvorhaben: Frage, Versuchsplan, Messung, Auswertung', vor: ['fo-'] },
  { id: 'backlog', name: 'Backlog', vor: ['bl-'] },
  { id: 'sprints', name: 'Sprintziel, Vorführen und Rückblick', vor: ['sp-'] },
  { id: 'arbeitspakete', name: 'Arbeitspakete mit Titel und Verantwortlichen', vor: ['ka-titel', 'ka-wer'] },
  { id: 'wip', name: 'Zu viel oder zu lange in Bearbeitung', vor: ['ka-alt', 'ka-viel'] },
  { id: 'versuche', name: 'Versuche mit Frage, Vermutung, Planung und Auswertung', vor: ['vs-'] },
  { id: 'tests', name: 'Tests mit Ergebnis und Beleg', vor: ['test-'] },
  { id: 'doku', name: 'Pflichtkapitel der Dokumentation', vor: ['doku-'] },
  { id: 'reflexion', name: 'Reflexion je Person', vor: ['refl-'] },
  { id: 'freigabe', name: 'Meilensteine mit Freigabe der Lehrkraft', vor: ['ms-'] },
];

/** Befunde ohne die abgeschalteten Prüfungen */
export function befundeFiltern(b: readonly Befund[], aus: readonly string[]): Befund[] {
  if (!aus.length) return [...b];
  const vor = PRUEFGRUPPEN.filter(g => aus.includes(g.id)).flatMap(g => g.vor);
  return b.filter(x => !vor.some(v => x.id.startsWith(v)));
}

const VORGEHEN_IDS: readonly Vorgehen[] = ['vdi', 'scrum', 'kombiniert', 'forschen'];
const PIN_HASH = /^[0-9a-f]{64}$/i;

/** Einstellungen aus einem JSON-Objekt übernehmen (am PC gemerkt oder aus der Datei); Unbekanntes bleibt wie in `basis` */
function uebernehmen(basis: LehrEinstellungen, v: Record<string, unknown>): { e: LehrEinstellungen; gesetzt: Set<keyof LehrEinstellungen> } {
  const e = { ...basis, pruefungenAus: [...basis.pruefungenAus] }; const gesetzt = new Set<keyof LehrEinstellungen>();
  const setze = <K extends keyof LehrEinstellungen>(k: K, w: LehrEinstellungen[K]) => { e[k] = w; gesetzt.add(k); };
  if (v.modus === 'lernen' || v.modus === 'pruefen') setze('modus', v.modus);
  if (typeof v.pinHash === 'string' && PIN_HASH.test(v.pinHash)) setze('pinHash', v.pinHash.toLowerCase());
  if (typeof v.abgabeSperre === 'boolean') setze('abgabeSperre', v.abgabeSperre);
  if (Array.isArray(v.pruefungenAus)) setze('pruefungenAus', v.pruefungenAus.filter((x): x is string => typeof x === 'string' && PRUEFGRUPPEN.some(g => g.id === x)));
  if (typeof v.tauschordner === 'string') setze('tauschordner', v.tauschordner.trim().slice(0, 400));
  if (typeof v.vorgehen === 'string' && (VORGEHEN_IDS as readonly string[]).includes(v.vorgehen)) setze('vorgehen', v.vorgehen as Vorgehen);
  if (typeof v.fotosMaxKantenlaenge === 'number' && v.fotosMaxKantenlaenge >= 640 && v.fotosMaxKantenlaenge <= 4000) setze('fotosMax', Math.round(v.fotosMaxKantenlaenge));
  if (typeof v.fotosMax === 'number' && v.fotosMax >= 640 && v.fotosMax <= 4000) setze('fotosMax', Math.round(v.fotosMax));
  if (typeof v.notfallSicherung === 'boolean') setze('notfallSicherung', v.notfallSicherung);
  return { e, gesetzt };
}

/** Am PC gemerkte Einstellungen lesen; Kaputtes fällt auf den Standard zurück */
export function lehrLesen(text: string | null): LehrEinstellungen {
  let v: Record<string, unknown> = {};
  try { const x = JSON.parse(text || '{}'); if (x && typeof x === 'object') v = x; } catch { /* Standard */ }
  return uebernehmen(LEHR_STANDARD, v).e;
}

export interface Wirksam {
  e: LehrEinstellungen;
  /** Schlüssel, die die Datei der Schul-IT vorgibt (gelten vor dem PC) */
  ausDatei: Set<keyof LehrEinstellungen>;
  /** `festgelegt` in der Datei: Die Lehrkraft ändert am PC nichts */
  festgelegt: boolean;
  /** Es gibt eine Einstellungsdatei */
  datei: boolean;
}

/**
 * Wirksame Einstellungen: am PC gemerkt, darüber die Datei der Schul-IT. Mit `festgelegt` gilt nur die Datei
 * (fehlende Schlüssel: Standard).
 */
export function wirksam(pc: LehrEinstellungen, dateiText: string | null): Wirksam {
  if (dateiText === null) return { e: pc, ausDatei: new Set(), festgelegt: false, datei: false };
  let v: Record<string, unknown> = {};
  try { const x = JSON.parse(dateiText.replace(/^﻿/, '')); if (x && typeof x === 'object' && !Array.isArray(x)) v = x; } catch { /* kaputte Datei: wie keine */ }
  const festgelegt = v.festgelegt === true;
  const { e, gesetzt } = uebernehmen(festgelegt ? LEHR_STANDARD : pc, v);
  return { e, ausDatei: gesetzt, festgelegt, datei: true };
}

/** Wirkt die Abgabe-Sperre? Vorlage, Lehrkraft am PC oder Prüfungsmodus */
export const sperreAktiv = (vorlageSperre: boolean | undefined, e: LehrEinstellungen): boolean =>
  !!vorlageSperre || e.abgabeSperre || e.modus === 'pruefen';

/** PIN, die gerade gilt, und woher sie kommt; `keine`: Die Lehrkraft legt sie beim ersten Mal fest */
export interface PinStand { hash: string; quelle: 'schulit' | 'eigen' | 'standard' | 'keine' }

/**
 * Welche PIN gilt? Zuerst die aus der Datei der Schul-IT, dann die an diesem PC festgelegte, dann die Standard-PIN.
 * `standard`: Hash aus `VITE_STANDARD_PIN_HASH`, beim Bauen eingesetzt (steht nicht im Repository); leer = keine.
 */
export function pinStand(w: Wirksam, pc: LehrEinstellungen, standard: unknown): PinStand {
  if (w.ausDatei.has('pinHash')) return { hash: w.e.pinHash, quelle: 'schulit' };
  if (pc.pinHash) return { hash: pc.pinHash, quelle: 'eigen' };
  const s = typeof standard === 'string' ? standard.trim() : '';
  return PIN_HASH.test(s) ? { hash: s.toLowerCase(), quelle: 'standard' } : { hash: '', quelle: 'keine' };
}

/** PIN prüfen: 4 bis 8 Ziffern */
export const pinGueltig = (pin: string): boolean => /^\d{4,8}$/.test(pin);

/** SHA-256 von „projektwerk:“ + PIN als Hex (wie MaßWerk mit eigenem Präfix) */
export async function pinHash(pin: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('projektwerk:' + pin));
  return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join('');
}
