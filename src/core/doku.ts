/**
 * Projektdokumentation (⑥, Konzept 5.6): Was im Projekt steht, *ist* schon die Doku. Hier stehen die Kapitel, ihre
 * Reihenfolge nach dem Vorgehen, was „leer“ heißt, und der Satz aller Kapitel auf A4-Seiten (`dokuSetzen`).
 * Rein und ohne Oberfläche, damit testbar.
 */
import { schaetzWert } from './arbeitsfluss';
import { begriff } from './begriffe';
import { arbeitsflussSetzen } from './dokuFluss';
import {
  PRODUKTKRITERIEN, datumLesbar, ergebnis, gewichtSumme, nummer, termineSortiert, URTEILE,
  type PlanArt, type Projekt,
} from './modell';
import { FARBE, RAND, A4, Satz, type Mass, type Messen, type Seite, type Zelle } from './satz';
import { achsenName, histogramm } from './histogramm';
import { datenreihen, diagrammMoeglich, type Messreihe } from './messreihe';
import { kennwerte, stufenListe, VERLAESSLICH, zahlText } from './forschung';
import { mitSprints, VORGEHEN } from './schritte';
import { anzeigeName, programmNamen, programmVon, PROGRAMME } from './werkdateien';

export type KapitelId =
  | 'auftrag' | 'anforderungen' | 'backlog' | 'loesung' | 'umsetzung' | 'versuche' | 'tagebuch' | 'stueckliste' | 'plaene' | 'rechnungen' | 'code'
  | 'tests' | 'produkt' | 'bedienung' | 'fotos' | 'reflexion'
  | 'einleitung' | 'methode' | 'ergebnisse' | 'diskussion' | 'fazit' | 'quellen';

export interface KapitelInfo { id: KapitelId; titel: string; erklaerung: string; nurScrum?: boolean; nurVdi?: boolean; nurForschen?: boolean }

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
  { id: 'einleitung', titel: 'Einleitung', erklaerung: 'Beobachtung, Forschungsfrage, Hypothese mit Begründung, Vorwissen', nurForschen: true },
  { id: 'methode', titel: 'Material und Methode', erklaerung: 'Variablen, Messplan, Ablauf, Aufbau, Material, Sicherheit', nurForschen: true },
  { id: 'ergebnisse', titel: 'Ergebnisse', erklaerung: 'Messwerte, Kennwerte je Stufe, Diagramm', nurForschen: true },
  { id: 'diskussion', titel: 'Diskussion', erklaerung: 'Deutung, Hypothese bewertet, Fehlerbetrachtung, Gütekriterien', nurForschen: true },
  { id: 'fazit', titel: 'Fazit und Ausblick', erklaerung: 'Antwort auf die Forschungsfrage, nächste Fragen', nurForschen: true },
  { id: 'quellen', titel: 'Quellen', erklaerung: 'Bücher, Internetseiten und andere Quellen mit Fundstelle', nurForschen: true },
];

/** Reihenfolge im Forschungsbericht: erst der Bericht wie in der Wissenschaft, dann Arbeitsfluss, Reflexion, Quellen */
const FORSCHUNGSBERICHT: readonly KapitelId[] = ['auftrag', 'einleitung', 'methode', 'ergebnisse', 'diskussion', 'fazit', 'backlog', 'umsetzung', 'versuche', 'tagebuch', 'plaene', 'rechnungen', 'code', 'fotos', 'reflexion', 'quellen'];

export const kapitelInfo = (id: string): KapitelInfo | undefined => KAPITEL.find(k => k.id === id);
const umsetzungTitel = (p: Projekt) => p.vorgehen === 'vdi' ? 'Umsetzung: Arbeitspakete' : p.vorgehen === 'forschen' ? 'Durchführung' : 'Umsetzung in Sprints';
/** Projektdokumentation oder, im Forschungsvorhaben, Forschungsbericht */
export const dokuName = (p: Projekt) => p.vorgehen === 'forschen' ? 'Forschungsbericht' : 'Projektdokumentation';

/** Fotos aus Arbeitspaketen und Tagebuch, mit Unterschrift (Kapitel „Fotos vom Bau“; Fotos der Belege stehen im Testplan) */
export function bauFotos(p: Projekt): { name: string; unterschrift: string }[] {
  const out: { name: string; unterschrift: string }[] = []; const da = new Set<string>();
  const dazu = (name: string, u: string) => { if (name && !da.has(name)) { da.add(name); out.push({ name, unterschrift: u }); } };
  for (const k of p.karten) k.fotos.forEach(f => dazu(f, `Arbeitspaket ${nummer(k.id)}${k.titel ? ` „${k.titel}“` : ''}`));
  for (const t of [...p.tagebuch].sort((a, b) => a.datum < b.datum ? -1 : 1)) for (const e of t.eintraege) if (e.foto) dazu(e.foto, `${personName(p, t.person)}, ${datumLesbar(t.datum)}${e.text ? `: ${kurz(e.text, 60)}` : ''}`);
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
    case 'einleitung': return !p.forschung.frage.trim() && !p.forschung.hypothese.trim() && !p.forschung.beobachtung.trim();
    case 'methode': return !p.forschung.aendern.trim() && !p.forschung.messen.trim() && !p.forschung.ablauf.trim() && !p.forschung.aufbau.length;
    case 'ergebnisse': return !kennwerte(p.forschung.messreihe).length;
    case 'diskussion': { const f = p.forschung; return !f.auswertung.trim() && !f.urteil && !f.entscheidung.trim() && !f.fehlerZufall.trim() && !f.fehlerSystem.trim(); }
    case 'fazit': return !p.forschung.fazit.trim() && !p.forschung.ausblick.trim();
    case 'quellen': return !p.forschung.quellen.some(q => q.titel.trim());
  }
}

export interface KapitelStand { id: KapitelId; titel: string; erklaerung: string; an: boolean; pflicht: boolean; leer: boolean; /** kommt ins PDF */ drin: boolean }

/** Kapitel, die im Vorgehen vorkommen, mit Stand (an/aus, Pflicht, leer) */
export function kapitelListe(p: Projekt): KapitelStand[] {
  const pflicht = new Set(p.vorlage?.pflichtkapitel ?? []);
  const liste = p.vorgehen === 'forschen'
    ? FORSCHUNGSBERICHT.map(id => KAPITEL.find(k => k.id === id)!)
    : KAPITEL.filter(k => !k.nurForschen && !(k.nurScrum && p.vorgehen === 'vdi') && !(k.nurVdi && p.vorgehen === 'scrum'));
  return liste.map(k => {
    const istPflicht = pflicht.has(k.id); const leer = kapitelLeer(p, k.id);
    const an = istPflicht || p.doku.kapitel[k.id] !== false;
    return { id: k.id, titel: k.id === 'umsetzung' ? umsetzungTitel(p) : k.titel, erklaerung: k.erklaerung, an, pflicht: istPflicht, leer, drin: an && (!leer || istPflicht) };
  });
}

export const PLANARTEN: readonly (readonly [PlanArt, string])[] = [['zeichnung', 'Zeichnung'], ['schaltplan', 'Schaltplan'], ['datenblatt', 'Datenblatt'], ['sonstiges', 'Sonstiges']];

/** Zahl aus einer Eingabe wie „3,50 €“; null, wenn keine */
/** Diagramm und Wertetabelle einer Messreihe (eine oder mehrere Datenreihen) */
function messreiheSetzen(s: Satz, m: Messreihe, groesse = ''): void {
  const h = m.diagramm === 'histogramm' ? histogramm(m) : null;
  if (h) s.histogramm(achsenName(m, groesse), h);
  else if (m.diagramm !== 'histogramm' && diagrammMoeglich(m)) s.diagramm(m.x || 'x', m.reihen.length === 1 ? (m.reihen[0] || 'y') : '', datenreihen(m));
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
export function dokuSetzen(p: Projekt, messen: Messen, mass: (name: string) => Mass | null, o: { stand: string; heute?: string }): DokuSatz {
  const s = new Satz(messen);
  const liste = kapitelListe(p).filter(k => k.drin);
  deckblatt(s, p, mass, o.stand);
  s.neueSeite(); const inhaltSeite = s.seitenNr;
  const kapitelSeiten: Partial<Record<KapitelId, number>> = {};
  liste.forEach((k, i) => {
    s.neueSeite(); kapitelSeiten[k.id] = s.seitenNr;
    s.ueberschrift(`${i + 1} ${k.titel}`, 1);
    if (k.leer) { s.text('Dieses Kapitel fehlt noch.', { f: 'kursiv', farbe: FARBE.fehlt }); return; }
    KAPITEL_SATZ[k.id](s, p, mass, o.heute ?? new Date().toISOString().slice(0, 10));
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
  s.fusszeilen(`${p.name} · ${dokuName(p)}`, 2);
  return { seiten: s.seiten, kapitelSeiten };
}

function deckblatt(s: Satz, p: Projekt, mass: (n: string) => Mass | null, stand: string): void {
  const d = p.doku;
  s.op({ t: 'flaeche', x: 0, y: 0, w: A4.b, h: 8, farbe: FARBE.akzent });
  s.y = 46;
  s.text(dokuName(p), { s: 12, f: 'fett', farbe: FARBE.akzent, nach: 3 });
  s.text(p.name, { s: 28, f: 'fett', nach: 2 });
  const unter = d.untertitel || (p.vorgehen === 'forschen' ? p.forschung.frage : '') || p.steckbrief.ziel || p.steckbrief.thema;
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

type KapitelSatz = (s: Satz, p: Projekt, mass: (n: string) => Mass | null, heute: string) => void;
const MACHBAR: Record<string, string> = { '': 'nicht eingeschätzt', ja: 'ja', unsicher: 'unsicher', nein: 'nein' };
const ERGEBNIS: Record<string, Zelle> = { '': '–', erfuellt: { text: '✓ erfüllt', farbe: '#157f43' }, teilweise: { text: '~ teilweise', farbe: '#8a5a12' }, nicht: { text: '✕ nicht erfüllt', farbe: '#b22f2c' } };
const ROLLE = (p: Projekt, r: string) => r === 'scrumMaster' ? (!mitSprints(p.vorgehen) ? 'Projektleitung' : begriff('scrumMaster', p.stufe)) : 'Teammitglied';

const KAPITEL_SATZ: Record<KapitelId, KapitelSatz> = {
  einleitung(s, p) {
    const f = p.forschung; const nawi = f.art === 'nawi';
    if (f.beobachtung.trim()) { s.ueberschrift('Beobachtung', 2); s.text(f.beobachtung); }
    s.ueberschrift('Forschungsfrage', 2);
    s.text(f.frage || 'noch offen', { f: 'fett' });
    s.text(nawi ? 'Naturwissenschaftliche Frage: Wir wollen verstehen, wie zwei Größen zusammenhängen.' : 'Technische Frage: Wir wollen herausfinden, welche Lösung am besten ist.', { s: 9, farbe: FARBE.grau });
    s.ueberschrift('Hypothese', 2);
    s.felder([['Hypothese', f.hypothese], ['Begründung', f.begruendung]].filter(([, w]) => w.trim()) as [string, string][]);
    if (f.vorwissen.trim()) { s.ueberschrift('Vorwissen', 2); s.text(f.vorwissen); }
  },
  methode(s, p, mass) {
    const f = p.forschung; const st = stufenListe(f.stufen);
    s.ueberschrift('Variablen', 2);
    s.felder(([['Wir verändern', f.aendern], ['Wir messen', f.messen], ['Messgerät', f.messgeraet], ['Gleich bleibt', f.gleich.filter(x => x.trim()).join(', ')]] as [string, string][]).filter(([, w]) => w.trim()), { breiteLinks: 32 });
    s.ueberschrift('Messplan', 2);
    s.felder(([['Stufen', f.stufen], ['Wiederholungen', `${f.wiederholungen} je Stufe${st.length ? `, zusammen ${st.length * f.wiederholungen} Messwerte` : ''}`]] as [string, string][]).filter(([, w]) => w.trim()), { breiteLinks: 32 });
    if (f.ablauf.trim()) { s.ueberschrift('Ablauf', 3); s.text(f.ablauf); }
    if (f.aufbau.length) { s.ueberschrift('Aufbau', 2); if (f.aufbau.length === 1) s.bild(f.aufbau[0], mass(f.aufbau[0]), 'Versuchsaufbau', { maxH: 110 }); else s.bilderRaster(f.aufbau.map((n, i) => ({ name: n, unterschrift: `Aufbau ${i + 1}`, mass: mass(n) }))); }
    const rest = ([['Material und Geräte', f.material], ['Sicherheit', f.sicherheit], ['Vorversuch', f.vorversuch]] as [string, string][]).filter(([, w]) => w.trim());
    if (rest.length) { s.ueberschrift('Material, Sicherheit, Vorversuch', 2); s.felder(rest, { breiteLinks: 32 }); }
  },
  ergebnisse(s, p) {
    const f = p.forschung; const m = f.messreihe!; const kw = kennwerte(m);
    s.ueberschrift('Messwerte', 2);
    const n = m.reihen.length;
    s.tabelle([{ titel: m.x || 'Stufe', b: 1.4, a: 'r' }, ...m.reihen.map((r, i) => ({ titel: r || `Wiederholung ${i + 1}`, b: 1.4, a: 'r' as const }))], m.werte.map(w => w.slice(0, n + 1)));
    s.ueberschrift('Kennwerte je Stufe', 2);
    s.tabelle([{ titel: m.x || 'Stufe', b: 1.5, a: 'r' }, { titel: 'n', b: 0.6, a: 'r' }, { titel: 'Mittelwert', b: 1.4, a: 'r' }, { titel: 'Median', b: 1.3, a: 'r' }, { titel: 'kleinster', b: 1.3, a: 'r' }, { titel: 'größter', b: 1.3, a: 'r' }, { titel: 'Spannweite', b: 1.4, a: 'r' }],
      kw.map(w => [zahlText(w.stufe), String(w.n), { text: zahlText(w.mittel), f: 'fett' as const }, zahlText(w.median), zahlText(w.min), zahlText(w.max), zahlText(w.max - w.min)]));
    s.ueberschrift('Diagramm', 2);
    s.kennwertDiagramm(m.x || f.aendern || 'Stufe', f.messen || (n === 1 ? m.reihen[0] : '') || 'Messwert', kw, { verbinden: f.art === 'nawi', box: p.stufe === 'profi' });
  },
  diskussion(s, p) {
    const f = p.forschung; const nawi = f.art === 'nawi';
    if (f.auswertung.trim()) { s.ueberschrift('Deutung der Ergebnisse', 2); s.text(f.auswertung); }
    if (nawi) { s.ueberschrift('Hypothese', 2); s.felder([['Hypothese', f.hypothese], ['Ergebnis', f.urteil ? `${URTEILE.find(u => u[0] === f.urteil)?.[1] ?? ''}` : 'noch nicht bewertet']].filter(([, w]) => w.trim()) as [string, string][]); }
    else if (f.entscheidung.trim()) { s.ueberschrift('Entscheidung', 2); s.text(f.entscheidung); }
    const fehler = ([['Zufällige Fehler', f.fehlerZufall], ['Systematische Fehler', f.fehlerSystem]] as [string, string][]).filter(([, w]) => w.trim());
    if (fehler.length) { s.ueberschrift('Fehlerbetrachtung', 2); s.felder(fehler, { breiteLinks: 38 }); }
    const guete = ([['Objektivität', f.guete.objektiv], ['Reliabilität', f.guete.reliabel], ['Validität', f.guete.valide]] as [string, string][]).filter(([, w]) => w.trim());
    if (guete.length) { s.ueberschrift('Gütekriterien', 2); s.felder(guete, { breiteLinks: 38 }); }
  },
  fazit(s, p) {
    const f = p.forschung;
    if (f.fazit.trim()) { s.ueberschrift('Antwort auf die Forschungsfrage', 2); s.text(f.fazit); }
    if (f.ausblick.trim()) { s.ueberschrift('Ausblick', 2); s.text(f.ausblick); }
  },
  quellen(s, p) {
    const ql = p.forschung.quellen.filter(q => q.titel.trim());
    s.tabelle([{ titel: 'Nr.', b: 0.9, a: 'm' }, { titel: 'Quelle', b: 4 }, { titel: 'Fundstelle', b: 2.8 }, { titel: 'Verlässlich?', b: 2.1 }, { titel: 'Was steht drin?', b: 3.4 }],
      ql.map((q, i) => [`[${i + 1}]`, q.titel, q.fundstelle, VERLAESSLICH.find(v => v[0] === q.verlaesslich)?.[1] ?? '', q.notiz]));
  },
  auftrag(s, p) {
    const sb = p.steckbrief;
    if (p.vorlage?.auftrag) { s.ueberschrift('Auftrag', 2); s.text(p.vorlage.auftrag); }
    s.ueberschrift('Steckbrief', 2);
    s.felder([['Thema', sb.thema], ['Problemstellung', sb.problem], ['Ziel', sb.ziel], ...(p.vorgehen !== 'forschen' || sb.fuerWen.trim() ? [['Für wen', sb.fuerWen] as [string, string]] : [])]);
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
    const g: Record<number, string> = { 1: 'klein', 3: 'mittel', 5: 'groß' };
    const geschaetzt = p.backlog.some(b => b.punkte > 0);
    const wert = (n: number) => !n ? '' : p.stufe === 'einstieg' ? g[schaetzWert(n, p.stufe)] : String(n);
    s.text('Oben steht das Wichtigste.', { s: 9, farbe: FARBE.grau });
    // die Spalte Anforderungen nur, wenn ein Eintrag welche nennt (ein Forschungsvorhaben hat keine)
    const mitAnf = p.backlog.some(b => b.anforderungen.length);
    s.tabelle([{ titel: 'Nr.', b: 0.7, a: 'm' }, { titel: 'Eintrag', b: 6 }, ...(mitAnf ? [{ titel: 'Anforderungen', b: 2 }] : []), ...(geschaetzt ? [{ titel: p.stufe === 'einstieg' ? 'Größe' : 'Story Points', b: 1.3, a: 'm' as const }] : [])],
      p.backlog.map((b, i) => [String(i + 1), b.text, ...(mitAnf ? [b.anforderungen.map(a => String(nummer(a))).join(', ')] : []), ...(geschaetzt ? [wert(b.punkte)] : [])]));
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
  umsetzung(s, p, _mass, heute) { arbeitsflussSetzen(s, p, heute); },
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
      if (v.messreihe && v.messreihe.werte.length) messreiheSetzen(s, v.messreihe, v.messen);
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
      s.ueberschrift(`Dateien aus ${programmNamen('und')}`, 3);
      s.tabelle([{ titel: 'Datei', b: 3.4 }, { titel: 'Programm', b: 1.4 }, { titel: 'gehört zu', b: 3.6 }],
        dateien.map(({ d, wo }) => [anzeigeName(d.datei), PROGRAMME[programmVon(d.datei) ?? 'masswerk'].name, wo]));
      s.text('Die Dateien liegen im Projektordner unter „anhaenge“ und sind in der Abgabe enthalten.', { s: 8.5, farbe: FARBE.grau });
    }
  },
  code(s, p) {
    s.text(p.doku.code, { s: 8, f: 'mono', nach: 2 });
  },
  tests(s, p, mass) {
    const zeilen = p.anforderungen.map(a => {
      const t = p.tests.find(x => x.anforderung === a.id);
      const n = t?.belege.length ?? 0;
      return [String(nummer(a.id)), `${a.art}: ${a.text}`, [a.wert, a.einheit].filter(Boolean).join(' '), t?.ist ?? '', ERGEBNIS[t?.ergebnis ?? ''], n ? `${n} ${n === 1 ? 'Beleg' : 'Belege'}` : ''];
    });
    s.tabelle([{ titel: 'Nr.', b: 0.7, a: 'm' }, { titel: 'Anforderung', b: 4.2 }, { titel: 'Soll', b: 1.6 }, { titel: 'Ist', b: 1.6 }, { titel: 'Ergebnis', b: 1.7 }, { titel: 'Belege', b: 1.4, a: 'm' }], zeilen);
    // je Test die Belege: Texte als Liste, Fotos zu zweit nebeneinander mit ihrem Text als Unterschrift
    const mitBeleg = p.anforderungen.map(a => ({ a, t: p.tests.find(x => x.anforderung === a.id) })).filter(x => x.t?.belege.length);
    if (mitBeleg.length) s.ueberschrift('Belege', 2);
    for (const { a, t } of mitBeleg) {
      s.ueberschrift(`Anforderung ${nummer(a.id)}: ${kurz(a.text, 90)}`, 3);
      const texte = t!.belege.filter(b => !b.foto && b.text); const fotos = t!.belege.filter(b => b.foto);
      if (texte.length) s.punkte(texte.map(b => b.text));
      if (fotos.length) s.bilderRaster(fotos.map(b => ({ name: b.foto, mass: mass(b.foto), unterschrift: b.text })), 2, 58);
    }
    for (const t of p.tests.filter(x => x.messreihe && x.messreihe.werte.length)) {
      const m = t.messreihe!;
      s.ueberschrift(`Messreihe zu Anforderung ${nummer(t.anforderung)}`, 3);
      const einheit = p.anforderungen.find(a => a.id === t.anforderung)?.einheit;
      messreiheSetzen(s, m, einheit ? `Messwert in ${einheit}` : '');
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
