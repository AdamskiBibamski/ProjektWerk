/**
 * Abgleich im Team (Konzept 1.3, Variante B): Mehrere PCs arbeiten im selben Projektordner. Jede Datei wird mit drei
 * Ständen verglichen:
 *
 *   Basis   so lag die Datei auf dem Laufwerk, als dieser PC sie zuletzt gelesen oder geschrieben hat
 *   Mein    der Stand im Speicher dieses PCs (vielleicht noch nicht gespeichert)
 *   Platte  so liegt die Datei jetzt auf dem Laufwerk (vielleicht hat sie jemand anders geändert)
 *
 * Hat nur einer der beiden etwas geändert, gilt seine Fassung. Haben beide geändert, wird Feld für Feld und bei
 * Listen mit Kennungen (Team, Termine, Funktionen …) Eintrag für Eintrag zusammengeführt. Nur wenn beide dasselbe Feld
 * verschieden geändert haben, ist es ein Konflikt; dann fragt die App nach und überschreibt nie stillschweigend.
 * Tagebücher werden immer vereinigt (Einträge gehen nie verloren). Legen zwei PCs gleichzeitig ein Arbeitspaket mit
 * derselben Nummer an, bekommt das eigene die nächste freie Nummer.
 * Rein und ohne Oberfläche, damit testbar.
 */
import { naechsteId, nummer, type Projekt } from './modell';
import { dateienZuProjekt, projektZuInhalten, stabil, EINSTIEG, UNTERORDNER, type Dateien } from './ordner';
import type { Schritt } from './schritte';

type Obj = Record<string, unknown>;
const META = ['fassung', 'geaendertVon', 'geaendertAm'];

export function parse(t: string | undefined): Obj | undefined {
  if (t === undefined) return undefined;
  try { const o = JSON.parse(t); return o && typeof o === 'object' && !Array.isArray(o) ? o : undefined; } catch { return undefined; }
}
export const ohneMeta = (o: Obj | undefined): Obj | undefined => { if (!o) return o; const k = { ...o }; for (const m of META) delete k[m]; return k; };
const gleich = (a: unknown, b: unknown) => stabil(a) === stabil(b);
/** Fassung und Zeitpunkt einer Datei: daran erkennt man, ob sie jemand neu geschrieben hat */
export const stempel = (t: string | undefined): string => { const o = parse(t); return o ? `${o.fassung}|${o.geaendertAm}|${o.geaendertVon}` : t === undefined ? '' : 'kaputt'; };

/* ───────── Werte zusammenführen ───────── */

export interface Unterschied { pfad: string; mein: unknown; ihr: unknown }
type Vorzug = 'mein' | 'ihr' | null;

const istObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v);
const idListe = (v: unknown): v is Obj[] => Array.isArray(v) && v.every(x => istObj(x) && typeof x.id === 'string');

/**
 * Drei-Wege-Zusammenführung eines Werts. `vorzug` entscheidet echte Konflikte (null: meiner, aber als Konflikt
 * gemeldet). `undefined` heißt „gibt es nicht“.
 */
export function zusammen(b: unknown, l: unknown, p: unknown, vorzug: Vorzug = null, pfad = ''): { wert: unknown; konflikte: Unterschied[] } {
  if (gleich(l, p)) return { wert: l, konflikte: [] };
  if (gleich(l, b)) return { wert: p, konflikte: [] };
  if (gleich(p, b)) return { wert: l, konflikte: [] };
  // beide haben geändert
  if (istObj(l) && istObj(p) && (b === undefined || istObj(b))) {
    const bo = (b ?? {}) as Obj; const out: Obj = {}; const konflikte: Unterschied[] = [];
    for (const k of new Set([...Object.keys(p), ...Object.keys(l)])) {
      const r = zusammen(bo[k], l[k], p[k], k === 'pos' ? vorzug ?? 'ihr' : vorzug, pfad ? `${pfad}.${k}` : k);
      if (r.wert !== undefined) out[k] = r.wert;
      konflikte.push(...r.konflikte);
    }
    return { wert: out, konflikte };
  }
  if (idListe(l) && idListe(p) && (b === undefined || idListe(b))) {
    const bl = (b ?? []) as Obj[]; const mapB = new Map(bl.map(x => [x.id as string, x]));
    const mapL = new Map(l.map(x => [x.id as string, x])); const mapP = new Map(p.map(x => [x.id as string, x]));
    const out: Obj[] = []; const konflikte: Unterschied[] = [];
    const reihe = [...p.map(x => x.id as string), ...l.map(x => x.id as string).filter(id => !mapP.has(id))];
    for (const id of reihe) {
      const r = zusammen(mapB.get(id), mapL.get(id), mapP.get(id), vorzug, `${pfad}[${id}]`);
      if (r.wert !== undefined) out.push(r.wert as Obj);
      konflikte.push(...r.konflikte);
    }
    // Reihenfolge: hat nur einer umsortiert, gilt seine
    const ids = (x: Obj[]) => x.map(e => e.id).join('|');
    if (ids(p) === ids(bl.filter(e => mapP.has(e.id as string))) && ids(l) !== ids(bl.filter(e => mapL.has(e.id as string)))) {
      const pos = new Map(l.map((e, i) => [e.id as string, i]));
      out.sort((x, y) => (pos.get(x.id as string) ?? 1e9) - (pos.get(y.id as string) ?? 1e9));
    }
    return { wert: out, konflikte };
  }
  if (vorzug) return { wert: vorzug === 'mein' ? l : p, konflikte: [] };
  return { wert: l, konflikte: [{ pfad, mein: l, ihr: p }] };
}

/** Tagebuch einer Person an einem Tag: Einträge beider Seiten vereinigen (nach Zeit und Art) */
function tagebuchVereinigen(b: Obj | undefined, l: Obj | undefined, p: Obj | undefined): Obj | undefined {
  if (!l || !p) return l ?? p;
  const schl = (e: unknown) => istObj(e) ? `${e.zeit}|${e.art}` : stabil(e);
  const geloescht = new Set<string>();
  const bE = Array.isArray(b?.eintraege) ? b!.eintraege as unknown[] : [];
  const lS = new Set((l.eintraege as unknown[] ?? []).map(schl)); const pS = new Set((p.eintraege as unknown[] ?? []).map(schl));
  for (const e of bE) { const k = schl(e); if (!lS.has(k) || !pS.has(k)) geloescht.add(k); }
  const alle = new Map<string, unknown>();
  for (const e of [...(p.eintraege as unknown[] ?? []), ...(l.eintraege as unknown[] ?? [])]) { const k = schl(e); if (!geloescht.has(k)) alle.set(k, e); }
  return { ...p, eintraege: [...alle.values()].sort((x, y) => schl(x) < schl(y) ? -1 : 1) };
}

/* ───────── Dateien abgleichen ───────── */

export interface Konflikt {
  /** Datei im Projektordner */
  datei: string;
  /** Wer hat sie zuletzt auf dem Laufwerk geändert, wann */
  wer: string;
  wann: string;
  /** null: eine Seite hat die Datei gelöscht */
  unterschiede: Unterschied[];
  geloescht: 'mein' | 'ihr' | null;
  /** zusammengeführter Inhalt, wenn ich bei Konflikten meine bzw. ihre Fassung nehme (null = Datei weg) */
  mitMeiner: Obj | null;
  mitIhrer: Obj | null;
  /** Dateitext auf dem Laufwerk (wird bei der Lösung zur neuen Basis) */
  platte: string | undefined;
}

export interface Abgleich {
  /** Projekt mit den Änderungen der anderen; Dateien mit Konflikt bleiben, wie sie bei mir sind */
  projekt: Projekt;
  /** neue Basis (Stand des Laufwerks für alles, was übernommen oder zusammengeführt wurde) */
  basis: Dateien;
  /** Dateien, in denen Änderungen anderer übernommen wurden */
  vonPlatte: string[];
  konflikte: Konflikt[];
  /** eigene neue Einträge, die eine andere Nummer bekommen haben, weil die Nummer schon vergeben war */
  umbenannt: [string, string][];
}

/** Präfixe, deren Dateien eine eigene Kennung tragen, die bei gleichzeitigem Anlegen doppelt sein kann */
const KENNUNG: Record<string, { vorsilbe: string; stellen: number }> = {
  anforderungen: { vorsilbe: 'A', stellen: 3 }, backlog: { vorsilbe: 'B', stellen: 3 }, karten: { vorsilbe: 'K', stellen: 3 }, sprints: { vorsilbe: 'S', stellen: 1 },
};

/** Kennung im ganzen Projekt umbenennen (Verweise eingeschlossen); Tests hängen an der Kennung ihrer Anforderung */
export function kennungUmbenennen(p: Projekt, alt: string, neu: string): Projekt {
  const t = JSON.stringify(p).split(JSON.stringify(alt)).join(JSON.stringify(neu)).split(JSON.stringify('T-' + alt)).join(JSON.stringify('T-' + neu));
  return JSON.parse(t) as Projekt;
}

const mitMeta = (o: Obj, meta?: Obj) => JSON.stringify({ ...o, fassung: meta?.fassung ?? 0, geaendertVon: meta?.geaendertVon ?? '', geaendertAm: meta?.geaendertAm ?? '' }, null, 2) + '\n';

/** Dateiinhalte (ohne Metadaten) in ein Projekt einsetzen bzw. entfernen (null) */
export function dateienEinsetzen(p: Projekt, aenderung: Record<string, Obj | null>): Projekt {
  const inhalte = projektZuInhalten(p);
  for (const [pfad, o] of Object.entries(aenderung)) { if (o) inhalte[pfad] = o; else delete inhalte[pfad]; }
  const d: Dateien = {};
  for (const [pfad, o] of Object.entries(inhalte)) d[pfad] = mitMeta(o);
  return dateienZuProjekt(d).projekt;
}

/** Nur Projektdateien (keine Fotos, kein Verlauf) */
const PROJEKTDATEI = new RegExp(`^(${UNTERORDNER.join('|')})/[^/]+\\.json$`);
export const istProjektdatei = (pfad: string): boolean => pfad === EINSTIEG || PROJEKTDATEI.test(pfad);

/**
 * Abgleich: `basis` und `platte` sind Dateitexte (mit Metadaten), `lokal` das Projekt im Speicher.
 * Nur Projektdateien zählen; Verlauf und Fotos regelt die App selbst.
 */
export function abgleichen(basis: Dateien, lokal: Projekt, platte: Dateien): Abgleich {
  basis = Object.fromEntries(Object.entries(basis).filter(([k]) => istProjektdatei(k)));
  platte = Object.fromEntries(Object.entries(platte).filter(([k]) => istProjektdatei(k)));
  if (platte[EINSTIEG] === undefined) throw new Error('Im Projektordner fehlt projekt.pw.');

  // 1. Doppelte neue Kennungen: eigenes neues Element bekommt die nächste freie Nummer
  const umbenannt: [string, string][] = [];
  let L = projektZuInhalten(lokal);
  for (const [ordner, k] of Object.entries(KENNUNG)) {
    for (const pfad of Object.keys(L).filter(x => x.startsWith(ordner + '/'))) {
      if (basis[pfad] !== undefined || platte[pfad] === undefined) continue;
      const pO = ohneMeta(parse(platte[pfad])); const lO = L[pfad];
      if (gleich({ ...pO, pos: 0 }, { ...lO, pos: 0 })) continue;
      const alt = String(lO.id);
      const belegt = [...Object.keys(L), ...Object.keys(platte)].filter(x => x.startsWith(ordner + '/')).map(x => ({ id: x.slice(ordner.length + 1, -5) }));
      const neu = naechsteId(k.vorsilbe, belegt, k.stellen);
      lokal = kennungUmbenennen(lokal, alt, neu); umbenannt.push([alt, neu]);
      L = projektZuInhalten(lokal);
    }
  }

  // 2. Datei für Datei
  const neueBasis: Dateien = { ...basis }; const aenderung: Record<string, Obj | null> = {};
  const vonPlatte: string[] = []; const konflikte: Konflikt[] = [];
  const pfade = new Set([...Object.keys(basis), ...Object.keys(platte), ...Object.keys(L)]);
  for (const pfad of pfade) {
    const bT = basis[pfad], pT = platte[pfad];
    const platteNeu = stempel(bT) !== stempel(pT);
    if (!platteNeu) continue;
    const bO = ohneMeta(parse(bT)); const pO = ohneMeta(parse(pT)); const lO = L[pfad];
    const lokalNeu = !gleich(lO, bO);
    if (!lokalNeu) { // nur die anderen haben geändert: übernehmen
      aenderung[pfad] = pO ?? null; vonPlatte.push(pfad);
      if (pT === undefined) delete neueBasis[pfad]; else neueBasis[pfad] = pT;
      continue;
    }
    if (pfad.startsWith('tagebuch/')) {
      const v = tagebuchVereinigen(bO, lO, pO); aenderung[pfad] = v ?? null; vonPlatte.push(pfad);
      if (pT === undefined) delete neueBasis[pfad]; else neueBasis[pfad] = pT;
      continue;
    }
    const meta = parse(pT) ?? {};
    const wer = String(meta.geaendertVon ?? ''), wann = String(meta.geaendertAm ?? '');
    if (!lO || !pO) { // eine Seite hat gelöscht, die andere geändert
      konflikte.push({ datei: pfad, wer, wann, unterschiede: [], geloescht: !lO ? 'mein' : 'ihr', mitMeiner: lO ?? null, mitIhrer: pO ?? null, platte: pT });
      continue;
    }
    const r = zusammen(bO, lO, pO);
    if (!r.konflikte.length) {
      aenderung[pfad] = r.wert as Obj; vonPlatte.push(pfad); neueBasis[pfad] = pT!;
      continue;
    }
    konflikte.push({
      datei: pfad, wer, wann, unterschiede: r.konflikte, geloescht: null, platte: pT,
      mitMeiner: zusammen(bO, lO, pO, 'mein').wert as Obj, mitIhrer: zusammen(bO, lO, pO, 'ihr').wert as Obj,
    });
  }
  const projekt = Object.keys(aenderung).length ? { ...dateienEinsetzen(lokal, aenderung), id: lokal.id } : lokal;
  return { projekt, basis: neueBasis, vonPlatte, konflikte, umbenannt };
}

/** Konflikt lösen: meine oder ihre Fassung (bei nicht widersprechenden Feldern gilt ohnehin beides) */
export function konfliktLoesen(p: Projekt, basis: Dateien, k: Konflikt, wahl: 'mein' | 'ihr'): { projekt: Projekt; basis: Dateien } {
  const neu = { ...basis };
  if (k.platte === undefined) delete neu[k.datei]; else neu[k.datei] = k.platte;
  const inhalt = wahl === 'mein' ? k.mitMeiner : k.mitIhrer;
  return { projekt: { ...dateienEinsetzen(p, { [k.datei]: inhalt }), id: p.id }, basis: neu };
}

/* ───────── für Menschen ───────── */

const FELD: Record<string, string> = {
  titel: 'Titel', spalte: 'Spalte', notiz: 'Notiz', verantwortlich: 'Verantwortlich', anforderungen: 'Anforderungen', haken: 'Teilschritte',
  fotos: 'Fotos', sprint: 'Sprint', groesse: 'Größe', verlauf: 'Verlauf', abschluss: 'Sprint-Abschluss', text: 'Text', art: 'Fest/Wunsch', wert: 'Wert', einheit: 'Einheit',
  pruefkriterium: 'Prüfkriterium', quelle: 'Quelle', aenderung: 'Änderungsvermerk', ziel: 'Ziel', beginn: 'Beginn', ende: 'Ende',
  phase: 'Phase', status: 'Status', gezeigt: 'Review', rueckmeldung: 'Rückmeldung', gut: 'Rückblick: gut', schlecht: 'Rückblick: nicht gut',
  aendern: 'Rückblick: ändern wir', vertrag: 'Teamvertrag im Rückblick', ist: 'Ist-Wert', ergebnis: 'Ergebnis', beleg: 'Beleg', belege: 'Belege', datum: 'Datum',
  messreihe: 'Messreihe', name: 'Name', steckbrief: 'Steckbrief', thema: 'Thema', problem: 'Problemstellung', fuerWen: 'Für wen',
  team: 'Team', teamvertrag: 'Teamvertrag', termine: 'Termine', dod: 'Definition of Done', stufe: 'Stufe', vorgehen: 'Vorgehen',
  sprintlaenge: 'Sprintlänge', funktionen: 'Funktionen', gesamtfunktion: 'Gesamtfunktion', teilloesungen: 'Ideen im Kasten',
  varianten: 'Varianten', kriterien: 'Kriterien', punkte: 'Punkte (Schätzung oder Bewertung)', gewaehlt: 'gewählte Lösung', begruendung: 'Begründung',
  ideen: 'Optimierungsansätze', gewicht: 'Gewicht', rolle: 'Rolle', staerken: 'Stärken', klasse: 'Klasse',
  beobachtung: 'Beobachtung', frage: 'Forschungsfrage', hypothese: 'Hypothese', vorwissen: 'Vorwissen', quellen: 'Quellen', messen: 'Gemessene Größe',
  messgeraet: 'Messgerät', stufen: 'Stufen', wiederholungen: 'Wiederholungen', ablauf: 'Ablauf', aufbau: 'Aufbau', material: 'Material', sicherheit: 'Sicherheit',
  vorversuch: 'Vorversuch', auswertung: 'Auswertung', urteil: 'Urteil', entscheidung: 'Entscheidung', fehlerZufall: 'Zufällige Fehler', fehlerSystem: 'Systematische Fehler',
  guete: 'Gütekriterien', fazit: 'Fazit', ausblick: 'Ausblick', heft: 'Seiten im Arbeitsheft', werte: 'Messwerte', reihen: 'Datenreihen', diagramm: 'Diagrammart', klassenbreite: 'Klassenbreite',
  machbarZeit: 'Machbar: Zeit', machbarMaterial: 'Machbar: Material', machbarKoennen: 'Machbar: Können', machbarNotiz: 'Machbar: Notiz',
};

/** „karten/K-003.json“ → „Arbeitspaket 3“ */
export function dateiName(pfad: string, p?: Projekt): string {
  const id = pfad.replace(/^.*\//, '').replace(/\.json$/, '');
  if (pfad === EINSTIEG) return 'Steckbrief, Team und Termine';
  if (pfad.startsWith('karten/')) { const k = p?.karten.find(x => x.id === id); return `Arbeitspaket ${nummer(id)}${k?.titel ? ` „${k.titel.slice(0, 60)}“` : ''}`; }
  if (pfad.startsWith('anforderungen/')) return `Anforderung ${nummer(id)}`;
  if (pfad.startsWith('backlog/')) return `Backlog-Eintrag ${(p?.backlog.findIndex(x => x.id === id) ?? -1) + 1 || nummer(id)}`;
  if (pfad.startsWith('sprints/')) return `Sprint ${id.replace(/^S-/, '')}`;
  if (pfad.startsWith('tests/')) return `Test zu Anforderung ${nummer(id.replace(/^T-/, ''))}`;
  if (pfad === 'loesung/funktionen.json') return 'Funktionen';
  if (pfad === 'loesung/morph.json') return 'Morphologischer Kasten';
  if (pfad === 'loesung/bewertung.json') return 'Bewertung';
  if (pfad === 'pruefen/produkt.json') return 'Produktbewertung';
  if (pfad === 'doku/doku.json') return 'Dokumentation';
  if (pfad.startsWith('reflexion/')) return `Reflexion von ${p?.team.find(m => m.id === id)?.name || id}`;
  if (pfad.startsWith('rueckmeldung/')) return 'Rückmeldung der Lehrkraft';
  if (pfad === 'forschung/frage.json') return 'Frage und Hypothese';
  if (pfad === 'forschung/plan.json') return 'Versuchsplan';
  if (pfad === 'forschung/messreihe.json') return 'Messwerte';
  if (pfad === 'forschung/auswertung.json') return 'Auswertung';
  return pfad;
}

/** „team[P-02].name“ → „Team: Name“ */
export function feldName(pfad: string): string {
  const teile = pfad.replace(/\[[^\]]*\]/g, '').split('.').filter(Boolean);
  const namen = teile.map(t => FELD[t] ?? t);
  return [...new Set(namen)].join(': ') || 'Inhalt';
}

/** Wert ganz als Text, für die Rückfrage bei zwei Fassungen: Hier darf nichts fehlen, sonst geht es verloren */
export function wertGanz(v: unknown): string {
  if (v === undefined || v === null || v === '') return '(leer)';
  if (Array.isArray(v)) return v.length ? v.map(x => istObj(x) ? wertGanz(x) : String(x)).join('\n') : '(leer)';
  if (istObj(v)) return typeof (v.text ?? v.name ?? v.titel) === 'string' ? String(v.text ?? v.name ?? v.titel) : JSON.stringify(v);
  return String(v);
}

/** Wert kurz als Text */
export function wertKurz(v: unknown): string {
  if (v === undefined || v === null || v === '') return '(leer)';
  if (typeof v === 'string') return v.length > 140 ? v.slice(0, 140) + ' …' : v;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (Array.isArray(v)) return v.length ? v.map(x => istObj(x) ? (x.text ?? x.name ?? x.titel ?? x.id) : x).map(String).join(', ').slice(0, 140) : '(leer)';
  if (istObj(v)) return String(v.text ?? v.name ?? v.titel ?? JSON.stringify(v).slice(0, 140));
  return String(v);
}

/** Welchem Schritt gehört eine Datei? (für den Punkt in der Schrittleiste). Mit Sprints liegt der Backlog unter
 * „Planen“, Review und Retro stehen in den Sprintdateien und zeigen sich unter „Durchführung“. */
export function schrittDerDatei(pfad: string, sprints = true): Schritt | null {
  if (pfad === EINSTIEG) return 'auftrag';
  if (pfad.startsWith('backlog/')) return sprints ? 'planen' : 'anforderungen';
  if (pfad.startsWith('anforderungen/')) return 'anforderungen';
  if (pfad.startsWith('loesung/')) return 'loesung';
  if (/^(karten|sprints|tagebuch)\//.test(pfad)) return 'umsetzung';
  if (/^(tests|pruefen|reflexion)\//.test(pfad)) return 'pruefen';
  if (pfad.startsWith('doku/')) return 'doku';
  if (pfad.startsWith('rueckmeldung/')) return 'auftrag';
  return null;
}
