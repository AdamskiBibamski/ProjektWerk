/**
 * Datenmodell eines Projekts (Konzept Abschnitt 6). Ein Projekt ist ein Objekt im Speicher; `ordner.ts` zerlegt es in
 * den Projektordner mit einer kleinen Datei je Eintrag. Rein und ohne Oberfläche, damit testbar.
 *
 * Etappe 1: Auftrag, Anforderungen, Lösungsideen. Etappe 2: Backlog, Sprints mit Review und Retro, Arbeitspakete
 * (`Karte`), Tagebuch (Stand-up, Stundenabschluss), Testplan, Produktbewertung, Fotos.
 */
import { leereForschung, type Forschung } from './forschung';
import type { Messreihe } from './messreihe';
import type { Schritt, Stufe, Vorgehen } from './schritte';
import type { Werkdatei } from './werkdateien';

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
  /** Aufgaben im Team, durch Komma getrennt („Zeitwächter, Protokoll“); im kleinen Team hat jede Person mehrere. Lesen mit `aufgabenListe` */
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
  /** Meilenstein: woran er als erreicht gilt (Kennung aus `meilensteine.ts`) */
  pruefung?: string;
  /** Meilenstein: die Lehrkraft gibt ihn frei */
  freigabe?: boolean;
  /** Meilenstein: wo es im Arbeitsheft steht, zum Beispiel „S. 12–15“ */
  heft?: string;
  /** Freigabe der Lehrkraft (Anmeldename, Zeitpunkt) */
  freigegeben?: { von: string; am: string };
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
/** Teillösung im morphologischen Kasten; `foto`: Skizze oder Foto (Name in anhaenge/), leer = keins */
export interface Teilloesung { id: string; funktion: string; text: string; foto?: string }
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
  /** nur die Kriterien aus der Vorlage: das Team legt die Gewichte selbst fest */
  kriterienGesperrt?: boolean;
  /** festgelegte Lösung (Variante) und Begründung */
  gewaehlt: string | null;
  begruendung: string;
  /** Ideenskizzen der gewählten Lösung (BP 2.2 (4)), Fotos in anhaenge/, zum Beispiel aus dem Arbeitsheft */
  skizzen?: string[];
}

/** Eintrag im Backlog (Aufgabenliste): einfache Aufgabe oder User Story „Als … möchte ich …, damit …“ */
export interface BacklogEintrag {
  id: string;
  text: string;
  /** zugehörige Anforderungen */
  anforderungen: string[];
  /** Schätzung in Story Points (ab Stufe Fortgeschritten), 0 = nicht geschätzt */
  punkte: number;
  /** Versuch aus der Vorlage: wird zum Versuch am Arbeitspaket, sobald der Eintrag aufs Board kommt */
  versuch?: Versuch;
  /** Phase aus der Vorlage (Name): „Sprint starten“ kreuzt den Eintrag vor, wenn der Sprint zu dieser Phase gehört */
  phase?: string;
  /** Seiten im Arbeitsheft (aus der Vorlage) */
  heft?: string;
}
/** Story Points zur Auswahl (Fibonacci wie im Planning Poker); 0 = nicht geschätzt */
export const PUNKTE = [0, 1, 2, 3, 5, 8, 13] as const;
/** alte Schätzung klein/mittel/groß aus Dateien vor 0.12 */
export const PUNKTE_AUS_GROESSE: Record<string, number> = { S: 1, M: 3, L: 5 };

/** Ein Spaltenwechsel einer Karte: an welchem Tag wohin, und wer sie gezogen hat (Kennung im Team, wenn bekannt) */
export interface Spaltenwechsel { am: string; nach: Spalte; wer?: string }

export type Spalte = 'zuTun' | 'inArbeit' | 'pruefen' | 'erledigt';
export interface Haken { text: string; ok: boolean }

/** Arbeitspaket auf dem Board (Begriff des Bildungsplans, im Code „Karte“) */
export interface Karte {
  id: string;
  titel: string;
  spalte: Spalte;
  /** Sprint, leer = keinem Sprint zugeordnet (oder Vorgehen ohne Sprints) */
  sprint: string;
  /** Kennungen der Personen im Team */
  verantwortlich: string[];
  anforderungen: string[];
  /** aus diesem Backlog-Eintrag entstanden */
  backlog: string;
  /** Story Points, 0 = nicht geschätzt */
  punkte: number;
  notiz: string;
  /** Häkchenliste (Teilschritte bzw. Definition of Done) */
  haken: Haken[];
  /** Fotos (Namen in anhaenge/) */
  fotos: string[];
  /** Rechnungen und Skizzen zum Arbeitspaket (BP 2.2 (5)), Fotos zum Beispiel aus dem Arbeitsheft; fehlt = keine */
  rechnungen?: string[];
  /** Dateien aus der Werk-Familie (in `anhaenge/`) */
  dateien: Werkdatei[];
  /** Datum, seit dem die Karte in ihrer Spalte liegt */
  seit: string;
  /** jeder Spaltenwechsel mit Datum (ab 0.12); fehlt bei älteren Karten, dann gilt `seit` */
  verlauf?: Spaltenwechsel[];
  /** Arbeitspaket ist ein Versuch (BP 2.1); fehlt = normales Arbeitspaket */
  versuch?: Versuch;
  /** Phase aus der Vorlage (Name); fehlt = keine */
  phase?: string;
  /** Seiten im Arbeitsheft (aus der Vorlage); bei Versuchen steht der Verweis am Versuch */
  heft?: string;
}

/** Art des Versuchs: naturwissenschaftlich (verstehen: Wie hängt … ab?) oder technisch (gestalten: Was ist für unser Produkt am besten?) */
export type VersuchArt = 'nawi' | 'technik';
export const VERSUCHARTEN: readonly { id: VersuchArt; name: string; kurz: string }[] = [
  { id: 'nawi', name: 'naturwissenschaftlich', kurz: 'verstehen' },
  { id: 'technik', name: 'technisch', kurz: 'gestalten' },
];
export type Urteil = '' | 'bestaetigt' | 'widerlegt' | 'unklar';
/** Anzeige „gestützt“ wie in den Heften: Daten beweisen eine Hypothese nicht. Die Kennungen bleiben für alte Projekte. */
export const URTEILE: readonly (readonly [Exclude<Urteil, ''>, string])[] = [['bestaetigt', 'gestützt'], ['widerlegt', 'nicht gestützt'], ['unklar', 'unklar']];

/** Versuch am Arbeitspaket, geführt durch den Forschungskreis: Frage → Vermutung → Planung → Messen → Auswerten */
export interface Versuch {
  art: VersuchArt;
  /** Forschungsfrage */
  frage: string;
  /** nawi: Hypothese („Wir vermuten …, weil …“); technik: Erwartung */
  vermutung: string;
  /** technik: Zielgröße und Kriterium („am besten heißt: …“) */
  kriterium: string;
  /** was verändert wird (unabhängige Größe) */
  aendern: string;
  /** was gemessen wird (abhängige Größe) */
  messen: string;
  /** was gleich bleibt */
  gleich: string;
  messreihe: Messreihe | null;
  /** Was zeigen die Messwerte? */
  auswertung: string;
  /** nawi: Hypothese gestützt, nicht gestützt oder unklar */
  urteil: Urteil;
  /** technik: Entscheidung für das Produkt */
  entscheidung: string;
  /** Seiten im Arbeitsheft (aus der Vorlage) */
  heft?: string;
}

export const leererVersuch = (art: VersuchArt, frage = ''): Versuch =>
  ({ art, frage, vermutung: '', kriterium: '', aendern: '', messen: '', gleich: '', messreihe: null, auswertung: '', urteil: '', entscheidung: '' });

export interface Notiz { id: string; text: string; /** daraus entstandenes Arbeitspaket */ karte?: string }
export type Einhaltung = '' | 'ja' | 'teilweise' | 'nein';

export interface Sprint {
  id: string;
  ziel: string;
  beginn: string;
  ende: string;
  /** Phase nach VDI 2222, leer im reinen Scrum */
  phase: string;
  status: 'geplant' | 'laeuft' | 'fertig';
  /** Review (Vorführen): was gezeigt wurde, Rückmeldung des Product Owners */
  gezeigt: string;
  rueckmeldung: string;
  /** Retro (Rückblick): gut · schlecht · ändern wir; dazu: an den Teamvertrag gehalten? */
  gut: Notiz[];
  schlecht: Notiz[];
  aendern: Notiz[];
  vertrag: Einhaltung[];
  /** Momentaufnahme beim Abschließen: welche Karten im Sprint waren und welche unfertig weiterwanderten (ab 0.12) */
  abschluss?: { am: string; karten: string[]; offen: string[] };
}

export type EintragArt = 'standup' | 'abschluss';
export interface TagebuchEintrag {
  zeit: string;
  art: EintragArt;
  /** Stand-up: Was habe ich gemacht? Was mache ich jetzt? Was hält mich auf? */
  gestern: string;
  heute: string;
  hindernis: string;
  /** Stundenabschluss: Was habe ich heute gemacht? */
  text: string;
  foto: string;
}
/** Tagebuch je Person und Tag (eine Datei, Etappe 3: nur diese Person schreibt sie) */
export interface Tagebuch { id: string; person: string; datum: string; eintraege: TagebuchEintrag[] }

export type Ergebnis = '' | 'erfuellt' | 'teilweise' | 'nicht';
/** Test einer Anforderung im Testplan: Soll steht in der Anforderung */
export interface Test {
  id: string;
  anforderung: string;
  ist: string;
  ergebnis: Ergebnis;
  /** Belege: jeder ein eigener Eintrag mit Text und/oder Foto (ab 0.12; vorher ein Textfeld `beleg` und `fotos`) */
  belege: TestBeleg[];
  datum: string;
  dateien: Werkdatei[];
  /** Messreihe als Beleg (Stufe Profi): x-Spalte und eine oder mehrere Datenreihen */
  messreihe: Messreihe | null;
}

/** Ein Beleg zu einem Test: was gemessen oder beobachtet wurde, optional mit Foto (Name in anhaenge/, leer = keins) */
export interface TestBeleg { id: string; text: string; foto: string }
/** Fotos aller Belege eines Tests */
export const testFotos = (t: Test): string[] => t.belege.map(b => b.foto).filter(Boolean);
/** nächste Kennung für einen Beleg: B1, B2, … */
export const belegId = (t: Test): string => `B${Math.max(0, ...t.belege.map(b => Number(b.id.slice(1)) || 0)) + 1}`;

/** Produktbewertung nach BP 2.2 (13) */
export const PRODUKTKRITERIEN = [
  { id: 'funktion', name: 'Funktionalität', frage: 'Erfüllt das Produkt seinen Zweck?' },
  { id: 'material', name: 'Materialeffizienz', frage: 'Wurde Material sparsam eingesetzt?' },
  { id: 'reparatur', name: 'Reparierbarkeit', frage: 'Lassen sich Teile tauschen oder reparieren?' },
  { id: 'oeko', name: 'Ökologischer Fußabdruck', frage: 'Wie umweltfreundlich sind Material, Herstellung und Betrieb?' },
] as const;
export type ProduktKriterium = typeof PRODUKTKRITERIEN[number]['id'];
export interface Produktbewertung {
  punkte: Partial<Record<ProduktKriterium, number>>;
  text: Partial<Record<ProduktKriterium, string>>;
  /** Optimierungsansätze (BP 2.2 (12)), können Arbeitspakete werden */
  ideen: Notiz[];
}

export interface VorlageInfo {
  id: string;
  name: string;
  /** Auftragstext der Lehrkraft, steht in ① über dem Steckbrief */
  auftrag: string;
  /** Wochen je Phase (Planen, Konzipieren, Entwerfen und Bauen, Ausarbeiten) */
  phasen: Phasenplan[];
  /** Kapitel der Dokumentation, die nicht fehlen dürfen (Kennungen aus `doku.ts`) */
  pflichtkapitel?: string[];
  /** Abgabe-Sperre (Konzept 5.7): PDF und Abgabe erst, wenn der Projektcheck keine roten Befunde mehr hat */
  abgabeSperre?: boolean;
  /** abgeschaltete Prüfungen des Projektchecks (Kennungen aus `lehrkraft.ts`) */
  pruefungenAus?: string[];
  /** „Fertig, wenn …“ im Vorlagenfenster */
  fertigWenn?: string[];
  /** für welche Klasse(n), z. B. „Klasse 8“ */
  klasse?: string;
  /** Verweise ins Arbeitsheft der Lehrkraft je Schritt */
  heft?: HeftVerweise;
  /** „Lösung festlegen“ braucht eine Ideenskizze */
  skizzePflicht?: boolean;
  /** Texte, die die Vorlage mitgebracht hat (fürs Bewertungsraster: kein Beleg für die Arbeit des Teams) */
  vorgegeben?: string[];
}
/** Phase der Vorlage; `heft`: Seiten im Arbeitsheft für diese Phase bzw. ihren Sprint */
export interface Phasenplan { name: string; wochen: number; heft?: string }
/** Arbeitsheft zur Vorlage: Name und je Schritt, wo es im Heft steht (zum Beispiel „S. 12–15: Prüfkriterien“) */
export interface HeftVerweise { titel: string; schritte: Partial<Record<Schritt, string>> }

/* ───────── Dokumentation (⑥, Etappe 4) ───────── */

/** Zeile der Stückliste (BP 2.2 (11)) */
export interface Teil { id: string; benennung: string; anzahl: string; material: string; quelle: string; kosten: string; /** Warum dieses Material? (BP 2.2 (7)) */ warum?: string; /** Datei (Maßwerk oder CSV), aus der die Zeile stammt; bleibt, wenn das Team die Bezugsquelle ändert */ datei?: string }
export type PlanArt = 'zeichnung' | 'schaltplan' | 'datenblatt' | 'sonstiges';
/** Zeichnung, Schaltplan oder Datenblatt als Foto oder Bildschirmfoto */
export interface Plan { id: string; titel: string; art: PlanArt; foto: string }
export interface Doku {
  /** Kapitel an (true) oder aus (false); fehlt ein Kapitel, gilt die Voreinstellung */
  kapitel: Record<string, boolean>;
  /** Deckblatt */
  untertitel: string;
  schule: string;
  lehrkraft: string;
  /** Foto auf dem Deckblatt, leer = keins */
  titelbild: string;
  stueckliste: Teil[];
  plaene: Plan[];
  /** Programmcode (zum Beispiel für den Mikrocontroller) */
  code: string;
  bedienung: string;
  /** letzte Abgabe */
  abgegeben: { zeit: string; von: string; datei: string } | null;
  /** Präsentation: Folien aus (volle) oder an (leere), Notizen je Folie */
  praesentation: PraesentationEinstellungen;
}
export interface PraesentationEinstellungen { aus: string[]; an: string[]; notizen: Record<string, string> }
/** Rückmeldung der Lehrkraft an das Team (Konzept 5.9), aus der Klassenübersicht; das Team liest sie nur */
export interface Rueckmeldung {
  id: string;
  zeit: string;
  /** Anmeldename der Lehrkraft */
  von: string;
  /** worauf sie sich bezieht: Anforderung, Arbeitspaket, Meilenstein … oder leer (ganzes Projekt) */
  ziel: string;
  text: string;
}
/** Reflexion je Person (BP 2.3 (10)), getrennt nach Produkt und Prozess; nur die Person selbst ändert sie */
export interface Reflexion { person: string; produkt: string; prozess: string }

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
  backlog: BacklogEintrag[];
  /** Definition of Done des Teams (Stufe Profi) */
  dod: string[];
  karten: Karte[];
  sprints: Sprint[];
  tagebuch: Tagebuch[];
  tests: Test[];
  produkt: Produktbewertung;
  vorlage: VorlageInfo | null;
  doku: Doku;
  reflexionen: Reflexion[];
  rueckmeldungen: Rueckmeldung[];
  /** Forschungsvorhaben (Vorgehen „forschen“): Frage, Versuchsplan, Messreihe, Auswertung; sonst leer */
  forschung: Forschung;
}

export const leererSteckbrief = (): Steckbrief => ({ thema: '', problem: '', ziel: '', fuerWen: '', machbarZeit: '', machbarMaterial: '', machbarKoennen: '', machbarNotiz: '' });
export const leereProduktbewertung = (): Produktbewertung => ({ punkte: {}, text: {}, ideen: [] });
export const leereDoku = (): Doku => ({ kapitel: {}, untertitel: '', schule: '', lehrkraft: '', titelbild: '', stueckliste: [], plaene: [], code: '', bedienung: '', abgegeben: null, praesentation: { aus: [], an: [], notizen: {} } });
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
    backlog: [], dod: [], karten: [], sprints: [], tagebuch: [], tests: [], produkt: leereProduktbewertung(), vorlage: null,
    doku: leereDoku(), reflexionen: [], rueckmeldungen: [], forschung: leereForschung(),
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
/** Kürzel einer Person aus den Anfangsbuchstaben ihres Namens (höchstens zwei); Zusätze in Klammern wie „(Beispiel)“ zählen nicht */
export function kuerzel(m: { name: string }): string {
  const woerter = m.name.replace(/\([^)]*\)?/g, ' ').trim().split(/\s+/).filter(w => /^\p{L}/u.test(w));
  const k = woerter.length > 1 ? woerter[0][0] + woerter[woerter.length - 1][0] : (woerter[0] ?? '').slice(0, 2);
  return (k || '?').toUpperCase();
}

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

/* ───────── Umsetzung ───────── */

/** Spalten des Boards je Stufe: Einstieg drei (wie im Glossar des Bildungsplans), sonst vier */
export function spalten(stufe: Stufe): { id: Spalte; name: string }[] {
  const alle: { id: Spalte; name: string }[] = [{ id: 'zuTun', name: 'Zu tun' }, { id: 'inArbeit', name: 'In Bearbeitung' }, { id: 'pruefen', name: 'Prüfen' }, { id: 'erledigt', name: 'Erledigt' }];
  return stufe === 'einstieg' ? alle.filter(s => s.id !== 'pruefen') : alle;
}
/** Spalte, in der eine Karte angezeigt wird (im Einstieg liegt „Prüfen“ bei „In Bearbeitung“) */
export const anzeigeSpalte = (k: Karte, stufe: Stufe): Spalte => stufe === 'einstieg' && k.spalte === 'pruefen' ? 'inArbeit' : k.spalte;

export const laufenderSprint = (p: Projekt): Sprint | undefined => p.sprints.find(s => s.status === 'laeuft');

/** Fortschritt eines Sprints: erledigte und alle Karten */
export function sprintFortschritt(p: Projekt, sprint: string): { erledigt: number; alle: number } {
  const k = p.karten.filter(x => x.sprint === sprint);
  return { erledigt: k.filter(x => x.spalte === 'erledigt').length, alle: k.length };
}

/** Phasen des Projekts: aus der Vorlage, sonst die vier Phasen nach VDI 2222; im reinen Scrum keine */
export function phasen(p: Projekt): string[] {
  if (p.vorgehen === 'scrum') return [];
  if (p.vorlage?.phasen.length) return p.vorlage.phasen.map(x => x.name);
  if (p.vorgehen === 'forschen') return ['Fragen', 'Planen', 'Messen', 'Auswerten'];
  return ['Planen', 'Konzipieren', 'Entwerfen', 'Ausarbeiten'];
}

/** Länge eines neuen Sprints in Tagen nach der Einstellung; null = frei bzw. bis zum Ende der Phase */
export const sprintTage = (p: Projekt): number | null => p.sprintlaenge === 'fest' ? 14 : null;

export const leererSprint = (id: string): Sprint => ({ id, ziel: '', beginn: '', ende: '', phase: '', status: 'geplant', gezeigt: '', rueckmeldung: '', gut: [], schlecht: [], aendern: [], vertrag: [] });
export const leereKarte = (id: string, titel = ''): Karte => ({ id, titel, spalte: 'zuTun', sprint: '', verantwortlich: [], anforderungen: [], backlog: '', punkte: 0, notiz: '', haken: [], fotos: [], dateien: [], seit: '' });
export const leererEintrag = (art: EintragArt, zeit: string): TagebuchEintrag => ({ zeit, art, gestern: '', heute: '', hindernis: '', text: '', foto: '' });

/** Tagebuch einer Person an einem Tag holen oder anlegen */
export function tagebuchVon(p: Projekt, person: string, datum: string): Tagebuch {
  const id = `${datum}_${person}`;
  let t = p.tagebuch.find(x => x.id === id);
  if (!t) { t = { id, person, datum, eintraege: [] }; p.tagebuch.push(t); }
  return t;
}

/** Test zu einer Anforderung holen oder anlegen */
export function testZu(p: Projekt, anforderung: string): Test {
  let t = p.tests.find(x => x.anforderung === anforderung);
  if (!t) { t = { id: `T-${anforderung}`, anforderung, ist: '', ergebnis: '', belege: [], datum: '', dateien: [], messreihe: null }; p.tests.push(t); }
  return t;
}

/** Alle Bildnamen, auf die das Projekt verweist */
export function bilderImProjekt(p: Projekt): Set<string> {
  const b = new Set<string>();
  for (const k of p.karten) [...k.fotos, ...(k.rechnungen ?? [])].forEach(f => b.add(f));
  for (const t of p.loesung.teilloesungen) if (t.foto) b.add(t.foto);
  for (const f of p.loesung.skizzen ?? []) b.add(f);
  for (const t of p.tests) testFotos(t).forEach(f => b.add(f));
  for (const x of [...p.karten, ...p.tests]) x.dateien.forEach(d => b.add(d.datei));
  for (const t of p.tagebuch) for (const e of t.eintraege) if (e.foto) b.add(e.foto);
  for (const x of p.doku.plaene) if (x.foto) b.add(x.foto);
  if (p.doku.titelbild) b.add(p.doku.titelbild);
  for (const f of p.forschung.aufbau) b.add(f);
  return b;
}

/** Reflexion einer Person holen oder anlegen */
export function reflexionVon(p: Projekt, person: string): Reflexion {
  let r = p.reflexionen.find(x => x.person === person);
  if (!r) { r = { person, produkt: '', prozess: '' }; p.reflexionen.push(r); }
  return r;
}

/** Darf dieses Windows-Konto die Reflexion der Person ändern? Nur die Person selbst; ohne eingetragenes Konto jeder */
export function reflexionAenderbar(person: { konto: string } | undefined, konto: string): boolean {
  if (!person) return false;
  return !person.konto || person.konto.toLowerCase() === konto.toLowerCase();
}

/** Aufgaben einer Person als Liste (Komma oder Semikolon getrennt), ohne Doppelte */
export function aufgabenListe(aufgabe: string): string[] {
  const aus: string[] = [];
  for (const t of aufgabe.split(/[,;]/).map(x => x.trim()).filter(Boolean)) if (!aus.some(a => a.toLowerCase() === t.toLowerCase())) aus.push(t);
  return aus;
}

/** Eine Aufgabe dazu oder (schon da) weg; Ergebnis wieder als Text. Mehrere durch Komma getippt: alle fehlenden dazu. */
export function aufgabeUmschalten(aufgabe: string, t: string): string {
  const l = aufgabenListe(aufgabe); const neu = aufgabenListe(t.replace(/\s+/g, ' '));
  if (neu.length !== 1) return [...l, ...neu.filter(n => !l.some(a => a.toLowerCase() === n.toLowerCase()))].join(', ');
  const w = neu[0];
  const i = l.findIndex(a => a.toLowerCase() === w.toLowerCase());
  return (i >= 0 ? l.filter((_, j) => j !== i) : [...l, w]).join(', ');
}
