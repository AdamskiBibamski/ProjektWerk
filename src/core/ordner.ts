/**
 * Projektordner (Konzept 6.1): Das Projekt wird in kleine Dateien zerlegt, je Anforderung, Arbeitspaket, Sprint und
 * Tagebuchtag eine. So schreiben zwei PCs im Team später (Etappe 3) selten dieselbe Datei.
 *
 *   projekt.pw                    Steckbrief, Team, Rollen, Vorgehen, Termine, Teamvertrag
 *   anforderungen/A-001.json      je Anforderung eine Datei
 *   loesung/funktionen.json, morph.json, bewertung.json
 *   karten/K-001.json, sprints/S-1.json, tagebuch/2026-12-07_lena.json
 *
 * Jede Datei trägt `fassung` (zählt bei jeder Änderung hoch), `geaendertVon` (Windows-Anmeldename) und `geaendertAm`.
 * Beim Speichern wird nur geschrieben, was sich geändert hat (`schreibplan`). Rein und ohne Oberfläche, damit testbar;
 * das Schreiben selbst (temporäre Datei, dann umbenennen) macht `src/speicher.ts`.
 */
import { STUFEN, VORGEHEN, type Stufe, type Vorgehen } from './schritte';
import {
  DATEIFORMAT, leereLoesung, leererSteckbrief,
  type Anforderung, type Karte, type Kriterium, type Machbar, type Person, type Projekt, type Sprint, type Steckbrief,
  type Tagebuch, type Termin, type TerminArt, type Variante,
} from './modell';

export const EINSTIEG = 'projekt.pw';
/** Unterordner, die ProjektWerk verwaltet (nur hier wird beim Speichern auch gelöscht) */
export const UNTERORDNER = ['anforderungen', 'loesung', 'karten', 'sprints', 'tagebuch'] as const;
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
    vorlage: p.vorlage,
  };
  p.anforderungen.forEach((a, pos) => { d[`anforderungen/${sicherDateiname(a.id)}.json`] = { ...a, pos }; });
  const l = p.loesung;
  d['loesung/funktionen.json'] = { gesamtfunktion: l.gesamtfunktion, funktionen: l.funktionen };
  d['loesung/morph.json'] = { teilloesungen: l.teilloesungen, varianten: l.varianten };
  d['loesung/bewertung.json'] = { kriterien: l.kriterien, punkte: l.punkte, gewichteGesperrt: !!l.gewichteGesperrt, gewaehlt: l.gewaehlt, begruendung: l.begruendung };
  p.karten.forEach((k, pos) => { d[`karten/${sicherDateiname(k.id)}.json`] = { ...k, pos }; });
  for (const s of p.sprints) d[`sprints/${sicherDateiname(s.id)}.json`] = { ...s };
  for (const t of p.tagebuch) d[`tagebuch/${sicherDateiname(t.datum + '_' + t.konto)}.json`] = { ...t };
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
  return { id, name: s(o.name, 80), klasse: s(o.klasse, 20), konto: s(o.konto, 80), rolle: eins(o.rolle, ['scrumMaster', 'mitglied'] as const, 'mitglied'), aufgabe: s(o.aufgabe, 80), staerken: s(o.staerken, 200) };
};
const terminLesen = (v: unknown): Termin | null => {
  const o = obj(v); const id = s(o.id, 40); if (!id) return null;
  const datum = /^\d{4}-\d{2}-\d{2}$/.test(s(o.datum)) ? s(o.datum) : '';
  return { id, titel: s(o.titel, 120), datum, art: eins(o.art, TERMINARTEN, 'meilenstein'), ...(o.gesperrt === true ? { gesperrt: true } : {}) };
};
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
  const teilloesungen = liste(mo.teilloesungen).map(obj).filter(t => s(t.id) && s(t.funktion)).map(t => ({ id: s(t.id, 40), funktion: s(t.funktion, 40), text: s(t.text, 200) }));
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
    gewaehlt: varianten.some(v => v.id === be.gewaehlt) ? s(be.gewaehlt) : null, begruendung: s(be.begruendung) };

  const karten = sortiert<Karte>('karten', o => s(o.id) ? {
    id: s(o.id, 40), titel: s(o.titel, 200), spalte: eins(o.spalte, ['zuTun', 'inArbeit', 'pruefen', 'erledigt'] as const, 'zuTun'),
    sprint: s(o.sprint, 40), verantwortlich: liste(o.verantwortlich).map(x => s(x, 40)).filter(Boolean), anforderungen: liste(o.anforderungen).map(x => s(x, 40)).filter(Boolean),
  } : null);
  const sprints = sortiert<Sprint>('sprints', o => s(o.id) ? { id: s(o.id, 40), ziel: s(o.ziel, 300), beginn: s(o.beginn, 10), ende: s(o.ende, 10), phase: s(o.phase, 40) } : null);
  const tagebuch = sortiert<Tagebuch>('tagebuch', o => s(o.id) ? {
    id: s(o.id, 40), konto: s(o.konto, 80), datum: s(o.datum, 10),
    eintraege: liste(o.eintraege).map(obj).map(e => ({ zeit: s(e.zeit, 30), text: s(e.text) })),
  } : null);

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
    loesung, karten, sprints, tagebuch,
    vorlage: s(vorlage.id) ? {
      id: s(vorlage.id, 40), name: s(vorlage.name, 120), auftrag: s(vorlage.auftrag),
      phasen: liste(vorlage.phasen).map(obj).map(ph => ({ name: s(ph.name, 80), wochen: n(ph.wochen, 1) })).filter(ph => ph.name),
    } : null,
  };
  return { projekt, warnungen };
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
