/**
 * Projektordner (Konzept 6.1): Das Projekt wird in kleine Dateien zerlegt, je Anforderung, Arbeitspaket, Sprint und
 * Tagebuchtag eine. So schreiben zwei PCs im Team später (Etappe 3) selten dieselbe Datei.
 *
 *   projekt.pw                    Steckbrief, Team, Rollen, Vorgehen, Termine, Teamvertrag
 *   anforderungen/A-001.json      je Anforderung eine Datei
 *   loesung/funktionen.json, morph.json, bewertung.json
 *   backlog/B-001.json, karten/K-001.json, sprints/S-1.json, tagebuch/2026-12-07_P-01.json
 *   tests/T-A-001.json, pruefen/produkt.json, anhaenge/<Prüfsumme>.jpg (Fotos, Binärdateien)
 *   doku/doku.json (Kapitel, Deckblatt, Stückliste, Pläne, Code, Bedienungsanleitung), reflexion/P-01.json (je Person)
 *   forschung/frage.json, plan.json, messreihe.json, auswertung.json (nur im Forschungsvorhaben)
 *
 * Jede Datei trägt `fassung` (zählt bei jeder Änderung hoch), `geaendertVon` (Windows-Anmeldename) und `geaendertAm`.
 * Beim Speichern wird nur geschrieben, was sich geändert hat (`schreibplan`). Rein und ohne Oberfläche, damit testbar;
 * das Schreiben selbst (temporäre Datei, dann umbenennen) macht `src/speicher.ts`.
 */
import { forschungDateien, forschungLesen } from './forschung';
import { messreiheDatei, messreiheLesen } from './messreihe';
import { SCHRITTE, STUFEN, VORGEHEN, type Stufe, type Vorgehen } from './schritte';
import { werkdateinameOk, type Werkdatei } from './werkdateien';
import {
  DATEIFORMAT, testFotos, leereDoku, leereLoesung, leererSteckbrief, PUNKTE, PUNKTE_AUS_GROESSE,
  leereKarte, leererSprint, leererVersuch, leereProduktbewertung, PRODUKTKRITERIEN,
  type Anforderung, type BacklogEintrag, type Einhaltung, type Ergebnis, type Haken, type Karte, type Kriterium, type Machbar, type Spaltenwechsel, type Spalte,
  type Rueckmeldung, type Notiz, type Person, type Produktbewertung, type Projekt, type Sprint, type Steckbrief, type Tagebuch, type Termin,
  type TerminArt, type Test, type TestBeleg, type Variante, type Doku, type PlanArt, type Reflexion, type HeftVerweise, type Versuch,
} from './modell';

export const EINSTIEG = 'projekt.pw';
/** Unterordner, die ProjektWerk verwaltet (nur hier wird beim Speichern auch gelöscht) */
export const UNTERORDNER = ['anforderungen', 'loesung', 'backlog', 'karten', 'sprints', 'tagebuch', 'tests', 'pruefen', 'doku', 'reflexion', 'rueckmeldung', 'forschung'] as const;
/** Ordner der Fotos; Fotos werden nie gelöscht, nur dazugeschrieben */
export const ANHAENGE = 'anhaenge';
const META = ['fassung', 'geaendertVon', 'geaendertAm'] as const;

export type Dateien = Record<string, string>;
export interface Meta { fassung: number; geaendertVon: string; geaendertAm: string }

/* ───────── Hilfen ───────── */

/** JSON mit sortierten Schlüsseln, damit „gleicher Inhalt“ immer gleicher Text ist */
export function stabil(v: unknown): string {
  return JSON.stringify(v, (_k, x) => x && typeof x === 'object' && !Array.isArray(x)
    ? Object.fromEntries(Object.keys(x).sort().map(k => [k, (x as Record<string, unknown>)[k]])) : x);
}
const ohneMeta = (o: Record<string, unknown>) => { const k = { ...o }; for (const m of META) delete k[m]; return k; };
const sicherDateiname = (s: string) => s.replace(/[^A-Za-z0-9._-]+/g, '_').slice(0, 60) || 'ohne-namen';

/* ───────── Projekt → Dateien ───────── */

/** Inhalt jeder Datei ohne Metadaten; Pfade mit „/“ */
export function projektZuInhalten(p: Projekt): Record<string, Record<string, unknown>> {
  const d: Record<string, Record<string, unknown>> = {};
  d[EINSTIEG] = {
    format: 'projektwerk', dateiformat: DATEIFORMAT, id: p.id, name: p.name, stufe: p.stufe, vorgehen: p.vorgehen,
    sprintlaenge: p.sprintlaenge, steckbrief: p.steckbrief, team: p.team, teamvertrag: p.teamvertrag, termine: p.termine,
    dod: p.dod, vorlage: p.vorlage,
  };
  p.anforderungen.forEach((a, pos) => { d[`anforderungen/${sicherDateiname(a.id)}.json`] = { ...a, pos }; });
  const l = p.loesung;
  d['loesung/funktionen.json'] = { gesamtfunktion: l.gesamtfunktion, funktionen: l.funktionen };
  d['loesung/morph.json'] = { teilloesungen: l.teilloesungen, varianten: l.varianten };
  d['loesung/bewertung.json'] = { kriterien: l.kriterien, punkte: l.punkte, gewichteGesperrt: !!l.gewichteGesperrt, kriterienGesperrt: !!l.kriterienGesperrt, gewaehlt: l.gewaehlt, begruendung: l.begruendung, ...(l.skizzen?.length ? { skizzen: l.skizzen } : {}) };
  p.backlog.forEach((b, pos) => { d[`backlog/${sicherDateiname(b.id)}.json`] = { ...b, pos }; });
  p.karten.forEach((k, pos) => { d[`karten/${sicherDateiname(k.id)}.json`] = { ...k, ...(k.versuch ? { versuch: { ...k.versuch, messreihe: k.versuch.messreihe ? messreiheDatei(k.versuch.messreihe) : null } } : {}), pos }; });
  for (const s of p.sprints) d[`sprints/${sicherDateiname(s.id)}.json`] = { ...s, pos: Number(/\d+/.exec(s.id)?.[0] ?? 0) };
  for (const t of p.tagebuch) d[`tagebuch/${sicherDateiname(t.id)}.json`] = { ...t };
  // `beleg` und `fotos` zusätzlich im alten Format, damit ältere Versionen an anderen PCs nichts verlieren
  for (const t of p.tests) d[`tests/${sicherDateiname(t.id)}.json`] = { ...t, beleg: t.belege.map(b => b.text).filter(Boolean).join('\n'), fotos: testFotos(t), messreihe: t.messreihe ? messreiheDatei(t.messreihe) : null };
  const pr = p.produkt;
  if (Object.keys(pr.punkte).length || Object.keys(pr.text).length || pr.ideen.length) d['pruefen/produkt.json'] = { ...pr };
  if (stabil(p.doku) !== stabil(leereDoku())) d['doku/doku.json'] = { ...p.doku };
  for (const r of p.reflexionen) if (r.produkt || r.prozess) d[`reflexion/${sicherDateiname(r.person)}.json`] = { ...r };
  for (const r of p.rueckmeldungen) d[`rueckmeldung/${sicherDateiname(r.id)}.json`] = { ...r };
  Object.assign(d, forschungDateien(p.forschung));
  return d;
}

const text = (o: unknown) => JSON.stringify(o, null, 2) + '\n';

/**
 * Was beim Speichern zu tun ist: Dateien, deren Inhalt sich geändert hat (mit hochgezählter Fassung und neuem
 * „geändert von/am“), und Dateien, die es nicht mehr gibt. `alt` ist der Stand nach dem letzten Speichern oder Öffnen.
 * `dateien` ist der neue vollständige Stand (für den nächsten Vergleich).
 */
export function schreibplan(p: Projekt, alt: Dateien, wer: string, jetzt: string): { schreiben: Dateien; loeschen: string[]; dateien: Dateien } {
  const neu = projektZuInhalten(p);
  const schreiben: Dateien = {}; const dateien: Dateien = {};
  for (const [pfad, inhalt] of Object.entries(neu)) {
    let vorher: Record<string, unknown> | null = null;
    if (alt[pfad] !== undefined) { try { vorher = JSON.parse(alt[pfad]); } catch { vorher = null; } }
    if (vorher && stabil(ohneMeta(vorher)) === stabil(inhalt)) { dateien[pfad] = alt[pfad]; continue; }
    const fassung = (vorher && typeof vorher.fassung === 'number' ? vorher.fassung : 0) + 1;
    dateien[pfad] = schreiben[pfad] = text({ ...inhalt, fassung, geaendertVon: wer, geaendertAm: jetzt });
  }
  const loeschen = Object.keys(alt).filter(pf => !(pf in neu) && UNTERORDNER.some(u => pf.startsWith(u + '/')));
  return { schreiben, loeschen, dateien };
}

/* ───────── Dateien → Projekt (robust: Unbrauchbares fällt weg und wird gemeldet) ───────── */

const s = (v: unknown, max = 2000): string => typeof v === 'string' ? v.slice(0, max) : typeof v === 'number' ? String(v) : '';
const n = (v: unknown, std = 0): number => typeof v === 'number' && Number.isFinite(v) ? v : std;
const eins = <T extends string>(v: unknown, erlaubt: readonly T[], std: T): T => (erlaubt as readonly unknown[]).includes(v) ? v as T : std;

/** Versuch am Arbeitspaket aus der Datei */
export function versuchLesen(v: unknown): Versuch {
  const o = obj(v);
  return {
    ...leererVersuch(eins(o.art, ['nawi', 'technik'] as const, 'nawi'), s(o.frage, 300)),
    vermutung: s(o.vermutung, 600), kriterium: s(o.kriterium, 300), aendern: s(o.aendern, 200), messen: s(o.messen, 200), gleich: s(o.gleich, 300),
    messreihe: messreiheLesen(o.messreihe), auswertung: s(o.auswertung, 2000), urteil: eins(o.urteil, ['', 'bestaetigt', 'widerlegt', 'unklar'] as const, ''),
    entscheidung: s(o.entscheidung, 600), ...(s(o.heft) ? { heft: s(o.heft, 120) } : {}),
  };
}
const liste = (v: unknown): unknown[] => Array.isArray(v) ? v : [];
const obj = (v: unknown): Record<string, unknown> => v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {};
const MACHBAR: readonly Machbar[] = ['', 'ja', 'unsicher', 'nein'];
const TERMINARTEN: readonly TerminArt[] = ['beginn', 'phase', 'meilenstein', 'abgabe'];

function steckbriefLesen(v: unknown): Steckbrief {
  const o = obj(v); const l = leererSteckbrief();
  return {
    thema: s(o.thema, 200) || l.thema, problem: s(o.problem), ziel: s(o.ziel, 500), fuerWen: s(o.fuerWen, 300),
    machbarZeit: eins(o.machbarZeit, MACHBAR, ''), machbarMaterial: eins(o.machbarMaterial, MACHBAR, ''),
    machbarKoennen: eins(o.machbarKoennen, MACHBAR, ''), machbarNotiz: s(o.machbarNotiz),
  };
}
const personLesen = (v: unknown): Person | null => {
  const o = obj(v); const id = s(o.id, 40); if (!id) return null;
  return { id, name: s(o.name, 80), klasse: s(o.klasse, 20), konto: s(o.konto, 80), rolle: eins(o.rolle, ['scrumMaster', 'mitglied'] as const, 'mitglied'), aufgabe: s(o.aufgabe, 200), staerken: s(o.staerken, 200) };
};
const terminLesen = (v: unknown): Termin | null => {
  const o = obj(v); const id = s(o.id, 40); if (!id) return null;
  const datum = /^\d{4}-\d{2}-\d{2}$/.test(s(o.datum)) ? s(o.datum) : '';
  const fg = obj(o.freigegeben);
  return {
    id, titel: s(o.titel, 120), datum, art: eins(o.art, TERMINARTEN, 'meilenstein'), ...(o.gesperrt === true ? { gesperrt: true } : {}),
    ...(s(o.pruefung) ? { pruefung: s(o.pruefung, 30) } : {}), ...(o.freigabe === true ? { freigabe: true } : {}),
    ...(s(o.heft) ? { heft: s(o.heft, 120) } : {}),
    ...(s(fg.am) ? { freigegeben: { von: s(fg.von, 80), am: s(fg.am, 40) } } : {}),
  };
};
const istFoto = (x: unknown): x is string => typeof x === 'string' && /^[0-9a-f]{8,64}\.jpg$/.test(x);
const fotos = (v: unknown, max = 40): string[] => [...new Set(liste(v).filter(istFoto))].slice(0, max);
const anforderungLesen = (o: Record<string, unknown>): Anforderung | null => {
  const id = s(o.id, 40); if (!id) return null;
  return { id, text: s(o.text, 500), art: eins(o.art, ['F', 'W'] as const, 'F'), wert: s(o.wert, 80), einheit: s(o.einheit, 30), pruefkriterium: s(o.pruefkriterium, 500), quelle: s(o.quelle, 120), aenderung: s(o.aenderung, 300), ...(o.gesperrt === true ? { gesperrt: true } : {}) };
};

export interface Gelesen { projekt: Projekt; warnungen: string[] }

/**
 * Projekt aus den Dateien eines Ordners oder Pakets. Wirft mit verständlichem Text, wenn `projekt.pw` fehlt oder
 * kein ProjektWerk-Projekt ist; einzelne kaputte Dateien fallen weg und stehen in `warnungen`.
 */
export function dateienZuProjekt(d: Dateien): Gelesen {
  const warnungen: string[] = [];
  const json = (pfad: string): Record<string, unknown> | null => {
    if (d[pfad] === undefined) return null;
    try { return obj(JSON.parse(d[pfad])); } catch { warnungen.push(`${pfad} ist beschädigt und wurde übersprungen.`); return null; }
  };
  const kopf = json(EINSTIEG);
  if (!kopf || kopf.format !== 'projektwerk') throw new Error('Das ist kein ProjektWerk-Projekt: projekt.pw fehlt oder ist beschädigt.');
  if (n(kopf.dateiformat, 1) > DATEIFORMAT) throw new Error('Dieses Projekt stammt aus einer neueren ProjektWerk-Version. Bitte ProjektWerk aktualisieren.');

  const imOrdner = (u: string) => Object.keys(d).filter(p => p.startsWith(u + '/') && p.endsWith('.json')).sort();
  const sortiert = <T>(u: string, lesen: (o: Record<string, unknown>) => T | null): T[] => imOrdner(u)
    .map(p => ({ o: json(p), p })).filter(x => x.o)
    .map(x => ({ e: lesen(x.o!), pos: n(x.o!.pos, 1e9), p: x.p }))
    .filter(x => { if (!x.e) warnungen.push(`${x.p} ist unvollständig und wurde übersprungen.`); return !!x.e; })
    .sort((a, b) => a.pos - b.pos).map(x => x.e!);

  const fu = json('loesung/funktionen.json') || {}; const mo = json('loesung/morph.json') || {}; const be = json('loesung/bewertung.json') || {};
  const funktionen = liste(fu.funktionen).map(obj).filter(f => s(f.id)).map(f => ({ id: s(f.id, 40), text: s(f.text, 200) }));
  const teilloesungen = liste(mo.teilloesungen).map(obj).filter(t => s(t.id) && s(t.funktion)).map(t => ({ id: s(t.id, 40), funktion: s(t.funktion, 40), text: s(t.text, 200), ...(istFoto(t.foto) ? { foto: t.foto } : {}) }));
  const varianten: Variante[] = liste(mo.varianten).map(obj).filter(v => s(v.id)).map(v => ({
    id: s(v.id, 40), name: s(v.name, 80),
    wahl: Object.fromEntries(Object.entries(obj(v.wahl)).filter(([, t]) => typeof t === 'string').map(([f, t]) => [f, t as string])),
  }));
  const kriterien: Kriterium[] = liste(be.kriterien).map(obj).filter(k => s(k.id)).map(k => ({ id: s(k.id, 40), text: s(k.text, 200), gewicht: n(k.gewicht), ...(s(k.anforderung) ? { anforderung: s(k.anforderung, 40) } : {}) }));
  const punkte: Record<string, Record<string, number>> = {};
  for (const [v, ps] of Object.entries(obj(be.punkte))) {
    punkte[v] = {};
    for (const [k, w] of Object.entries(obj(ps))) if (typeof w === 'number' && w >= 0 && w <= 4) punkte[v][k] = Math.round(w);
  }
  const loesung = { ...leereLoesung(), gesamtfunktion: s(fu.gesamtfunktion, 200), funktionen, teilloesungen, varianten, kriterien, punkte,
    ...(be.gewichteGesperrt === true ? { gewichteGesperrt: true } : {}),
    ...(be.kriterienGesperrt === true ? { kriterienGesperrt: true } : {}),
    gewaehlt: varianten.some(v => v.id === be.gewaehlt) ? s(be.gewaehlt) : null, begruendung: s(be.begruendung),
    ...(fotos(be.skizzen).length ? { skizzen: fotos(be.skizzen, 12) } : {}) };

  const werkdateien = (v: unknown): Werkdatei[] => liste(v).map(obj).filter(x => werkdateinameOk(s(x.datei, 120))).map(x => ({ datei: s(x.datei, 120), am: s(x.am, 40), von: s(x.von, 80) }));
  const ids = (v: unknown) => liste(v).map(x => s(x, 40)).filter(Boolean);
  /** Story Points; ältere Dateien haben `groesse` S/M/L */
  const schaetzung = (x: Record<string, unknown>) => { const n = Number(x.punkte); return (PUNKTE as readonly number[]).includes(n) ? n : PUNKTE_AUS_GROESSE[s(x.groesse)] ?? 0; };
  const SPALTEN = ['zuTun', 'inArbeit', 'pruefen', 'erledigt'] as const;
  const verlauf = (v: unknown): Spaltenwechsel[] => liste(v).map(obj).filter(x => /^\d{4}-\d{2}-\d{2}$/.test(s(x.am, 10)) && (SPALTEN as readonly unknown[]).includes(x.nach))
    .slice(-200).map(x => ({ am: s(x.am, 10), nach: x.nach as Spalte, ...(s(x.wer) ? { wer: s(x.wer, 40) } : {}) }));
  const notizen = (v: unknown): Notiz[] => liste(v).map(obj).filter(x => s(x.id)).map(x => ({ id: s(x.id, 40), text: s(x.text, 500), ...(s(x.karte) ? { karte: s(x.karte, 40) } : {}) }));
  const backlog = sortiert<BacklogEintrag>('backlog', o => s(o.id) ? { id: s(o.id, 40), text: s(o.text, 500), anforderungen: ids(o.anforderungen), punkte: schaetzung(o),
    ...(o.versuch && typeof o.versuch === 'object' ? { versuch: versuchLesen(o.versuch) } : {}), ...(s(o.phase) ? { phase: s(o.phase, 80) } : {}), ...(s(o.heft) ? { heft: s(o.heft, 120) } : {}) } : null);
  const karten = sortiert<Karte>('karten', o => s(o.id) ? {
    ...leereKarte(s(o.id, 40), s(o.titel, 200)), spalte: eins(o.spalte, SPALTEN, 'zuTun'),
    sprint: s(o.sprint, 40), verantwortlich: ids(o.verantwortlich), anforderungen: ids(o.anforderungen), backlog: s(o.backlog, 40),
    punkte: schaetzung(o), notiz: s(o.notiz), haken: liste(o.haken).map(obj).map((h): Haken => ({ text: s(h.text, 200), ok: h.ok === true })).filter(h => h.text),
    fotos: liste(o.fotos).map(x => s(x, 80)).filter(f => /^[0-9a-f]{8,64}\.jpg$/.test(f)), dateien: werkdateien(o.dateien), seit: s(o.seit, 10),
    ...(fotos(o.rechnungen).length ? { rechnungen: fotos(o.rechnungen) } : {}),
    ...(verlauf(o.verlauf).length ? { verlauf: verlauf(o.verlauf) } : {}),
    ...(o.versuch && typeof o.versuch === 'object' ? { versuch: versuchLesen(o.versuch) } : {}),
    ...(s(o.phase) ? { phase: s(o.phase, 80) } : {}), ...(s(o.heft) ? { heft: s(o.heft, 120) } : {}),
  } : null);
  const EINH: readonly Einhaltung[] = ['', 'ja', 'teilweise', 'nein'];
  const sprints = sortiert<Sprint>('sprints', o => s(o.id) ? {
    ...leererSprint(s(o.id, 40)), ziel: s(o.ziel, 300), beginn: s(o.beginn, 10), ende: s(o.ende, 10), phase: s(o.phase, 80),
    status: eins(o.status, ['geplant', 'laeuft', 'fertig'] as const, 'geplant'), gezeigt: s(o.gezeigt), rueckmeldung: s(o.rueckmeldung),
    gut: notizen(o.gut), schlecht: notizen(o.schlecht), aendern: notizen(o.aendern), vertrag: liste(o.vertrag).map(v => eins(v, EINH, '')),
    ...(o.abschluss && typeof o.abschluss === 'object' ? { abschluss: { am: s(obj(o.abschluss).am, 10), karten: ids(obj(o.abschluss).karten), offen: ids(obj(o.abschluss).offen) } } : {}),
  } : null);
  const tagebuch = sortiert<Tagebuch>('tagebuch', o => s(o.id) && s(o.person) ? {
    id: s(o.id, 60), person: s(o.person, 40), datum: s(o.datum, 10),
    eintraege: liste(o.eintraege).map(obj).map(e => ({
      zeit: s(e.zeit, 30), art: eins(e.art, ['standup', 'abschluss'] as const, 'abschluss'),
      gestern: s(e.gestern), heute: s(e.heute), hindernis: s(e.hindernis), text: s(e.text), foto: s(e.foto, 80),
    })),
  } : null);
  const ERG: readonly Ergebnis[] = ['', 'erfuellt', 'teilweise', 'nicht'];
  const fotoOk = (f: string) => /^[0-9a-f]{8,64}\.jpg$/.test(f);
  /** Belege; ältere Dateien haben ein Textfeld `beleg` und eine Liste `fotos`: daraus je ein Beleg */
  const testBelege = (o: Record<string, unknown>): TestBeleg[] => {
    if (Array.isArray(o.belege)) return liste(o.belege).map(obj).map((x, i) => ({ id: s(x.id, 20) || `B${i + 1}`, text: s(x.text, 1000), foto: fotoOk(s(x.foto, 80)) ? s(x.foto, 80) : '' }))
      .filter(x => x.text || x.foto).slice(0, 50);
    const alt = [...(s(o.beleg) ? [{ text: s(o.beleg, 1000), foto: '' }] : []), ...liste(o.fotos).map(x => s(x, 80)).filter(fotoOk).map(foto => ({ text: '', foto }))];
    return alt.map((x, i) => ({ id: `B${i + 1}`, ...x }));
  };
  const tests = sortiert<Test>('tests', o => s(o.id) && s(o.anforderung) ? {
    id: s(o.id, 60), anforderung: s(o.anforderung, 40), ist: s(o.ist, 200), ergebnis: eins(o.ergebnis, ERG, ''), belege: testBelege(o),
    datum: s(o.datum, 10), dateien: werkdateien(o.dateien),
    messreihe: messreiheLesen(o.messreihe),
  } : null);
  const pr = json('pruefen/produkt.json') || {};
  const produkt: Produktbewertung = leereProduktbewertung();
  for (const k of PRODUKTKRITERIEN) {
    const w = obj(pr.punkte)[k.id]; if (typeof w === 'number' && w >= 0 && w <= 4) produkt.punkte[k.id] = Math.round(w);
    const t = s(obj(pr.text)[k.id]); if (t) produkt.text[k.id] = t;
  }
  produkt.ideen = notizen(pr.ideen);

  const dk = json('doku/doku.json') || {};
  const PLANARTEN: readonly PlanArt[] = ['zeichnung', 'schaltplan', 'datenblatt', 'sonstiges'];
  const ab = obj(dk.abgegeben);
  const doku: Doku = {
    ...leereDoku(),
    kapitel: Object.fromEntries(Object.entries(obj(dk.kapitel)).filter(([, v]) => typeof v === 'boolean').map(([k, v]) => [k.slice(0, 40), v as boolean])),
    untertitel: s(dk.untertitel, 200), schule: s(dk.schule, 200), lehrkraft: s(dk.lehrkraft, 120), titelbild: /^[0-9a-f]{8,64}\.jpg$/.test(s(dk.titelbild, 80)) ? s(dk.titelbild, 80) : '',
    stueckliste: liste(dk.stueckliste).map(obj).filter(t => s(t.id)).map(t => ({ id: s(t.id, 40), benennung: s(t.benennung, 200), anzahl: s(t.anzahl, 20), material: s(t.material, 120), quelle: s(t.quelle, 120), kosten: s(t.kosten, 20), ...(s(t.warum) ? { warum: s(t.warum, 300) } : {}), ...(s(t.datei) ? { datei: s(t.datei, 120) } : {}) })),
    plaene: liste(dk.plaene).map(obj).filter(x => s(x.id)).map(x => ({ id: s(x.id, 40), titel: s(x.titel, 200), art: eins(x.art, PLANARTEN, 'zeichnung'), foto: /^[0-9a-f]{8,64}\.jpg$/.test(s(x.foto, 80)) ? s(x.foto, 80) : '' })),
    code: s(dk.code, 60000), bedienung: s(dk.bedienung, 20000),
    abgegeben: s(ab.zeit) ? { zeit: s(ab.zeit, 40), von: s(ab.von, 80), datei: s(ab.datei, 200) } : null,
    praesentation: (() => {
      const pr = obj(dk.praesentation); const ids = (v: unknown) => [...new Set(liste(v).map(x => s(x, 40)).filter(Boolean))].slice(0, 100);
      const notizen: Record<string, string> = {};
      for (const [k, v] of Object.entries(obj(pr.notizen)).slice(0, 100)) { const t = s(v, 2000); if (t && /^[a-z0-9-]{1,40}$/.test(k)) notizen[k] = t; }
      return { aus: ids(pr.aus), an: ids(pr.an), notizen };
    })(),
  };
  const reflexionen: Reflexion[] = imOrdner('reflexion').map(p => json(p)).filter((o): o is Record<string, unknown> => !!o && !!s(o.person))
    .map(o => ({ person: s(o.person, 40), produkt: s(o.produkt, 5000), prozess: s(o.prozess, 5000) }));
  const rueckmeldungen: Rueckmeldung[] = imOrdner('rueckmeldung').map(p => json(p)).filter((o): o is Record<string, unknown> => !!o && !!s(o.id) && !!s(o.text))
    .map(o => ({ id: s(o.id, 40), zeit: s(o.zeit, 40), von: s(o.von, 80), ziel: s(o.ziel, 40), text: s(o.text, 5000) }))
    .sort((a, b) => a.zeit.localeCompare(b.zeit));

  const vorlage = obj(kopf.vorlage);
  const projekt: Projekt = {
    id: s(kopf.id, 40) || 'ohne-id',
    name: s(kopf.name, 60) || 'Projekt ohne Namen',
    stufe: eins<Stufe>(kopf.stufe, STUFEN.map(x => x.id), 'einstieg'),
    vorgehen: eins<Vorgehen>(kopf.vorgehen, VORGEHEN.map(x => x.id), 'kombiniert'),
    sprintlaenge: eins(kopf.sprintlaenge, ['fest', 'phase', 'frei'] as const, 'fest'),
    steckbrief: steckbriefLesen(kopf.steckbrief),
    team: liste(kopf.team).map(personLesen).filter((x): x is Person => !!x),
    teamvertrag: liste(kopf.teamvertrag).map(x => s(x, 300)).filter(Boolean),
    termine: liste(kopf.termine).map(terminLesen).filter((x): x is Termin => !!x),
    anforderungen: sortiert('anforderungen', anforderungLesen),
    loesung, backlog, dod: liste(kopf.dod).map(x => s(x, 200)).filter(Boolean), karten, sprints, tagebuch, tests, produkt,
    vorlage: s(vorlage.id) ? {
      id: s(vorlage.id, 40), name: s(vorlage.name, 120), auftrag: s(vorlage.auftrag),
      phasen: liste(vorlage.phasen).map(obj).map(ph => ({ name: s(ph.name, 80), wochen: n(ph.wochen, 1), ...(s(ph.heft).trim() ? { heft: s(ph.heft, 120).trim() } : {}) })).filter(ph => ph.name),
      ...(Array.isArray(vorlage.pflichtkapitel) ? { pflichtkapitel: liste(vorlage.pflichtkapitel).map(x => s(x, 40)).filter(Boolean) } : {}),
      ...(vorlage.abgabeSperre === true ? { abgabeSperre: true } : {}),
      ...(Array.isArray(vorlage.pruefungenAus) ? { pruefungenAus: liste(vorlage.pruefungenAus).map(x => s(x, 40)).filter(Boolean) } : {}),
      ...(Array.isArray(vorlage.fertigWenn) ? { fertigWenn: liste(vorlage.fertigWenn).map(x => s(x, 300)).filter(Boolean) } : {}),
      ...(s(vorlage.klasse) ? { klasse: s(vorlage.klasse, 60) } : {}),
      ...(heftLesen(vorlage.heft) ? { heft: heftLesen(vorlage.heft)! } : {}),
      ...(vorlage.skizzePflicht === true ? { skizzePflicht: true } : {}),
      ...(Array.isArray(vorlage.vorgegeben) ? { vorgegeben: liste(vorlage.vorgegeben).map(x => s(x, 500)).filter(Boolean) } : {}),
    } : null,
    doku, reflexionen, rueckmeldungen, forschung: forschungLesen(json),
  };
  return { projekt, warnungen };
}

/** Verweise ins Arbeitsheft (Vorlage); null, wenn keine */
export function heftLesen(v: unknown): HeftVerweise | null {
  const o = obj(v); const schritte: HeftVerweise['schritte'] = {};
  for (const x of SCHRITTE) { const t = s(obj(o.schritte)[x.id], 120).trim(); if (t) schritte[x.id] = t; }
  const titel = s(o.titel, 120).trim();
  return titel || Object.keys(schritte).length ? { titel, schritte } : null;
}

/** Meta einer Datei (für Verlauf und spätere Konfliktprüfung); null, wenn unlesbar */
export function metaLesen(textInhalt: string): Meta | null {
  try {
    const o = obj(JSON.parse(textInhalt));
    return { fassung: n(o.fassung), geaendertVon: s(o.geaendertVon, 80), geaendertAm: s(o.geaendertAm, 40) };
  } catch { return null; }
}

/** Ordnername für ein neues Projekt aus seinem Namen: „Solarfahrzeug Team Blau“ → „Solarfahrzeug_Team_Blau“ */
export const ordnerName = (name: string): string => name.trim().replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '_').slice(0, 60) || 'Projekt';
