/**
 * Bewertungsraster der Lehrkraft (Konzept 5.9, Bildungsplan_NIT.md Abschnitt 5): Zeilen sind die Teilkompetenzen
 * BP NIT 2.2 (1)–(13) und 2.3 (1)–(11). Zu jeder Zeile zeigt ProjektWerk Belege aus dem Projekt, je Team und je
 * Person. Die Lehrkraft wählt Zeilen aus und vergibt selbst Stufen. ProjektWerk rechnet keine Note (Konzept 1.4).
 *
 * Das Raster liegt nur am PC der Lehrkraft, nie im Projektordner des Teams. Rein, damit testbar.
 */
import { vorgegebeneTexte } from './vorlagen';
import { ausgewertet, frageFertig, gemessen, messstand, planFertig } from './forschung';
import { beitraege, einheit, zahlText } from './arbeitsfluss';
import { hatWerte } from './messreihe';
import { datumLesbar, PRODUKTKRITERIEN, type Projekt } from './modell';
import { FARBE, Satz, type Messen, type Seite, type Spalte, type Zelle } from './satz';

export interface Kompetenz {
  /** z. B. „2.2-3“ */
  id: string;
  bereich: '2.1' | '2.2' | '2.3';
  nr: number;
  /** Abschnitt im Plan: planen, entwerfen, fertigen … */
  gruppe: string;
  text: string;
  /** abweichende Nummer zum Anzeigen */
  nrText?: string;
}

const k = (bereich: '2.2' | '2.3', nr: number, gruppe: string, text: string): Kompetenz => ({ id: `${bereich}-${nr}`, bereich, nr, gruppe, text });

/** Bereichsnamen im Bildungsplan */
export const BEREICHE: Record<Kompetenz['bereich'], string> = { '2.1': 'Forschung gestalten', '2.2': 'Produkte entwickeln', '2.3': 'Projekte organisieren' };

export const KOMPETENZEN: readonly Kompetenz[] = [
  /* 2.1: eine Zeile mit dem Wortlaut aus 3.2.1 (4); Belege aus den Versuchen an Arbeitspaketen */
  { id: '2.1-1', bereich: '2.1', nr: 1, nrText: '2.1 / 3.2.1 (4)', gruppe: 'forschen', text: 'eigene Forschungsvorhaben planen (zum Beispiel Forschungskreis) und durchführen' },
  k('2.2', 1, 'planen', 'die Realisierbarkeit eines Vorhabens abschätzen'),
  k('2.2', 2, 'planen', 'eine technische Aufgabe hinsichtlich Anforderung und Funktionen analysieren und lösbare Teilprobleme daraus ableiten'),
  k('2.2', 3, 'planen', 'Teillösungen aus verschiedenen Technikbereichen darstellen und durch deren Kombination Lösungskonzepte ableiten und bewerten'),
  k('2.2', 4, 'planen', 'ein Lösungskonzept auswählen und dieses durch Ideenskizzen darstellen'),
  k('2.2', 5, 'entwerfen', 'die Lösung durch Anpassen, Auswahl und Dimensionieren entwickeln'),
  k('2.2', 6, 'entwerfen', 'CAD-Modelle und normorientierte Zeichnungen, Programmablaufpläne und Schaltpläne erstellen'),
  k('2.2', 7, 'fertigen', 'Werkstoffe fachgerecht auswählen'),
  k('2.2', 8, 'fertigen', 'Fertigungsdateien erstellen'),
  k('2.2', 9, 'fertigen', 'einen Prototyp realisieren'),
  k('2.2', 10, 'fertigen', 'Risiken beim praktischen Arbeiten bewerten und daraus Sicherheitsvorkehrungen ableiten'),
  k('2.2', 11, 'fertigen', 'eine Dokumentation der realisierten Lösung erstellen (Zeichnungen, Stücklisten, Schaltpläne, Programmcode, Bedienungsanleitung)'),
  k('2.2', 12, 'fertigen', 'Optimierungsansätze entwickeln'),
  k('2.2', 13, 'fertigen', 'Qualität von Ergebnissen und Produkten bewerten (Funktionalität, Materialeffizienz, Reparierbarkeit, ökologischer Fußabdruck)'),
  k('2.3', 1, 'Projekte planen und strukturieren', 'Projektziele in Arbeitspakete zerlegen und priorisieren'),
  k('2.3', 2, 'Projekte planen und strukturieren', 'eine iterative Entwicklung durch schrittweise Verfeinerung der Projektziele ableiten'),
  k('2.3', 3, 'Projekte planen und strukturieren', 'Projektzwischenstände beschreiben, Probleme analysieren und notwendige Nachsteuerungen planen'),
  k('2.3', 4, 'Projekte planen und strukturieren', 'durch Organisation Ressourcen effizient nutzen'),
  k('2.3', 5, 'im Team kooperieren', 'Verantwortung für den Gruppenerfolg übernehmen und Aufgaben gerecht verteilen'),
  k('2.3', 6, 'im Team kooperieren', 'Aufgaben unter Berücksichtigung eigener Stärken planen und ordnen sowie priorisiert durchführen'),
  k('2.3', 7, 'im Team kooperieren', 'Absprachen planen und deren Einhaltung überprüfen'),
  k('2.3', 8, 'im Team kooperieren', 'konstruktives Feedback zur Verbesserung des Gruppenerfolgs nutzen'),
  k('2.3', 9, 'dokumentieren und reflektieren', 'Zwischen- und Endergebnisse im laufenden Prozess dokumentieren'),
  k('2.3', 10, 'dokumentieren und reflektieren', 'in einer Reflexion das abgeschlossene Projekt (Produkt und Prozess) analysieren und bewerten'),
  k('2.3', 11, 'dokumentieren und reflektieren', 'Ergebnisse durch Präsentation darstellen'),
];

export const kompetenzNr = (x: Kompetenz): string => x.nrText ?? `${x.bereich} (${x.nr})`;

/** Stufen, die die Lehrkraft vergibt; 0 = noch nicht bewertet. Bewusst Worte, keine Punkte */
export const STUFEN = ['', 'in Ansätzen', 'teilweise', 'überwiegend', 'vollständig'] as const;
export type Stufe = 0 | 1 | 2 | 3 | 4;

/** Raster eines Teams; Schlüssel `wer`: „team“ oder die Kennung einer Person */
export interface Bewertung {
  projekt: string;
  name: string;
  /** gewählte Zeilen (Kennungen aus KOMPETENZEN) */
  zeilen: string[];
  stufen: Record<string, Record<string, Stufe>>;
  /** Bemerkung je Zeile */
  bemerkung: Record<string, string>;
  /** Bemerkung je Person (und „team“) */
  gesamt: Record<string, string>;
  geaendertAm: string;
}

export const TEAM = 'team';

export const neueBewertung = (p: Pick<Projekt, 'id' | 'name'>): Bewertung =>
  ({ projekt: p.id, name: p.name, zeilen: KOMPETENZEN.map(x => x.id), stufen: {}, bemerkung: {}, gesamt: {}, geaendertAm: '' });

const obj = (v: unknown): Record<string, unknown> => v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {};
const str = (v: unknown, max = 2000): string => typeof v === 'string' ? v.slice(0, max) : '';
const stufe = (v: unknown): Stufe => typeof v === 'number' && v >= 0 && v <= 4 ? Math.round(v) as Stufe : 0;
const IDS = new Set(KOMPETENZEN.map(x => x.id));

/** Alle gemerkten Raster (am PC der Lehrkraft), nach Projektkennung; Unlesbares fällt weg */
export function bewertungenLesen(text: string | null): Record<string, Bewertung> {
  const r: Record<string, Bewertung> = {};
  try {
    for (const [id, v] of Object.entries(obj(JSON.parse(text || '{}')))) {
      const o = obj(v); if (!id) continue;
      const stufen: Bewertung['stufen'] = {};
      for (const [z, w] of Object.entries(obj(o.stufen))) if (IDS.has(z)) { stufen[z] = {}; for (const [wer, s] of Object.entries(obj(w))) { const x = stufe(s); if (x) stufen[z][wer] = x; } }
      const texte = (x: unknown) => Object.fromEntries(Object.entries(obj(x)).map(([a, b]) => [a, str(b)]).filter(([, b]) => b));
      r[id] = {
        projekt: id, name: str(o.name, 200), zeilen: Array.isArray(o.zeilen) ? o.zeilen.filter((x): x is string => typeof x === 'string' && IDS.has(x)) : KOMPETENZEN.map(x => x.id),
        stufen, bemerkung: texte(o.bemerkung), gesamt: texte(o.gesamt), geaendertAm: str(o.geaendertAm, 40),
      };
    }
  } catch { /* kaputt: leer beginnen */ }
  return r;
}

/* ───────── Belege ───────── */

export interface Beleg {
  /** kurz, für die Tabelle */
  text: string;
  /** gibt es etwas? (sonst grau: „fehlt“) */
  da: boolean;
}

const zahl = (n: number, eins: string, viele: string) => `${n} ${n === 1 ? eins : viele}`;
const b = (da: boolean, text: string): Beleg => ({ da, text });
const voll = (t: string | undefined) => !!t && !!t.trim();

/**
 * Belege aus dem Projekt für eine Zeile; `person`: nur, was dieser Person zuzuordnen ist (Tagebuch, Arbeitspakete,
 * Reflexion, Stärken). Für Zeilen, die nur das Team betreffen, ist die Liste je Person leer.
 */
export function belege(p: Projekt, id: string, person?: string): Beleg[] {
  const fest = p.anforderungen.filter(a => a.art === 'F');
  const karten = person ? p.karten.filter(k => k.verantwortlich.includes(person)) : p.karten;
  const erledigt = karten.filter(k => k.spalte === 'erledigt');
  const tb = p.tagebuch.filter(t => t.eintraege.length && (!person || t.person === person));
  const eintraege = tb.flatMap(t => t.eintraege);
  const fotos = karten.reduce((n, k) => n + k.fotos.length, 0) + eintraege.filter(e => e.foto).length;
  const sprints = p.sprints.filter(s => s.status === 'fertig');
  const r = person ? p.reflexionen.find(x => x.person === person) : undefined;
  const mensch = person ? p.team.find(m => m.id === person) : undefined;
  if (person) {
    switch (id) {
      case '2.2-9': return [b(erledigt.length > 0, `${zahl(erledigt.length, 'Arbeitspaket', 'Arbeitspakete')} erledigt (verantwortlich)`), b(fotos > 0, `${zahl(fotos, 'Foto', 'Fotos')} an eigenen Arbeitspaketen und im Tagebuch`)];
      case '2.3-5': return [b(karten.length > 0, `verantwortlich für ${zahl(karten.length, 'Arbeitspaket', 'Arbeitspakete')}, davon ${erledigt.length} erledigt${einheit(p).punkte ? ` (${zahlText(beitraege(p).find(x => x.person?.id === person)?.punkte ?? 0)} ${einheit(p).name}, gemeinsame anteilig)` : ''}`), b(!!mensch?.aufgabe.trim() || mensch?.rolle === 'scrumMaster', mensch?.rolle === 'scrumMaster' ? 'Rolle: Teamleitung (Scrum Master)' : mensch?.aufgabe.trim() ? `Aufgabe im Team: ${mensch.aufgabe.trim()}` : 'keine Aufgabe im Team eingetragen')];
      case '2.1-1': { const v = karten.filter(x => x.versuch); return [b(v.length > 0, `${zahl(v.length, 'Versuch', 'Versuche')} verantwortet, ${v.filter(x => x.spalte === 'erledigt').length} erledigt`)]; }
      case '2.3-6': return [b(voll(mensch?.staerken), voll(mensch?.staerken) ? `Stärken: ${mensch!.staerken.trim()}` : 'keine Stärken eingetragen')];
      case '2.3-3': { const h = eintraege.filter(e => voll(e.hindernis)).length; return [b(h > 0, `${zahl(h, 'Hindernis', 'Hindernisse')} im Stand-up benannt`)]; }
      case '2.3-9': return [b(tb.length > 0, `Tagebuch an ${zahl(tb.length, 'Tag', 'Tagen')}, ${zahl(eintraege.length, 'Eintrag', 'Einträge')}`), b(fotos > 0, zahl(fotos, 'Foto', 'Fotos'))];
      case '2.3-10': return [b(voll(r?.produkt), voll(r?.produkt) ? `Reflexion Produkt: ${r!.produkt.trim().split(/\s+/).length} Wörter` : 'Reflexion Produkt fehlt'), b(voll(r?.prozess), voll(r?.prozess) ? `Reflexion Prozess: ${r!.prozess.trim().split(/\s+/).length} Wörter` : 'Reflexion Prozess fehlt')];
      default: return [];
    }
  }
  const s = p.steckbrief; const l = p.loesung; const d = p.doku;
  // Was die Vorlage mitbringt, ist kein Beleg für die Arbeit des Teams: Es zählt nur Eigenes, der Rest steht dabei
  const vorgabe = vorgegebeneTexte(p);
  const eigen = (texte: readonly string[]) => texte.filter(t => !vorgabe.has(t)).length;
  const dabei = (texte: readonly string[]) => { const n = texte.length - eigen(texte); return n ? n === texte.length ? ', alle aus der Vorlage' : `, davon ${n} aus der Vorlage` : ''; };
  const anf = p.anforderungen.map(a => a.text); const fun = l.funktionen.map(x => x.text); const ideen = l.teilloesungen.map(x => x.text);
  const krit = l.kriterien.map(x => x.text); const pakete = [...p.backlog.map(x => x.text), ...p.karten.map(x => x.titel)]; const termine = p.termine.filter(x => x.datum).map(x => x.titel);
  switch (id) {
    case '2.1-1': if (p.vorgehen === 'forschen') {
      const fo = p.forschung; const m = messstand(fo);
      return [b(frageFertig(fo), frageFertig(fo) ? 'Frage und begründete Hypothese' : 'Frage oder Hypothese fehlt'), b(fo.quellen.some(q => voll(q.titel)), zahl(fo.quellen.filter(q => voll(q.titel)).length, 'Quelle', 'Quellen')),
        b(planFertig(fo), planFertig(fo) ? `Versuchsplan vollständig (${fo.gleich.filter(voll).length} Kontrollvariablen, ${fo.wiederholungen} Wiederholungen)` : 'Versuchsplan unvollständig'),
        b(gemessen(fo), `${m.da} von ${m.geplant || '?'} Messwerten`), b(ausgewertet(fo), ausgewertet(fo) ? 'ausgewertet mit Fehlerbetrachtung' : 'Auswertung unvollständig'),
        b([fo.guete.objektiv, fo.guete.reliabel, fo.guete.valide].some(voll), 'Gütekriterien betrachtet')];
    } else {
      const v = p.karten.filter(x => x.versuch); const nw = v.filter(x => x.versuch!.art === 'nawi').length;
      const plan = v.filter(x => voll(x.versuch!.frage) && (voll(x.versuch!.vermutung) || voll(x.versuch!.kriterium))).length;
      const gem = v.filter(x => hatWerte(x.versuch!.messreihe)).length;
      const aus = v.filter(x => voll(x.versuch!.auswertung) && (x.versuch!.art === 'nawi' ? !!x.versuch!.urteil : voll(x.versuch!.entscheidung))).length;
      return [b(v.some(x => !vorgabe.has(x.titel)) || plan + gem + aus > 0, v.length ? `${zahl(v.length, 'Versuch', 'Versuche')} (${nw} naturwissenschaftlich, ${v.length - nw} technisch)${dabei(v.map(x => x.titel))}` : 'kein Versuch'),
        b(plan > 0, `${plan} mit Frage und ${nw ? 'Hypothese' : 'Kriterium'}`), b(gem > 0, `${gem} mit Messreihe`), b(aus > 0, `${aus} ausgewertet`)];
    }
    case '2.2-1': { const n = [s.machbarZeit, s.machbarMaterial, s.machbarKoennen].filter(Boolean).length; return [b(n === 3, `„Ist das machbar?“: ${n} von 3 eingeschätzt`), b(voll(s.machbarNotiz), voll(s.machbarNotiz) ? 'mit Notiz' : 'ohne Notiz')]; }
    case '2.2-2': return [b(eigen(anf) > 0, `${zahl(p.anforderungen.length, 'Anforderung', 'Anforderungen')} (${fest.length} Fest-, ${p.anforderungen.length - fest.length} Wunschforderungen)${dabei(anf)}`), b(eigen(fun) > 0, zahl(l.funktionen.length, 'Funktion', 'Funktionen') + dabei(fun))];
    case '2.2-3': return [b(eigen(ideen) > 0 || l.varianten.length > 0, `morphologischer Kasten: ${zahl(l.teilloesungen.length, 'Teillösung', 'Teillösungen')}${dabei(ideen)}, ${zahl(l.varianten.length, 'Variante', 'Varianten')}`), b(Object.keys(l.punkte).length > 0, `Bewertungsmatrix: ${zahl(l.kriterien.length, 'Kriterium', 'Kriterien')}${dabei(krit)}`)];
    case '2.2-4': return [b(!!l.gewaehlt, l.gewaehlt ? `Lösung festgelegt: ${l.varianten.find(v => v.id === l.gewaehlt)?.name || l.gewaehlt}` : 'keine Lösung festgelegt'), b(voll(l.begruendung), voll(l.begruendung) ? 'mit Begründung' : 'ohne Begründung'), b(!!l.skizzen?.length || l.teilloesungen.some(t => t.foto), l.skizzen?.length ? zahl(l.skizzen.length, 'Ideenskizze', 'Ideenskizzen') : l.teilloesungen.some(t => t.foto) ? `Skizzen zu ${zahl(l.teilloesungen.filter(t => t.foto).length, 'Idee', 'Ideen')}` : 'keine Ideenskizze')];
    case '2.2-5': { const r = p.karten.reduce((n, k) => n + (k.rechnungen?.length ?? 0), 0); return [b(eigen(p.karten.map(x => x.titel)) > 0 || erledigt.length > 0, `${zahl(p.karten.length, 'Arbeitspaket', 'Arbeitspakete')}${dabei(p.karten.map(x => x.titel))}, ${erledigt.length} erledigt`), b(r > 0, r ? `${zahl(r, 'Rechnung', 'Rechnungen')} an Arbeitspaketen` : 'keine Rechnung angehängt')]; }
    case '2.2-6': case '2.2-8': { const pl = d.plaene.length; return [b(pl > 0, `${zahl(pl, 'Plan', 'Pläne')} in der Doku${pl ? ` (${d.plaene.map(x => x.titel).filter(Boolean).slice(0, 3).join(', ') || 'ohne Titel'})` : ''}`), ...(id === '2.2-6' ? [b(voll(d.code), voll(d.code) ? 'Programmcode in der Doku' : 'kein Programmcode')] : [])]; }
    case '2.2-7': { const m = d.stueckliste.filter(t => voll(t.material)).length; const w = d.stueckliste.filter(t => voll(t.warum)).length; return [b(m > 0, `Stückliste: ${zahl(d.stueckliste.length, 'Teil', 'Teile')}, ${m} mit Werkstoff`), b(w > 0, w ? `Werkstoffwahl bei ${zahl(w, 'Teil', 'Teilen')} begründet` : 'Werkstoffwahl nicht begründet')]; }
    case '2.2-9': return [b(erledigt.length > 0, `${zahl(erledigt.length, 'Arbeitspaket', 'Arbeitspakete')} erledigt`), b(fotos > 0, `${zahl(fotos, 'Foto', 'Fotos')} vom Bau`)];
    case '2.2-10': { const n = p.karten.filter(k => /sicher|schutz|gefahr|risik/i.test(k.notiz + ' ' + k.haken.map(h => h.text).join(' '))).length; return [b(n > 0, `${zahl(n, 'Arbeitspaket', 'Arbeitspakete')} mit Sicherheitshinweis`)]; }
    case '2.2-11': return [b(d.stueckliste.length > 0, `Stückliste: ${zahl(d.stueckliste.length, 'Teil', 'Teile')}`), b(d.plaene.length > 0, zahl(d.plaene.length, 'Plan', 'Pläne')), b(voll(d.bedienung), voll(d.bedienung) ? 'Bedienungsanleitung geschrieben' : 'Bedienungsanleitung fehlt'), b(!!d.abgegeben, d.abgegeben ? 'abgegeben' : 'noch nicht abgegeben')];
    case '2.2-12': { const i = p.produkt.ideen.length; return [b(i > 0, `${zahl(i, 'Optimierungsansatz', 'Optimierungsansätze')}, ${p.produkt.ideen.filter(x => x.karte).length} als Arbeitspaket`)]; }
    case '2.2-13': { const n = PRODUKTKRITERIEN.filter(x => p.produkt.punkte[x.id] !== undefined).length; const t = p.tests.filter(x => x.ergebnis).length; return [b(n > 0, `Produktbewertung: ${n} von ${PRODUKTKRITERIEN.length} Kriterien`), b(t > 0, `${zahl(t, 'Test', 'Tests')} mit Ergebnis`)]; }
    case '2.3-1': return [b(eigen(pakete) > 0, `Backlog: ${zahl(p.backlog.length, 'Eintrag', 'Einträge')}, Board: ${zahl(p.karten.length, 'Arbeitspaket', 'Arbeitspakete')}${dabei(pakete)}`)];
    case '2.3-2': return [b(p.sprints.length > 0, `${zahl(p.sprints.length, 'Sprint', 'Sprints')}, ${sprints.length} fertig, ${p.sprints.filter(x => voll(x.ziel)).length} mit Ziel`)];
    case '2.3-3': { const h = p.tagebuch.flatMap(t => t.eintraege).filter(e => voll(e.hindernis)).length; return [b(sprints.some(x => voll(x.gezeigt)), `${zahl(sprints.filter(x => voll(x.gezeigt)).length, 'Review', 'Reviews')} beschrieben`), b(h > 0, `${zahl(h, 'Hindernis', 'Hindernisse')} im Stand-up benannt`)]; }
    case '2.3-4': { const t = termine.length; return [b(eigen(termine) > 0, `${zahl(t, 'Termin', 'Termine')} in der Zeitleiste${dabei(termine)}`), b(d.stueckliste.length > 0, `Material in der Stückliste: ${zahl(d.stueckliste.length, 'Teil', 'Teile')}`)]; }
    case '2.3-5': { const ohne = p.karten.filter(k => !k.verantwortlich.length).length; return [b(p.team.length > 0, `${zahl(p.team.length, 'Person', 'Personen')} mit Rolle`), b(p.karten.length > 0 && ohne === 0, ohne ? `${zahl(ohne, 'Arbeitspaket', 'Arbeitspakete')} ohne Verantwortliche` : 'alle Arbeitspakete verteilt')]; }
    case '2.3-6': { const n = p.team.filter(m => voll(m.staerken)).length; return [b(n > 0, `Stärken bei ${n} von ${p.team.length} Personen`)]; }
    case '2.3-7': { const v = sprints.flatMap(x => x.vertrag).filter(Boolean).length; return [b(p.teamvertrag.length > 0, `Teamvertrag: ${zahl(p.teamvertrag.length, 'Regel', 'Regeln')}`), b(v > 0, `Einhaltung ${zahl(v, 'mal', 'mal')} im Rückblick geprüft`)]; }
    case '2.3-8': { const n = sprints.reduce((a, x) => a + x.aendern.length, 0); return [b(sprints.some(x => x.gut.length + x.schlecht.length > 0), `${zahl(sprints.filter(x => x.gut.length + x.schlecht.length > 0).length, 'Rückblick', 'Rückblicke')}`), b(n > 0, `${zahl(n, 'Änderung', 'Änderungen')} beschlossen`), b(p.rueckmeldungen.length > 0, `${zahl(p.rueckmeldungen.length, 'Rückmeldung', 'Rückmeldungen')} der Lehrkraft`)]; }
    case '2.3-9': return [b(tb.length > 0, `Tagebuch: ${zahl(eintraege.length, 'Eintrag', 'Einträge')} an ${zahl(new Set(tb.map(t => t.datum)).size, 'Tag', 'Tagen')}`), b(fotos > 0, zahl(fotos, 'Foto', 'Fotos'))];
    case '2.3-10': { const n = p.team.filter(m => p.reflexionen.some(x => x.person === m.id && voll(x.produkt) && voll(x.prozess))).length; return [b(p.team.length > 0 && n === p.team.length, `Reflexion von ${n} von ${p.team.length} Personen`)]; }
    case '2.3-11': return [b(false, 'Präsentation: Eindruck der Lehrkraft')];
    default: return [];
  }
}

/* ───────── Export ───────── */

const csvFeld = (t: string) => /[;"\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;

/**
 * CSV für Tabellenprogramme (Semikolon, UTF-8 mit BOM, damit Excel Umlaute erkennt): je gewählte Zeile Nummer,
 * Teilkompetenz, Belege, Stufe Team, Stufe je Person, Bemerkung.
 */
export function bewertungCsv(p: Projekt, bw: Bewertung): string {
  const personen = p.team;
  const kopf = ['Nr.', 'Teilkompetenz', 'Belege', 'Team', ...personen.map(m => m.name || 'ohne Namen'), 'Bemerkung'];
  const zeilen = KOMPETENZEN.filter(x => bw.zeilen.includes(x.id)).map(x => [
    kompetenzNr(x), x.text, belege(p, x.id).map(y => y.text).join(' · '),
    STUFEN[bw.stufen[x.id]?.[TEAM] ?? 0], ...personen.map(m => STUFEN[bw.stufen[x.id]?.[m.id] ?? 0]), bw.bemerkung[x.id] ?? '',
  ]);
  const gesamt = ['', 'Bemerkung insgesamt', '', bw.gesamt[TEAM] ?? '', ...personen.map(m => bw.gesamt[m.id] ?? ''), ''];
  return '﻿' + [kopf, ...zeilen, gesamt].map(z => z.map(csvFeld).join(';')).join('\r\n') + '\r\n';
}

/** Dateiname ohne Zeichen, die Windows nicht mag */
export const bewertungDateiname = (p: Pick<Projekt, 'name'>, endung: 'csv' | 'pdf'): string =>
  `Bewertung_${(p.name.trim() || 'Projekt').replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '_').slice(0, 60)}.${endung}`;

/**
 * Raster als A4-Seiten (für das PDF): Kopf mit Team und Stand, dann je gewählte Zeile Teilkompetenz mit Belegen und
 * die Stufen für Team und Personen, am Ende die Bemerkungen. Keine Note, keine Summe.
 */
export function bewertungSetzen(p: Projekt, bw: Bewertung, messen: Messen, stand: string): Seite[] {
  const s = new Satz(messen);
  s.ueberschrift(`Bewertungsraster: ${p.name}`, 1);
  s.felder([
    ['Team', p.team.map(m => m.name || 'ohne Namen').join(', ')],
    ['Vorlage', p.vorlage?.name ?? ''],
    ['Stand', datumLesbar(stand)],
  ]);
  s.text('Teilkompetenzen nach Bildungsplan NIT 2.1 (Forschung gestalten), 2.2 (Produkte entwickeln) und 2.3 (Projekte organisieren). Die Belege stammen aus dem Projekt; die Stufen vergibt die Lehrkraft.', { s: 9, farbe: FARBE.grau, nach: 4 });
  const personen = p.team;
  const spalten: Spalte[] = [
    { titel: 'Nr.', b: 14 }, { titel: 'Teilkompetenz und Belege', b: 66 }, { titel: 'Team', b: 23, a: 'm' },
    ...personen.map(m => ({ titel: m.name || 'ohne Namen', b: 23, a: 'm' as const })), { titel: 'Bemerkung', b: 34 },
  ];
  const zeilen: Zelle[][] = KOMPETENZEN.filter(x => bw.zeilen.includes(x.id)).map(x => {
    const bl = belege(p, x.id).map(y => `${y.da ? '✓' : '–'} ${y.text}`).join('\n');
    return [
      { text: kompetenzNr(x), f: 'fett' }, `${x.text}${bl ? '\n' + bl : ''}`,
      STUFEN[bw.stufen[x.id]?.[TEAM] ?? 0] || '–', ...personen.map(m => STUFEN[bw.stufen[x.id]?.[m.id] ?? 0] || '–'), bw.bemerkung[x.id] ?? '',
    ];
  });
  s.tabelle(spalten, zeilen, { s: 8 });
  const bem: [string, string][] = [['Team', bw.gesamt[TEAM] ?? ''], ...personen.map(m => [m.name || 'ohne Namen', bw.gesamt[m.id] ?? ''] as [string, string])];
  if (bem.some(([, t]) => t.trim())) { s.ueberschrift('Bemerkungen', 2); s.felder(bem.filter(([, t]) => t.trim())); }
  s.fusszeilen(`${p.name} · Bewertungsraster`, 1);
  return s.seiten;
}
