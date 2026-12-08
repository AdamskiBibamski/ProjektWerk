/**
 * Präsentationsansicht (BP 2.3 (11): Projektergebnisse präsentieren): Folien entstehen aus dem Projekt, so wie die
 * Doku. Das Team schaltet Folien an und aus und schreibt sich Notizen dazu (in `doku/doku.json`).
 * Rein und ohne Oberfläche, damit testbar; gezeichnet wird in `ui/praesentation.ts`.
 */
import { bauFotos } from './doku';
import { kennwerte, stufenListe, zahlText, type Kennwerte } from './forschung';
import { diagrammMoeglich, type Messreihe } from './messreihe';
import {
  PRODUKTKRITERIEN, PUNKTE_MAX, URTEILE, datumLesbar, ergebnis, nummer, termineSortiert,
  type PraesentationEinstellungen, type Projekt,
} from './modell';

export type { PraesentationEinstellungen };

export type Ton = 'ok' | 'hinweis' | 'fehler' | '';
export type Block =
  | { art: 'titel'; name: string; unter: string; team: string[]; zeile: string; foto: string }
  | { art: 'text'; text: string; gross?: boolean }
  | { art: 'punkte'; punkte: string[] }
  | { art: 'felder'; felder: [string, string][] }
  | { art: 'tabelle'; kopf: string[]; zeilen: { zellen: string[]; ton?: Ton; hervor?: boolean }[]; mitte?: number[]; rest?: string }
  | { art: 'balken'; zeilen: { name: string; wert: number; max: number; text: string; hervor?: boolean }[] }
  | { art: 'fotos'; fotos: { name: string; unterschrift: string }[] }
  | { art: 'versuch'; felder: [string, string][]; messreihe: Messreihe | null }
  | { art: 'streu'; x: string; y: string; kw: Kennwerte[]; verbinden: boolean; box: boolean }
  | { art: 'kennzahlen'; werte: { zahl: string; text: string; ton?: Ton }[] }
  | { art: 'ende'; text: string; unter: string };

export interface Folie {
  /** feste Kennung (für An/Aus und Notizen) */
  id: string;
  /** Kapitel in der Übersicht */
  kapitel: string;
  titel: string;
  bloecke: Block[];
  /** ohne Inhalt aus dem Projekt: aus, bis das Team sie anschaltet */
  leer: boolean;
}


const kurz = (t: string, n: number) => { const s = t.replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };
const zahl = (v: number) => String(v).replace('.', ',');
/** Fotos je Folie */
export const FOTOS_JE_FOLIE = 4;
/** Zeilen je Tabelle, der Rest steht als „und … weitere“ darunter */
export const ZEILEN_MAX = 8;

/** Alle möglichen Folien in Vortragsreihenfolge, auch die abgeschalteten */
export function alleFolien(p: Projekt): Folie[] {
  const f: Folie[] = [];
  const dazu = (id: string, kapitel: string, titel: string, bloecke: Block[], leer = bloecke.length === 0) => f.push({ id, kapitel, titel, bloecke, leer });
  const sb = p.steckbrief; const l = p.loesung; const forschen = p.vorgehen === 'forschen';
  const namen = p.team.map(m => m.name).filter(Boolean);

  // Titel
  const abgabe = termineSortiert(p.termine).filter(t => t.art === 'abgabe' && t.datum).pop();
  dazu('titel', 'Start', p.name, [{
    art: 'titel', name: p.name, unter: p.doku.untertitel || sb.thema, team: namen,
    zeile: [p.doku.schule, abgabe ? datumLesbar(abgabe.datum) : ''].filter(Boolean).join(' · '), foto: p.doku.titelbild,
  }], false);

  // Auftrag
  const auftrag: [string, string][] = ([['Das Problem', sb.problem], ['Unser Ziel', sb.ziel], ['Für wen', sb.fuerWen]] as [string, string][]).filter(([, t]) => t.trim());
  dazu('auftrag', 'Auftrag', 'Unser Auftrag', auftrag.length ? [{ art: 'felder', felder: auftrag.map(([a, t]) => [a, kurz(t, 260)]) }] : []);

  // Team
  const team = p.team.filter(m => m.name).map(m => [m.name, [m.rolle === 'scrumMaster' ? 'Scrum Master' : '', m.aufgabe, m.staerken && `Stärken: ${m.staerken}`].filter(Boolean).join(' · ')] as [string, string]);
  dazu('team', 'Auftrag', 'Unser Team', team.length ? [{ art: 'felder', felder: team }, ...(p.teamvertrag.filter(Boolean).length ? [{ art: 'text' as const, text: `Unser Teamvertrag: ${p.teamvertrag.filter(Boolean).join(' · ')}` }] : [])] : []);

  // Anforderungen
  const anf = [...p.anforderungen].filter(a => a.text.trim()).sort((a, b) => (a.art === b.art ? nummer(a.id) - nummer(b.id) : a.art === 'F' ? -1 : 1));
  if (!forschen) dazu('anforderungen', 'Anforderungen', 'Was muss unser Produkt können?', anf.length ? [{
    art: 'tabelle', kopf: ['Nr.', 'Anforderung', 'Art', 'Soll'], mitte: [0, 2],
    zeilen: anf.slice(0, ZEILEN_MAX).map(a => ({ zellen: [String(nummer(a.id)), kurz(a.text, 90), a.art === 'F' ? 'Fest' : 'Wunsch', kurz([a.wert, a.einheit].filter(Boolean).join(' '), 30)] })),
    rest: anf.length > ZEILEN_MAX ? `und ${anf.length - ZEILEN_MAX} weitere` : undefined,
  }] : []);

  // Lösungsideen (morphologischer Kasten): nur Funktionen mit Ideen
  const fk = l.funktionen.map(fu => ({ fu, tl: l.teilloesungen.filter(t => t.funktion === fu.id && t.text.trim()) })).filter(x => x.tl.length);
  if (p.vorgehen !== 'scrum' && !forschen) {
    dazu('ideen', 'Lösung', 'Unsere Ideen', fk.length ? [
      ...(l.gesamtfunktion ? [{ art: 'text' as const, text: `Gesamtfunktion: ${l.gesamtfunktion}` }] : []),
      { art: 'felder', felder: fk.slice(0, 6).map(x => [x.fu.text, x.tl.map(t => t.text).join(' · ')] as [string, string]) },
    ] : []);
    // Bewertung der Varianten
    const erg = l.varianten.map(v => ({ v, e: ergebnis(l, v.id) })).filter(x => x.e !== null);
    dazu('bewertung', 'Lösung', 'Welche Variante ist die beste?', erg.length ? [
      { art: 'balken', zeilen: erg.map(x => ({ name: x.v.name || 'Variante', wert: x.e!, max: 100, text: `${zahl(x.e!)} %`, hervor: x.v.id === l.gewaehlt })) },
      { art: 'text', text: `Bewertet nach ${l.kriterien.map(k => `${k.text} (${k.gewicht} %)`).join(', ')}.` },
    ] : []);
  }
  // Gewählte Lösung
  const gew = l.varianten.find(v => v.id === l.gewaehlt);
  const loes: Block[] = [];
  if (gew) {
    loes.push({ art: 'text', text: gew.name, gross: true });
    const fw = l.funktionen.map(fu => [fu.text, l.teilloesungen.find(t => t.id === gew.wahl[fu.id])?.text ?? ''] as [string, string]).filter(([, t]) => t);
    if (fw.length) loes.push({ art: 'felder', felder: fw.slice(0, 6) });
  }
  if (l.begruendung.trim()) loes.push({ art: 'text', text: `Warum: ${kurz(l.begruendung, 280)}` });
  if (!forschen) dazu('loesung', 'Lösung', 'Unsere Lösung', loes);
  // Ideenskizze der gewählten Lösung (zum Beispiel aus dem Arbeitsheft)
  const sk = (l.skizzen ?? []).slice(0, FOTOS_JE_FOLIE);
  if (!forschen) dazu('skizze', 'Lösung', 'Unsere Ideenskizze', sk.length ? [{ art: 'fotos', fotos: sk.map((name, i) => ({ name, unterschrift: sk.length > 1 ? `Skizze ${i + 1}` : gew?.name ?? 'Skizze' })) }] : []);

  // Forschungsvorhaben: Frage, Methode, Ergebnisse, Diskussion, Antwort
  if (forschen) {
    const fo = p.forschung; const nawi = fo.art === 'nawi';
    dazu('frage', 'Frage', 'Unsere Forschungsfrage', fo.frage.trim() ? [
      { art: 'text', text: kurz(fo.frage, 200), gross: true },
      ...(fo.hypothese.trim() ? [{ art: 'felder' as const, felder: ([['Hypothese', fo.hypothese], ['Begründung', fo.begruendung]] as [string, string][]).filter(([, t]) => t.trim()).map(([a1, t]) => [a1, kurz(t, 260)] as [string, string]) }] : []),
    ] : []);
    const st = stufenListe(fo.stufen);
    const methode = ([['Wir verändern', fo.aendern], ['Wir messen', [fo.messen, fo.messgeraet && `mit ${fo.messgeraet}`].filter(Boolean).join(' ')], ['Gleich bleibt', fo.gleich.filter(x => x.trim()).join(', ')],
      ['Messplan', st.length ? `${st.length} Stufen (${st.join(', ')}), je ${fo.wiederholungen}-mal` : '']] as [string, string][]).filter(([, t]) => t.trim()).map(([a1, t]) => [a1, kurz(t, 200)] as [string, string]);
    dazu('methode', 'Methode', 'So haben wir gemessen', methode.length ? [{ art: 'felder', felder: methode }] : []);
    const auf = fo.aufbau.slice(0, FOTOS_JE_FOLIE);
    dazu('aufbau', 'Methode', 'Unser Versuchsaufbau', auf.length ? [{ art: 'fotos', fotos: auf.map((name, i) => ({ name, unterschrift: auf.length > 1 ? `Aufbau ${i + 1}` : 'Aufbau' })) }] : []);
    const kw = kennwerte(fo.messreihe);
    dazu('ergebnisse', 'Ergebnisse', 'Das haben wir gemessen', kw.length ? [{ art: 'streu', x: fo.messreihe?.x || fo.aendern, y: fo.messen, kw, verbinden: nawi, box: p.stufe === 'profi' },
      { art: 'tabelle', kopf: [fo.messreihe?.x || 'Stufe', 'Mittelwert', 'Spannweite', 'n'], mitte: [3],
        zeilen: kw.slice(0, ZEILEN_MAX).map(w => ({ zellen: [zahlText(w.stufe), zahlText(w.mittel), `${zahlText(w.min)} bis ${zahlText(w.max)}`, String(w.n)] })) }] : []);
    const urteil = nawi && fo.urteil ? `Hypothese ${URTEILE.find(u => u[0] === fo.urteil)?.[1] ?? ''}` : '';
    const disk = ([['Ergebnis', [urteil, fo.auswertung].filter(x => x.trim()).join(': ')], ...(nawi ? [] : [['Entscheidung', fo.entscheidung]]), ['Fehlerquellen', [fo.fehlerZufall, fo.fehlerSystem].filter(x => x.trim()).join(' ')]] as [string, string][])
      .filter(([, t]) => t.trim()).map(([a1, t]) => [a1, kurz(t, 240)] as [string, string]);
    dazu('diskussion', 'Ergebnisse', 'Was bedeutet das?', disk.length ? [{ art: 'felder', felder: disk }] : []);
    dazu('antwort', 'Ergebnisse', 'Unsere Antwort', fo.fazit.trim() ? [{ art: 'text', text: kurz(fo.fazit, 260), gross: true }, ...(fo.ausblick.trim() ? [{ art: 'text' as const, text: `Als Nächstes: ${kurz(fo.ausblick, 200)}` }] : [])] : []);
  }

  // Umsetzung
  const fertig = p.karten.filter(k => k.spalte === 'erledigt').length;
  const tage = new Set(p.tagebuch.filter(t => t.eintraege.length).map(t => t.datum)).size;
  const sprints = [...p.sprints].sort((a, b) => nummer(a.id) - nummer(b.id));
  const um: Block[] = [];
  if (p.karten.length || sprints.length) {
    um.push({ art: 'kennzahlen', werte: [
      ...(p.vorgehen !== 'vdi' && sprints.length ? [{ zahl: String(sprints.length), text: sprints.length === 1 ? 'Sprint' : 'Sprints' }] : []),
      { zahl: `${fertig} von ${p.karten.length}`, text: 'Arbeitspakete erledigt', ton: p.karten.length && fertig === p.karten.length ? 'ok' as const : '' as const },
      ...(tage ? [{ zahl: String(tage), text: tage === 1 ? 'Tag im Tagebuch' : 'Tage im Tagebuch' }] : []),
    ] });
    const ziele = sprints.filter(s => s.ziel.trim()).map(s => `Sprint ${nummer(s.id)}: ${kurz(s.ziel, 90)}${s.status === 'fertig' ? ' ✓' : ''}`);
    if (p.vorgehen !== 'vdi' && ziele.length) um.push({ art: 'punkte', punkte: ziele.slice(0, 6) });
    else {
      const wichtig = p.karten.filter(k => k.titel.trim()).slice(0, 6).map(k => `${k.titel}${k.spalte === 'erledigt' ? ' ✓' : ''}`);
      if (wichtig.length) um.push({ art: 'punkte', punkte: wichtig });
    }
  }
  dazu('umsetzung', 'Umsetzung', p.vorgehen === 'vdi' ? 'So sind wir vorgegangen' : 'So haben wir gearbeitet', um);

  // Fotos vom Bau, dazu Zeichnungen und Pläne
  const fotos = [...bauFotos(p), ...p.doku.plaene.filter(x => x.foto).map(x => ({ name: x.foto, unterschrift: x.titel || 'Plan' }))];
  const seiten = Math.max(1, Math.ceil(fotos.length / FOTOS_JE_FOLIE));
  for (let i = 0; i < seiten; i++) {
    const teil = fotos.slice(i * FOTOS_JE_FOLIE, (i + 1) * FOTOS_JE_FOLIE);
    dazu(`fotos-${i + 1}`, 'Umsetzung', seiten > 1 ? `So haben wir gebaut (${i + 1}/${seiten})` : 'So haben wir gebaut', teil.length ? [{ art: 'fotos', fotos: teil }] : []);
  }

  // Versuche: eine Folie je Versuch, mit Frage, Vermutung, Ergebnis und Diagramm
  for (const k of p.karten.filter(x => x.versuch)) {
    const v = k.versuch!; const nawi = v.art === 'nawi';
    const urteil = nawi && v.urteil ? `Hypothese ${URTEILE.find(u => u[0] === v.urteil)?.[1] ?? ''}` : '';
    const felder = ([['Frage', v.frage], nawi ? ['Hypothese', v.vermutung] : ['Am besten heißt', v.kriterium],
      ['Ergebnis', [urteil, v.auswertung].filter(x => x.trim()).join(': ')], ...(nawi ? [] : [['Entscheidung', v.entscheidung]])] as [string, string][])
      .filter(([, t]) => t.trim()).map(([a, t]) => [a, kurz(t, 220)] as [string, string]);
    const m = v.messreihe && diagrammMoeglich(v.messreihe) ? v.messreihe : null;
    dazu(`versuch-${k.id}`, 'Versuche', kurz(k.titel || `Versuch ${nummer(k.id)}`, 70), felder.length || m ? [{ art: 'versuch', felder, messreihe: m }] : []);
  }

  // Tests (nicht im Forschungsvorhaben: dort gibt es kein Produkt)
  const tests = anf.map(a => ({ a, t: p.tests.find(x => x.anforderung === a.id) })).filter(x => x.t && x.t.ergebnis);
  const n = (e: string) => tests.filter(x => x.t!.ergebnis === e).length;
  const TON: Record<string, Ton> = { erfuellt: 'ok', teilweise: 'hinweis', nicht: 'fehler' };
  const ERG: Record<string, string> = { erfuellt: '✓ erfüllt', teilweise: '~ teilweise', nicht: '✕ nicht erfüllt' };
  if (!forschen) dazu('tests', 'Prüfen', 'Hält es, was es verspricht?', tests.length ? [
    { art: 'kennzahlen', werte: [{ zahl: String(n('erfuellt')), text: 'erfüllt', ton: 'ok' }, { zahl: String(n('teilweise')), text: 'teilweise', ton: 'hinweis' }, { zahl: String(n('nicht')), text: 'nicht erfüllt', ton: 'fehler' }] },
    { art: 'tabelle', kopf: ['Nr.', 'Anforderung', 'Soll', 'Ist', 'Ergebnis'], mitte: [0],
      zeilen: tests.slice(0, ZEILEN_MAX - 2).map(({ a, t }) => ({ zellen: [String(nummer(a.id)), kurz(a.text, 60), kurz([a.wert, a.einheit].filter(Boolean).join(' '), 24), kurz(t!.ist, 24), ERG[t!.ergebnis]], ton: TON[t!.ergebnis] })),
      rest: tests.length > ZEILEN_MAX - 2 ? `und ${tests.length - ZEILEN_MAX + 2} weitere` : undefined },
  ] : []);

  // Produktbewertung und Verbesserungen
  const pb = PRODUKTKRITERIEN.filter(k => typeof p.produkt.punkte[k.id] === 'number');
  if (!forschen) dazu('produkt', 'Prüfen', 'Wie gut ist unser Produkt?', pb.length ? [
    { art: 'balken', zeilen: pb.map(k => ({ name: k.name, wert: p.produkt.punkte[k.id]!, max: PUNKTE_MAX, text: `${p.produkt.punkte[k.id]} von ${PUNKTE_MAX}` })) },
    ...(pb.some(k => p.produkt.text[k.id]) ? [{ art: 'punkte' as const, punkte: pb.filter(k => p.produkt.text[k.id]).map(k => `${k.name}: ${kurz(p.produkt.text[k.id]!, 120)}`) }] : []),
  ] : []);
  const ideen = p.produkt.ideen.map(x => x.text.trim()).filter(Boolean);
  if (!forschen) dazu('verbessern', 'Prüfen', 'Das würden wir verbessern', ideen.length ? [{ art: 'punkte', punkte: ideen.slice(0, 6).map(t => kurz(t, 120)) }] : []);

  // Fazit: Reflexionen und Retros
  const refl = p.reflexionen.filter(r => r.produkt.trim() || r.prozess.trim())
    .map(r => [p.team.find(m => m.id === r.person)?.name || 'jemand', kurz(r.prozess.trim() || r.produkt.trim(), 200)] as [string, string]);
  const gut = sprints.flatMap(s => s.gut.map(x => x.text.trim())).filter(Boolean);
  dazu('fazit', 'Fazit', 'Was wir gelernt haben', refl.length ? [{ art: 'felder', felder: refl.slice(0, 5) }] : gut.length ? [{ art: 'punkte', punkte: gut.slice(0, 6).map(t => kurz(t, 120)) }] : []);

  dazu('ende', 'Fazit', 'Danke', [{ art: 'ende', text: 'Danke fürs Zuhören!', unter: 'Habt ihr Fragen?' }], false);
  return f;
}

/** Ist die Folie im Vortrag? Leere Folien sind aus, bis das Team sie anschaltet; volle an, bis es sie ausschaltet */
export const folieAn = (f: Folie, e: PraesentationEinstellungen): boolean => f.leer ? e.an.includes(f.id) : !e.aus.includes(f.id);

/** Die Folien des Vortrags */
export const vortragsFolien = (p: Projekt): Folie[] => { const e = p.doku.praesentation; return alleFolien(p).filter(f => folieAn(f, e)); };

/** Folie an- oder ausschalten (ändert die Einstellungen) */
export function folieSchalten(e: PraesentationEinstellungen, f: Folie, an: boolean): void {
  e.aus = e.aus.filter(x => x !== f.id); e.an = e.an.filter(x => x !== f.id);
  if (f.leer && an) e.an.push(f.id);
  if (!f.leer && !an) e.aus.push(f.id);
}

/** Notiz zur Folie setzen; leer = löschen */
export function notizSetzen(e: PraesentationEinstellungen, id: string, text: string): void {
  if (text.trim()) e.notizen[id] = text.slice(0, 2000); else delete e.notizen[id];
}

/** Grobe Redezeit: eine Minute je Folie mit Inhalt, Titel und Ende zählen halb */
export function redezeit(folien: readonly Folie[]): number {
  return Math.max(1, Math.round(folien.reduce((s, f) => s + (f.id === 'titel' || f.id === 'ende' ? 0.5 : 1), 0)));
}
