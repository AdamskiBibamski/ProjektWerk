/**
 * Sprints (Konzept 5.4): „Planen“ mit Sprintplanung und Backlog; „Durchführung“ mit Stundentakt (Stundenbeginn,
 * Board, Stundenabschluss), Sprintleiste mit Ziel und Zeitraum, Board mit Arbeitspaketen (Maus: ziehen; Tastatur:
 * Umschalt+Pfeile) und Tagebuch. Im Vorgehen „nur VDI 2222“ und im Forschungsvorhaben ohne Sprints: eine Liste von
 * Arbeitspaketen auf dem Board.
 * Stufen: Einstieg drei Spalten ohne Schätzung und Fortschritt; Fortgeschritten vier Spalten mit Schätzung und
 * Fortschrittsbalken; Profi dazu die Definition of Done als Häkchenliste.
 */
import { begriff } from '../core/begriffe';
import { mitSprints } from '../core/schritte';
import {
  anzeigeSpalte, datumLesbar, laufenderSprint, leereKarte, leererEintrag, leererSprint, leererVersuch, naechsteId, nummer, phasen, URTEILE, VERSUCHARTEN,
  spalten, sprintFortschritt, sprintTage, tageDazu, tagebuchVon, termineSortiert,
  type Karte, type Person, type Projekt, type Spalte, type Sprint, type Versuch, type VersuchArt,
  kuerzel,
} from '../core/modell';
import { heftFuerSprint, heftText, phaseFuerSprint, sprintHeft, sprintPhase } from '../core/heft';
import { esc } from '../core/text';
import { bildUrl, fotoDrehen, fotosWaehlen } from './bilder';
import { dialog } from './dialog';
import { Formular } from './formular';
import { teilreiter, verlaufAbschnitt, type Kontext } from './kontext';
import { programmNamen } from '../core/werkdateien';
import { werkdateienAbschnitt } from './werkdateien';
import { backlogZeichnen, schaetzOptionen } from './backlog';
import { angelegt, ausBacklog, burndown, schaetzKurz, schaetzName, schaetzWert, zugMerken } from '../core/arbeitsfluss';
import { symbolHtml } from './symbole';
import { messreiheAusDatei } from './csv';
import { messreiheAbschnitt } from './messreihe';

const ka = (q: Projekt, id: string) => q.karten.find(x => x.id === id)!;
const sp = (q: Projekt, id: string) => q.sprints.find(x => x.id === id)!;
export const sprintName = (s: Sprint) => `Sprint ${s.id.replace(/^S-/, '')}`;
const scrum = (p: Projekt) => mitSprints(p.vorgehen);

/** Person im Team, die am PC angemeldet ist (über Konto oder Namen) */
export function ichImTeam(p: Projekt, anmeldung: string): Person | undefined {
  const a = anmeldung.trim().toLowerCase(); if (!a) return undefined;
  return p.team.find(m => m.konto.toLowerCase() === a || m.name.trim().toLowerCase() === a);
}

/** Sprint, der gezeigt wird: der gewählte, sonst der laufende; läuft keiner, die Planung des nächsten (undefined) */
export function gezeigterSprint(k: Kontext): Sprint | undefined {
  const p = k.projekt(); const id = k.sprintAnsicht();
  return (id ? p.sprints.find(s => s.id === id) : undefined) ?? laufenderSprint(p);
}
const naechsterName = (p: Projekt) => sprintName(leererSprint(naechsteId('S', p.sprints, 1)));
/** Hinweis ins Arbeitsheft; leer im Prüfungsmodus und ohne Heftseite */
const heftchip = (k: Kontext, heft: string | undefined, titel = 'Im Arbeitsheft') =>
  heft && !k.pruefung() ? `<span class="heftchip" title="${esc(titel)}: ${esc(heft)}">${symbolHtml('heft', 13)}<span>${esc(heftText(heft))}</span></span>` : '';

/** Arbeitspakete auf dem Board: ohne Sprints alle; sonst die des gezeigten Sprints (beim laufenden auch die ohne Sprint);
 * in der Planung die ohne Sprint: unfertige aus dem letzten und neu angelegte */
function kartenImBoard(p: Projekt, s: Sprint | undefined): Karte[] {
  if (!scrum(p)) return p.karten;
  if (!s) return p.karten.filter(x => !x.sprint);
  return p.karten.filter(x => x.sprint === s.id || (s.status === 'laeuft' && !x.sprint));
}

/* ───────── Aktionen ───────── */

export function karteNeu(k: Kontext, titel = '', versuch?: VersuchArt): void {
  const p = k.projekt(); const id = naechsteId('K', p.karten);
  const s = scrum(p) ? (laufenderSprint(p)?.id ?? '') : '';
  k.teilWaehlen('board');
  k.aendern(versuch ? `Neuer Versuch ${nummer(id)}` : `Neues Arbeitspaket ${nummer(id)}`, q => { q.karten.push({ ...leereKarte(id, titel), sprint: s, ...angelegt(k.heute()), ...(versuch ? { versuch: leererVersuch(versuch) } : {}) }); }, `ek-${id}-titel`);
  k.waehlen(id); k.eigenschaftenZeigen();
}

/** Karte in eine Spalte setzen, optional vor eine andere Karte (Reihenfolge im Board = Reihenfolge im Projekt) */
export function karteVerschieben(k: Kontext, id: string, spalte: Spalte, vor: string | null = null, fokus?: string): void {
  const p = k.projekt(); const alt = p.karten.find(x => x.id === id); if (!alt) return;
  const name = spalten('profi').find(s => s.id === spalte)!.name;
  const was = alt.spalte === spalte ? `Arbeitspaket ${nummer(id)} umsortiert` : `Arbeitspaket ${nummer(id)} nach „${name}“`;
  k.aendern(was, q => {
    const i = q.karten.findIndex(x => x.id === id); const [c] = q.karten.splice(i, 1);
    if (c.spalte !== spalte) { zugMerken(c, spalte, k.heute(), q.team.find(m => m.konto && m.konto === k.person())?.id); c.spalte = spalte; c.seit = k.heute(); }
    let j = vor ? q.karten.findIndex(x => x.id === vor) : -1;
    if (j < 0) { // ans Ende der Spalte: hinter die letzte Karte dieser Spalte
      j = q.karten.length;
      for (let n = q.karten.length - 1; n >= 0; n--) if (anzeigeSpalte(q.karten[n], q.stufe) === spalte) { j = n + 1; break; }
    }
    q.karten.splice(j, 0, c);
  }, fokus);
  if (spalte === 'erledigt' && alt.spalte !== 'erledigt') {
    const offen = alt.haken.filter(h => !h.ok).length;
    if (offen) k.meldung(`Arbeitspaket ${nummer(id)} ist erledigt, aber ${offen} ${offen === 1 ? 'Häkchen ist' : 'Häkchen sind'} noch offen.`);
  }
}

/** Rechnungen und Skizzen (Fotos, zum Beispiel aus dem Arbeitsheft) an ein Arbeitspaket hängen: Kapitel „Berechnungen“ */
export async function rechnungAnKarte(k: Kontext, id: string): Promise<void> {
  const namen = await fotosWaehlen(true); if (!namen.length) return;
  k.aendern(`Rechnung an Arbeitspaket ${nummer(id)}`, q => {
    const c = ka(q, id); const r = c.rechnungen ?? []; for (const n of namen) if (!r.includes(n)) r.push(n); c.rechnungen = r;
  });
}

/** Fotos an das gewählte Arbeitspaket hängen */
export async function fotoAnKarte(k: Kontext, id: string): Promise<void> {
  const namen = await fotosWaehlen(true); if (!namen.length) return;
  k.aendern(namen.length === 1 ? `Foto an Arbeitspaket ${nummer(id)}` : `${namen.length} Fotos an Arbeitspaket ${nummer(id)}`, q => {
    const c = ka(q, id); for (const n of namen) if (!c.fotos.includes(n)) c.fotos.push(n);
  });
}

/* ───────── Zeichnen ───────── */

export function umsetzungZeichnen(ziel: HTMLElement, k: Kontext): void {
  const p = k.projekt(); const f = new Formular(); const teil = k.teil();
  const reiter = teilreiter(f, k, [['board', scrum(p) ? 'Board' : 'Arbeitspakete'], ['tagebuch', 'Tagebuch']], 'Teile der Durchführung');
  ziel.innerHTML = `<div class="blatt breit">${stundentakt(k, f)}${reiter}${teil === 'tagebuch' ? tagebuch(k, f) : board(k, f)}</div>`;
  f.anbinden(ziel);
  if (teil !== 'tagebuch') boardAnbinden(ziel, k);
}

/* ───────── Planen: nächsten Sprint vorbereiten, Backlog ───────── */

export const PLANEN_TEILE = (p: Projekt): [string, string][] => [['sprint', 'Sprint planen'], ['backlog', begriff('backlog', p.stufe)]];

export function planenZeichnen(ziel: HTMLElement, k: Kontext): void {
  const p = k.projekt(); const f = new Formular();
  const teile = PLANEN_TEILE(p); const teil = teile.some(t => t[0] === k.teil()) ? k.teil() : teile[0][0];
  const reiter = teilreiter(f, k, teile, 'Teile von Planen');
  const l = laufenderSprint(p);
  const inhalt = teil === 'backlog' ? backlogZeichnen(f, k)
    : l ? `<div class="leer"><p class="leer-titel">${esc(sprintName(l))} läuft${l.ende ? ` bis ${esc(datumLesbar(l.ende))}` : ''}</p>
        <p class="leer-text">${l.ziel.trim() ? `Ziel: ${esc(l.ziel)}. ` : ''}Den nächsten ${esc(begriff('sprint', p.stufe))} plant ihr, wenn dieser abgeschlossen ist. Den ${esc(begriff('backlog', p.stufe))} könnt ihr jederzeit pflegen.</p>
        <p class="zeilenknoepfe">${f.knopf('pl-zur-df', `${symbolHtml('umsetzung', 15)}Zur Durchführung`, () => k.springen('umsetzung', 'board', null), { klasse: 'knopf' })}${f.knopf('pl-zum-ende', `${symbolHtml('sprintende', 15)}Zum Sprint-Ende`, () => k.springen('sprintende', undefined, null), { klasse: 'knopf' })}</p></div>`
    : planung(k, f);
  ziel.innerHTML = `<div class="blatt breit">${reiter}${inhalt}</div>`;
  f.anbinden(ziel);
}

/* ───────── Stundentakt: Stundenbeginn → Board → Stundenabschluss ───────── */

/** Wer heute schon einen Stand-up bzw. Stundenabschluss im Tagebuch hat */
export function heuteImTagebuch(p: Projekt, heute: string): { standup: boolean; abschluss: Set<string> } {
  const tage = p.tagebuch.filter(t => t.datum === heute);
  return {
    standup: tage.some(t => t.eintraege.some(e => e.art === 'standup')),
    abschluss: new Set(tage.filter(t => t.eintraege.some(e => e.art === 'abschluss')).map(t => t.person)),
  };
}

function stundentakt(k: Kontext, f: Formular): string {
  const p = k.projekt(); const h = heuteImTagebuch(p, k.heute());
  const mitStandup = scrum(p) && !!laufenderSprint(p);
  const n = p.team.length; const fertig = p.team.filter(m => h.abschluss.has(m.id)).length;
  const feld = (nr: number, ok: boolean, sym: 'stundenbeginn' | 'umsetzung' | 'stundenende', titel: string, text: string, fn: (() => void) | null, id: string) => {
    const inhalt = `<span class="takt-nr" aria-hidden="true">${ok ? symbolHtml('haken', 13) : nr}</span>${symbolHtml(sym, 16)}<span class="takt-text"><b>${titel}</b><small>${text}</small></span>`;
    return fn ? f.knopf(id, inhalt, fn, { klasse: 'takt' + (ok ? ' ok' : ''), titel: titel }) : `<span class="takt${ok ? ' ok' : ''}">${inhalt}</span>`;
  };
  const su = esc(begriff('standup', p.stufe));
  const teile = [
    ...(mitStandup ? [feld(1, h.standup, 'stundenbeginn', 'Stundenbeginn', h.standup ? `${su} ist eingetragen` : `${su}: drei Fragen an alle`, () => void standupDialog(k), 'takt-beginn')] : []),
    feld(mitStandup ? 2 : 1, false, 'umsetzung', 'Arbeiten', scrum(p) ? 'am Board, Karten weiterziehen' : 'an den Arbeitspaketen', null, 'takt-board'),
    feld(mitStandup ? 3 : 2, n > 0 && fertig === n, 'stundenende', 'Stundenabschluss', n ? `${fertig} von ${n} geschrieben` : 'Was habe ich heute gemacht?', () => void stundenabschlussDialog(k), 'takt-ende'),
  ];
  return `<div class="stundentakt" role="group" aria-label="Ablauf der Stunde">${teile.join('<span class="takt-pfeil" aria-hidden="true">→</span>')}</div>`;
}

function sprintleiste(k: Kontext, f: Formular, s: Sprint | undefined): string {
  const p = k.projekt();
  if (!p.sprints.length) return keinSprint(k, f, '');
  const planbar = !laufenderSprint(p);
  const chips = p.sprints.map(x => f.knopf(`sp-${x.id}`, `${x.status === 'fertig' ? '✓ ' : x.status === 'laeuft' ? '● ' : ''}${esc(sprintName(x))}`, () => k.sprintAnsichtWaehlen(x.id),
    { klasse: 'sprintchip' + (x.id === s?.id ? ' aktiv' : ''), gedrueckt: x.id === s?.id, titel: x.status === 'fertig' ? 'abgeschlossen' : x.status === 'laeuft' ? 'läuft' : 'geplant' })).join('')
    + (planbar ? f.knopf('sp-plan', 'Ohne Sprint', () => k.sprintAnsichtWaehlen(null), { klasse: 'sprintchip planchip' + (!s ? ' aktiv' : ''), gedrueckt: !s, titel: 'Arbeitspakete, die auf den nächsten Sprint warten' }) : '');
  if (!s) return keinSprint(k, f, chips);
  const ph = phasen(p); const fort = sprintFortschritt(p, s.id); const zeigeFort = p.stufe !== 'einstieg';
  const pct = fort.alle ? Math.round((fort.erledigt / fort.alle) * 100) : 0;
  const zu = s.status === 'fertig' ? `Abgeschlossen. Vorführen und Rückblick haltet ihr unter Sprint-Ende fest. ${f.knopf('sp-zum-ende', 'Zum Sprint-Ende', () => k.springen('sprintende', undefined, null), { klasse: 'knopf klein' })}${planbar ? ` ${f.knopf('sp-weiter', `${esc(naechsterName(p))} planen`, () => k.springen('planen', 'sprint', null), { klasse: 'knopf klein' })}` : ''}` : '';
  // eine Zeile Knöpfe, eine Zeile Daten, rechts der Burndown: Das Board soll ohne Rollen zu sehen sein
  const zeit = [s.beginn, s.ende].filter(Boolean).map(datumLesbar).join(' bis ');
  return `<div class="sprintleiste">
    <div class="sprintkopf">
      <div class="sprintchips" role="group" aria-label="Sprints">${chips}</div>
      ${heftchip(k, sprintHeft(p, s), `${sprintName(s)} im Arbeitsheft`)}
      <span class="sprint-bearbeiten">${f.knopf('sp-bearb', `${symbolHtml('reflexion', 15)}Bearbeiten …`, () => void sprintBearbeitenDialog(k, s.id), { klasse: 'knopf klein', titel: `Ziel, Zeitraum und Phase von ${sprintName(s)} ändern` })}
        ${s.status === 'fertig' ? f.knopf('sp-auf', `${symbolHtml('rueckblick', 15)}Abschluss zurücknehmen …`, () => void sprintWiederOeffnen(k, s.id), { klasse: 'knopf klein', titel: laufenderSprint(p) ? `Geht erst, wenn ${sprintName(laufenderSprint(p)!)} abgeschlossen oder gelöscht ist` : `${sprintName(s)} wieder aktiv stellen`, aus: laufenderSprint(p) ? `Es läuft schon ${sprintName(laufenderSprint(p)!)}` : false }) : ''}
        ${f.sym('sp-weg', 'loeschen', `${sprintName(s)} löschen …`, () => void sprintLoeschen(k, s.id))}</span>
    </div>
    <dl class="sprintdaten">
      <div class="ziel" data-ziel="sprintziel"><dt>Ziel</dt><dd>${esc(s.ziel) || '<span class="leer-text">noch kein Ziel</span>'}</dd></div>
      <div><dt>Zeitraum</dt><dd>${zeit ? esc(zeit) : '–'}</dd></div>
      ${ph.length && s.phase ? `<div><dt>Phase</dt><dd>${esc(s.phase)}</dd></div>` : ''}
      ${zeigeFort ? `<div><dt>Stand</dt><dd class="fortschritt" title="${fort.erledigt} von ${fort.alle} Arbeitspaketen erledigt"><span class="balken"><i style="width:${pct}%"></i></span><span class="mono">${fort.erledigt} / ${fort.alle} erledigt</span></dd></div>` : ''}
    </dl>
    <div class="sprintstand">${burndownHtml(p, s, k.heute())}</div>
    ${zu ? `<p class="leer-text sprintzu">${zu}</p>` : ''}
  </div>`;
}

/** Durchführung ohne laufenden Sprint: kurzer Hinweis, geplant wird unter „Planen“ */
function keinSprint(k: Kontext, f: Formular, chips: string): string {
  const p = k.projekt(); const sn = esc(begriff('sprint', p.stufe));
  return `<div class="sprintleiste planung ohne-sprint">
    ${chips ? `<div class="sprintchips" role="group" aria-label="Sprints">${chips}</div>` : ''}
    <p class="leer-text"><span>Gerade läuft kein ${sn}. Den nächsten plant und startet ihr unter <b>Planen</b>.</span>${f.knopf('sp-zu-planen', `${symbolHtml('planen', 15)}Zu Planen`, () => k.springen('planen', 'sprint', null), { klasse: 'knopf klein' })}</p>
  </div>`;
}

/** Zwischen zwei Sprints: was noch zu tun ist, bevor der nächste startet, und der Knopf zum Starten */
function planung(k: Kontext, f: Formular): string {
  const p = k.projekt(); const lern = k.lern(); const neu = naechsterName(p); const nr = nummer(naechsteId('S', p.sprints, 1));
  const letzter = [...p.sprints].reverse().find(x => x.status === 'fertig');
  const warten = p.karten.filter(c => !c.sprint && c.spalte !== 'erledigt').length;
  const offenBl = p.backlog.filter(b => !p.karten.some(c => c.backlog === b.id)).length;
  const bl = esc(begriff('backlog', p.stufe));
  const vorschau = p.backlog.filter(b => !p.karten.some(c => c.backlog === b.id)).slice(0, 6);
  const schritt = (nr: number, ok: boolean, titel: string, text: string, knopf: string) =>
    `<li class="planschritt${ok ? ' ok' : ''}"><span class="plannr" aria-hidden="true">${ok ? symbolHtml('haken', 14) : nr}</span><span class="plantext"><b>${titel}</b><span>${text}</span></span>${knopf}</li>`;
  const gezeigt = !!letzter && !!(letzter.gezeigt.trim() || letzter.rueckmeldung.trim());
  const rueck = !!letzter && letzter.gut.length + letzter.schlecht.length + letzter.aendern.length > 0;
  const liste = [
    ...(letzter ? [
      schritt(1, gezeigt, `${esc(begriff('review', p.stufe))} zu ${esc(sprintName(letzter))}`, gezeigt ? 'Festgehalten.' : 'Zeigt eurer Lehrkraft, was fertig ist, und schreibt ihre Rückmeldung auf.',
        f.knopf('pl-review', 'Zum Sprint-Ende', () => k.springen('sprintende', 'review', null), { klasse: 'knopf klein' })),
      schritt(2, rueck, `${esc(begriff('retro', p.stufe))} zu ${esc(sprintName(letzter))}`, rueck ? 'Festgehalten.' : 'Was lief gut, was nicht, was ändert ihr im nächsten Sprint?',
        f.knopf('pl-retro', 'Zum Sprint-Ende', () => k.springen('sprintende', 'retro', null), { klasse: 'knopf klein' })),
    ] : []),
    schritt(letzter ? 3 : 1, false, `Arbeitspakete für ${esc(neu)} sammeln`,
      `${offenBl ? `Im ${bl} ${offenBl === 1 ? 'liegt ein Eintrag' : `liegen ${offenBl} Einträge`}. Beim Start kreuzt ihr an, welche aufs Board kommen.` : `Der ${bl} ist leer. Schreibt hinein, was ihr vorhabt, oder legt Arbeitspakete direkt auf dem Board an.`}${warten ? ` ${warten} ${warten === 1 ? 'Arbeitspaket wartet' : 'Arbeitspakete warten'} schon auf dem Board.` : ''}`,
      f.knopf('pl-backlog', `Zum ${bl}`, () => k.teilWaehlen('backlog'), { klasse: 'knopf klein' })),
  ].join('');
  return `<div class="sprintleiste planung">
    <div class="plankopf"><div class="planzeile"><h2>${esc(neu)} planen</h2>${heftchip(k, heftFuerSprint(p, nr, phaseFuerSprint(p, nr, k.heute())), `${neu} im Arbeitsheft`)}</div>${!letzter ? `<p class="leer-text">Ein ${esc(begriff('sprint', p.stufe))} dauert meist ein bis zwei Wochen. Ihr nehmt euch ein Ziel vor und holt dafür Arbeitspakete aus dem ${bl} aufs Board.</p>` : ''}${lern && letzter ? `<p class="leer-text">${esc(sprintName(letzter))} ist vorbei. Bevor der nächste ${esc(begriff('sprint', p.stufe))} beginnt, schaut ihr zurück und sucht euch neue Arbeit aus.</p>` : ''}</div>
    <ol class="planschritte">${liste}</ol>
    ${vorschau.length ? `<ul class="blvorschau" aria-label="Im ${bl}">${vorschau.map(b => `<li>${b.versuch ? symbolHtml('versuch', 13) : symbolHtml('backlog', 13)}<span>${esc(b.text || 'ohne Text')}</span></li>`).join('')}${offenBl > vorschau.length ? `<li class="mehr">und ${offenBl - vorschau.length} weitere</li>` : ''}</ul>` : ''}
    <div class="planstart">${f.knopf('pl-start', `${symbolHtml('umsetzung', 17)}${esc(neu)} starten …`, () => void sprintStartenDialog(k), { klasse: 'knopf primaer gross', titel: 'Ziel festlegen und Arbeitspakete aus dem Backlog holen' })}</div>
  </div>`;
}

/** kleiner Burndown im Board: offen je Tag gegen die Ideallinie (gestrichelt) */
function burndownHtml(p: Projekt, s: Sprint, heute: string): string {
  const bd = burndown(p, s, heute); if (!bd || bd.tage.length < 2) return '';
  const W = 188, H = 52, l = 22, o = 6, u = 14, cw = W - l - 4, ch = H - o - u, n = bd.tage.length;
  const endeI = bd.ende >= 0 ? bd.ende : n - 1;
  const x = (i: number) => l + i / (n - 1) * cw, y = (v: number) => o + ch - v / bd.max * ch;
  const ist = bd.offen.map((v, i) => v === null ? null : `${x(i).toFixed(1)},${y(v).toFixed(1)}`).filter(Boolean).join(' ');
  const heuteI = bd.tage.indexOf(heute); const jetzt = [...bd.offen].reverse().find(v => v !== null) ?? bd.start;
  const kurz = (d: string) => `${d.slice(8, 10)}.${d.slice(5, 7)}.`;
  const zahl = (v: number) => String(Math.round(v * 10) / 10).replace('.', ',');
  const titel = `Burndown: noch ${zahl(jetzt)} von ${zahl(bd.start)} ${bd.einheit.name} offen`;
  return `<figure class="burndown" title="${esc(titel)}"><figcaption>Burndown<span class="mono">${zahl(jetzt)} ${esc(bd.einheit.kurz)} offen</span></figcaption>
    <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(titel)}">
      <line class="bd-achse" x1="${l}" y1="${o + ch}" x2="${W - 4}" y2="${o + ch}"/><line class="bd-achse" x1="${l}" y1="${o}" x2="${l}" y2="${o + ch}"/>
      <text class="bd-zahl" x="${l - 3}" y="${o + 4}" text-anchor="end">${zahl(bd.max)}</text><text class="bd-zahl" x="${l - 3}" y="${o + ch}" text-anchor="end">0</text>
      <text class="bd-zahl" x="${l}" y="${H - 2}">${kurz(bd.tage[0])}</text><text class="bd-zahl" x="${W - 4}" y="${H - 2}" text-anchor="end">${kurz(bd.tage[n - 1])}</text>
      ${heuteI >= 0 && s.status !== 'fertig' ? `<line class="bd-heute" x1="${x(heuteI)}" y1="${o}" x2="${x(heuteI)}" y2="${o + ch}"/>` : ''}
      <line class="bd-ideal" x1="${x(0)}" y1="${y(bd.start)}" x2="${x(endeI)}" y2="${y(0)}"/>
      ${ist ? `<polyline class="bd-ist" points="${ist}"/>` : ''}
      ${bd.offen.map((v, i) => v === null ? '' : `<circle class="bd-punkt" cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="1.8"/>`).join('')}
    </svg></figure>`;
}

function karteHtml(k: Kontext, c: Karte, gewaehlt: boolean): string {
  const p = k.projekt();
  const wer = c.verantwortlich.map(id => p.team.find(m => m.id === id)).filter((m): m is Person => !!m);
  const haken = c.haken.length ? `<span class="kmarke" title="Häkchen">${symbolHtml('haken', 12)}${c.haken.filter(h => h.ok).length}/${c.haken.length}</span>` : '';
  const fotos = c.fotos.length ? `<span class="kmarke" title="Fotos">${symbolHtml('foto', 12)}${c.fotos.length}</span>` : '';
  const rechnungen = c.rechnungen?.length ? `<span class="kmarke" title="Rechnungen und Skizzen">${symbolHtml('rechnung', 12)}${c.rechnungen.length}</span>` : '';
  const anf = c.anforderungen.length ? `<span class="kmarke" title="Anforderungen">${symbolHtml('anforderungen', 12)}${c.anforderungen.map(nummer).join(', ')}</span>` : '';
  const dat = c.dateien.length ? `<span class="kmarke" title="Dateien aus ${programmNamen('und')}">${symbolHtml('anhang', 12)}${c.dateien.length}</span>` : '';
  const gr = c.punkte ? `<span class="kmarke groesse" title="${esc(schaetzName(p.stufe))}">${schaetzKurz(c.punkte, p.stufe)}</span>` : '';
  const seiten = k.pruefung() ? '' : c.heft || c.versuch?.heft || '';
  const heft = seiten ? `<span class="kmarke heft" title="Im Arbeitsheft: ${esc(seiten)}">${symbolHtml('heft', 12)}<span>${esc(seiten)}</span></span>` : '';
  const vs = c.versuch ? `<span class="kmarke versuch" title="${c.versuch.art === 'nawi' ? 'Naturwissenschaftlicher' : 'Technischer'} Versuch">${symbolHtml('versuch', 12)}${c.versuch.art === 'nawi' ? 'NW' : 'T'}</span>` : '';
  return `<article class="karte${gewaehlt ? ' gewaehlt' : ''}" tabindex="0" data-k="karte-${c.id}" data-ziel="${c.id}" data-karte="${c.id}"
      aria-label="Arbeitspaket ${nummer(c.id)}: ${esc(c.titel || 'ohne Titel')}. Umschalt und Pfeiltasten verschieben.">
    <p class="ktitel"><span class="mono knr">${nummer(c.id)}</span>${esc(c.titel) || '<i class="leer-text">ohne Titel</i>'}</p>
    <p class="kfuss">${vs}${heft}${anf}${haken}${fotos}${rechnungen}${dat}${gr}<span class="luecke"></span>${wer.map(m => `<span class="kopfchen" title="${esc(m.name)}">${esc(kuerzel(m))}</span>`).join('')}</p>
  </article>`;
}

function board(k: Kontext, f: Formular): string {
  const p = k.projekt(); const lern = k.lern(); const s = scrum(p) ? gezeigterSprint(k) : undefined;
  const karten = kartenImBoard(p, s); const aus = k.auswahl();
  const sp = spalten(p.stufe);
  const kopf = scrum(p) ? sprintleiste(k, f, s) : '';
  const planTitel = scrum(p) && !s && p.sprints.length ? `<h2 class="boardtitel">Arbeitspakete für ${esc(naechsterName(p))}</h2>` : '';
  const spaltenHtml = sp.map(x => {
    const liste = karten.filter(c => anzeigeSpalte(c, p.stufe) === x.id);
    return `<section class="spalte" data-spalte="${x.id}" aria-label="${esc(x.name)}">
      <h2 class="spaltenkopf"><span>${esc(x.name)}</span><span class="anzahl mono">${liste.length}</span></h2>
      <div class="spalteninhalt">${liste.map(c => karteHtml(k, c, c.id === aus)).join('')}
        ${x.id === 'zuTun' && !(s && s.status === 'fertig') ? f.knopf('k-neu', `${symbolHtml('plus', 15)}Arbeitspaket`, () => karteNeu(k), { klasse: 'knopf still kneu' }) : ''}</div>
    </section>`;
  }).join('');
  if (scrum(p) && !s && !karten.length) return `${kopf}
    <p class="board-leer">Das Board füllt sich, sobald ihr den ${esc(begriff('sprint', p.stufe))} startet. Was nicht im ${esc(begriff('backlog', p.stufe))} steht, könnt ihr auch hier anlegen: ${f.knopf('k-neu', `${symbolHtml('plus', 15)}Arbeitspaket`, () => karteNeu(k), { klasse: 'knopf still klein' })}</p>`;
  // Die Erklärung braucht nur, wer noch keine Karte bewegt hat; danach gehört der Platz dem Board
  const neuHier = lern && !p.karten.some(c => c.spalte !== 'zuTun');
  return `${neuHier ? `<p class="erklaerung box">Jede Karte ist ein Arbeitspaket. Zieht sie mit der Maus (oder am Touchscreen: Finger kurz halten, dann ziehen) in die nächste Spalte, wenn ihr damit anfangt oder fertig seid. Mit der Tastatur: Karte anwählen, dann <kbd>Umschalt</kbd> + <kbd>→</kbd>.</p>` : ''}
    ${kopf}${planTitel}
    <div class="board spalten-${sp.length}">${spaltenHtml}</div>`;
}

/** Ziehen mit der Maus, Tastatur auf den Karten, Klick wählt aus */
function boardAnbinden(ziel: HTMLElement, k: Kontext): void {
  const klick = ziel.onclick;
  ziel.onclick = e => {
    const c = (e.target as HTMLElement).closest<HTMLElement>('[data-karte]');
    if (ziel.dataset.gezogen) { delete ziel.dataset.gezogen; return; } // Klick nach dem Ziehen nicht als Auswahl werten
    if (c && !(e.target as HTMLElement).closest('button')) { if (k.auswahl() !== c.dataset.karte) k.waehlen(c.dataset.karte!); markieren(ziel, c.dataset.karte!); return; }
    klick?.call(ziel, e);
  };
  ziel.onkeydown = e => {
    const c = (e.target as HTMLElement).closest<HTMLElement>('[data-karte]'); if (!c) return;
    const id = c.dataset.karte!; const p = k.projekt();
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); k.waehlen(id); markieren(ziel, id); k.eigenschaftenZeigen(); return; }
    if (!e.shiftKey || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const sp = spalten(p.stufe).map(x => x.id); const karte = p.karten.find(x => x.id === id)!;
    const jetzt = anzeigeSpalte(karte, p.stufe); const i = sp.indexOf(jetzt);
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const j = i + (e.key === 'ArrowRight' ? 1 : -1); if (j < 0 || j >= sp.length) return;
      karteVerschieben(k, id, sp[j], null, `karte-${id}`);
    } else {
      const imBoard = [...ziel.querySelectorAll<HTMLElement>(`[data-spalte="${jetzt}"] [data-karte]`)].map(x => x.dataset.karte!);
      const n = imBoard.indexOf(id);
      if (e.key === 'ArrowUp' && n > 0) karteVerschieben(k, id, jetzt, imBoard[n - 1], `karte-${id}`);
      if (e.key === 'ArrowDown' && n < imBoard.length - 1) karteVerschieben(k, id, jetzt, imBoard[n + 2] ?? null, `karte-${id}`);
    }
  };
  ziehenAnbinden(ziel, k);
}

/** Karten ziehen mit Zeigerereignissen: Maus und Stift ab 5 px Bewegung, Finger nach kurzem Halten (sonst scrollt die Seite).
 * Kein HTML5-Drag-and-drop: das fängt die Desktop-App für Datei-Drops ab, und auf Touchscreens geht es nicht. */
function ziehenAnbinden(ziel: HTMLElement, k: Kontext): void {
  ziel.oncontextmenu = e => { if ((e.target as HTMLElement).closest('[data-karte]')) e.preventDefault(); }; // langes Halten am Touchscreen
  ziel.onpointerdown = e => {
    const c = (e.target as HTMLElement).closest<HTMLElement>('[data-karte]');
    if (!c || e.button !== 0 || (e.target as HTMLElement).closest('button, input, select, textarea, a')) return;
    const id = c.dataset.karte!; const x0 = e.clientX, y0 = e.clientY; const finger = e.pointerType === 'touch';
    let aktiv = false; let geist: HTMLElement | null = null; let dx = 0, dy = 0; let ziel2: { spalte: HTMLElement; vor: HTMLElement | undefined } | null = null;
    const marke = document.createElement('div'); marke.className = 'einfuegemarke';
    const beginnen = () => {
      aktiv = true; const r = c.getBoundingClientRect(); dx = x0 - r.left; dy = y0 - r.top;
      geist = c.cloneNode(true) as HTMLElement; geist.classList.add('geist'); geist.removeAttribute('data-karte'); geist.removeAttribute('tabindex');
      geist.style.width = `${r.width}px`; document.body.appendChild(geist); c.classList.add('zieht'); document.body.classList.add('karte-zieht');
      if (finger) navigator.vibrate?.(15);
    };
    const halten = finger ? window.setTimeout(beginnen, 280) : 0;
    const ort = (x: number, y: number) => {
      const spalte = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-spalte]'); if (!spalte || !ziel.contains(spalte)) return null;
      const karten = [...spalte.querySelectorAll<HTMLElement>('[data-karte]')].filter(n => n.dataset.karte !== id);
      return { spalte, vor: karten.find(n => { const r = n.getBoundingClientRect(); return y < r.top + r.height / 2; }) };
    };
    const bewegen = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      if (!aktiv) {
        if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < (finger ? 8 : 5)) return;
        if (finger) { ende(); return; } // vor dem Halten bewegt: das ist Scrollen
        beginnen();
      }
      ev.preventDefault();
      geist!.style.transform = `translate(${ev.clientX - dx}px, ${ev.clientY - dy}px) rotate(1.5deg)`;
      ziel2 = ort(ev.clientX, ev.clientY);
      ziel.querySelectorAll('.spalte.ueber').forEach(n => n !== ziel2?.spalte && n.classList.remove('ueber'));
      if (!ziel2) { marke.remove(); return; }
      ziel2.spalte.classList.add('ueber');
      const inhalt = ziel2.spalte.querySelector('.spalteninhalt')!;
      inhalt.insertBefore(marke, ziel2.vor ?? inhalt.querySelector('.kneu'));
      const r = ziel2.spalte.getBoundingClientRect(); // am Rand der Spalte mitscrollen
      const s = ziel2.spalte.querySelector<HTMLElement>('.spalteninhalt'); if (s) { if (ev.clientY > r.bottom - 30) s.scrollTop += 12; else if (ev.clientY < r.top + 50) s.scrollTop -= 12; }
    };
    const beruehren = (ev: TouchEvent) => { if (aktiv) ev.preventDefault(); };
    const taste = (ev: KeyboardEvent) => { if (ev.key === 'Escape') { ziel2 = null; ende(); } };
    const ende = () => {
      clearTimeout(halten);
      window.removeEventListener('pointermove', bewegen); window.removeEventListener('pointerup', los); window.removeEventListener('pointercancel', abbruch);
      document.removeEventListener('touchmove', beruehren); window.removeEventListener('keydown', taste, true);
      geist?.remove(); marke.remove(); c.classList.remove('zieht'); document.body.classList.remove('karte-zieht');
      ziel.querySelectorAll('.spalte.ueber').forEach(n => n.classList.remove('ueber'));
    };
    const los = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      const warAktiv = aktiv; const o = ziel2; ende();
      if (!warAktiv) return;
      ziel.dataset.gezogen = '1'; setTimeout(() => delete ziel.dataset.gezogen, 0);
      if (o) karteVerschieben(k, id, o.spalte.dataset.spalte as Spalte, o.vor?.dataset.karte ?? null);
    };
    const abbruch = (ev: PointerEvent) => { if (ev.pointerId === e.pointerId) { ziel2 = null; ende(); } };
    window.addEventListener('pointermove', bewegen); window.addEventListener('pointerup', los); window.addEventListener('pointercancel', abbruch);
    document.addEventListener('touchmove', beruehren, { passive: false }); window.addEventListener('keydown', taste, true);
  };
}

function markieren(ziel: HTMLElement, id: string) {
  ziel.querySelectorAll('.karte.gewaehlt').forEach(x => x.classList.remove('gewaehlt'));
  ziel.querySelector(`[data-karte="${CSS.escape(id)}"]`)?.classList.add('gewaehlt');
}

/* ───────── Tagebuch ───────── */

function tagebuch(k: Kontext, f: Formular): string {
  const p = k.projekt();
  const name = (id: string) => p.team.find(m => m.id === id)?.name || 'Unbekannt';
  const tage = [...new Set(p.tagebuch.map(t => t.datum))].sort().reverse();
  const knoepfe = `<p class="zeilenknoepfe">${scrum(p) ? f.knopf('tb-standup', `${symbolHtml('standup', 15)}${esc(begriff('standup', p.stufe))}`, () => void standupDialog(k)) : ''}${f.knopf('tb-abschluss', `${symbolHtml('reflexion', 15)}Stundenabschluss`, () => void stundenabschlussDialog(k))}</p>`;
  if (!tage.length) return `${knoepfe}<div class="leer"><p class="leer-titel">Das Tagebuch ist noch leer</p><p class="leer-text">${scrum(p) ? `Zu Beginn der Stunde haltet ihr den <span class="schluessel">${esc(begriff('standup', p.stufe))}</span>, am Ende schreibt jede und jeder einen <span class="schluessel">Stundenabschluss</span>.` : 'Am Ende der Stunde schreibt jede und jeder einen <span class="schluessel">Stundenabschluss</span>.'} Das ist euer Projekttagebuch für die Dokumentation.</p></div>`;
  return `${knoepfe}<ol class="tagebuch">${tage.map(d => {
    const eintraege = p.tagebuch.filter(t => t.datum === d).flatMap(t => t.eintraege.map(e => ({ t, e }))).sort((a, b) => a.e.zeit < b.e.zeit ? -1 : 1);
    return `<li class="tag"><h2>${esc(datumLesbar(d))}</h2><ul>${eintraege.map(({ t, e }) => e.art === 'standup'
      ? `<li class="eintrag"><span class="eart">${symbolHtml('standup', 13)}${esc(begriff('standup', p.stufe))}</span><b>${esc(name(t.person))}</b>
          <dl><dt>Gemacht</dt><dd>${esc(e.gestern) || '–'}</dd><dt>Mache jetzt</dt><dd>${esc(e.heute) || '–'}</dd>${e.hindernis ? `<dt>Hält mich auf</dt><dd class="hindernis">${esc(e.hindernis)}</dd>` : ''}</dl></li>`
      : `<li class="eintrag"><span class="eart">${symbolHtml('reflexion', 13)}Stundenabschluss</span><b>${esc(name(t.person))}</b><p>${esc(e.text)}</p>${e.foto && bildUrl(e.foto) ? `<img class="tbfoto" src="${bildUrl(e.foto)}" alt="Foto zum Stundenabschluss">` : ''}</li>`).join('')}</ul></li>`;
  }).join('')}</ol>`;
}

/** Stand-up: drei Fragen je Person, wer fehlt, wird übersprungen */
export async function standupDialog(k: Kontext): Promise<void> {
  let p = k.projekt();
  if (!p.team.length) { k.meldung('Tragt zuerst im Auftrag euer Team ein.'); return; }
  if (scrum(p) && !laufenderSprint(p)) { // ohne laufenden Sprint erst fragen, sonst sucht man den Eintrag auf dem Board
    const su = esc(begriff('standup', p.stufe));
    const w = await dialog({
      titel: `Es läuft kein ${begriff('sprint', p.stufe)}`, abbruch: 'abbrechen', breite: 460,
      inhalt: `<p>Ein ${su} gehört zu einem laufenden ${esc(begriff('sprint', p.stufe))}. Wollt ihr jetzt ${esc(naechsterName(p))} starten?</p>
        <p class="leer-text">Ihr könnt den ${su} auch so eintragen. Er steht dann im Tagebuch.</p>`,
      knoepfe: [{ wert: 'abbrechen', text: 'Abbrechen' }, { wert: 'trotzdem', text: 'Trotzdem eintragen' }, { wert: 'start', text: 'Sprint starten …', art: 'primaer' }],
    });
    if (w === 'start') { await sprintStartenDialog(k); if (!laufenderSprint(k.projekt())) return; p = k.projekt(); }
    else if (w !== 'trotzdem') return;
  }
  const inhalt = `<p class="leer-text">Jede Person beantwortet kurz drei Fragen. Wer heute fehlt, bekommt ein Häkchen bei „fehlt heute“.</p>
    <div class="standup">${p.team.map(m => `<fieldset class="su-person" data-person="${m.id}">
      <legend><b>${esc(m.name || 'ohne Namen')}</b><label class="fehlt"><input type="checkbox" data-fehlt> fehlt heute</label></legend>
      <label class="feld"><span>Was habe ich seit dem letzten Mal gemacht?</span><textarea rows="1" data-f="gestern" maxlength="300"></textarea></label>
      <label class="feld"><span>Was mache ich jetzt?</span><textarea rows="1" data-f="heute" maxlength="300"></textarea></label>
      <label class="feld"><span>Was hält mich auf?</span><textarea rows="1" data-f="hindernis" maxlength="300" placeholder="nichts"></textarea></label>
    </fieldset>`).join('')}</div>`;
  const antworten: { person: string; gestern: string; heute: string; hindernis: string }[] = [];
  const d = dialog({
    titel: begriff('standup', p.stufe), inhalt, abbruch: 'abbrechen', breite: 620, klasse: 'standup-dlg', schuetzen: true,
    knoepfe: [{ wert: 'abbrechen', text: 'Abbrechen' }, { wert: 'ok', text: 'Eintragen', art: 'primaer' }],
    pruefen: (_w, el) => {
      antworten.length = 0;
      el.querySelectorAll<HTMLElement>('.su-person').forEach(fs => {
        if (fs.querySelector<HTMLInputElement>('[data-fehlt]')!.checked) return;
        const w = (n: string) => fs.querySelector<HTMLTextAreaElement>(`[data-f="${n}"]`)!.value.trim();
        if (w('gestern') || w('heute') || w('hindernis')) antworten.push({ person: fs.dataset.person!, gestern: w('gestern'), heute: w('heute'), hindernis: w('hindernis') });
      });
      return true;
    },
  });
  const el = document.querySelector<HTMLDialogElement>('dialog.standup-dlg');
  el?.querySelectorAll<HTMLInputElement>('[data-fehlt]').forEach(c => { c.onchange = () => c.closest('fieldset')!.classList.toggle('fehlt-heute', c.checked); });
  el?.querySelector<HTMLTextAreaElement>('textarea')?.focus();
  if (await d !== 'ok' || !antworten.length) return;
  const zeit = new Date().toISOString();
  k.aendern(begriff('standup', p.stufe), q => {
    for (const a of antworten) tagebuchVon(q, a.person, k.heute()).eintraege.push({ ...leererEintrag('standup', zeit), gestern: a.gestern, heute: a.heute, hindernis: a.hindernis });
  });
  const hin = antworten.filter(a => a.hindernis && !/^(nichts|nix|-|–)$/i.test(a.hindernis)).length;
  k.teilWaehlen('tagebuch');
  k.meldung(`${begriff('standup', p.stufe)} eingetragen. Ihr findet ihn im Tagebuch.${hin ? ` ${hin} ${hin === 1 ? 'Person wird' : 'Personen werden'} aufgehalten: Der Scrum Master kümmert sich darum.` : ''}`);
}

/** Stundenabschluss: Was habe ich heute gemacht? Optional mit Foto */
export async function stundenabschlussDialog(k: Kontext): Promise<void> {
  const p = k.projekt();
  if (!p.team.length) { k.meldung('Tragt zuerst im Auftrag euer Team ein.'); return; }
  const ich = ichImTeam(p, k.person());
  let foto = '';
  const inhalt = `<label class="feld"><span>Wer?</span><select id="saPerson">${p.team.map(m => `<option value="${m.id}"${m.id === ich?.id ? ' selected' : ''}>${esc(m.name || 'ohne Namen')}</option>`).join('')}</select></label>
    <label class="feld"><span>Was habe ich heute gemacht?</span><textarea id="saText" rows="3" maxlength="600" placeholder="z. B. Achshalter gebohrt und angeschraubt. Die Bohrung war zu eng, morgen nachbohren."></textarea></label>
    <div class="sa-foto"><button type="button" class="knopf" id="saFoto">${symbolHtml('foto', 15)}Foto anhängen</button><span id="saVorschau"></span></div>
    <p class="fehlertext" id="saFehler" role="alert" hidden></p>`;
  let person = ''; let text = '';
  const d = dialog({
    titel: 'Stundenabschluss', inhalt, abbruch: 'abbrechen', breite: 480, klasse: 'abschluss-dlg', fokus: '#saText', schuetzen: true,
    knoepfe: [{ wert: 'abbrechen', text: 'Abbrechen' }, { wert: 'ok', text: 'Eintragen', art: 'primaer' }],
    pruefen: (_w, el) => {
      person = el.querySelector<HTMLSelectElement>('#saPerson')!.value; text = el.querySelector<HTMLTextAreaElement>('#saText')!.value.trim();
      if (!text) { const f = el.querySelector<HTMLElement>('#saFehler')!; f.textContent = 'Schreib in ein, zwei Sätzen, was du heute gemacht hast.'; f.hidden = false; return false; }
      return true;
    },
  });
  const el = document.querySelector<HTMLDialogElement>('dialog.abschluss-dlg')!;
  el.querySelector<HTMLButtonElement>('#saFoto')!.onclick = async () => {
    const n = await fotosWaehlen(false); if (!n.length) return;
    foto = n[0]; el.querySelector('#saVorschau')!.innerHTML = `<img src="${bildUrl(foto)}" alt="gewähltes Foto">`;
  };
  if (await d !== 'ok') return;
  k.aendern('Stundenabschluss', q => { tagebuchVon(q, person, k.heute()).eintraege.push({ ...leererEintrag('abschluss', new Date().toISOString()), text, foto }); });
  k.meldung('Stundenabschluss eingetragen. Danke!');
}

/* ───────── Sprint starten und abschließen ───────── */

const datumOk = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d);

/** Vorschlag für das Ende: feste Länge, sonst der nächste Termin nach Beginn (Ende der Phase), sonst zwei Wochen */
function endeVorschlag(p: Projekt, beginn: string): string {
  const t = sprintTage(p); if (t) return tageDazu(beginn, t - 1);
  if (p.termine.some(x => x.art === 'abgabe' && x.datum === beginn)) return beginn; // Projekt für eine Stunde, zum Beispiel der Papierturm
  const n = termineSortiert(p.termine).find(x => x.datum && x.datum > beginn && x.art !== 'beginn');
  return n ? n.datum : tageDazu(beginn, 13);
}

/** Einträge des Backlogs, die noch kein Arbeitspaket sind */
const offeneEintraege = (p: Projekt) => p.backlog.filter(b => !p.karten.some(c => c.backlog === b.id));

/** Vorschlag für den Sprint: was die Vorlage dieser Phase zuordnet; ohne solche Zuordnung die ersten fünf */
function vorschlag(p: Projekt, phase: string): string[] {
  const offen = offeneEintraege(p);
  return (offen.some(b => b.phase) ? offen.filter(b => b.phase === phase) : offen.slice(0, 5)).map(b => b.id);
}

/** offene Einträge zum Ankreuzen; `an`: schon angekreuzt; Einträge der Phase `phase` stehen oben */
function holliste(k: Kontext, an: readonly string[], phase: string): string {
  const p = k.projekt(); const rest = offeneEintraege(p);
  const offen = [...rest.filter(b => !!phase && b.phase === phase), ...rest.filter(b => !phase || b.phase !== phase)];
  return offen.length ? `<div class="holliste">${offen.map(b => `<label class="hol"><input type="checkbox" value="${b.id}"${an.includes(b.id) ? ' checked' : ''}><span class="mono">${p.backlog.indexOf(b) + 1}</span><span class="holtext">${esc(b.text || 'ohne Text')}${b.phase && b.phase !== phase ? `<small>${esc(b.phase)}</small>` : ''}</span>${heftchip(k, b.heft || b.versuch?.heft)}${b.punkte ? `<span class="chip" title="${esc(schaetzName(p.stufe))}">${schaetzKurz(b.punkte, p.stufe)}</span>` : ''}</label>`).join('')}</div>`
    : '<p class="leer-text">Im Backlog liegt nichts, was noch nicht auf dem Board ist. Ihr könnt Arbeitspakete auch direkt auf dem Board anlegen.</p>';
}
const angekreuzt = (d: HTMLElement) => [...d.querySelectorAll<HTMLInputElement>('.hol input:checked')].map(x => x.value);
const holen = ausBacklog;

export async function sprintStartenDialog(k: Kontext): Promise<void> {
  const p = k.projekt();
  if (laufenderSprint(p)) { k.meldung('Es läuft schon ein Sprint. Schließt ihn zuerst ab.'); return; }
  // vor dem Projektbeginn (Vorlage startet nächste Woche) beginnt auch der Sprint erst dann
  const start = p.termine.find(t => t.art === 'beginn')?.datum ?? '';
  const beginn = start > k.heute() ? start : k.heute(); const ph = phasen(p);
  const reste = p.karten.filter(c => !c.sprint && c.spalte !== 'erledigt');
  const nr = nummer(naechsteId('S', p.sprints, 1));
  let phase = ph.length ? phaseFuerSprint(p, nr, beginn) : sprintPhase(p, nr, '');
  const heftZeile = () => heftchip(k, heftFuerSprint(p, nr, phase), `Sprint ${nr} im Arbeitsheft`);
  const inhalt = `<label class="feld"><span>Ziel des Sprints</span><input id="ssZiel" type="text" maxlength="200" placeholder="Was soll am Ende fertig sein? z. B. Der Rotor dreht sich im Wind."></label>
    <div class="raster2"><label class="feld"><span>Beginn</span><input id="ssBeginn" type="date" value="${beginn}"></label><label class="feld"><span>Ende</span><input id="ssEnde" type="date" value="${endeVorschlag(p, beginn)}"></label></div>
    ${ph.length ? `<label class="feld"><span>Phase (VDI 2222)</span><select id="ssPhase">${ph.map(x => `<option${x === phase ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label>` : ''}
    <div class="ssheft" id="ssHeft">${heftZeile()}</div>
    <fieldset class="wahlgruppe"><legend>Aus dem ${esc(begriff('backlog', p.stufe))} aufs Board holen</legend>
      <div id="ssHol">${holliste(k, vorschlag(p, phase), phase)}</div>
      ${reste.length ? `<p class="leer-text klein">${reste.length === 1 ? 'Dazu kommt ein Arbeitspaket' : `Dazu kommen ${reste.length} Arbeitspakete`}, ${reste.length === 1 ? 'das' : 'die'} schon auf dem Board ${reste.length === 1 ? 'wartet' : 'warten'}.</p>` : ''}
    </fieldset>
    <p class="fehlertext" id="ssFehler" role="alert" hidden></p>`;
  let werte = { ziel: '', beginn: '', ende: '', phase: '', hol: [] as string[] };
  const antwort = dialog({
    titel: `${sprintName(leererSprint(naechsteId('S', p.sprints, 1)))} starten`, inhalt, abbruch: 'abbrechen', breite: 560, klasse: 'sprintstart', fokus: '#ssZiel', schuetzen: true,
    knoepfe: [{ wert: 'abbrechen', text: 'Abbrechen' }, { wert: 'ok', text: 'Sprint starten', art: 'primaer' }],
    pruefen: (_w, d) => {
      const v = (s: string) => d.querySelector<HTMLInputElement>(s)?.value.trim() ?? '';
      werte = { ziel: v('#ssZiel'), beginn: v('#ssBeginn'), ende: v('#ssEnde'), phase: v('#ssPhase'), hol: angekreuzt(d) };
      const f = d.querySelector<HTMLElement>('#ssFehler')!;
      const fehler = !werte.ziel ? 'Gebt dem Sprint ein Ziel: Was soll am Ende fertig sein?' : !datumOk(werte.beginn) || !datumOk(werte.ende) ? 'Wählt Beginn und Ende.' : werte.ende < werte.beginn ? 'Das Ende liegt vor dem Beginn.' : '';
      if (fehler) { f.textContent = fehler; f.hidden = false; return false; }
      return true;
    },
  });
  // andere Phase: Heftseite und Vorschlag wechseln; was das Team ohne Phase angekreuzt hat, bleibt
  const d = document.querySelector<HTMLDialogElement>('dialog.sprintstart')!;
  d.querySelector<HTMLSelectElement>('#ssPhase')?.addEventListener('change', e => {
    const alt = phase; phase = (e.target as HTMLSelectElement).value;
    const an = [...angekreuzt(d).filter(id => p.backlog.find(b => b.id === id)?.phase !== alt || !alt), ...(p.backlog.some(b => b.phase) ? vorschlag(p, phase) : [])];
    d.querySelector('#ssHeft')!.innerHTML = heftZeile(); d.querySelector('#ssHol')!.innerHTML = holliste(k, an, phase);
  });
  if (await antwort !== 'ok') return;
  const id = naechsteId('S', p.sprints, 1);
  k.aendern(`${sprintName(leererSprint(id))} gestartet`, q => {
    q.sprints.push({ ...leererSprint(id), ziel: werte.ziel, beginn: werte.beginn, ende: werte.ende, phase: werte.phase, status: 'laeuft' });
    for (const c of q.karten) if (!c.sprint && c.spalte !== 'erledigt') c.sprint = id;
    holen(q, id, werte.hol, werte.beginn);
  });
  // nach dem Start geht es in die Durchführung ans Board
  k.sprintAnsichtWaehlen(id); k.springen('umsetzung', 'board', null);
  k.meldung(`${sprintName(leererSprint(id))} läuft. Verteilt die Arbeitspakete: Wer macht was?`);
}

function oeffnenAusfuehren(k: Kontext, id: string): void {
  const s = k.projekt().sprints.find(x => x.id === id); if (!s) return; const name = sprintName(s);
  k.aendern(`${name} wieder geöffnet`, q => {
    const x = sp(q, id); const offen = x.abschluss?.offen ?? [];
    x.status = 'laeuft'; delete x.abschluss;
    // unfertige Arbeitspakete von damals kommen zurück, wenn sie in keinem anderen Sprint liegen
    for (const c of q.karten) if (offen.includes(c.id) && !c.sprint && c.spalte !== 'erledigt') c.sprint = id;
  });
  k.sprintAnsichtWaehlen(id); k.teilWaehlen('board');
  k.meldung(`${name} läuft wieder.`);
}

/** Abschluss zurücknehmen: ein abgeschlossener Sprint läuft wieder (nur, solange kein anderer läuft) */
export async function sprintWiederOeffnen(k: Kontext, id: string): Promise<void> {
  const p = k.projekt(); const s = p.sprints.find(x => x.id === id); if (!s || s.status !== 'fertig') return;
  const lauf = laufenderSprint(p); const name = sprintName(s);
  if (lauf) { k.meldung(`Es läuft schon ${sprintName(lauf)}. Schließt ihn ab oder löscht ihn, dann geht ${name} wieder auf.`); return; }
  const offen = (s.abschluss?.offen ?? []).filter(cid => p.karten.some(c => c.id === cid && !c.sprint && c.spalte !== 'erledigt')).length;
  const spaeter = p.sprints.filter(x => x.status === 'fertig' && x.id !== id && x.beginn > s.beginn).length;
  const w = await dialog({ titel: 'Abschluss zurücknehmen', breite: 460, abbruch: 'abbrechen',
    inhalt: `<p class="hinweisbox"><span><b>${esc(name)} läuft danach wieder.</b> Burndown und Doku zählen ihn als laufend, bis ihr ihn erneut abschließt.${offen ? ` Die ${offen} unfertigen Arbeitspakete von damals kommen zurück in den Sprint.` : ''}${spaeter ? ` Spätere Sprints bleiben, wie sie sind.` : ''}</span></p>`,
    knoepfe: [{ wert: 'abbrechen', text: 'Abbrechen' }, { wert: 'ok', text: 'Wieder öffnen', art: 'primaer' }] });
  if (w === 'ok') oeffnenAusfuehren(k, id);
}

/** Sprint löschen: die Arbeitspakete bleiben und sind danach ohne Sprint; Vorführen und Rückblick des Sprints fallen weg */
export async function sprintLoeschen(k: Kontext, id: string): Promise<void> {
  const p = k.projekt(); const s = p.sprints.find(x => x.id === id); if (!s) return; const name = sprintName(s);
  const karten = p.karten.filter(c => c.sprint === id).length;
  const rueck = !!(s.gezeigt.trim() || s.rueckmeldung.trim() || s.gut.length || s.schlecht.length || s.aendern.length);
  const w = await dialog({ titel: `${name} löschen?`, breite: 460, abbruch: 'abbrechen',
    inhalt: `<p class="hinweisbox"><span><b>${esc(name)}${s.ziel ? ` („${esc(s.ziel)}“)` : ''} wird gelöscht.</b> ${karten ? `Die ${karten} Arbeitspakete darin bleiben erhalten und haben danach keinen Sprint.` : 'Arbeitspakete gehen dabei nicht verloren.'}${rueck ? ' Was ihr zu diesem Sprint bei Vorführen und Rückblick aufgeschrieben habt, ist danach weg.' : ''}</span></p>
      <p class="leer-text klein">Aus Versehen gelöscht? Mit „Rückgängig“ (Strg+Z) holt ihr ihn zurück.</p>`,
    knoepfe: [{ wert: 'abbrechen', text: 'Abbrechen' }, { wert: 'ok', text: 'Löschen', art: 'gefahr' }] });
  if (w !== 'ok') return;
  k.aendern(`${name} gelöscht`, q => {
    q.sprints = q.sprints.filter(x => x.id !== id);
    for (const c of q.karten) if (c.sprint === id) c.sprint = '';
  });
  k.sprintAnsichtWaehlen(null);
  k.meldung(`${name} gelöscht. Die Arbeitspakete sind noch da.`);
}

/**
 * Ziel, Beginn, Ende und Phase eines laufenden oder abgeschlossenen Sprints ändern, mit kurzer Warnung vorweg.
 * Der zuletzt abgeschlossene Sprint lässt sich wieder öffnen, solange kein anderer läuft: Die unfertigen Arbeitspakete
 * von damals kommen zurück, wenn sie noch in keinem anderen Sprint liegen.
 */
export async function sprintBearbeitenDialog(k: Kontext, id: string): Promise<void> {
  const p = k.projekt(); const s = p.sprints.find(x => x.id === id); if (!s) return;
  const ph = phasen(p); const fertig = s.status === 'fertig'; const name = sprintName(s);
  const oeffnen = fertig && !laufenderSprint(p);
  const warnung = fertig
    ? `<b>${esc(name)} ist schon abgeschlossen.</b> Ändert ihr Beginn oder Ende, ändern sich auch Burndown und Zeitleiste in der Dokumentation. Vorführen und Rückblick bleiben, wie sie sind.`
    : `<b>${esc(name)} läuft schon.</b> Ändert ihr Beginn oder Ende, ändert sich auch der Burndown. Sagt dem Team Bescheid, wenn sich das Ziel ändert.`;
  const inhalt = `<p class="hinweisbox warnung"><span>${warnung}</span></p>
    <label class="feld"><span>Ziel des Sprints</span><input id="sbZiel" type="text" maxlength="200" value="${esc(s.ziel)}"></label>
    <div class="raster2"><label class="feld"><span>Beginn</span><input id="sbBeginn" type="date" value="${esc(s.beginn)}"></label><label class="feld"><span>Ende</span><input id="sbEnde" type="date" value="${esc(s.ende)}"></label></div>
    ${ph.length ? `<label class="feld"><span>Phase (VDI 2222)</span><select id="sbPhase"><option value="">–</option>${ph.map(x => `<option${x === s.phase ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label>` : ''}
    ${fertig ? '' : `<fieldset class="wahlgruppe"><legend>Aus dem ${esc(begriff('backlog', p.stufe))} dazuholen</legend>${holliste(k, [], sprintPhase(p, nummer(s.id), s.phase))}</fieldset>`}
    ${oeffnen ? `<p class="leer-text klein">Zu früh abgeschlossen? Mit „Wieder öffnen“ läuft ${esc(name)} weiter, dann könnt ihr auch wieder Einträge aus dem ${esc(begriff('backlog', p.stufe))} dazuholen.</p>` : fertig ? `<p class="leer-text klein">Wieder öffnen geht erst, wenn ${esc(sprintName(laufenderSprint(p)!))} abgeschlossen oder gelöscht ist.</p>` : ''}
    <p class="fehlertext" id="sbFehler" role="alert" hidden></p>`;
  let werte = { ziel: '', beginn: '', ende: '', phase: '' }; let hol: string[] = [];
  const w = await dialog({
    titel: `${name} bearbeiten`, inhalt, abbruch: 'abbrechen', breite: 520, fokus: '#sbZiel',
    knoepfe: [{ wert: 'loeschen', text: 'Löschen …', art: 'gefahr' as const }, { wert: 'abbrechen', text: 'Abbrechen' }, ...(oeffnen ? [{ wert: 'oeffnen', text: 'Wieder öffnen' }] : []), { wert: 'ok', text: 'Änderungen übernehmen', art: 'primaer' as const }],
    pruefen: (wert, d) => {
      if (wert !== 'ok') return true;
      const v = (x: string) => d.querySelector<HTMLInputElement>(x)?.value.trim() ?? '';
      werte = { ziel: v('#sbZiel'), beginn: v('#sbBeginn'), ende: v('#sbEnde'), phase: ph.length ? v('#sbPhase') : s.phase }; hol = angekreuzt(d);
      const f = d.querySelector<HTMLElement>('#sbFehler')!;
      const fehler = !werte.ziel ? 'Ein Sprint braucht ein Ziel.' : !datumOk(werte.beginn) || !datumOk(werte.ende) ? 'Wählt Beginn und Ende.' : werte.ende < werte.beginn ? 'Das Ende liegt vor dem Beginn.' : '';
      if (fehler) { f.textContent = fehler; f.hidden = false; return false; }
      return true;
    },
  });
  if (w === 'oeffnen') { oeffnenAusfuehren(k, id); return; }
  if (w === 'loeschen') { await sprintLoeschen(k, id); return; }
  if (w !== 'ok') return;
  const gleich = werte.ziel === s.ziel && werte.beginn === s.beginn && werte.ende === s.ende && werte.phase === s.phase;
  if (gleich && !hol.length) return;
  k.aendern(hol.length ? `${name} bearbeitet, ${hol.length} aus dem Backlog geholt` : `${name} bearbeitet`, q => { Object.assign(sp(q, id), werte); holen(q, id, hol, k.heute()); });
  k.meldung(hol.length ? `${name} geändert. ${hol.length === 1 ? 'Ein Arbeitspaket ist' : `${hol.length} Arbeitspakete sind`} neu auf dem Board.` : `${name} geändert.`);
}

export async function sprintAbschliessenDialog(k: Kontext): Promise<void> {
  const p = k.projekt(); const s = laufenderSprint(p); if (!s) return;
  const fort = sprintFortschritt(p, s.id); const offen = fort.alle - fort.erledigt;
  const inhalt = `<p><b>${esc(sprintName(s))}</b>${s.ziel ? `: ${esc(s.ziel)}` : ''}</p>
    <p>${fort.erledigt} von ${fort.alle} Arbeitspaketen sind erledigt.${offen ? offen === 1 ? ' Das unfertige wandert in den nächsten Sprint.' : ` Die ${offen} unfertigen wandern in den nächsten Sprint.` : ''}</p>
    <p class="leer-text">Danach zeigt ihr unter Sprint-Ende eure Ergebnisse (Review) und haltet euren Rückblick (Retro) fest.</p>`;
  const w = await dialog({ titel: 'Sprint abschließen', inhalt, abbruch: 'abbrechen', breite: 460, knoepfe: [{ wert: 'abbrechen', text: 'Abbrechen' }, { wert: 'ok', text: 'Abschließen', art: 'primaer' }] });
  if (w !== 'ok') return;
  k.aendern(`${sprintName(s)} abgeschlossen`, q => {
    const x = sp(q, s.id); x.status = 'fertig';
    // was im Board dieses Sprints lag (auch ohne Sprint erledigt) gehört dazu; Momentaufnahme für Burndown und Doku
    const drin = q.karten.filter(c => c.sprint === s.id || !c.sprint);
    for (const c of drin) if (c.spalte === 'erledigt') c.sprint = s.id;
    x.abschluss = { am: k.heute(), karten: drin.map(c => c.id), offen: drin.filter(c => c.spalte !== 'erledigt').map(c => c.id) };
    for (const c of q.karten) if (c.sprint === s.id && c.spalte !== 'erledigt') c.sprint = '';
  });
  k.springen('sprintende', 'review', null); k.sprintAnsichtWaehlen(null);
  k.meldung(`${sprintName(s)} abgeschlossen. Haltet jetzt fest, was ihr vorgeführt habt.`);
}

/* ───────── Eigenschaften des Arbeitspakets ───────── */

export function karteEigenschaften(ziel: HTMLElement, k: Kontext, id: string): boolean {
  const p = k.projekt(); const c = p.karten.find(x => x.id === id); if (!c) return false;
  const f = new Formular(); const nr = nummer(c.id); const lern = k.lern();
  const setze = (was: string, fn: (x: Karte, v: string) => void) => (v: string) => k.aendern(was, q => fn(ka(q, id), v));
  const sp = spalten(p.stufe);
  const anfOpt = [['', '+ Anforderung'] as const, ...p.anforderungen.filter(a => !c.anforderungen.includes(a.id)).map(a => [a.id, `${nummer(a.id)} ${a.text.slice(0, 36)}`] as const)];
  const sprintOpt = [['', 'ohne Sprint'] as const, ...p.sprints.map(s => [s.id, `${sprintName(s)}${s.status === 'fertig' ? ' (abgeschlossen)' : ''}`] as const)];
  const haken = c.haken.map((h, i) => `<li>${f.knopf(`ek-${id}-h${i}`, h.ok ? symbolHtml('haken', 13) : '', () => k.aendern(h.ok ? 'Häkchen entfernt' : 'Häkchen gesetzt', q => { ka(q, id).haken[i].ok = !h.ok; }), { klasse: 'haken', gedrueckt: h.ok, label: h.text || `Punkt ${i + 1}` })}
      ${f.inp(`ek-${id}-ht${i}`, h.text, v => k.aendern('Teilschritt geändert', q => { if (v.trim()) ka(q, id).haken[i].text = v.trim(); else ka(q, id).haken.splice(i, 1); }), { max: 200, label: `Teilschritt ${i + 1}` })}
      ${f.sym(`ek-${id}-hw${i}`, 'loeschen', 'Teilschritt löschen', () => k.aendern('Teilschritt gelöscht', q => { ka(q, id).haken.splice(i, 1); }))}</li>`).join('');
  const dodFehlt = p.stufe === 'profi' && p.dod.some(t => !c.haken.some(h => h.text === t));
  ziel.innerHTML = `<div class="eigenschaften">
    <p class="eig-kopf"><b>Arbeitspaket ${nr}</b><span class="chip">${esc(sp.find(x => x.id === anzeigeSpalte(c, p.stufe))!.name)}</span>${c.versuch?.heft ? '' : heftchip(k, c.heft)}</p>
    <label class="feld"><span>Titel</span>${f.inp(`ek-${id}-titel`, c.titel, setze(`Titel von Arbeitspaket ${nr}`, (x, v) => { x.titel = v.trim(); }), { max: 200, ph: lern ? 'z. B. Rahmen zusägen' : 'Was ist zu tun?' })}</label>
    <div class="feld"><span>Verantwortlich</span>${p.team.length ? `<span class="personen">${p.team.map(m => f.knopf(`ek-${id}-p-${m.id}`, esc(m.name || 'ohne Namen'), () => k.aendern(`Verantwortlich bei Arbeitspaket ${nr}`, q => {
      const x = ka(q, id); x.verantwortlich = x.verantwortlich.includes(m.id) ? x.verantwortlich.filter(y => y !== m.id) : [...x.verantwortlich, m.id];
    }), { klasse: 'chip waehlbar', gedrueckt: c.verantwortlich.includes(m.id) })).join('')}</span>` : '<span class="leer-text klein">Tragt im Auftrag euer Team ein.</span>'}</div>
    <div class="raster2">
      <label class="feld"><span>Spalte</span>${f.sel(`ek-${id}-spalte`, anzeigeSpalte(c, p.stufe), sp.map(x => [x.id, x.name] as const), v => karteVerschieben(k, id, v as Spalte))}</label>
      <label class="feld"><span>${esc(schaetzName(p.stufe))}</span>${f.sel(`ek-${id}-gr`, String(schaetzWert(c.punkte, p.stufe)), schaetzOptionen(p.stufe), setze('Schätzung geändert', (x, v) => { x.punkte = Number(v) || 0; }))}</label>
    </div>
    ${scrum(p) ? `<label class="feld"><span>${esc(begriff('sprint', p.stufe))}</span>${f.sel(`ek-${id}-sprint`, c.sprint, sprintOpt, setze(`Sprint von Arbeitspaket ${nr}`, (x, v) => { x.sprint = v; }))}</label>` : ''}
    <div class="feld"><span>Anforderungen</span><span class="verweise">${c.anforderungen.map(a => `<span class="chip verweis">Anf. ${nummer(a)}${f.knopf(`ek-${id}-a-${a}`, '×', () => k.aendern('Verknüpfung gelöst', q => { ka(q, id).anforderungen = ka(q, id).anforderungen.filter(x => x !== a); }), { klasse: 'chip-weg', label: `Verknüpfung mit Anforderung ${nummer(a)} lösen` })}</span>`).join('')}
      ${anfOpt.length > 1 ? f.sel(`ek-${id}-anf`, '', anfOpt, v => { if (v) k.aendern('Mit Anforderung verknüpft', q => { ka(q, id).anforderungen.push(v); }); }, { klasse: 'klein-sel', label: 'Mit Anforderung verknüpfen' }) : ''}</span></div>
    ${c.versuch ? versuchAbschnitt(k, f, c, c.versuch) : ''}
    <label class="feld"><span>Notiz</span>${f.ta(`ek-${id}-notiz`, c.notiz, setze(`Notiz bei Arbeitspaket ${nr}`, (x, v) => { x.notiz = v.trim(); }), { zeilen: 2, max: 1000, ph: 'Material, Maße, Absprachen …' })}</label>
    <div class="feld"><span>${p.stufe === 'profi' ? 'Teilschritte und Definition of Done' : 'Teilschritte'}</span>
      ${c.haken.length ? `<ul class="hakenliste">${haken}</ul>` : ''}
      <p class="zeilenknoepfe">${f.knopf(`ek-${id}-hneu`, `${symbolHtml('plus', 15)}Teilschritt`, () => { const i = c.haken.length; k.aendern('Teilschritt hinzugefügt', q => { ka(q, id).haken.push({ text: '', ok: false }); }, `ek-${id}-ht${i}`); })}
      ${dodFehlt ? f.knopf(`ek-${id}-dod`, 'Definition of Done übernehmen', () => k.aendern('Definition of Done übernommen', q => { const x = ka(q, id); for (const t of q.dod) if (!x.haken.some(h => h.text === t)) x.haken.push({ text: t, ok: false }); })) : ''}</p></div>
    <div class="feld"><span>Fotos</span>
      ${c.fotos.length ? `<div class="fotos">${c.fotos.map((n, i) => `<figure>${bildUrl(n) ? `<img src="${bildUrl(n)}" alt="Foto ${i + 1}">` : '<span class="fehlt leer-text klein">fehlt</span>'}
        <figcaption>${f.sym(`ek-${id}-fd${i}`, 'drehen', 'Um 90° drehen', () => void fotoDrehen(n).then(neu => { if (neu !== n) k.aendern('Foto gedreht', q => { ka(q, id).fotos[i] = neu; }); }), { klasse: 'drehen' })}${f.sym(`ek-${id}-fw${i}`, 'loeschen', 'Foto entfernen', () => k.aendern('Foto entfernt', q => { ka(q, id).fotos.splice(i, 1); }))}</figcaption></figure>`).join('')}</div>` : ''}
      <p class="zeilenknoepfe">${f.knopf(`ek-${id}-foto`, `${symbolHtml('foto', 15)}Foto hinzufügen`, () => void fotoAnKarte(k, id))}</p></div>
    <div class="feld"><span>Rechnungen und Skizzen</span>
      ${c.rechnungen?.length ? `<div class="fotos">${c.rechnungen.map((n, i) => `<figure>${bildUrl(n) ? `<img src="${bildUrl(n)}" alt="Rechnung ${i + 1}">` : '<span class="fehlt leer-text klein">fehlt</span>'}
        <figcaption>${f.sym(`ek-${id}-rd${i}`, 'drehen', 'Um 90° drehen', () => void fotoDrehen(n).then(neu => { if (neu !== n) k.aendern('Rechnung gedreht', q => { ka(q, id).rechnungen![i] = neu; }); }), { klasse: 'drehen' })}${f.sym(`ek-${id}-rw${i}`, 'loeschen', 'Rechnung entfernen', () => k.aendern('Rechnung entfernt', q => { const x = ka(q, id); x.rechnungen = (x.rechnungen ?? []).filter((_, j) => j !== i); if (!x.rechnungen.length) delete x.rechnungen; }))}</figcaption></figure>`).join('')}</div>`
        : (k.lern() ? '<p class="leer-text klein">Habt ihr etwas berechnet oder ausgelegt, zum Beispiel im Arbeitsheft? Ein Foto davon kommt in der Doku ins Kapitel „Berechnungen“.</p>' : '')}
      <p class="zeilenknoepfe">${f.knopf(`ek-${id}-rechnung`, `${symbolHtml('rechnung', 15)}Rechnung hinzufügen`, () => void rechnungAnKarte(k, id))}</p></div>
    ${werkdateienAbschnitt(f, k, `ek-${id}`, c, `Arbeitspaket ${nr}`, q => ka(q, id))}
    ${verlaufAbschnitt(k.verlaufZu(id))}
    <p class="zeilenknoepfe">${c.versuch ? '' : f.knopf(`ek-${id}-vneu`, `${symbolHtml('versuch', 15)}Als Versuch planen`, () => k.aendern(`Arbeitspaket ${nr} ist ein Versuch`, q => { ka(q, id).versuch = leererVersuch('nawi'); }, `ek-${id}-vfrage`), { titel: 'Mit Forschungsfrage, Vermutung, Messreihe und Auswertung' })}
      ${f.knopf(`ek-${id}-weg`, `${symbolHtml('loeschen', 15)}Arbeitspaket löschen`, () => {
      k.aendern(`Arbeitspaket ${nr} gelöscht`, q => { q.karten = q.karten.filter(x => x.id !== id); });
      k.waehlen(null); k.meldung(`Arbeitspaket ${nr} gelöscht. Strg+Z holt es zurück.`);
    }, { klasse: 'knopf gefahr' })}</p>
  </div>`;
  f.anbinden(ziel);
  return true;
}

/* ───────── Versuch am Arbeitspaket (BP 2.1) ───────── */

const BEISPIEL: Record<VersuchArt, Record<'frage' | 'vermutung' | 'kriterium' | 'aendern' | 'messen' | 'gleich', string>> = {
  nawi: {
    frage: 'z. B. Wie hängt die Stromstärke der Solarzelle von der Beleuchtungsstärke ab?', vermutung: 'z. B. Je heller, desto größer die Stromstärke, weil mehr Licht mehr Ladungen löst.',
    kriterium: '', aendern: 'z. B. Beleuchtungsstärke in lx', messen: 'z. B. Stromstärke in mA', gleich: 'z. B. Einfallswinkel, Lampe, Temperatur',
  },
  technik: {
    frage: 'z. B. Welche Übersetzung bringt unser Fahrzeug am schnellsten über 5 m?', vermutung: 'z. B. 1 : 5, weil der Motor sonst zu langsam anläuft.',
    kriterium: 'z. B. kürzeste Zeit für 5 m', aendern: 'z. B. Übersetzung', messen: 'z. B. Zeit für 5 m in s', gleich: 'z. B. Strecke, Beleuchtung, Fahrzeug',
  },
};
const RAHMEN: Record<VersuchArt, Record<'frage' | 'vermutung' | 'kriterium', string>> = {
  nawi: { frage: 'Wie hängt … von … ab?', vermutung: 'Wir vermuten: Je …, desto …, weil …', kriterium: '' },
  technik: { frage: 'Welche/r … ist für unser Produkt am besten?', vermutung: 'Wir erwarten …, weil …', kriterium: 'Am besten heißt: …' },
};

function versuchAbschnitt(k: Kontext, f: Formular, c: Karte, v: Versuch): string {
  const id = c.id; const nr = nummer(id); const lern = k.lern(); const nawi = v.art === 'nawi';
  const ph = (feld: keyof typeof BEISPIEL.nawi) => lern ? BEISPIEL[v.art][feld] : (RAHMEN[v.art] as Record<string, string>)[feld] ?? '';
  const setze = (was: string, fn: (x: Versuch, w: string) => void) => (w: string) => k.aendern(was, q => { const x = ka(q, id).versuch; if (x) fn(x, w); });
  const feld = (schl: 'frage' | 'vermutung' | 'kriterium' | 'aendern' | 'messen' | 'gleich', titel: string, zeilen = 1, max = 300) =>
    `<label class="feld"><span>${titel}</span>${zeilen > 1 ? f.ta(`ek-${id}-v${schl}`, v[schl], setze(`${titel} (Versuch ${nr})`, (x, w) => { x[schl] = w.trim(); }), { zeilen, max, ph: ph(schl) })
      : f.inp(`ek-${id}-v${schl}`, v[schl], setze(`${titel} (Versuch ${nr})`, (x, w) => { x[schl] = w.trim(); }), { max, ph: ph(schl) })}</label>`;
  const art = VERSUCHARTEN.find(x => x.id === v.art)!;
  const erklaerung = lern ? `<p class="erklaerung box klein">${nawi
    ? '<b>Naturwissenschaftlich</b> heißt: Ihr wollt <b>verstehen</b>, wie etwas zusammenhängt. Erst vermuten, dann messen, dann prüfen, ob die Vermutung stimmt.'
    : '<b>Technisch</b> heißt: Ihr wollt herausfinden, was für euer Produkt <b>am besten</b> ist. Legt vorher fest, woran ihr „am besten“ messt.'} Verändert immer nur eine Größe.</p>` : '';
  const heft = heftchip(k, v.heft);
  const m = v.messreihe;
  const auswertung = nawi
    ? `<div class="feld"><span>Hypothese</span>${f.wahl(`ek-${id}-vurteil`, v.urteil, URTEILE, w => k.aendern(`Urteil (Versuch ${nr})`, q => { const x = ka(q, id).versuch; if (x) x.urteil = w as Versuch['urteil']; }), 'Hypothese gestützt, nicht gestützt oder unklar')}</div>`
    : `<label class="feld"><span>Entscheidung für unser Produkt</span>${f.ta(`ek-${id}-ventscheidung`, v.entscheidung, setze(`Entscheidung (Versuch ${nr})`, (x, w) => { x.entscheidung = w.trim(); }), { zeilen: 2, max: 600, ph: lern ? 'z. B. Wir bauen das Getriebe mit 1 : 5.' : 'Was macht ihr deshalb?' })}</label>
      ${v.entscheidung.trim() ? `<p class="zeilenknoepfe">${f.knopf(`ek-${id}-vap`, `${symbolHtml('plus', 15)}Arbeitspaket daraus`, () => {
        const p = k.projekt(); const neu = naechsteId('K', p.karten); const s = scrum(p) ? (laufenderSprint(p)?.id ?? '') : '';
        k.aendern(`Arbeitspaket aus Versuch ${nr}`, q => { q.karten.push({ ...leereKarte(neu, v.entscheidung.trim().slice(0, 200)), anforderungen: [...c.anforderungen], sprint: s, ...angelegt(k.heute()) }); }, `ek-${neu}-titel`);
        k.waehlen(neu);
      }, { titel: 'Die Entscheidung umsetzen: neues Arbeitspaket mit denselben Anforderungen' })}</p>` : ''}`;
  return `<section class="versuch-abschnitt" aria-label="Versuch">
    <div class="feld"><span>Versuch ${heft}</span>${f.wahl(`ek-${id}-vart`, v.art, VERSUCHARTEN.map(x => [x.id, `${x.name} (${x.kurz})`] as const), w => { if (w) k.aendern(`Art des Versuchs ${nr}`, q => { const x = ka(q, id).versuch; if (x) x.art = w as VersuchArt; }); }, 'Art des Versuchs')}</div>
    ${erklaerung}
    <p class="vs-schritt">1 Frage</p>${feld('frage', 'Forschungsfrage', 2)}
    <p class="vs-schritt">2 ${nawi ? 'Hypothese' : 'Ziel und Erwartung'}</p>
    ${nawi ? '' : feld('kriterium', 'Was heißt „am besten“?')}
    ${feld('vermutung', nawi ? 'Hypothese: Was vermutet ihr, und warum?' : 'Was erwartet ihr, und warum?', 2, 600)}
    <p class="vs-schritt">3 Planung</p>
    ${feld('aendern', 'Das verändern wir')}${feld('messen', 'Das messen wir')}${feld('gleich', 'Das bleibt gleich')}
    <p class="vs-schritt">4 Messen</p>
    ${messreiheAbschnitt(f, `ek-${id}-vm`, m, {
      groesse: v.messen,
      aendern: (was, fn, fokus) => k.aendern(was, q => { const x = ka(q, id).versuch; if (x?.messreihe) fn(x.messreihe); }, fokus),
      setzen: (was, neu, fokus) => k.aendern(was, q => {
        const x = ka(q, id).versuch; if (!x) return;
        x.messreihe = neu ? { ...neu, x: neu.x || x.aendern, reihen: neu.reihen.map((r, i) => r || (i === 0 ? x.messen : '')) } : null;
      }, fokus),
      ausDatei: () => void messreiheAusDatei(k, m, (was, neu) => k.aendern(was, q => { const x = ka(q, id).versuch; if (x) x.messreihe = neu; })),
      beispiel: lern ? { x: BEISPIEL[v.art].aendern, y: BEISPIEL[v.art].messen } : undefined,
    })}
    <p class="vs-schritt">5 Auswerten</p>
    <label class="feld"><span>Was zeigen die Messwerte?</span>${f.ta(`ek-${id}-vauswertung`, v.auswertung, setze(`Auswertung (Versuch ${nr})`, (x, w) => { x.auswertung = w.trim(); }), { zeilen: 3, max: 2000, ph: lern ? (nawi ? 'z. B. Die Stromstärke wächst fast gleichmäßig mit der Beleuchtungsstärke. Bei 1000 lx …' : 'z. B. Mit 1 : 5 war das Fahrzeug am schnellsten, mit 1 : 8 …') : 'Zusammenhang, Ausreißer, Messfehler' })}</label>
    ${auswertung}
    <p class="zeilenknoepfe">${f.knopf(`ek-${id}-vweg`, `${symbolHtml('schliessen', 15)}Kein Versuch mehr`, () => { k.aendern(`Versuch ${nr} entfernt`, q => { delete ka(q, id).versuch; }); k.meldung('Der Versuch ist entfernt. Strg+Z holt ihn zurück.'); }, { titel: `${art.name}er Versuch: zurück zum normalen Arbeitspaket` })}</p>
  </section>`;
}
