/**
 * Projektcheck (Konzept 5.7): das Gegenstück zu Maßwerks Prüfbericht. Befunde in Schülersprache mit „Warum?“ und
 * Sprungziel. Fehler (✕) halten die Abgabe auf, Hinweise (!) helfen. Rein, damit testbar.
 */
import { ergebnis, gewichtSumme, nummer, varianteVollstaendig, type Machbar, type Projekt } from './modell';
import type { Schritt } from './schritte';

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
  /** Unterreiter in ③ */
  teil?: 'funktionen' | 'kasten' | 'bewertung';
}

export type Ampel = 'gruen' | 'gelb' | 'rot';

const offen = (w: string) => /…|\.\.\./.test(w);

export function pruefen(p: Projekt): Befund[] {
  const b: Befund[] = [];
  const add = (x: Befund) => b.push(x);
  const sb = p.steckbrief;
  const scrum = p.vorgehen !== 'vdi';

  /* ① Auftrag */
  if (!sb.thema.trim()) add({ id: 'sb-thema', art: 'hinweis', titel: 'Das Thema fehlt im Steckbrief.', warum: 'Das Thema sagt in wenigen Wörtern, worum es in eurem Projekt geht.', schritt: 'auftrag', ziel: 'thema' });
  if (!sb.problem.trim()) add({ id: 'sb-problem', art: 'hinweis', titel: 'Die Problemstellung fehlt.', warum: 'Wer das Problem kennt, findet bessere Lösungen und kann am Ende sagen, ob es gelöst ist.', schritt: 'auftrag', ziel: 'problem' });
  if (!sb.ziel.trim()) add({ id: 'sb-ziel', art: 'hinweis', titel: 'Das Ziel in einem Satz fehlt.', warum: 'Ein klares Ziel hilft euch, Entscheidungen zu treffen und am Ende zu zeigen, was ihr erreicht habt.', schritt: 'auftrag', ziel: 'ziel' });
  if (!sb.fuerWen.trim()) add({ id: 'sb-fuerwen', art: 'hinweis', titel: 'Es fehlt, für wen euer Produkt ist.', warum: 'Wer das Produkt benutzt, bestimmt viele Anforderungen.', schritt: 'auftrag', ziel: 'fuerWen' });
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

  /* ② Anforderungen */
  if (!p.anforderungen.length) add({ id: 'anf-leer', art: 'hinweis', titel: 'Noch keine Anforderungen.', warum: 'Die Anforderungsliste sagt, was euer Produkt können muss. An ihr prüft ihr am Ende, ob es fertig ist.', schritt: 'anforderungen' });
  else if (!p.anforderungen.some(a => a.art === 'F')) add({ id: 'anf-keinef', art: 'hinweis', titel: 'Keine Anforderung ist eine Festforderung.', warum: 'Festforderungen muss das Produkt unbedingt erfüllen. Ohne sie ist unklar, wann es fertig ist.', schritt: 'anforderungen' });
  for (const a of p.anforderungen) {
    const nr = nummer(a.id);
    if (!a.text.trim()) { add({ id: 'anf-text-' + a.id, art: 'hinweis', titel: `Anforderung ${nr} hat keinen Text.`, warum: 'Schreibt in einem kurzen Satz, was das Produkt können muss.', schritt: 'anforderungen', ziel: a.id }); continue; }
    if (!a.pruefkriterium.trim()) add({ id: 'anf-pruef-' + a.id, art: 'hinweis', titel: `Anforderung ${nr} hat kein Prüfkriterium.`, warum: 'Ohne Prüfkriterium könnt ihr am Ende nicht zeigen, dass euer Produkt sie erfüllt.', schritt: 'anforderungen', ziel: a.id });
    if (offen(a.wert)) add({ id: 'anf-wert-' + a.id, art: 'hinweis', titel: `Bei Anforderung ${nr} ist der Wert noch offen (…).`, warum: 'Den Wert legt eure Lehrkraft fest oder ihr klärt ihn mit ihr, zum Beispiel die Länge der Teststrecke.', schritt: 'anforderungen', ziel: a.id });
  }

  /* ③ Lösungsideen (nicht im reinen Scrum) */
  if (p.vorgehen !== 'scrum') {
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
    if (l.gewaehlt && !l.begruendung.trim()) add({ id: 'loe-begr', art: 'fehler', titel: 'Die Begründung für eure Lösung fehlt.', warum: 'Eure Wahl muss nachvollziehbar sein. Schreibt, warum ihr euch so entschieden habt.', schritt: 'loesung', teil: 'bewertung' });
  }
  return b;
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
