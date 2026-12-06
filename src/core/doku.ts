/**
 * Projektdokumentation (⑥, Konzept 5.6): Was im Projekt steht, *ist* schon die Doku. Hier stehen die Kapitel, ihre
 * Reihenfolge nach dem Vorgehen, was „leer“ heißt, und der Satz aller Kapitel auf A4-Seiten (`dokuSetzen`).
 * Rein und ohne Oberfläche, damit testbar.
 */
import { begriff } from './begriffe';
import {
  PRODUKTKRITERIEN, datumLesbar, ergebnis, gewichtSumme, nummer, spalten, termineSortiert, URTEILE,
  type PlanArt, type Projekt,
} from './modell';
import { FARBE, RAND, A4, Satz, type Mass, type Messen, type Seite, type Zelle } from './satz';
import { datenreihen, diagrammMoeglich, type Messreihe } from './messreihe';
import { VORGEHEN } from './schritte';
import { anzeigeName, programmVon, PROGRAMME } from './werkdateien';

export type KapitelId =
  | 'auftrag' | 'anforderungen' | 'backlog' | 'loesung' | 'umsetzung' | 'versuche' | 'tagebuch' | 'stueckliste' | 'plaene' | 'rechnungen' | 'code'
  | 'tests' | 'produkt' | 'bedienung' | 'fotos' | 'reflexion';

export interface KapitelInfo { id: KapitelId; titel: string; erklaerung: string; nurScrum?: boolean; nurVdi?: boolean }

/** Kapitel in der Reihenfolge der Dokumentation (wie das Projekt verläuft) */
export const KAPITEL: readonly KapitelInfo[] = [
  { id: 'auftrag', titel: 'Projektauftrag und Team', erklaerung: 'Steckbrief, Machbarkeit, Team, Teamvertrag, Termine' },
  { id: 'anforderungen', titel: 'Anforderungsliste', erklaerung: 'Fest- und Wunschforderungen mit Wert und Prüfkriterium' },
  { id: 'backlog', titel: 'Backlog', erklaerung: 'Aufgabenliste in der Reihenfolge der Wichtigkeit', nurScrum: true },
  { id: 'loesung', titel: 'Lösungsfindung', erklaerung: 'Funktionen, morphologischer Kasten, Bewertung, gewählte Lösung', nurVdi: true },
  { id: 'umsetzung', titel: 'Umsetzung', erklaerung: 'Sprints mit Arbeitspaketen, Vorführen und Rückblick' },
  { id: 'versuche', titel: 'Versuche', erklaerung: 'Forschungsfragen, Vermutung, Messreihen und Ergebnisse' },
  { id: 'tagebuch', titel: 'Projekttagebuch', erklaerung: 'Stand-ups und Stundenabschlüsse je Tag' },
  { id: 'stueckliste', titel: 'Stückliste', erklaerung: 'Teile mit Anzahl, Material, Bezugsquelle und Kosten' },
  { id: 'plaene', titel: 'Zeichnungen und Pläne', erklaerung: 'Zeichnungen, Schaltpläne, Datenblätter' },
  { id: 'rechnungen', titel: 'Berechnungen', erklaerung: 'Rechnungen und Skizzen aus den Arbeitspaketen' },
  { id: 'code', titel: 'Programmcode', erklaerung: 'Programm, zum Beispiel für den Mikrocontroller' },
  { id: 'tests', titel: 'Testplan und Ergebnisse', erklaerung: 'Tests gegen die Anforderungen, Messreihen' },
  { id: 'produkt', titel: 'Produktbewertung', erklaerung: 'Funktionalität, Material, Reparierbarkeit, Umwelt; Optimierung' },
  { id: 'bedienung', titel: 'Bedienungsanleitung', erklaerung: 'So benutzt man euer Produkt' },
  { id: 'fotos', titel: 'Fotos vom Bau', erklaerung: 'Fotos aus Arbeitspaketen, Tagebuch und Tests' },
  { id: 'reflexion', titel: 'Reflexion', erklaerung: 'Je Person: Produkt und Prozess' },
];

export const kapitelInfo = (id: string): KapitelInfo | undefined => KAPITEL.find(k => k.id === id);
const umsetzungTitel = (p: Projekt) => p.vorgehen === 'vdi' ? 'Umsetzung: Arbeitspakete' : 'Umsetzung in Sprints';

/** Fotos aus Arbeitspaketen, Tagebuch und Tests, mit Unterschrift (Kapitel „Fotos vom Bau“) */
export function bauFotos(p: Projekt): { name: string; unterschrift: string }[] {
  const out: { name: string; unterschrift: string }[] = []; const da = new Set<string>();
  const dazu = (name: string, u: string) => { if (name && !da.has(name)) { da.add(name); out.push({ name, unterschrift: u }); } };
  for (const k of p.karten) k.fotos.forEach(f => dazu(f, `Arbeitspaket ${nummer(k.id)}${k.titel ? ` „${k.titel}“` : ''}`));
  for (const t of [...p.tagebuch].sort((a, b) => a.datum < b.datum ? -1 : 1)) for (const e of t.eintraege) if (e.foto) dazu(e.foto, `${personName(p, t.person)}, ${datumLesbar(t.datum)}${e.text ? `: ${kurz(e.text, 60)}` : ''}`);
  for (const t of p.tests) t.fotos.forEach(f => dazu(f, `Test zu Anforderung ${nummer(t.anforderung)}`));
  return out;
}

const kurz = (t: string, n: number) => t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t;
const personName = (p: Projekt, id: string) => p.team.find(m => m.id === id)?.name || 'jemand';

/** Ist das Kapitel ohne Inhalt? */
export function kapitelLeer(p: Projekt, id: KapitelId): boolean {
  const sb = p.steckbrief; const d = p.doku;
  switch (id) {
    case 'auftrag': return !sb.problem && !sb.ziel && !sb.fuerWen && !p.team.length && !p.vorlage;
    case 'anforderungen': return !p.anforderungen.length;
    case 'backlog': return !p.backlog.length;
    case 'loesung': return !p.loesung.funktionen.length && !p.loesung.varianten.length;
    case 'umsetzung': return !p.karten.length && !p.sprints.length;
    case 'tagebuch': return !p.tagebuch.some(t => t.eintraege.length);
    case 'stueckliste': return !d.stueckliste.some(t => t.benennung.trim());
    case 'plaene': return !d.plaene.some(x => x.foto) && !p.karten.some(k => k.dateien.length) && !p.tests.some(t => t.dateien.length);
    case 'rechnungen': return !p.karten.some(k => k.rechnungen?.length);
    case 'versuche': return !p.karten.some(k => k.versuch);
    case 'code': return !d.code.trim();
    case 'tests': return !p.tests.some(t => t.ergebnis || t.ist);
    case 'produkt': return !Object.keys(p.produkt.punkte).length && !Object.keys(p.produkt.text).length && !p.produkt.ideen.length;
    case 'bedienung': return !d.bedienung.trim();
    case 'fotos': return !bauFotos(p).length;
    case 'reflexion': return !p.reflexionen.some(r => r.produkt.trim() || r.prozess.trim());
  }
}

export interface KapitelStand { id: KapitelId; titel: string; erklaerung: string; an: boolean; pflicht: boolean; leer: boolean; /** kommt ins PDF */ drin: boolean }

/** Kapitel, die im Vorgehen vorkommen, mit Stand (an/aus, Pflicht, leer) */
export function kapitelListe(p: Projekt): KapitelStand[] {
  const pflicht = new Set(p.vorlage?.pflichtkapitel ?? []);
  return KAPITEL.filter(k => !(k.nurScrum && p.vorgehen === 'vdi') && !(k.nurVdi && p.vorgehen === 'scrum')).map(k => {
    const istPflicht = pflicht.has(k.id); const leer = kapitelLeer(p, k.id);
    const an = istPflicht || p.doku.kapitel[k.id] !== false;
    return { id: k.id, titel: k.id === 'umsetzung' ? umsetzungTitel(p) : k.titel, erklaerung: k.erklaerung, an, pflicht: istPflicht, leer, drin: an && (!leer || istPflicht) };
  });
}

export const PLANARTEN: readonly (readonly [PlanArt, string])[] = [['zeichnung', 'Zeichnung'], ['schaltplan', 'Schaltplan'], ['datenblatt', 'Datenblatt'], ['sonstiges', 'Sonstiges']];

/** Zahl aus einer Eingabe wie „3,50 €“; null, wenn keine */
/** Diagramm und Wertetabelle einer Messreihe (eine oder mehrere Datenreihen) */
function messreiheSetzen(s: Satz, m: Messreihe): void {
  if (diagrammMoeglich(m)) s.diagramm(m.x || 'x', m.reihen.length === 1 ? (m.reihen[0] || 'y') : '', datenreihen(m));
  const n = m.reihen.length;
  const sp = [{ titel: m.x || 'x', b: 1.2, a: 'r' as const }, ...m.reihen.map((r, i) => ({ titel: r || (n > 1 ? `Reihe ${i + 1}` : 'y'), b: 1.2, a: 'r' as const }))];
  if (n < 4) sp.push({ titel: '', b: 4.8 - 1.2 * n, a: 'r' as const });
  s.tabelle(sp, m.werte.map(w => n < 4 ? [...w, ''] : [...w]));
}

export function zahlAus(t: string): number | null {
  const m = /-?\d+(?:[.,]\d+)?/.exec(t.replace(/\s/g, ''));
  return m ? Number(m[0].replace(',', '.')) : null;
}
export const euro = (v: number) => v.toFixed(2).replace('.', ',') + ' €';

export interface DokuSatz {
  seiten: Seite[];
  /** Kapitel → Seitennummer (1-basiert) */
  kapitelSeiten: Partial<Record<KapitelId, number>>;
}

/**
 * Die ganze Dokumentation setzen: Deckblatt, Inhaltsverzeichnis (immer genau eine Seite), dann die Kapitel, die drin
 * sind, fortlaufend nummeriert. `mass` liefert Breite und Höhe eines Fotos (für das Seitenverhältnis).
 */
export function dokuSetzen(p: Projekt, messen: Messen, mass: (name: string) => Mass | null, o: { stand: string }): DokuSatz {
  const s = new Satz(messen);
  const liste = kapitelListe(p).filter(k => k.drin);
  deckblatt(s, p, mass, o.stand);
  s.neueSeite(); const inhaltSeite = s.seitenNr;
  const kapitelSeiten: Partial<Record<KapitelId, number>> = {};
  liste.forEach((k, i) => {
    s.neueSeite(); kapitelSeiten[k.id] = s.seitenNr;
    s.ueberschrift(`${i + 1} ${k.titel}`, 1);
    if (k.leer) { s.text('Dieses Kapitel fehlt noch.', { f: 'kursiv', farbe: FARBE.fehlt }); return; }
    KAPITEL_SATZ[k.id](s, p, mass);
  });
  // Inhaltsverzeichnis
  const inh = s.seiten[inhaltSeite - 1];
  const merk = s.seiten.length; s.seiten.push(inh); inh.ops = [];
  s.y = RAND.o; s.ueberschrift('Inhalt', 1);
  liste.forEach((k, i) => {
    const sz = 11, lh = s.zeilenhoehe(sz) + 1.6, y = s.grundlinie(s.y, sz);
    inh.ops.push({ t: 'text', x: s.links, y, s: sz, f: 'fett', text: String(i + 1), farbe: FARBE.akzent, a: 'l' });
    inh.ops.push({ t: 'text', x: s.links + 9, y, s: sz, f: 'sans', text: k.titel, farbe: FARBE.text, a: 'l' });
    inh.ops.push({ t: 'text', x: s.links + s.breite, y, s: sz, f: 'sans', text: String(kapitelSeiten[k.id]), farbe: FARBE.text, a: 'r' });
    const x1 = s.links + 11 + messen(k.titel, 'sans', sz), x2 = s.links + s.breite - 4 - messen(String(kapitelSeiten[k.id]), 'sans', sz);
    if (x2 > x1) inh.ops.push({ t: 'linie', x1, y1: y, x2, y2: y, b: 0.15, farbe: FARBE.linie });
    s.y += lh;
  });
  s.seiten.length = merk;
  s.fusszeilen(`${p.name} · Projektdokumentation`, 2);
  return { seiten: s.seiten, kapitelSeiten };
}

function deckblatt(s: Satz, p: Projekt, mass: (n: string) => Mass | null, stand: string): void {
  const d = p.doku;
  s.op({ t: 'flaeche', x: 0, y: 0, w: A4.b, h: 8, farbe: FARBE.akzent });
  s.y = 46;
  s.text('Projektdokumentation', { s: 12, f: 'fett', farbe: FARBE.akzent, nach: 3 });
  s.text(p.name, { s: 28, f: 'fett', nach: 2 });
  const unter = d.untertitel || p.steckbrief.ziel || p.steckbrief.thema;
  if (unter) s.text(unter, { s: 13, farbe: FARBE.grau, nach: 6 });
  if (d.titelbild) s.bild(d.titelbild, mass(d.titelbild), '', { maxH: 95 });
  else s.abstand(10);
  const beginn = p.termine.find(t => t.art === 'beginn')?.datum, abgabe = p.termine.find(t => t.art === 'abgabe')?.datum;
  const klassen = [...new Set(p.team.map(m => m.klasse).filter(Boolean))].join(', ');
  s.y = Math.max(s.y, 190);
  s.felder([
    ['Team', p.team.map(m => m.name).filter(Boolean).join(', ')],
    ...(klassen ? [['Klasse', klassen] as [string, string]] : []),
    ...(d.schule ? [['Schule', d.schule] as [string, string]] : []),
    ...(d.lehrkraft ? [['Lehrkraft', d.lehrkraft] as [string, string]] : []),
    ['Zeitraum', beginn || abgabe ? `${beginn ? datumLesbar(beginn) : 'offen'} bis ${abgabe ? datumLesbar(abgabe) : 'offen'}` : ''],
    ['Vorgehen', VORGEHEN.find(v => v.id === p.vorgehen)?.name ?? ''],
    ...(p.vorlage ? [['Projektvorlage', p.vorlage.name] as [string, string]] : []),
  ], { breiteLinks: 36 });
  s.op({ t: 'text', x: s.links, y: A4.h - 14, s: 8, f: 'sans', text: `Stand ${stand} · erstellt mit ProjektWerk`, farbe: FARBE.hell, a: 'l' });
}

type KapitelSatz = (s: Satz, p: Projekt, mass: (n: string) => Mass | null) => void;
const MACHBAR: Record<string, string> = { '': 'nicht eingeschätzt', ja: 'ja', unsicher: 'unsicher', nein: 'nein' };
const ERGEBNIS: Record<string, Zelle> = { '': '–', erfuellt: { text: '✓ erfüllt', farbe: '#157f43' }, teilweise: { text: '~ teilweise', farbe: '#8a5a12' }, nicht: { text: '✕ nicht erfüllt', farbe: '#b22f2c' } };
const ROLLE = (p: Projekt, r: string) => r === 'scrumMaster' ? (p.vorgehen === 'vdi' ? 'Projektleitung' : begriff('scrumMaster', p.stufe)) : 'Teammitglied';

const KAPITEL_SATZ: Record<KapitelId, KapitelSatz> = {
  auftrag(s, p) {
    const sb = p.steckbrief;
    if (p.vorlage?.auftrag) { s.ueberschrift('Auftrag', 2); s.text(p.vorlage.auftrag); }
    s.ueberschrift('Steckbrief', 2);
    s.felder([['Thema', sb.thema], ['Problemstellung', sb.problem], ['Ziel', sb.ziel], ['Für wen', sb.fuerWen]]);
    s.ueberschrift('Ist das machbar?', 3);
    s.felder([['Zeit', MACHBAR[sb.machbarZeit]], ['Material, Werkzeug', MACHBAR[sb.machbarMaterial]], ['Können', MACHBAR[sb.machbarKoennen]], ...(sb.machbarNotiz ? [['Notiz', sb.machbarNotiz] as [string, string]] : [])]);
    if (p.team.length) {
      s.ueberschrift('Team', 2);
      s.tabelle([{ titel: 'Name', b: 3 }, { titel: 'Klasse', b: 1.3 }, { titel: 'Rolle', b: 2.6 }, { titel: 'Aufgabe', b: 2.4 }, { titel: 'Stärken', b: 3.4 }],
        p.team.map(m => [m.name, m.klasse, ROLLE(p, m.rolle), m.aufgabe, m.staerken]));
    }
    if (p.teamvertrag.length) { s.ueberschrift('Teamvertrag', 3); s.punkte(p.teamvertrag); }
    if (p.termine.length) {
      s.ueberschrift('Termine', 2);
      s.tabelle([{ titel: 'Datum', b: 1 }, { titel: 'Termin', b: 3 }], termineSortiert(p.termine).map(t => [t.datum ? datumLesbar(t.datum) : 'offen', t.titel]));
    }
  },
  anforderungen(s, p) {
    s.text('F = Festforderung (muss erfüllt sein), W = Wunschforderung (wird bewertet).', { s: 9, farbe: FARBE.grau });
    s.tabelle([{ titel: 'Nr.', b: 0.8, a: 'm' }, { titel: 'F/W', b: 0.8, a: 'm' }, { titel: 'Anforderung', b: 4.4 }, { titel: 'Wert', b: 1.6 }, { titel: 'Prüfkriterium', b: 3.4 }, { titel: 'Quelle', b: 1.8 }],
      p.anforderungen.map(a => [String(nummer(a.id)), a.art, a.text + (a.aenderung ? ` (geändert: ${a.aenderung})` : ''), [a.wert, a.einheit].filter(Boolean).join(' '), a.pruefkriterium, a.quelle]));
  },
  backlog(s, p) {
    const g: Record<string, string> = { '': '', S: 'klein', M: 'mittel', L: 'groß' };
    s.text('Oben steht das Wichtigste.', { s: 9, farbe: FARBE.grau });
    s.tabelle([{ titel: 'Nr.', b: 0.7, a: 'm' }, { titel: 'Eintrag', b: 6 }, { titel: 'Anforderungen', b: 2 }, ...(p.stufe !== 'einstieg' ? [{ titel: 'Größe', b: 1.2 }] : [])],
      p.backlog.map((b, i) => [String(i + 1), b.text, b.anforderungen.map(a => String(nummer(a))).join(', '), ...(p.stufe !== 'einstieg' ? [g[b.groesse]] : [])]));
    if (p.dod.length) { s.ueberschrift('Definition of Done', 3); s.punkte(p.dod); }
  },
  loesung(s, p, mass) {
    const l = p.loesung;
    if (l.gesamtfunktion) s.felder([['Gesamtfunktion', l.gesamtfunktion]]);
    if (l.funktionen.length) {
      s.ueberschrift('Morphologischer Kasten', 2);
      const max = Math.min(5, Math.max(1, ...l.funktionen.map(f => l.teilloesungen.filter(t => t.funktion === f.id).length)));
      const zeilen = l.funktionen.map(f => {
        const tl = l.teilloesungen.filter(t => t.funktion === f.id);
        const zellen: Zelle[] = Array.from({ length: max }, (_, i) => i < max - 1 || tl.length <= max ? (tl[i]?.text ?? '') : tl.slice(i).map(t => t.text).join(' · '));
        return [{ text: f.text, f: 'fett' as const }, ...zellen];
      });
      s.tabelle([{ titel: 'Funktion', b: 2.6 }, ...Array.from({ length: max }, (_, i) => ({ titel: `Idee ${i + 1}`, b: 2 }))], zeilen);
      const mitSkizze = l.funktionen.flatMap(f => l.teilloesungen.filter(t => t.funktion === f.id && t.foto).map(t => ({ name: t.foto!, unterschrift: `${f.text}: ${t.text || 'Idee'}`, mass: mass(t.foto!) })));
      if (mitSkizze.length) { s.ueberschrift('Skizzen zu den Ideen', 3); s.bilderRaster(mitSkizze); }
    }
    if (l.varianten.length) {
      s.ueberschrift('Varianten', 2);
      s.tabelle([{ titel: 'Funktion', b: 2.6 }, ...l.varianten.map(v => ({ titel: v.name + (v.id === l.gewaehlt ? ' (gewählt)' : ''), b: 2 }))],
        l.funktionen.map(f => [{ text: f.text, f: 'fett' as const }, ...l.varianten.map(v => l.teilloesungen.find(t => t.id === v.wahl[f.id])?.text ?? '–')]));
    }
    if (l.kriterien.length && l.varianten.length) {
      s.ueberschrift('Bewertung', 2);
      s.text(`Punkte von 0 (schlecht) bis 4 (sehr gut), gewichtet. Gewichte zusammen ${gewichtSumme(l)} %.`, { s: 9, farbe: FARBE.grau });
      const erg = l.varianten.map(v => ergebnis(l, v.id));
      s.tabelle([{ titel: 'Kriterium', b: 3.4 }, { titel: 'Gewicht', b: 1.2, a: 'm' }, ...l.varianten.map(v => ({ titel: v.name, b: 1.6, a: 'm' as const }))],
        [...l.kriterien.map(k => [k.text, `${k.gewicht} %`, ...l.varianten.map(v => { const x = l.punkte[v.id]?.[k.id]; return typeof x === 'number' ? String(x) : '–'; })]),
          ['Ergebnis', '', ...erg.map(e => e === null ? '–' : `${String(e).replace('.', ',')} %`)]], { letzteFett: true });
    }
    if (l.gewaehlt) {
      s.ueberschrift('Gewählte Lösung', 2);
      s.felder([['Variante', l.varianten.find(v => v.id === l.gewaehlt)?.name ?? ''], ['Begründung', l.begruendung]]);
      (l.skizzen ?? []).forEach((n, i, a) => s.bild(n, mass(n), a.length > 1 ? `Ideenskizze ${i + 1}` : 'Ideenskizze', { maxH: 150 }));
    }
  },
  umsetzung(s, p) {
    const sp = spalten(p.stufe); const spName = (id: string) => sp.find(x => x.id === id)?.name ?? (id === 'pruefen' ? 'In Bearbeitung' : id);
    const wer = (ids: string[]) => ids.map(i => personName(p, i)).join(', ');
    const karten = (liste: typeof p.karten) => s.tabelle([{ titel: 'Nr.', b: 0.7, a: 'm' }, { titel: 'Arbeitspaket', b: 5 }, { titel: 'Verantwortlich', b: 2.6 }, { titel: 'Stand', b: 1.8 }],
      liste.map(k => [String(nummer(k.id)), k.titel + (k.haken.length ? ` (${k.haken.filter(h => h.ok).length}/${k.haken.length} Teilschritte)` : ''), wer(k.verantwortlich), spName(k.spalte)]));
    if (p.vorgehen === 'vdi' || !p.sprints.length) { if (p.karten.length) karten(p.karten); return; }
    for (const sp2 of [...p.sprints].sort((a, b) => nummer(a.id) - nummer(b.id))) {
      s.ueberschrift(`Sprint ${nummer(sp2.id)}${sp2.ziel ? `: ${sp2.ziel}` : ''}`, 2);
      const zeit = [sp2.beginn && datumLesbar(sp2.beginn), sp2.ende && datumLesbar(sp2.ende)].filter(Boolean).join(' bis ');
      if (zeit || sp2.phase) s.text([zeit, sp2.phase && `Phase ${sp2.phase}`].filter(Boolean).join(' · '), { s: 9, farbe: FARBE.grau });
      const k = p.karten.filter(x => x.sprint === sp2.id);
      if (k.length) karten(k); else s.text('Keine Arbeitspakete.', { f: 'kursiv', farbe: FARBE.grau });
      if (sp2.gezeigt || sp2.rueckmeldung) { s.ueberschrift(begriff('review', p.stufe), 3); s.felder([['Gezeigt', sp2.gezeigt], ['Rückmeldung', sp2.rueckmeldung]]); }
      if (sp2.gut.length || sp2.schlecht.length || sp2.aendern.length) {
        s.ueberschrift(begriff('retro', p.stufe), 3);
        s.felder([['Lief gut', sp2.gut.map(n => n.text).join('\n')], ['Lief schlecht', sp2.schlecht.map(n => n.text).join('\n')], ['Ändern wir', sp2.aendern.map(n => n.text).join('\n')]]);
      }
    }
    const ohne = p.karten.filter(x => !x.sprint || !p.sprints.some(sp2 => sp2.id === x.sprint));
    if (ohne.length) { s.ueberschrift('Arbeitspakete ohne Sprint', 2); karten(ohne); }
  },
  tagebuch(s, p) {
    const tage = [...new Set(p.tagebuch.filter(t => t.eintraege.length).map(t => t.datum))].sort();
    for (const d of tage) {
      s.ueberschrift(datumLesbar(d), 3);
      for (const t of p.tagebuch.filter(x => x.datum === d && x.eintraege.length)) {
        for (const e of t.eintraege) {
          const name = personName(p, t.person);
          if (e.art === 'standup') s.felder([[name, [e.gestern && `Gemacht: ${e.gestern}`, e.heute && `Jetzt: ${e.heute}`, e.hindernis && `Hindernis: ${e.hindernis}`].filter(Boolean).join('\n') || 'beim Stand-up dabei']], { breiteLinks: 30 });
          else s.felder([[name, e.text || 'Stundenabschluss']], { breiteLinks: 30 });
        }
      }
    }
  },
  stueckliste(s, p) {
    const teile = p.doku.stueckliste.filter(t => t.benennung.trim());
    const kosten = teile.map(t => zahlAus(t.kosten)); const summe = kosten.reduce<number>((a, k) => a + (k ?? 0), 0);
    s.tabelle([{ titel: 'Pos.', b: 0.8, a: 'm' }, { titel: 'Benennung', b: 4 }, { titel: 'Anzahl', b: 1.2, a: 'm' }, { titel: 'Material, Norm', b: 2.8 }, { titel: 'Bezugsquelle', b: 2.4 }, { titel: 'Kosten', b: 1.5, a: 'r' }],
      [...teile.map((t, i) => [String(i + 1), t.benennung, t.anzahl, t.material, t.quelle, kosten[i] === null ? t.kosten : euro(kosten[i]!)]),
        ...(kosten.some(k => k !== null) ? [['', 'Summe', '', '', '', euro(summe)]] : [])], { letzteFett: kosten.some(k => k !== null) });
    const warum = teile.map((t, i) => ({ t, i })).filter(x => x.t.warum?.trim());
    if (warum.length) {
      s.ueberschrift('Werkstoffwahl', 3);
      s.tabelle([{ titel: 'Pos.', b: 0.8, a: 'm' }, { titel: 'Benennung', b: 3 }, { titel: 'Material', b: 2.4 }, { titel: 'Warum dieses Material?', b: 6 }],
        warum.map(({ t, i }) => [String(i + 1), t.benennung, t.material, t.warum!]));
    }
  },
  versuche(s, p) {
    for (const k of p.karten.filter(x => x.versuch)) {
      const v = k.versuch!; const nawi = v.art === 'nawi';
      s.ueberschrift(`Versuch ${nummer(k.id)}${k.titel ? `: ${k.titel}` : ''}`, 3);
      s.text(`${nawi ? 'Naturwissenschaftlicher Versuch (verstehen)' : 'Technischer Versuch (gestalten)'}${k.spalte === 'erledigt' ? '' : ' · noch nicht abgeschlossen'}`, { s: 9, farbe: FARBE.grau, nach: 1 });
      const paare: [string, string][] = [['Forschungsfrage', v.frage],
        ...(nawi ? [['Hypothese', v.vermutung] as [string, string]] : [['Was heißt „am besten“?', v.kriterium] as [string, string], ['Erwartung', v.vermutung] as [string, string]]),
        ['Wir verändern', v.aendern], ['Wir messen', v.messen], ['Gleich bleibt', v.gleich]];
      s.felder(paare.filter(([, w]) => w.trim()));
      if (v.messreihe && v.messreihe.werte.length) messreiheSetzen(s, v.messreihe);
      const ende: [string, string][] = [['Auswertung', v.auswertung],
        ...(nawi ? [['Hypothese', v.urteil ? (URTEILE.find(u => u[0] === v.urteil)?.[1] ?? '') : ''] as [string, string]] : [['Entscheidung', v.entscheidung] as [string, string]])];
      if (ende.some(([, w]) => w.trim())) s.felder(ende.filter(([, w]) => w.trim()));
    }
  },
  rechnungen(s, p, mass) {
    for (const k of p.karten.filter(x => x.rechnungen?.length)) {
      s.ueberschrift(`Arbeitspaket ${nummer(k.id)}${k.titel ? `: ${k.titel}` : ''}`, 3);
      k.rechnungen!.forEach((n, i, a) => s.bild(n, mass(n), a.length > 1 ? `Rechnung ${i + 1}` : 'Rechnung', { maxH: 190 }));
    }
  },
  plaene(s, p, mass) {
    let nr = 0;
    for (const x of p.doku.plaene.filter(x => x.foto)) {
      nr++;
      s.bild(x.foto, mass(x.foto), `Abbildung ${nr}: ${x.titel || PLANARTEN.find(a => a[0] === x.art)?.[1]} (${PLANARTEN.find(a => a[0] === x.art)?.[1]})`, { maxH: 175 });
    }
    // Dateien aus der Werk-Familie: liegen im Projektordner und in der Abgabe
    const dateien = [...p.karten.flatMap(k => k.dateien.map(d => ({ d, wo: `Arbeitspaket ${nummer(k.id)}: ${k.titel}` }))),
      ...p.tests.flatMap(t => t.dateien.map(d => ({ d, wo: `Test zu Anforderung ${nummer(t.anforderung)}` })))];
    if (dateien.length) {
      s.ueberschrift('Dateien aus Maßwerk, RoboWerk und SimWerk', 3);
      s.tabelle([{ titel: 'Datei', b: 3.4 }, { titel: 'Programm', b: 1.4 }, { titel: 'gehört zu', b: 3.6 }],
        dateien.map(({ d, wo }) => [anzeigeName(d.datei), PROGRAMME[programmVon(d.datei) ?? 'masswerk'].name, wo]));
      s.text('Die Dateien liegen im Projektordner unter „anhaenge“ und sind in der Abgabe enthalten.', { s: 8.5, farbe: FARBE.grau });
    }
  },
  code(s, p) {
    s.text(p.doku.code, { s: 8, f: 'mono', nach: 2 });
  },
  tests(s, p) {
    const zeilen = p.anforderungen.map(a => {
      const t = p.tests.find(x => x.anforderung === a.id);
      return [String(nummer(a.id)), `${a.art}: ${a.text}`, [a.wert, a.einheit].filter(Boolean).join(' '), t?.ist ?? '', ERGEBNIS[t?.ergebnis ?? ''], t?.beleg ?? ''];
    });
    s.tabelle([{ titel: 'Nr.', b: 0.7, a: 'm' }, { titel: 'Anforderung', b: 3.6 }, { titel: 'Soll', b: 1.5 }, { titel: 'Ist', b: 1.5 }, { titel: 'Ergebnis', b: 1.7 }, { titel: 'Beleg', b: 3 }], zeilen);
    for (const t of p.tests.filter(x => x.messreihe && x.messreihe.werte.length)) {
      const m = t.messreihe!;
      s.ueberschrift(`Messreihe zu Anforderung ${nummer(t.anforderung)}`, 3);
      messreiheSetzen(s, m);
    }
  },
  produkt(s, p) {
    s.tabelle([{ titel: 'Kriterium', b: 2.4 }, { titel: 'Punkte (0 bis 4)', b: 1.4, a: 'm' }, { titel: 'Begründung', b: 6 }],
      PRODUKTKRITERIEN.map(k => [{ text: k.name, f: 'fett' as const }, typeof p.produkt.punkte[k.id] === 'number' ? String(p.produkt.punkte[k.id]) : '–', p.produkt.text[k.id] ?? '']));
    if (p.produkt.ideen.length) { s.ueberschrift('Optimierungsansätze', 3); s.punkte(p.produkt.ideen.map(n => n.text)); }
  },
  bedienung(s, p) {
    // Zeilen mit „- “ werden Aufzählungen, alles andere Absätze
    const bloecke: { art: 'text' | 'liste'; zeilen: string[] }[] = [];
    for (const z of p.doku.bedienung.replace(/\r/g, '').split('\n')) {
      const liste = /^\s*[-•*]\s+/.test(z);
      const letzter = bloecke[bloecke.length - 1];
      if (!z.trim()) { bloecke.push({ art: 'text', zeilen: [] }); continue; }
      if (letzter && letzter.art === (liste ? 'liste' : 'text') && (liste || letzter.zeilen.length)) letzter.zeilen.push(liste ? z.replace(/^\s*[-•*]\s+/, '') : z);
      else bloecke.push({ art: liste ? 'liste' : 'text', zeilen: [liste ? z.replace(/^\s*[-•*]\s+/, '') : z] });
    }
    for (const b of bloecke.filter(x => x.zeilen.length)) { if (b.art === 'liste') s.punkte(b.zeilen); else s.text(b.zeilen.join('\n'), { nach: 3 }); }
  },
  fotos(s, p, mass) {
    s.bilderRaster(bauFotos(p).map(f => ({ ...f, mass: mass(f.name) })));
  },
  reflexion(s, p) {
    for (const m of p.team) {
      const r = p.reflexionen.find(x => x.person === m.id);
      s.ueberschrift(m.name || 'ohne Namen', 2);
      const leer = { f: 'kursiv' as const, farbe: FARBE.hell };
      s.ueberschrift('Produkt', 3); if (r?.produkt.trim()) s.text(r.produkt); else s.text('Noch nicht geschrieben.', leer);
      s.ueberschrift('Prozess', 3); if (r?.prozess.trim()) s.text(r.prozess); else s.text('Noch nicht geschrieben.', leer);
    }
  },
};

/** Text für Dateinamen: ohne Umlaute, Leer- und Sonderzeichen */
const ascii = (t: string) => t.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue').replace(/ß/g, 'ss')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '');
/** Vorgabe für den Dateinamen: „Solarfahrzeug_Team_Blau_Dokumentation.pdf“ */
export const pdfName = (p: Projekt): string => `${ascii(p.name) || 'Projekt'}_Dokumentation.pdf`;
/** Dateiname der Abgabe: „8a_Solarfahrzeug_Team_Blau.pwz“ */
export function abgabeName(p: Projekt): string {
  const klasse = [...new Set(p.team.map(m => m.klasse).filter(Boolean))].join('-');
  return [ascii(klasse), ascii(p.name) || 'Projekt'].filter(Boolean).join('_') + '.pwz';
}
