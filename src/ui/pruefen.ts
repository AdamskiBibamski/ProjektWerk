/**
 * Prüfen im Abschluss (Konzept 5.5): Testplan gegen die Anforderungen (Soll, Ist, Ergebnis, Beleg), Produktbewertung
 * nach BP 2.2 (13) mit Optimierungsansätzen, Präsentation und Reflexion. Was nachgebessert werden muss, wird mit einem
 * Klick ein Arbeitspaket in der Durchführung.
 * Sprint-Ende: Review (Vorführen) und Retro (Rückblick) je Sprint.
 */
import { begriff } from '../core/begriffe';
import { mitSprints } from '../core/schritte';
import { angelegt } from '../core/arbeitsfluss';
import {
  datumLesbar, laufenderSprint, leereKarte, naechsteId, nummer, PRODUKTKRITERIEN, PUNKTE_MAX, testZu,
  belegId, testFotos, type Einhaltung, type Ergebnis, type Notiz, type Projekt, type ProduktKriterium, type Sprint, type Test, type TestBeleg,
} from '../core/modell';
import { esc } from '../core/text';
import { bildUrl, fotoDrehen, fotosWaehlen } from './bilder';
import { Formular } from './formular';
import { teilreiter, type Kontext } from './kontext';
import { werkdateienAbschnitt } from './werkdateien';
import { symbolHtml } from './symbole';
import { messreiheAusDatei } from './csv';
import { messreiheAbschnitt } from './messreihe';
import { sprintName } from './umsetzung';
import { auswertenZeichnen } from './forschung';
import { reflexionHtml } from './doku';

export const ERGEBNISSE: readonly (readonly [Ergebnis, string])[] = [['', '–'], ['erfuellt', '✓ erfüllt'], ['teilweise', '~ teilweise'], ['nicht', '✕ nicht erfüllt']];
const PUNKTE: readonly (readonly [string, string])[] = [['', '–'], ...Array.from({ length: PUNKTE_MAX + 1 }, (_, i) => [String(i), String(i)] as const)];
const EINHALTUNG: readonly (readonly [Einhaltung, string])[] = [['ja', 'ja'], ['teilweise', 'teilweise'], ['nein', 'nein']];
const scrum = (p: Projekt) => mitSprints(p.vorgehen);
const tz = (q: Projekt, a: string) => testZu(q, a);
const spr = (q: Projekt, id: string) => q.sprints.find(x => x.id === id)!;

export function pruefenTeile(p: Projekt): [string, string][] {
  const schluss: [string, string][] = [['praesentation', 'Präsentation'], ['reflexion', 'Reflexion']];
  if (p.vorgehen === 'forschen') return [['auswerten', 'Auswerten'], ...schluss];
  return [['testplan', 'Testplan'], ['produkt', 'Produktbewertung'], ...schluss];
}

export const sprintendeTeile = (p: Projekt): [string, string][] => [['review', begriff('review', p.stufe)], ['retro', begriff('retro', p.stufe)]];

/** „Test eintragen“: zum ersten Test ohne Ergebnis */
export function testEintragen(k: Kontext): void {
  const p = k.projekt(); const liste = p.anforderungen.filter(a => a.text.trim());
  if (!liste.length) { k.meldung('Legt zuerst unter Anforderungen eure Anforderungen an. Gegen sie wird getestet.'); return; }
  const a = liste.find(x => !p.tests.find(t => t.anforderung === x.id)?.ergebnis) ?? liste[0];
  k.teilWaehlen('testplan'); k.waehlen(a.id);
  k.aendern(`Test von Anforderung ${nummer(a.id)}`, q => { const t = tz(q, a.id); if (!t.datum) t.datum = k.heute(); }, `t-${a.id}-ist`);
}

/** Aus einer Notiz oder einem Test ein Arbeitspaket in ④ machen */
function arbeitspaket(k: Kontext, titel: string, anforderungen: string[], merken: (q: Projekt, id: string) => void): void {
  const p = k.projekt(); const id = naechsteId('K', p.karten);
  const sprint = scrum(p) ? (laufenderSprint(p)?.id ?? '') : '';
  k.aendern(`Arbeitspaket ${nummer(id)} angelegt`, q => {
    q.karten.push({ ...leereKarte(id, titel), sprint, anforderungen, ...angelegt(k.heute()), haken: q.stufe === 'profi' ? q.dod.map(t => ({ text: t, ok: false })) : [] });
    merken(q, id);
  });
  k.meldung(`Arbeitspaket ${nummer(id)} liegt in der Durchführung unter „Zu tun“${sprint ? '' : scrum(p) ? ' und kommt in den nächsten Sprint' : ''}.`);
}

export function pruefenZeichnen(ziel: HTMLElement, k: Kontext): void {
  const p = k.projekt(); const f = new Formular();
  const teile = pruefenTeile(p); let teil = k.teil();
  if (!teile.some(t => t[0] === teil)) teil = teile[0][0];
  const inhalt = teil === 'auswerten' ? auswertenZeichnen(k, f) : teil === 'praesentation' ? praesentationHtml(k, f) : teil === 'reflexion' ? reflexionHtml(f, k, p)
    : teil === 'produkt' ? produkt(k, f) : testplan(k, f);
  ziel.innerHTML = `<div class="blatt breit">${teilreiter(f, k, teile, p.vorgehen === 'forschen' ? 'Teile von Auswerten' : 'Teile von Prüfen')}${inhalt}</div>`;
  f.anbinden(ziel);
}

/* ───────── a Testplan ───────── */

function testplan(k: Kontext, f: Formular): string {
  const p = k.projekt(); const lern = k.lern(); const aus = k.auswahl();
  const liste = p.anforderungen.filter(a => a.text.trim());
  if (!liste.length) return `<div class="leer"><p class="leer-titel">Noch nichts zu testen</p><p class="leer-text">Der Testplan entsteht aus eurer Anforderungsliste: Jede Anforderung wird mit ihrem Prüfkriterium getestet.</p></div>`;
  const leer: Test = { id: '', anforderung: '', ist: '', ergebnis: '', belege: [], datum: '', dateien: [], messreihe: null };
  const zeilen = liste.map(a => {
    const t = p.tests.find(x => x.anforderung === a.id) ?? leer; const nr = nummer(a.id);
    const setze = (was: string, fn: (x: Test, v: string) => void) => (v: string) => k.aendern(was, q => { const x = tz(q, a.id); fn(x, v); if (!x.datum) x.datum = k.heute(); });
    const soll = [a.wert, a.einheit].filter(Boolean).join(' ');
    const nachbessern = t.ergebnis === 'nicht' || t.ergebnis === 'teilweise';
    return `<tr data-ziel="${a.id}" class="${a.id === aus ? 'gewaehlt' : ''}${a.art === 'F' ? ' fest' : ''} erg-${t.ergebnis || 'offen'}">
      <td class="nr text mono">${nr}<span class="fw" title="${a.art === 'F' ? 'Festforderung' : 'Wunschforderung'}">${a.art}</span></td>
      <td class="text">${esc(a.text)}</td>
      <td class="text soll">${soll ? `<b class="mono">${esc(soll)}</b>` : ''}${a.pruefkriterium ? `<small>${esc(a.pruefkriterium)}</small>` : soll ? '' : '<small class="leer-text">kein Prüfkriterium</small>'}</td>
      <td class="ist">${f.inp(`t-${a.id}-ist`, t.ist, setze(`Ist-Wert bei Anforderung ${nr}`, (x, v) => { x.ist = v.trim(); }), { max: 80, label: 'Ist-Wert', ph: lern ? 'gemessen' : '' })}</td>
      <td class="ergebnis">${f.sel(`t-${a.id}-erg`, t.ergebnis, ERGEBNISSE, setze(`Ergebnis bei Anforderung ${nr}`, (x, v) => { x.ergebnis = v as Ergebnis; }), { label: 'Ergebnis' })}</td>
      <td class="belege-zelle">${belegKnopf(f, k, a.id, t)}</td>
      <td class="aktion">${f.sym(`t-${a.id}-foto`, 'foto', testFotos(t).length ? `${testFotos(t).length} ${testFotos(t).length === 1 ? 'Foto' : 'Fotos'}; weiteres Foto als Beleg` : 'Foto als Beleg', () => void fotoAnTest(k, a.id), { klasse: testFotos(t).length ? 'hat' : '' })}${nachbessern
        ? f.sym(`t-${a.id}-ap`, 'nachbessern', 'Arbeitspaket zum Nachbessern', () => arbeitspaket(k, `Nachbessern: ${a.text.slice(0, 120)}`, [a.id], () => { /* Verknüpfung steht in der Karte */ }))
        : '<span class="platz"></span>'}</td>
    </tr>`;
  }).join('');
  const n = (e: Ergebnis) => liste.filter(a => p.tests.find(t => t.anforderung === a.id)?.ergebnis === e).length;
  const offen = liste.length - n('erfuellt') - n('teilweise') - n('nicht');
  return `${lern ? `<p class="erklaerung box">Prüft jede Anforderung so, wie es im Prüfkriterium steht. Tragt ein, was ihr gemessen oder beobachtet habt (<b>Ist</b>), und ob die Anforderung erfüllt ist. Ein Foto ist ein guter <b>Beleg</b>.</p>` : ''}
    <table class="tabelle testplan" aria-label="Testplan">
      <thead><tr><th class="nr">Nr.</th><th>Anforderung</th><th class="soll">Soll und Prüfkriterium</th><th class="ist">Ist</th><th class="ergebnis">Ergebnis</th><th>Beleg</th><th class="aktion"></th></tr></thead>
      <tbody>${zeilen}</tbody></table>
    <p class="tabellenfuss">${n('erfuellt')} erfüllt · ${n('teilweise')} teilweise · ${n('nicht')} nicht erfüllt · ${offen} noch nicht getestet</p>`;
}

/** Fotos als Belege: jedes Foto ein eigener Beleg; mit `beleg` kommt das erste Foto an diesen Beleg */
async function fotoAnTest(k: Kontext, a: string, beleg?: string): Promise<void> {
  const namen = await fotosWaehlen(!beleg); if (!namen.length) return;
  k.aendern(`Foto als Beleg bei Anforderung ${nummer(a)}`, q => {
    const t = tz(q, a); const b = beleg ? t.belege.find(x => x.id === beleg) : undefined;
    if (b) b.foto = namen[0];
    else for (const n of namen) if (!t.belege.some(x => x.foto === n)) t.belege.push({ id: belegId(t), text: '', foto: n });
    if (!t.datum) t.datum = k.heute();
  });
  k.waehlen(a); k.eigenschaftenZeigen();
}

/** In der Tabelle: Zahl der Belege (öffnet sie rechts) oder „Beleg“ zum Anlegen */
function belegKnopf(f: Formular, k: Kontext, aid: string, t: Test): string {
  const n = t.belege.length; const vorschau = t.belege.find(b => b.text)?.text ?? '';
  return f.knopf(`t-${aid}-belege`, n ? `${symbolHtml('beleg', 14)}${n} ${n === 1 ? 'Beleg' : 'Belege'}` : `${symbolHtml('plus', 14)}Beleg`, () => {
    if (!n) belegNeu(k, aid); else { k.waehlen(aid); k.eigenschaftenZeigen(); }
  }, { klasse: 'still klein belegknopf' + (n ? ' hat' : ''), titel: n ? `${vorschau ? vorschau.slice(0, 80) + (vorschau.length > 80 ? '… · ' : ' · ') : ''}Belege rechts unter Eigenschaften` : 'Beleg anlegen: was ihr gemessen oder beobachtet habt' });
}

function belegNeu(k: Kontext, aid: string): void {
  let id = '';
  k.aendern(`Neuer Beleg bei Anforderung ${nummer(aid)}`, q => { const t = tz(q, aid); id = belegId(t); t.belege.push({ id, text: '', foto: '' }); if (!t.datum) t.datum = k.heute(); });
  k.waehlen(aid); k.eigenschaftenZeigen();
  requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-k="et-${aid}-b-${id}"]`)?.focus());
}

/** Eigenschaften: jeder Beleg ein eigener Eintrag mit Text und/oder Foto */
function belegeAbschnitt(f: Formular, k: Kontext, aid: string, t: Test | undefined): string {
  const lern = k.lern(); const liste = t?.belege ?? [];
  const bz = (q: Projekt, id: string) => tz(q, aid).belege.find(x => x.id === id);
  const eintrag = (b: TestBeleg, i: number) => `<li class="beleg${b.foto ? ' mit-foto' : ''}">
      <span class="beleg-nr mono">${i + 1}</span>
      ${b.foto ? `<figure class="beleg-foto">${bildUrl(b.foto) ? `<img src="${bildUrl(b.foto)}" alt="Foto zu Beleg ${i + 1}">` : '<span class="fehlt leer-text klein">fehlt</span>'}
        <figcaption>${f.sym(`et-${aid}-b-${b.id}-dreh`, 'drehen', 'Um 90° drehen', () => void fotoDrehen(b.foto).then(neu => { if (neu !== b.foto) k.aendern('Foto gedreht', q => { const x = bz(q, b.id); if (x) x.foto = neu; }); }))}${f.sym(`et-${aid}-b-${b.id}-fweg`, 'loeschen', 'Foto entfernen (Text bleibt)', () => k.aendern('Foto vom Beleg entfernt', q => { const x = bz(q, b.id); if (x) x.foto = ''; }))}</figcaption></figure>` : ''}
      ${f.ta(`et-${aid}-b-${b.id}`, b.text, v => k.aendern(`Beleg ${i + 1} geändert`, q => { const x = bz(q, b.id); if (x) x.text = v.trim(); }), { zeilen: 2, max: 1000, label: `Beleg ${i + 1}`,
        ph: b.foto ? 'Was zeigt das Foto?' : lern ? 'z. B. dreimal gefahren: 5,2 m, 5,4 m, 5,1 m' : 'Was habt ihr gemessen oder beobachtet?' })}
      <span class="beleg-knoepfe">${b.foto ? '' : f.sym(`et-${aid}-b-${b.id}-foto`, 'foto', 'Foto zu diesem Beleg', () => void fotoAnTest(k, aid, b.id))}${f.sym(`et-${aid}-b-${b.id}-weg`, 'loeschen', 'Beleg löschen', () => k.aendern(`Beleg ${i + 1} gelöscht`, q => { const x = tz(q, aid); x.belege = x.belege.filter(y => y.id !== b.id); }))}</span>
    </li>`;
  return `<div class="feld"><span>Belege</span>
    ${liste.length ? `<ol class="belege">${liste.map(eintrag).join('')}</ol>` : `<p class="leer-text klein">${lern ? 'Ein Beleg zeigt, dass ihr wirklich getestet habt: ein Messwert, eine Beobachtung, ein Foto. Jeder Beleg steht für sich.' : 'Noch kein Beleg.'}</p>`}
    <p class="zeilenknoepfe">${f.knopf(`et-${aid}-bneu`, `${symbolHtml('plus', 15)}Beleg`, () => belegNeu(k, aid), { titel: 'Beleg mit Text' })}${f.knopf(`et-${aid}-foto`, `${symbolHtml('foto', 15)}Foto als Beleg`, () => void fotoAnTest(k, aid), { titel: 'Jedes Foto wird ein eigener Beleg' })}</p></div>`;
}

/** Reiter „Eigenschaften“ für den Test der gewählten Anforderung */
export function testEigenschaften(ziel: HTMLElement, k: Kontext, aid: string): boolean {
  const p = k.projekt(); const a = p.anforderungen.find(x => x.id === aid); if (!a) return false;
  const t = p.tests.find(x => x.anforderung === aid); const f = new Formular(); const nr = nummer(aid);
  const profi = p.stufe === 'profi';
  const setze = (was: string, fn: (x: Test, v: string) => void) => (v: string) => k.aendern(was, q => fn(tz(q, aid), v));
  const m = t?.messreihe;
  const messreihe = !profi ? '' : messreiheAbschnitt(f, `et-${aid}`, m ?? null, {
    groesse: a.einheit ? `Messwert in ${a.einheit}` : '',
    aendern: (was, fn, fokus) => k.aendern(was, q => { const x = tz(q, aid); if (x.messreihe) fn(x.messreihe); }, fokus),
    setzen: (was, neu, fokus) => k.aendern(was, q => { tz(q, aid).messreihe = neu; }, fokus),
    ausDatei: () => void messreiheAusDatei(k, m ?? null, (was, neu) => k.aendern(was, q => { tz(q, aid).messreihe = neu; })),
    beispiel: k.lern() ? { x: 'z. B. Windstufe', y: 'z. B. Spannung in V' } : undefined,
  });
  ziel.innerHTML = `<div class="eigenschaften">
    <p class="eig-kopf"><b>Test zu Anforderung ${nr}</b><span class="chip">${a.art === 'F' ? 'Festforderung' : 'Wunschforderung'}</span></p>
    <p class="eig-text">${esc(a.text)}</p>
    <label class="feld"><span>Getestet am</span>${f.inp(`et-${aid}-datum`, t?.datum ?? '', setze('Testdatum geändert', (x, v) => { x.datum = v; }), { typ: 'date' })}</label>
    ${belegeAbschnitt(f, k, aid, t)}
    ${messreihe}
    ${werkdateienAbschnitt(f, k, `et-${aid}`, t ?? { dateien: [] }, `Test zu Anforderung ${nr}`, q => tz(q, aid))}
    ${t && (t.ergebnis === 'nicht' || t.ergebnis === 'teilweise') ? `<p class="zeilenknoepfe">${f.knopf(`et-${aid}-ap`, `${symbolHtml('nachbessern', 15)}Arbeitspaket zum Nachbessern`, () => arbeitspaket(k, `Nachbessern: ${a.text.slice(0, 120)}`, [aid], () => { /* steht in der Karte */ }))}</p>` : ''}
  </div>`;
  f.anbinden(ziel);
  return true;
}

/* ───────── Sprint-Ende: Sprint abschließen, Review, Retro ───────── */

export function sprintendeZeichnen(ziel: HTMLElement, k: Kontext): void {
  const p = k.projekt(); const f = new Formular();
  const teile = sprintendeTeile(p); const teil = teile.some(t => t[0] === k.teil()) ? k.teil() : teile[0][0];
  const l = laufenderSprint(p); const sn = esc(begriff('sprint', p.stufe));
  const lauf = l ? `<p class="hinweisbox">${symbolHtml('sprintende', 15)}<span><b>${esc(sprintName(l))} läuft${l.ende ? ` bis ${esc(datumLesbar(l.ende))}` : ''}.</b> Ist die Zeit um, schließt ihr ihn oben mit „Sprint abschließen …“ ab. Unfertige Arbeitspakete wandern in den nächsten ${sn}. Danach haltet ihr hier ${esc(begriff('review', p.stufe))} und ${esc(begriff('retro', p.stufe))} fest.</span></p>` : '';
  ziel.innerHTML = `<div class="blatt breit">${teilreiter(f, k, teile, 'Teile von Sprint-Ende')}${lauf}${teil === 'retro' ? retro(k, f) : review(k, f)}</div>`;
  f.anbinden(ziel);
}

/* ───────── Präsentation (Abschluss) ───────── */

function praesentationHtml(k: Kontext, f: Formular): string {
  const lern = k.lern();
  return `<section class="abschnitt">
    <h2>Präsentation</h2>
    ${lern ? '<p class="erklaerung box">Aus eurem Projekt entstehen Folien von selbst: Auftrag, Anforderungen, Lösung, Umsetzung, Tests und Fotos. Ihr schaltet Folien an oder aus und schreibt Notizen dazu. Beim Vortrag blättert ihr mit den Pfeiltasten.</p>' : ''}
    <p class="leer-text">Im Dialog wählt ihr die Folien und schreibt Notizen. Von dort startet ihr den Vortrag im Vollbild oder druckt einen Handzettel. Kurzweg: <kbd>F5</kbd>.</p>
    <p class="zeilenknoepfe">${f.knopf('pr-vorbereiten', `${symbolHtml('praesentation', 15)}Präsentation vorbereiten …`, () => k.praesentation(), { klasse: 'knopf' })}</p>
  </section>`;
}

/* ───────── Sprint wählen (Review, Retro) ───────── */

function sprintWahl(k: Kontext, f: Formular): { s: Sprint | undefined; html: string } {
  const p = k.projekt(); const sichtbar = p.sprints.filter(s => s.status !== 'geplant');
  const id = k.sprintAnsicht();
  const s = (id ? sichtbar.find(x => x.id === id) : undefined) ?? [...sichtbar].reverse().find(x => x.status === 'fertig') ?? sichtbar[sichtbar.length - 1];
  if (!s) return { s, html: '' };
  return { s, html: `<div class="sprintchips" role="group" aria-label="Sprints">${sichtbar.map(x => f.knopf(`ps-${x.id}`, `${x.status === 'fertig' ? '✓ ' : '● '}${esc(sprintName(x))}`, () => k.sprintAnsichtWaehlen(x.id), { klasse: 'sprintchip' + (x.id === s.id ? ' aktiv' : ''), gedrueckt: x.id === s.id })).join('')}</div>` };
}
const keinSprint = (p: Projekt, was: string) => `<div class="leer"><p class="leer-titel">Noch kein ${esc(begriff('sprint', p.stufe))}</p><p class="leer-text">${was} haltet ihr am Ende jedes Sprints fest. Startet den ersten Sprint unter Planen.</p></div>`;

/* ───────── b Review ───────── */

function review(k: Kontext, f: Formular): string {
  const p = k.projekt(); const { s, html } = sprintWahl(k, f); const lern = k.lern();
  if (!s) return keinSprint(p, 'Das Vorführen');
  const fertig = p.karten.filter(c => c.sprint === s.id && c.spalte === 'erledigt');
  return `${lern ? `<p class="erklaerung box">Im ${esc(begriff('review', p.stufe))} zeigt ihr eurer Lehrkraft (Product Owner), was in diesem Sprint fertig geworden ist. Ihre Rückmeldung kann neue Einträge für den ${esc(begriff('backlog', p.stufe))} ergeben.</p>` : ''}
    ${html}
    <section class="abschnitt" data-ziel="${s.id}">
      <h2>${esc(sprintName(s))}${s.ziel ? ` · ${esc(s.ziel)}` : ''}</h2>
      <p class="leer-text klein">${esc(datumLesbar(s.beginn))} bis ${esc(datumLesbar(s.ende))}${s.status === 'laeuft' ? ' · läuft noch' : ''}</p>
      <div class="feld"><span>Fertig geworden</span>${fertig.length ? `<ul class="hliste">${fertig.map(c => `<li><span class="mono">${nummer(c.id)}</span> ${esc(c.titel || 'ohne Titel')}</li>`).join('')}</ul>` : '<span class="leer-text">Kein Arbeitspaket dieses Sprints ist erledigt.</span>'}</div>
      <label class="feld"><span>Was haben wir gezeigt?</span>${f.ta(`r-${s.id}-gezeigt`, s.gezeigt, v => k.aendern(`Review von ${sprintName(s)}`, q => { spr(q, s.id).gezeigt = v.trim(); }), { zeilen: 3, max: 1500, ph: lern ? 'z. B. Das Fahrgestell rollt ohne zu eiern. Wir haben es auf dem Flur vorgeführt.' : '' })}</label>
      <label class="feld"><span>Rückmeldung der Lehrkraft (Product Owner)</span>${f.ta(`r-${s.id}-rm`, s.rueckmeldung, v => k.aendern(`Rückmeldung zu ${sprintName(s)}`, q => { spr(q, s.id).rueckmeldung = v.trim(); }), { zeilen: 3, max: 1500, ph: 'Was war gut, was soll anders werden?' })}</label>
      <p class="zeilenknoepfe">${f.knopf(`r-${s.id}-bl`, `${symbolHtml('backlog', 15)}Neuer Eintrag im ${esc(begriff('backlog', p.stufe))}`, () => {
        const id = naechsteId('B', p.backlog);
        k.aendern('Neuer Backlog-Eintrag aus dem Review', q => { q.backlog.push({ id, text: '', anforderungen: [], punkte: 0 }); }, `b-${id}-text`);
        k.springen('planen', 'backlog', null);
      })}</p>
    </section>`;
}

/* ───────── c Retro ───────── */

function notizen(k: Kontext, f: Formular, s: Sprint, feld: 'gut' | 'schlecht' | 'aendern', titel: string, ph: string): string {
  const p = k.projekt(); const liste = s[feld];
  const setze = (n: Notiz) => (v: string) => k.aendern('Rückblick geändert', q => { const l = spr(q, s.id)[feld]; const i = l.findIndex(x => x.id === n.id); if (v.trim()) l[i].text = v.trim(); else l.splice(i, 1); });
  return `<section class="retrospalte ${feld}"><h2>${titel}</h2>
    <ul>${liste.map(n => `<li>${f.ta(`re-${s.id}-${feld}-${n.id}`, n.text, setze(n), { zeilen: 1, max: 300, label: titel })}
      ${feld === 'aendern' ? n.karte ? `<span class="chip ok" title="Arbeitspaket in der Durchführung">${symbolHtml('umsetzung', 12)}${nummer(n.karte)}</span>`
        : f.sym(`re-${s.id}-${feld}-${n.id}-ap`, 'umsetzung', 'Als Arbeitspaket aufs Board', () => arbeitspaket(k, n.text, [], (q, id) => { const x = spr(q, s.id).aendern.find(y => y.id === n.id); if (x) x.karte = id; }), { aus: !n.text.trim() }) : ''}</li>`).join('')}</ul>
    ${f.knopf(`re-${s.id}-${feld}-neu`, `${symbolHtml('plus', 15)}Punkt`, () => { const id = naechsteId('N', liste, 1); k.aendern('Punkt im Rückblick', q => { spr(q, s.id)[feld].push({ id, text: '' }); }, `re-${s.id}-${feld}-${id}`); }, { klasse: 'knopf still' })}
    ${!liste.length ? `<p class="leer-text klein">${esc(ph)}</p>` : ''}
  </section>`;
}

function retro(k: Kontext, f: Formular): string {
  const p = k.projekt(); const { s, html } = sprintWahl(k, f); const lern = k.lern();
  if (!s) return keinSprint(p, 'Den Rückblick');
  const regeln = p.teamvertrag.map((r, i) => [r, i] as const).filter(([r]) => r.trim());
  return `${lern ? `<p class="erklaerung box">Im ${esc(begriff('retro', p.stufe))} schaut ihr auf eure Zusammenarbeit: Was lief gut, was nicht, und was ändert ihr im nächsten Sprint? Was ihr ändern wollt, kann gleich ein Arbeitspaket werden.</p>` : ''}
    ${html}
    <section class="abschnitt" data-ziel="${s.id}">
      <h2>${esc(sprintName(s))}${s.ziel ? ` · ${esc(s.ziel)}` : ''}</h2>
      <div class="retro">
        ${notizen(k, f, s, 'gut', 'Das lief gut', 'z. B. Wir haben uns gut abgesprochen.')}
        ${notizen(k, f, s, 'schlecht', 'Das lief nicht gut', 'z. B. Das Material war nicht rechtzeitig da.')}
        ${notizen(k, f, s, 'aendern', 'Das ändern wir', 'z. B. Material eine Woche vorher bestellen.')}
      </div>
    </section>
    <section class="abschnitt">
      <h2>Haben wir uns an unseren Teamvertrag gehalten?</h2>
      ${regeln.length ? `<ul class="vertrag">${regeln.map(([r, i]) => `<li><span>${esc(r)}</span>${f.wahl(`rv-${s.id}-${i}`, s.vertrag[i] ?? '', EINHALTUNG, v => k.aendern('Teamvertrag im Rückblick', q => { const x = spr(q, s.id); while (x.vertrag.length <= i) x.vertrag.push(''); x.vertrag[i] = v as Einhaltung; }), r)}</li>`).join('')}</ul>`
        : `<p class="leer-text">Euer Teamvertrag hat noch keine Regeln. Ihr legt sie im Auftrag fest.</p>`}
    </section>`;
}

/* ───────── d Produktbewertung ───────── */

function produkt(k: Kontext, f: Formular): string {
  const p = k.projekt(); const pb = p.produkt; const lern = k.lern();
  const zeilen = PRODUKTKRITERIEN.map(c => `<tr data-ziel="pb-${c.id}">
    <td class="text"><b>${esc(c.name)}</b><small>${esc(c.frage)}</small></td>
    <td class="zahl">${f.sel(`pb-${c.id}-p`, pb.punkte[c.id] === undefined ? '' : String(pb.punkte[c.id]), PUNKTE, v => k.aendern(`Produktbewertung: ${c.name}`, q => { if (v === '') delete q.produkt.punkte[c.id as ProduktKriterium]; else q.produkt.punkte[c.id as ProduktKriterium] = Number(v); }), { label: `Punkte für ${c.name}`, klasse: 'kurz' })}</td>
    <td>${f.ta(`pb-${c.id}-t`, pb.text[c.id] ?? '', v => k.aendern(`Produktbewertung: ${c.name}`, q => { q.produkt.text[c.id as ProduktKriterium] = v.trim(); }), { zeilen: 1, max: 800, label: `Begründung zu ${c.name}`, ph: lern ? 'Woran macht ihr das fest?' : 'Begründung' })}</td>
  </tr>`).join('');
  const ideen = pb.ideen.map(n => `<li>${f.ta(`pi-${n.id}`, n.text, v => k.aendern('Optimierungsansatz geändert', q => { const l = q.produkt.ideen; const i = l.findIndex(x => x.id === n.id); if (v.trim()) l[i].text = v.trim(); else l.splice(i, 1); }), { zeilen: 1, max: 300, label: 'Optimierungsansatz' })}
    ${n.karte ? `<span class="chip ok" title="Arbeitspaket in der Durchführung">${symbolHtml('umsetzung', 12)}${nummer(n.karte)}</span>` : f.sym(`pi-${n.id}-ap`, 'umsetzung', 'Als Arbeitspaket aufs Board', () => arbeitspaket(k, n.text, [], (q, id) => { const x = q.produkt.ideen.find(y => y.id === n.id); if (x) x.karte = id; }), { aus: !n.text.trim() })}</li>`).join('');
  return `${lern ? `<p class="erklaerung box">Bewertet euer fertiges Produkt mit 0 bis ${PUNKTE_MAX} Punkten je Kriterium und begründet kurz. Was ihr verbessern würdet, schreibt ihr als Optimierungsansatz auf.</p>` : ''}
    <table class="tabelle produkt" aria-label="Produktbewertung">
      <thead><tr><th>Kriterium</th><th class="zahl">Punkte</th><th>Begründung</th></tr></thead>
      <tbody>${zeilen}</tbody></table>
    <section class="abschnitt">
      <h2>Optimierungsansätze</h2>
      <p class="erklaerung">Was würdet ihr am Produkt verbessern? Jeder Ansatz kann ein Arbeitspaket werden.</p>
      ${pb.ideen.length ? `<ul class="ideen">${ideen}</ul>` : ''}
      <p class="zeilenknoepfe">${f.knopf('pi-neu', `${symbolHtml('plus', 15)}Optimierungsansatz`, () => { const id = naechsteId('N', pb.ideen, 1); k.aendern('Optimierungsansatz', q => { q.produkt.ideen.push({ id, text: '' }); }, `pi-${id}`); })}</p>
    </section>`;
}
