/**
 * Projektcheck (Konzept 5.7): das Gegenstück zu Maßwerks Prüfbericht. Befunde in Schülersprache mit „Warum?“ und
 * Sprungziel. Fehler (✕) halten die Abgabe auf, Hinweise (!) helfen. Rein, damit testbar.
 */
import { ergebnis, gewichtSumme, nummer, tageDazu, varianteVollstaendig, type Machbar, type Projekt } from './modell';
import { hatWerte } from './messreihe';
import { mitSprints, type Schritt } from './schritte';
import { kapitelListe } from './doku';
import { kennwerte, messstand, stufenListe } from './forschung';
import { meilensteine, type MeilensteinPruefung } from './meilensteine';

export type BefundArt = 'fehler' | 'hinweis';

export interface Befund {
  /** stabile Kennung, z. B. „anf-pruef-A-004“ (zum Abschalten durch die Lehrkraft, Etappe 5) */
  id: string;
  art: BefundArt;
  titel: string;
  warum: string;
  /** wohin der Klick springt */
  schritt: Schritt;
  /** Eintrag im Schritt (Anforderung, Funktion, Variante …) oder Feld im Steckbrief */
  ziel?: string;
  /** Teil der Fläche, zum Beispiel Planen: sprint/backlog, Sprint-Ende: review/retro, Prüfen: testplan/produkt/reflexion */
  teil?: string;
}

export type Ampel = 'gruen' | 'gelb' | 'rot';

const offen = (w: string) => /…|\.\.\./.test(w);
const datumKurz = (d: string) => d.split('-').reverse().slice(0, 2).join('.') + '.';

/** `heute` (JJJJ-MM-TT) für Prüfungen mit Datum; leer = ohne sie */
export function pruefen(p: Projekt, heute = ''): Befund[] {
  const b: Befund[] = [];
  const add = (x: Befund) => b.push(x);
  const sb = p.steckbrief;
  const scrum = mitSprints(p.vorgehen);
  const forschen = p.vorgehen === 'forschen';

  /* Auftrag */
  if (!sb.thema.trim()) add({ id: 'sb-thema', art: 'hinweis', titel: 'Das Thema fehlt im Steckbrief.', warum: 'Das Thema sagt in wenigen Wörtern, worum es in eurem Projekt geht.', schritt: 'auftrag', ziel: 'thema' });
  if (!sb.problem.trim()) add({ id: 'sb-problem', art: 'hinweis', titel: 'Die Problemstellung fehlt.', warum: 'Wer das Problem kennt, findet bessere Lösungen und kann am Ende sagen, ob es gelöst ist.', schritt: 'auftrag', ziel: 'problem' });
  if (!sb.ziel.trim()) add({ id: 'sb-ziel', art: 'hinweis', titel: 'Das Ziel in einem Satz fehlt.', warum: 'Ein klares Ziel hilft euch, Entscheidungen zu treffen und am Ende zu zeigen, was ihr erreicht habt.', schritt: 'auftrag', ziel: 'ziel' });
  if (!forschen && !sb.fuerWen.trim()) add({ id: 'sb-fuerwen', art: 'hinweis', titel: 'Es fehlt, für wen euer Produkt ist.', warum: 'Wer das Produkt benutzt, bestimmt viele Anforderungen.', schritt: 'auftrag', ziel: 'fuerWen' });
  const machbar: [string, Machbar][] = [['Zeit', sb.machbarZeit], ['Material', sb.machbarMaterial], ['Können', sb.machbarKoennen]];
  if (machbar.some(([, w]) => !w)) add({ id: 'sb-machbar', art: 'hinweis', titel: 'Ihr habt noch nicht abgeschätzt, ob das Projekt machbar ist.', warum: 'Vor dem Start lohnt ein ehrlicher Blick auf Zeit, Material und Können. Dann gibt es später weniger böse Überraschungen.', schritt: 'auftrag', ziel: 'machbarZeit' });
  for (const [was, w] of machbar) if (w === 'nein') add({ id: 'sb-machbar-' + was, art: 'hinweis', titel: `Beim ${was} habt ihr „nein“ angekreuzt.`, warum: 'Sprecht mit eurer Lehrkraft, bevor ihr loslegt: Vielleicht müsst ihr das Ziel kleiner machen.', schritt: 'auftrag', ziel: 'machbarNotiz' });

  if (!p.team.length) add({ id: 'team-leer', art: 'hinweis', titel: 'Tragt euer Team ein.', warum: 'Wer im Team ist, steht später auf dem Deckblatt und bei den Arbeitspaketen.', schritt: 'auftrag', ziel: 'team' });
  if (p.team.length > 5) add({ id: 'team-gross', art: 'hinweis', titel: `Euer Team hat ${p.team.length} Personen.`, warum: 'In Teams mit mehr als fünf Personen bleibt für einzelne oft zu wenig zu tun.', schritt: 'auftrag', ziel: 'team' });
  for (const m of p.team) if (!m.name.trim()) add({ id: 'team-name-' + m.id, art: 'hinweis', titel: 'Eine Person im Team hat keinen Namen.', warum: 'Ohne Namen weiß später niemand, wer was gemacht hat.', schritt: 'auftrag', ziel: m.id });
  if (scrum && p.team.length) {
    const sm = p.team.filter(m => m.rolle === 'scrumMaster').length;
    if (sm === 0) add({ id: 'team-sm', art: 'hinweis', titel: 'Niemand hat die Rolle Scrum Master (Teamleitung).', warum: 'Der Scrum Master achtet darauf, dass das Team gut arbeiten kann, und leitet die Kurzbesprechung.', schritt: 'auftrag', ziel: 'team' });
    if (sm > 1) add({ id: 'team-sm2', art: 'hinweis', titel: 'Mehrere Personen sind Scrum Master.', warum: 'Eine Person reicht. Die anderen können andere Aufgaben übernehmen, zum Beispiel Zeitwächter.', schritt: 'auftrag', ziel: 'team' });
  }
  if (p.teamvertrag.filter(r => r.trim()).length < 3) add({ id: 'teamvertrag', art: 'hinweis', titel: 'Euer Teamvertrag hat weniger als drei Regeln.', warum: 'Regeln, die ihr selbst aufstellt, helfen, wenn es im Team mal hakt. Im Rückblick schaut ihr, ob ihr euch daran gehalten habt.', schritt: 'auftrag', ziel: 'teamvertrag' });
  if (!p.termine.some(t => t.art === 'abgabe' && t.datum)) add({ id: 'termin-abgabe', art: 'hinweis', titel: 'Der Abgabetermin fehlt.', warum: 'Wer den Abgabetermin kennt, kann rückwärts planen.', schritt: 'auftrag', ziel: 'termine' });
  for (const t of p.termine) if (!t.datum && t.art !== 'abgabe') add({ id: 'termin-datum-' + t.id, art: 'hinweis', titel: `Der Termin „${t.titel || 'ohne Titel'}“ hat kein Datum.`, warum: 'Ein Termin ohne Datum hilft beim Planen nicht.', schritt: 'auftrag', ziel: t.id });

  if (forschen) forschungPruefen(p, add);

  /* Anforderungen */
  if (forschen) { /* keine Anforderungsliste: Frage und Plan prüft forschungPruefen */ }
  else if (!p.anforderungen.length) add({ id: 'anf-leer', art: 'hinweis', titel: 'Noch keine Anforderungen.', warum: 'Die Anforderungsliste sagt, was euer Produkt können muss. An ihr prüft ihr am Ende, ob es fertig ist.', schritt: 'anforderungen' });
  else if (!p.anforderungen.some(a => a.art === 'F')) add({ id: 'anf-keinef', art: 'hinweis', titel: 'Keine Anforderung ist eine Festforderung.', warum: 'Festforderungen muss das Produkt unbedingt erfüllen. Ohne sie ist unklar, wann es fertig ist.', schritt: 'anforderungen' });
  for (const a of forschen ? [] : p.anforderungen) {
    const nr = nummer(a.id);
    if (!a.text.trim()) { add({ id: 'anf-text-' + a.id, art: 'hinweis', titel: `Anforderung ${nr} hat keinen Text.`, warum: 'Schreibt in einem kurzen Satz, was das Produkt können muss.', schritt: 'anforderungen', ziel: a.id }); continue; }
    if (!a.pruefkriterium.trim()) add({ id: 'anf-pruef-' + a.id, art: 'hinweis', titel: `Anforderung ${nr} hat kein Prüfkriterium.`, warum: 'Ohne Prüfkriterium könnt ihr am Ende nicht zeigen, dass euer Produkt sie erfüllt.', schritt: 'anforderungen', ziel: a.id });
    if (offen(a.wert)) add({ id: 'anf-wert-' + a.id, art: 'hinweis', titel: `Bei Anforderung ${nr} ist der Wert noch offen (…).`, warum: 'Den Wert legt eure Lehrkraft fest oder ihr klärt ihn mit ihr, zum Beispiel die Länge der Teststrecke.', schritt: 'anforderungen', ziel: a.id });
  }

  /* Lösungsideen (nicht im reinen Scrum) */
  if (p.vorgehen !== 'scrum' && !forschen) {
    const l = p.loesung;
    if (!l.funktionen.length) add({ id: 'fu-leer', art: 'hinweis', titel: 'Noch keine Funktionen.', warum: 'Funktionen sagen, was euer Produkt tun muss, zum Beispiel „Energie wandeln“. Für jede sucht ihr dann Lösungen.', schritt: 'loesung', teil: 'funktionen' });
    for (const f of l.funktionen) {
      const zahl = l.teilloesungen.filter(t => t.funktion === f.id).length;
      if (!f.text.trim()) add({ id: 'fu-text-' + f.id, art: 'hinweis', titel: 'Eine Funktion hat keinen Text.', warum: 'Schreibt Funktionen als Tätigkeit: Substantiv und Verb, zum Beispiel „Energie speichern“.', schritt: 'loesung', teil: 'funktionen', ziel: f.id });
      else if (zahl < 2) add({ id: 'fu-tl-' + f.id, art: 'hinweis', titel: `Für „${f.text}“ habt ihr ${zahl === 0 ? 'noch keine Teillösung' : 'erst eine Teillösung'}.`, warum: 'Erst mit mehreren Ideen je Funktion könnt ihr wirklich vergleichen und wählen.', schritt: 'loesung', teil: 'kasten', ziel: f.id });
    }
    if (l.funktionen.length) {
      if (l.varianten.length < 2) add({ id: 'var-zwei', art: 'hinweis', titel: 'Stellt mindestens zwei Varianten zusammen.', warum: 'Eine Variante ist eine Kombination aus je einer Teillösung pro Funktion. Zwei oder drei lassen sich gut vergleichen.', schritt: 'loesung', teil: 'kasten' });
      for (const v of l.varianten) if (!varianteVollstaendig(l, v)) add({ id: 'var-voll-' + v.id, art: 'hinweis', titel: `${v.name || 'Eine Variante'} ist noch unvollständig.`, warum: 'Wählt für jede Funktion eine Teillösung, sonst lässt sich die Variante nicht bauen und nicht bewerten.', schritt: 'loesung', teil: 'kasten', ziel: v.id });
    }
    if (l.varianten.length) {
      if (!l.kriterien.length) add({ id: 'bew-leer', art: 'hinweis', titel: 'Noch keine Bewertungskriterien.', warum: 'Mit Kriterien wie „leicht“ oder „günstig“ vergleicht ihr eure Varianten fair. Gute Kriterien sind eure Wunschforderungen.', schritt: 'loesung', teil: 'bewertung' });
      else {
        const summe = gewichtSumme(l);
        if (Math.abs(summe - 100) > 0.01) add({ id: 'bew-gewicht', art: 'fehler', titel: `In der Bewertungsmatrix ergeben die Gewichte ${Math.round(summe * 10) / 10} % statt 100 %.`, warum: 'Sonst zählen manche Kriterien mehr, als ihr wollt.', schritt: 'loesung', teil: 'bewertung' });
        for (const k of l.kriterien) if (!k.text.trim()) add({ id: 'bew-text-' + k.id, art: 'hinweis', titel: 'Ein Kriterium hat keinen Text.', warum: 'Ohne Text weiß niemand, wonach bewertet wurde.', schritt: 'loesung', teil: 'bewertung', ziel: k.id });
        for (const v of l.varianten) if (varianteVollstaendig(l, v) && ergebnis(l, v.id) === null && summe > 0) add({ id: 'bew-punkte-' + v.id, art: 'hinweis', titel: `${v.name} ist noch nicht vollständig bewertet.`, warum: 'Vergebt für jedes Kriterium 0 bis 4 Punkte. Erst dann lässt sich vergleichen.', schritt: 'loesung', teil: 'bewertung', ziel: v.id });
      }
    }
    if (l.gewaehlt && p.vorlage?.skizzePflicht && !l.skizzen?.length) add({ id: 'loe-skizze', art: 'fehler', titel: 'Zu eurer Lösung fehlt die Ideenskizze.', warum: 'Eine Skizze zeigt, wie ihr euch die Lösung vorstellt, bevor ihr baut. Zeichnet sie und fügt ein Foto davon ein.', schritt: 'loesung', teil: 'bewertung', ziel: 'ab-festgelegt' });
    if (l.gewaehlt && !l.begruendung.trim()) add({ id: 'loe-begr', art: 'fehler', titel: 'Die Begründung für eure Lösung fehlt.', warum: 'Eure Wahl muss nachvollziehbar sein. Schreibt, warum ihr euch so entschieden habt.', schritt: 'loesung', teil: 'bewertung' });
  }

  /* Backlog, Sprints und Durchführung */
  if (scrum || forschen) {
    if ((forschen ? !!p.forschung.frage.trim() : p.anforderungen.length > 0) && !p.backlog.length && !p.karten.length) add({ id: 'bl-leer', art: 'hinweis', titel: 'Euer Backlog (Aufgabenliste) ist leer.', warum: 'Aus dem Backlog nehmt ihr die Arbeitspakete für jeden Sprint. Übernehmt Anforderungen oder schreibt Aufgaben hinein.', schritt: backlogSchritt(p), teil: 'backlog' });
  }
  if (scrum) {
    for (const sp of p.sprints) {
      const name = `Sprint ${sp.id.replace(/^S-/, '')}`;
      if (sp.status === 'laeuft') {
        if (!sp.ziel.trim()) add({ id: 'sp-ziel-' + sp.id, art: 'hinweis', titel: `${name} hat kein Ziel.`, warum: 'Ein Ziel hilft euch, am Ende zu sagen, ob der Sprint geklappt hat.', schritt: 'umsetzung', ziel: 'sprintziel' });
        if (heute && sp.ende && sp.ende < heute) add({ id: 'sp-ende-' + sp.id, art: 'hinweis', titel: `${name} ist seit ${datumKurz(sp.ende)} vorbei.`, warum: 'Schließt den Sprint ab, zeigt eure Ergebnisse und haltet den Rückblick, bevor ihr weitermacht.', schritt: 'sprintende' });
      }
      if (sp.status === 'fertig') {
        if (!sp.gezeigt.trim()) add({ id: 'sp-review-' + sp.id, art: 'hinweis', titel: `Zu ${name} fehlt das Vorführen (Review).`, warum: 'Im Review zeigt ihr, was fertig ist, und bekommt Rückmeldung für die nächsten Schritte.', schritt: 'sprintende', teil: 'review', ziel: sp.id });
        if (!sp.gut.length && !sp.schlecht.length && !sp.aendern.length) add({ id: 'sp-retro-' + sp.id, art: 'hinweis', titel: `Zu ${name} fehlt der Rückblick (Retro).`, warum: 'Im Rückblick überlegt ihr, was gut lief und was ihr ändert. So wird jeder Sprint besser.', schritt: 'sprintende', teil: 'retro', ziel: sp.id });
      }
    }
  }
  const inArbeit = p.karten.filter(k => k.spalte === 'inArbeit' || k.spalte === 'pruefen');
  for (const k of p.karten) {
    const nr = nummer(k.id);
    if (!k.titel.trim()) add({ id: 'ka-titel-' + k.id, art: 'hinweis', titel: `Arbeitspaket ${nr} hat keinen Titel.`, warum: 'Ein kurzer Titel sagt allen im Team, worum es geht.', schritt: 'umsetzung', ziel: k.id });
    if (k.spalte !== 'zuTun' && !k.verantwortlich.length) add({ id: 'ka-wer-' + k.id, art: 'hinweis', titel: `Bei Arbeitspaket ${nr} steht niemand als verantwortlich.`, warum: k.spalte === 'erledigt' ? 'Tragt ein, wer es gemacht hat. Sonst fehlt es in der Doku bei „Wer hat was gemacht?“.' : 'Wenn jemand dafür verantwortlich ist, wird es auch fertig.', schritt: 'umsetzung', ziel: k.id });
    const v = k.versuch;
    if (v) {
      const nawi = v.art === 'nawi'; const gemessen = hatWerte(v.messreihe);
      if (!v.frage.trim()) add({ id: 'vs-frage-' + k.id, art: 'hinweis', titel: `Versuch ${nr} hat noch keine Forschungsfrage.`, warum: nawi ? 'Ein Versuch beginnt mit einer Frage, zum Beispiel „Wie hängt … von … ab?“.' : 'Ein Versuch beginnt mit einer Frage, zum Beispiel „Welcher … ist für unser Produkt am besten?“.', schritt: 'umsetzung', ziel: k.id });
      if (gemessen && nawi && !v.vermutung.trim()) add({ id: 'vs-vermutung-' + k.id, art: 'hinweis', titel: `Bei Versuch ${nr} fehlt die Hypothese.`, warum: 'Schreibt vor dem Messen auf, was ihr erwartet und warum. Nur so könnt ihr am Ende sagen, ob die Messung eure Vermutung bestätigt.', schritt: 'umsetzung', ziel: k.id });
      if (gemessen && !nawi && !v.kriterium.trim()) add({ id: 'vs-vermutung-' + k.id, art: 'hinweis', titel: `Bei Versuch ${nr} fehlt, was „am besten“ heißt.`, warum: 'Legt vor dem Messen fest, welche Größe zählt (zum Beispiel „höchste Leistung bei 4 m/s“). Sonst lässt sich nicht entscheiden.', schritt: 'umsetzung', ziel: k.id });
      if (k.spalte !== 'zuTun' && (!v.aendern.trim() || !v.messen.trim())) add({ id: 'vs-plan-' + k.id, art: 'hinweis', titel: `Bei Versuch ${nr} ist nicht geplant, was ihr verändert und was ihr messt.`, warum: 'Verändert immer nur eine Größe und haltet alles andere gleich. Sonst wisst ihr nicht, wovon das Ergebnis abhängt.', schritt: 'umsetzung', ziel: k.id });
      if (k.spalte === 'erledigt' && (!v.auswertung.trim() || (nawi ? !v.urteil : !v.entscheidung.trim()))) add({ id: 'vs-ausw-' + k.id, art: 'fehler', titel: `Versuch ${nr} ist erledigt, aber nicht ausgewertet.`, warum: nawi ? 'Schreibt auf, was die Messwerte zeigen, und ob eure Hypothese bestätigt oder widerlegt ist.' : 'Schreibt auf, was die Messwerte zeigen, und was ihr deshalb an eurem Produkt macht.', schritt: 'umsetzung', ziel: k.id });
    }
    if (heute && k.spalte === 'inArbeit' && k.seit && tageDazu(k.seit, 14) <= heute) add({ id: 'ka-alt-' + k.id, art: 'hinweis', titel: `Arbeitspaket ${nr} liegt seit zwei Wochen in „In Bearbeitung“.`, warum: 'Vielleicht ist es zu groß. Teilt es in kleinere Arbeitspakete.', schritt: 'umsetzung', ziel: k.id });
  }
  for (const m of p.team) {
    const n = inArbeit.filter(k => k.verantwortlich.includes(m.id)).length;
    if (n > 2) add({ id: 'ka-viel-' + m.id, art: 'hinweis', titel: `${m.name || 'Eine Person'} hat ${n} Arbeitspakete gleichzeitig in Bearbeitung.`, warum: 'Wer an zu vielem gleichzeitig arbeitet, wird mit wenig fertig. Zwei sind eine gute Grenze.', schritt: 'umsetzung' });
  }

  /* Prüfen */
  for (const t of p.tests) {
    const a = p.anforderungen.find(x => x.id === t.anforderung); if (!a) continue;
    const nr = nummer(a.id);
    if (a.art === 'F' && t.ergebnis === 'nicht') add({ id: 'test-f-' + a.id, art: 'fehler', titel: `Festforderung ${nr} ist im Test nicht erfüllt.`, warum: 'Eine Festforderung muss erfüllt sein, sonst ist das Produkt nicht fertig. Plant ein Arbeitspaket, um das zu ändern.', schritt: 'pruefen', teil: 'testplan', ziel: a.id });
    if (a.art === 'F' && t.ergebnis === 'teilweise') add({ id: 'test-ft-' + a.id, art: 'hinweis', titel: `Festforderung ${nr} ist nur teilweise erfüllt.`, warum: 'Festforderungen müssen ganz erfüllt sein. Klärt mit eurer Lehrkraft, ob das reicht.', schritt: 'pruefen', teil: 'testplan', ziel: a.id });
    if (t.ergebnis && !t.ist.trim() && !t.belege.length && !t.messreihe?.werte.length) add({ id: 'test-beleg-' + a.id, art: 'hinweis', titel: `Beim Test von Anforderung ${nr} fehlen Ist-Wert und Beleg.`, warum: 'Ein Ergebnis ohne Beleg kann niemand nachprüfen. Tragt den gemessenen Wert ein oder hängt ein Foto an.', schritt: 'pruefen', teil: 'testplan', ziel: a.id });
  }

  /* Dokumentation und Reflexion: erst, wenn sie dran sind (getestet oder zwei Wochen vor der Abgabe) */
  const abgabe = p.termine.find(t => t.art === 'abgabe' && t.datum)?.datum;
  const spaet = (forschen ? messstand(p.forschung).da > 0 && !!p.forschung.auswertung.trim() : p.tests.some(t => t.ergebnis)) || (!!heute && !!abgabe && tageDazu(heute, 14) >= abgabe);
  if (spaet) for (const k of kapitelListe(p)) if (k.pflicht && k.leer) add({ id: 'doku-pflicht-' + k.id, art: 'hinweis', titel: `Das Pflichtkapitel „${k.titel}“ ist noch leer.`, warum: 'Eure Lehrkraft erwartet dieses Kapitel in der Dokumentation. Ohne Inhalt könnt ihr nicht abgeben.', schritt: 'doku', teil: 'vorschau' });
  if (spaet) for (const m of p.team) {
    const r = p.reflexionen.find(x => x.person === m.id);
    if (!r?.produkt.trim() || !r.prozess.trim()) add({ id: 'refl-' + m.id, art: 'hinweis', titel: `${m.name || 'Eine Person'} hat die Reflexion noch nicht geschrieben.`, warum: 'In der Reflexion schaut jede und jeder für sich zurück: Was ist am Produkt gelungen, was habe ich im Projekt gelernt?', schritt: 'pruefen', teil: 'reflexion', ziel: m.id });
  }
  /* Meilensteine mit Freigabe und Termin */
  const schrittZu = (pr?: string): Schritt => schrittZurPruefung(p, pr);
  const gebaut = p.karten.some(k => k.spalte !== 'zuTun') || p.sprints.some(sp => sp.status !== 'geplant');
  for (const m of meilensteine(p, heute)) {
    const t = m.termin; if (t.art !== 'meilenstein') continue;
    const name = t.titel.replace(/\s*\(Freigabe[^)]*\)/, '');
    if (m.wartetAufFreigabe && m.erreicht) add({ id: 'ms-frei-' + t.id, art: 'hinweis', titel: `„${name}“ wartet auf die Freigabe eurer Lehrkraft.`, warum: 'Zeigt eurer Lehrkraft, was ihr erarbeitet habt. Sie gibt den Meilenstein mit ihrer PIN frei.', schritt: schrittZu(t.pruefung), ziel: t.id });
    else if (m.wartetAufFreigabe && t.pruefung === 'loesung' && gebaut) add({ id: 'ms-vorher-' + t.id, art: 'hinweis', titel: `Ihr arbeitet schon an der Umsetzung, aber „${name}“ ist noch nicht freigegeben.`, warum: 'Wer ohne abgenommene Lösung baut, muss oft noch einmal von vorn anfangen. Holt euch zuerst die Freigabe.', schritt: 'loesung' });
    if (m.ueberfaellig && m.erreicht === false) add({ id: 'ms-spaet-' + t.id, art: 'hinweis', titel: `Der Meilenstein „${name}“ war am ${datumKurz(t.datum)} fällig.`, warum: 'Plant mit eurer Lehrkraft, wie ihr den Rückstand aufholt, zum Beispiel mit kleineren Arbeitspaketen.', schritt: schrittZu(t.pruefung as MeilensteinPruefung | undefined), ziel: t.id });
  }
  return b;
}

/** Gleiche Hinweise zu mehreren Einträgen: `vor` ist der Anfang der Kennung, `text` die gemeinsame Zeile */
const BUENDEL: readonly { vor: string; text: (n: number, wer: string) => string }[] = [
  { vor: 'anf-pruef-', text: (n, wer) => `${n} Anforderungen haben kein Prüfkriterium: ${wer}.` },
  { vor: 'anf-wert-', text: (n, wer) => `Bei ${n} Anforderungen ist der Wert noch offen (…): ${wer}.` },
  { vor: 'ka-wer-', text: (n, wer) => `Bei ${n} Arbeitspaketen steht niemand als verantwortlich: ${wer}.` },
  { vor: 'fu-tl-', text: n => `Für ${n} Funktionen habt ihr noch keine zwei Ideen.` },
  { vor: 'termin-datum-', text: n => `${n} Termine haben kein Datum.` },
  { vor: 'doku-pflicht-', text: n => `${n} Pflichtkapitel sind noch leer.` },
];

/** Viele gleiche Hinweise zu einem zusammenfassen (Sprungziel: der erste); Fehler bleiben einzeln */
export function befundeBuendeln(b: readonly Befund[]): Befund[] {
  const aus: Befund[] = [];
  for (const x of b) {
    const g = x.art === 'hinweis' ? BUENDEL.find(q => x.id.startsWith(q.vor)) : undefined;
    const alle = g ? b.filter(y => y.art === 'hinweis' && y.id.startsWith(g.vor)) : [];
    if (!g || alle.length < 2) { aus.push(x); continue; }
    if (alle[0] !== x) continue;
    aus.push({ ...x, id: g.vor + 'mehrere', titel: g.text(alle.length, alle.map(y => nummer(y.id.slice(g.vor.length))).join(', ')) });
  }
  return aus;
}

/** Forschungsvorhaben: Frage, Plan, Messung, Auswertung (BP 3.2.1) */
function forschungPruefen(p: Projekt, add: (b: Befund) => void): void {
  const f = p.forschung; const nawi = f.art === 'nawi';
  const frage = (id: string, titel: string, warum: string, art: BefundArt = 'hinweis') => add({ id, art, titel, warum, schritt: 'anforderungen', teil: 'frage' });
  const plan = (id: string, titel: string, warum: string) => add({ id, art: 'hinweis', titel, warum, schritt: 'loesung' });
  const ausw = (id: string, titel: string, warum: string, art: BefundArt = 'hinweis') => add({ id, art, titel, warum, schritt: 'pruefen', teil: 'auswerten' });
  if (!f.frage.trim()) { frage('fo-frage', 'Die Forschungsfrage fehlt.', nawi ? 'Alles beginnt mit einer Frage, die sich mit einer Messung beantworten lässt, zum Beispiel „Wie hängt … von … ab?“.' : 'Alles beginnt mit einer Frage, zum Beispiel „Welche … ist am besten für …?“.'); return; }
  if (!f.hypothese.trim()) frage('fo-hyp', 'Die Hypothese fehlt.', 'Schreibt vor dem Messen auf, was ihr erwartet. Nur so könnt ihr am Ende sagen, ob die Messung eure Vermutung bestätigt.');
  else if (nawi && !f.begruendung.trim()) frage('fo-begr', 'Die Hypothese hat keine Begründung.', 'Eine Hypothese ist mehr als geraten: Begründet sie mit dem, was ihr schon wisst.');
  if (f.vorwissen.trim() && !f.quellen.some(q => q.titel.trim())) frage('fo-quelle', 'Euer Vorwissen hat keine Quelle.', 'Schreibt auf, woher ihr es wisst. Dann kann man es nachprüfen.');
  for (const q of f.quellen) if (q.titel.trim() && !q.verlaesslich) frage('fo-qv-' + q.id, `Bei „${q.titel.slice(0, 40)}“ fehlt, wie verlässlich die Quelle ist.`, 'Fragt euch: Wer hat das geschrieben, und woher weiß er oder sie es?');
  if (!f.aendern.trim() || !f.messen.trim()) plan('fo-var', 'Im Versuchsplan fehlt, was ihr verändert und was ihr messt.', 'Verändert genau eine Größe und messt, wie sich eine andere dadurch ändert.');
  if (!f.gleich.some(x => x.trim())) plan('fo-gleich', 'Es fehlt, was ihr gleich haltet.', 'Nur wenn alles andere gleich bleibt, wisst ihr, dass der Unterschied von der veränderten Größe kommt.');
  const st = stufenListe(f.stufen);
  if (st.length < 2) plan('fo-stufen', st.length ? 'Der Messplan hat nur eine Stufe.' : 'Der Messplan hat noch keine Stufen.', 'Mit mindestens drei Stufen seht ihr, wie die Messgröße von der veränderten Größe abhängt.');
  if (f.wiederholungen < 2) plan('fo-wdh', 'Ihr wiederholt jede Stufe nur einmal.', 'Mit Wiederholungen seht ihr, wie stark die Werte schwanken, und ein Ausreißer fällt auf.');
  if (!f.ablauf.trim()) plan('fo-ablauf', 'Der Ablauf des Versuchs fehlt.', 'Schreibt die Schritte so auf, dass eine andere Gruppe den Versuch genauso machen kann.');
  const m = messstand(f);
  if (m.da > 0 && st.length && kennwerte(f.messreihe).length < st.length) ausw('fo-mstufen', 'Die Messreihe hat weniger Stufen als der Messplan.', 'Messt jede geplante Stufe, oder ändert den Plan und schreibt auf, warum.');
  const fertig = m.geplant ? m.da >= m.geplant : m.da >= 4;
  if (fertig) {
    if (!f.auswertung.trim()) ausw('fo-ausw', 'Die Messung ist fertig, aber noch nicht ausgewertet.', 'Schreibt auf, was die Kennwerte und das Diagramm zeigen, mit Zahlen aus der Tabelle.');
    if (nawi && !f.urteil) ausw('fo-urteil', 'Ihr habt die Hypothese noch nicht bewertet.', 'Sagt, ob die Messwerte eure Hypothese bestätigen, widerlegen, oder ob es unklar bleibt.');
    if (!nawi && !f.entscheidung.trim()) ausw('fo-entsch', 'Die Entscheidung fehlt.', 'Sagt, welche Lösung ihr nehmt, und begründet es mit den Messwerten.');
    if (!f.fehlerZufall.trim() && !f.fehlerSystem.trim()) ausw('fo-fehler', 'Die Fehlerbetrachtung fehlt.', 'Jede Messung hat Fehler. Wer sie benennt, zeigt, wie weit man den Ergebnissen trauen kann.');
    if (!f.fazit.trim()) ausw('fo-fazit', 'Die Antwort auf eure Forschungsfrage fehlt.', 'Beantwortet am Ende eure Frage in ein, zwei Sätzen.');
  }
}

/** Abgabe-Sperre der Vorlage (Konzept 5.7): PDF und Abgabe erst, wenn der Projektcheck keine Fehler mehr zeigt. Grund oder null */
/** Wo der Backlog liegt: mit Sprints unter „Planen“, sonst bei Anforderungen bzw. Frage */
export const backlogSchritt = (p: Projekt): Schritt => mitSprints(p.vorgehen) ? 'planen' : 'anforderungen';

/** Schritt, in dem man sieht, ob ein Meilenstein erreicht ist (Projektcheck, Vorlagenfenster) */
export function schrittZurPruefung(p: Projekt, pr?: string): Schritt {
  if (!pr) return 'auftrag';
  if (pr === 'backlog') return backlogSchritt(p);
  if (/^sprint-\d+$/.test(pr)) return mitSprints(p.vorgehen) ? 'sprintende' : 'umsetzung';
  const ziel: Record<string, Schritt> = { anforderungen: 'anforderungen', loesung: 'loesung', frage: 'anforderungen', plan: 'loesung', gemessen: 'pruefen', ausgewertet: 'pruefen', tests: 'pruefen', probe: 'pruefen', produkt: 'pruefen', reflexion: 'pruefen', abgabe: 'doku' };
  return ziel[pr] ?? 'umsetzung';
}

export function pdfGesperrt(p: Projekt, b: readonly Befund[], sperre = !!p.vorlage?.abgabeSperre): string | null {
  return sperre && b.some(x => x.art === 'fehler') ? 'Der Projektcheck zeigt noch Fehler. Eure Lehrkraft hat festgelegt: Erst wenn sie behoben sind, gibt es PDF und Abgabe.' : null;
}

/** Warum Abgeben (noch) nicht geht, sonst null: Abgabe-Sperre, leere Pflichtkapitel */
export function abgabeGesperrt(p: Projekt, b: readonly Befund[], sperre = !!p.vorlage?.abgabeSperre): string | null {
  const grund = pdfGesperrt(p, b, sperre); if (grund) return grund;
  const fehlt = kapitelListe(p).filter(k => k.pflicht && k.leer);
  if (fehlt.length) return `Diese Pflichtkapitel sind noch leer: ${fehlt.map(k => k.titel).join(', ')}.`;
  return null;
}

export function ampel(b: readonly Befund[]): Ampel {
  return b.some(x => x.art === 'fehler') ? 'rot' : b.length ? 'gelb' : 'gruen';
}

/** Kurztext für die Statuszeile */
export function ampelText(b: readonly Befund[]): string {
  const f = b.filter(x => x.art === 'fehler').length; const h = b.length - f;
  if (!b.length) return 'Projektcheck: alles erfüllt';
  const teile = [f ? `${f} ${f === 1 ? 'Fehler' : 'Fehler'}` : '', h ? `${h} ${h === 1 ? 'Hinweis' : 'Hinweise'}` : ''].filter(Boolean);
  return 'Projektcheck: ' + teile.join(', ');
}

/** Kann die Lösung festgelegt werden? Grund, falls nicht. */
export function loesungFestlegbar(p: Projekt): { ok: true } | { ok: false; grund: string } {
  const l = p.loesung;
  const voll = l.varianten.filter(v => varianteVollstaendig(l, v));
  if (!voll.length) return { ok: false, grund: 'Stellt im morphologischen Kasten zuerst eine vollständige Variante zusammen.' };
  if (Math.abs(gewichtSumme(l) - 100) > 0.01 || !l.kriterien.length) return { ok: false, grund: 'Legt in der Bewertung Kriterien an, deren Gewichte zusammen 100 % ergeben.' };
  if (!voll.some(v => ergebnis(l, v.id) !== null)) return { ok: false, grund: 'Bewertet mindestens eine vollständige Variante mit Punkten.' };
  return { ok: true };
}
