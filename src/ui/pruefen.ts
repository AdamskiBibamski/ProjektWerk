/**
 * ⑤ Prüfen (Konzept 5.5): Testplan gegen die Anforderungen (Soll aus ②, Ist, Ergebnis, Beleg), Review (Vorführen)
 * und Retro (Rückblick) je Sprint, Produktbewertung nach BP 2.2 (13) mit Optimierungsansätzen. Was nachgebessert
 * werden muss, wird mit einem Klick ein Arbeitspaket in ④.
 */
import { begriff } from '../core/begriffe';
import {
  datumLesbar, laufenderSprint, leereKarte, naechsteId, nummer, PRODUKTKRITERIEN, PUNKTE_MAX, testZu,
  type Einhaltung, type Ergebnis, type Notiz, type Projekt, type ProduktKriterium, type Sprint, type Test,
} from '../core/modell';
import { esc } from '../core/text';
import { bildUrl, fotoDrehen, fotosWaehlen } from './bilder';
import { Formular } from './formular';
import { teilreiter, type Kontext } from './kontext';
import { werkdateienAbschnitt } from './werkdateien';
import { symbolHtml } from './symbole';
import { sprintName } from './umsetzung';

export const ERGEBNISSE: readonly (readonly [Ergebnis, string])[] = [['', '–'], ['erfuellt', '✓ erfüllt'], ['teilweise', '~ teilweise'], ['nicht', '✕ nicht erfüllt']];
const PUNKTE: readonly (readonly [string, string])[] = [['', '–'], ...Array.from({ length: PUNKTE_MAX + 1 }, (_, i) => [String(i), String(i)] as const)];
const EINHALTUNG: readonly (readonly [Einhaltung, string])[] = [['ja', 'ja'], ['teilweise', 'teilweise'], ['nein', 'nein']];
const scrum = (p: Projekt) => p.vorgehen !== 'vdi';
const tz = (q: Projekt, a: string) => testZu(q, a);
const spr = (q: Projekt, id: string) => q.sprints.find(x => x.id === id)!;

export function pruefenTeile(p: Projekt): [string, string][] {
  return [['testplan', 'Testplan'], ...(scrum(p) ? [['review', begriff('review', p.stufe)], ['retro', begriff('retro', p.stufe)]] as [string, string][] : []), ['produkt', 'Produktbewertung']];
}

/** „Test eintragen“: zum ersten Test ohne Ergebnis */
export function testEintragen(k: Kontext): void {
  const p = k.projekt(); const liste = p.anforderungen.filter(a => a.text.trim());
  if (!liste.length) { k.meldung('Legt zuerst in Schritt 2 Anforderungen an. Gegen sie wird getestet.'); return; }
  const a = liste.find(x => !p.tests.find(t => t.anforderung === x.id)?.ergebnis) ?? liste[0];
  k.teilWaehlen('testplan'); k.waehlen(a.id);
  k.aendern(`Test von Anforderung ${nummer(a.id)}`, q => { const t = tz(q, a.id); if (!t.datum) t.datum = k.heute(); }, `t-${a.id}-ist`);
}

/** Aus einer Notiz oder einem Test ein Arbeitspaket in ④ machen */
function arbeitspaket(k: Kontext, titel: string, anforderungen: string[], merken: (q: Projekt, id: string) => void): void {
  const p = k.projekt(); const id = naechsteId('K', p.karten);
  const sprint = scrum(p) ? (laufenderSprint(p)?.id ?? '') : '';
  k.aendern(`Arbeitspaket ${nummer(id)} angelegt`, q => {
    q.karten.push({ ...leereKarte(id, titel), sprint, anforderungen, seit: k.heute(), haken: q.stufe === 'profi' ? q.dod.map(t => ({ text: t, ok: false })) : [] });
    merken(q, id);
  });
  k.meldung(`Arbeitspaket ${nummer(id)} liegt in Schritt 4 unter „Zu tun“${sprint ? '' : scrum(p) ? ' und kommt in den nächsten Sprint' : ''}.`);
}

export function pruefenZeichnen(ziel: HTMLElement, k: Kontext): void {
  const p = k.projekt(); const f = new Formular();
  const teile = pruefenTeile(p); let teil = k.teil();
  if (!teile.some(t => t[0] === teil)) teil = 'testplan';
  const inhalt = teil === 'review' ? review(k, f) : teil === 'retro' ? retro(k, f) : teil === 'produkt' ? produkt(k, f) : testplan(k, f);
  ziel.innerHTML = `<div class="blatt breit">${teilreiter(f, k, teile, 'Teile von Prüfen')}${inhalt}</div>`;
  f.anbinden(ziel);
}

/* ───────── a Testplan ───────── */

function testplan(k: Kontext, f: Formular): string {
  const p = k.projekt(); const lern = k.lern(); const aus = k.auswahl();
  const liste = p.anforderungen.filter(a => a.text.trim());
  if (!liste.length) return `<div class="leer"><p class="leer-titel">Noch nichts zu testen</p><p class="leer-text">Der Testplan entsteht aus eurer Anforderungsliste in Schritt 2: Jede Anforderung wird mit ihrem Prüfkriterium getestet.</p></div>`;
  const leer: Test = { id: '', anforderung: '', ist: '', ergebnis: '', beleg: '', datum: '', fotos: [], dateien: [], messreihe: null };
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
      <td>${f.ta(`t-${a.id}-beleg`, t.beleg, setze(`Beleg bei Anforderung ${nr}`, (x, v) => { x.beleg = v.trim(); }), { zeilen: 1, max: 500, label: 'Beleg', ph: lern ? 'z. B. dreimal gefahren: 5,2 m, 5,4 m, 5,1 m' : 'Wie geprüft, was beobachtet?' })}</td>
      <td class="aktion">${f.sym(`t-${a.id}-foto`, 'foto', t.fotos.length ? `${t.fotos.length} ${t.fotos.length === 1 ? 'Foto' : 'Fotos'}; weiteres Foto als Beleg` : 'Foto als Beleg', () => void fotoAnTest(k, a.id), { klasse: t.fotos.length ? 'hat' : '' })}${nachbessern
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

async function fotoAnTest(k: Kontext, a: string): Promise<void> {
  const namen = await fotosWaehlen(true); if (!namen.length) return;
  k.aendern(`Foto als Beleg bei Anforderung ${nummer(a)}`, q => { const t = tz(q, a); for (const n of namen) if (!t.fotos.includes(n)) t.fotos.push(n); if (!t.datum) t.datum = k.heute(); });
}

/** Reiter „Eigenschaften“ für den Test der gewählten Anforderung */
export function testEigenschaften(ziel: HTMLElement, k: Kontext, aid: string): boolean {
  const p = k.projekt(); const a = p.anforderungen.find(x => x.id === aid); if (!a) return false;
  const t = p.tests.find(x => x.anforderung === aid); const f = new Formular(); const nr = nummer(aid);
  const profi = p.stufe === 'profi';
  const setze = (was: string, fn: (x: Test, v: string) => void) => (v: string) => k.aendern(was, q => fn(tz(q, aid), v));
  const m = t?.messreihe;
  const messreihe = !profi ? '' : m ? `<div class="feld"><span>Messreihe</span>
      <div class="raster2">${f.inp(`et-${aid}-mx`, m.x, setze('Messreihe: Spalte geändert', (x, v) => { x.messreihe!.x = v.trim(); }), { max: 40, label: 'Name der ersten Spalte', ph: 'z. B. Windstufe' })}${f.inp(`et-${aid}-my`, m.y, setze('Messreihe: Spalte geändert', (x, v) => { x.messreihe!.y = v.trim(); }), { max: 40, label: 'Name der zweiten Spalte', ph: 'z. B. Spannung in V' })}</div>
      ${m.werte.length ? `<table class="tabelle messreihe"><thead><tr><th class="zahl">${esc(m.x || 'x')}</th><th class="zahl">${esc(m.y || 'y')}</th><th class="aktion"></th></tr></thead><tbody>${m.werte.map((w, i) => `<tr>
        <td class="zahl">${f.inp(`et-${aid}-w${i}x`, w[0], setze('Messwert geändert', (x, v) => { x.messreihe!.werte[i][0] = v.trim(); }), { max: 20, label: `${m.x || 'x'}, Zeile ${i + 1}`, klasse: 'mess' })}</td>
        <td class="zahl">${f.inp(`et-${aid}-w${i}y`, w[1], setze('Messwert geändert', (x, v) => { x.messreihe!.werte[i][1] = v.trim(); }), { max: 20, label: `${m.y || 'y'}, Zeile ${i + 1}`, klasse: 'mess' })}</td>
        <td class="aktion">${f.sym(`et-${aid}-ww${i}`, 'loeschen', 'Zeile löschen', () => k.aendern('Messwert gelöscht', q => { tz(q, aid).messreihe!.werte.splice(i, 1); }))}</td></tr>`).join('')}</tbody></table>` : ''}
      ${diagramm(m)}
      <p class="zeilenknoepfe">${f.knopf(`et-${aid}-wneu`, `${symbolHtml('plus', 15)}Messwert`, () => { const i = m.werte.length; k.aendern('Messwert hinzugefügt', q => { tz(q, aid).messreihe!.werte.push(['', '']); }, `et-${aid}-w${i}x`); })}</p></div>`
    : `<p class="zeilenknoepfe">${f.knopf(`et-${aid}-mneu`, `${symbolHtml('messen', 15)}Messreihe anlegen`, () => k.aendern('Messreihe angelegt', q => { tz(q, aid).messreihe = { x: '', y: '', werte: [['', '']] }; }, `et-${aid}-mx`))}</p>`;
  ziel.innerHTML = `<div class="eigenschaften">
    <p class="eig-kopf"><b>Test zu Anforderung ${nr}</b><span class="chip">${a.art === 'F' ? 'Festforderung' : 'Wunschforderung'}</span></p>
    <p class="eig-text">${esc(a.text)}</p>
    <label class="feld"><span>Getestet am</span>${f.inp(`et-${aid}-datum`, t?.datum ?? '', setze('Testdatum geändert', (x, v) => { x.datum = v; }), { typ: 'date' })}</label>
    <div class="feld"><span>Fotos als Beleg</span>
      ${t?.fotos.length ? `<div class="fotos">${t.fotos.map((n, i) => `<figure>${bildUrl(n) ? `<img src="${bildUrl(n)}" alt="Foto ${i + 1}">` : '<span class="fehlt leer-text klein">fehlt</span>'}
        <figcaption>${f.sym(`et-${aid}-fd${i}`, 'drehen', 'Um 90° drehen', () => void fotoDrehen(n).then(neu => { if (neu !== n) k.aendern('Foto gedreht', q => { tz(q, aid).fotos[i] = neu; }); }))}${f.sym(`et-${aid}-fw${i}`, 'loeschen', 'Foto entfernen', () => k.aendern('Foto entfernt', q => { tz(q, aid).fotos.splice(i, 1); }))}</figcaption></figure>`).join('')}</div>` : ''}
      <p class="zeilenknoepfe">${f.knopf(`et-${aid}-foto`, `${symbolHtml('foto', 15)}Foto hinzufügen`, () => void fotoAnTest(k, aid))}</p></div>
    ${messreihe}
    ${werkdateienAbschnitt(f, k, `et-${aid}`, t ?? { dateien: [] }, `Test zu Anforderung ${nr}`, q => tz(q, aid))}
    ${t && (t.ergebnis === 'nicht' || t.ergebnis === 'teilweise') ? `<p class="zeilenknoepfe">${f.knopf(`et-${aid}-ap`, `${symbolHtml('nachbessern', 15)}Arbeitspaket zum Nachbessern`, () => arbeitspaket(k, `Nachbessern: ${a.text.slice(0, 120)}`, [aid], () => { /* steht in der Karte */ }))}</p>` : ''}
  </div>`;
  f.anbinden(ziel);
  return true;
}

/** kleines Liniendiagramm der Messreihe, wenn mindestens zwei Wertepaare Zahlen sind */
function diagramm(m: NonNullable<Test['messreihe']>): string {
  const zahl = (s: string) => Number(s.replace(',', '.'));
  const pkt = m.werte.filter(([x, y]) => x.trim() && y.trim()).map(([x, y]) => [zahl(x), zahl(y)] as const)
    .filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y)).sort((a, b) => a[0] - b[0]);
  if (pkt.length < 2) return '';
  const B = 260, H = 130, R = 28;
  const [x0, x1] = [Math.min(...pkt.map(p => p[0])), Math.max(...pkt.map(p => p[0]))];
  const [y0, y1] = [Math.min(0, ...pkt.map(p => p[1])), Math.max(...pkt.map(p => p[1]))];
  const sx = (x: number) => R + ((x - x0) / ((x1 - x0) || 1)) * (B - R - 8);
  const sy = (y: number) => H - 18 - ((y - y0) / ((y1 - y0) || 1)) * (H - 30);
  const fmt = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');
  return `<svg class="mdiagramm" viewBox="0 0 ${B} ${H}" role="img" aria-label="Diagramm der Messreihe: ${esc(m.y || 'y')} über ${esc(m.x || 'x')}">
    <line x1="${R}" y1="${H - 18}" x2="${B - 4}" y2="${H - 18}" class="achse"/><line x1="${R}" y1="6" x2="${R}" y2="${H - 18}" class="achse"/>
    <text x="${R - 4}" y="${sy(y1) + 4}" text-anchor="end">${fmt(y1)}</text><text x="${R - 4}" y="${sy(y0) + 4}" text-anchor="end">${fmt(y0)}</text>
    <text x="${sx(x0)}" y="${H - 4}" text-anchor="middle">${fmt(x0)}</text><text x="${sx(x1)}" y="${H - 4}" text-anchor="middle">${fmt(x1)}</text>
    <polyline points="${pkt.map(([x, y]) => `${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join(' ')}" class="linie"/>
    ${pkt.map(([x, y]) => `<circle cx="${sx(x).toFixed(1)}" cy="${sy(y).toFixed(1)}" r="3"/>`).join('')}
  </svg>`;
}

/* ───────── Sprint wählen (Review, Retro) ───────── */

function sprintWahl(k: Kontext, f: Formular): { s: Sprint | undefined; html: string } {
  const p = k.projekt(); const sichtbar = p.sprints.filter(s => s.status !== 'geplant');
  const id = k.sprintAnsicht();
  const s = (id ? sichtbar.find(x => x.id === id) : undefined) ?? [...sichtbar].reverse().find(x => x.status === 'fertig') ?? sichtbar[sichtbar.length - 1];
  if (!s) return { s, html: '' };
  return { s, html: `<div class="sprintchips" role="group" aria-label="Sprints">${sichtbar.map(x => f.knopf(`ps-${x.id}`, `${x.status === 'fertig' ? '✓ ' : '● '}${esc(sprintName(x))}`, () => k.sprintAnsichtWaehlen(x.id), { klasse: 'sprintchip' + (x.id === s.id ? ' aktiv' : ''), gedrueckt: x.id === s.id })).join('')}</div>` };
}
const keinSprint = (p: Projekt, was: string) => `<div class="leer"><p class="leer-titel">Noch kein ${esc(begriff('sprint', p.stufe))}</p><p class="leer-text">${was} haltet ihr am Ende jedes Sprints fest. Startet den ersten Sprint in Schritt 4.</p></div>`;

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
        k.aendern('Neuer Backlog-Eintrag aus dem Review', q => { q.backlog.push({ id, text: '', anforderungen: [], groesse: '' }); }, `b-${id}-text`);
        k.springen('anforderungen', 'backlog', null);
      })}</p>
    </section>`;
}

/* ───────── c Retro ───────── */

function notizen(k: Kontext, f: Formular, s: Sprint, feld: 'gut' | 'schlecht' | 'aendern', titel: string, ph: string): string {
  const p = k.projekt(); const liste = s[feld];
  const setze = (n: Notiz) => (v: string) => k.aendern('Rückblick geändert', q => { const l = spr(q, s.id)[feld]; const i = l.findIndex(x => x.id === n.id); if (v.trim()) l[i].text = v.trim(); else l.splice(i, 1); });
  return `<section class="retrospalte ${feld}"><h2>${titel}</h2>
    <ul>${liste.map(n => `<li>${f.ta(`re-${s.id}-${feld}-${n.id}`, n.text, setze(n), { zeilen: 1, max: 300, label: titel })}
      ${feld === 'aendern' ? n.karte ? `<span class="chip ok" title="Arbeitspaket in Schritt 4">${symbolHtml('umsetzung', 12)}${nummer(n.karte)}</span>`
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
        : `<p class="leer-text">Euer Teamvertrag hat noch keine Regeln. Ihr legt sie in Schritt 1 fest.</p>`}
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
    ${n.karte ? `<span class="chip ok" title="Arbeitspaket in Schritt 4">${symbolHtml('umsetzung', 12)}${nummer(n.karte)}</span>` : f.sym(`pi-${n.id}-ap`, 'umsetzung', 'Als Arbeitspaket aufs Board', () => arbeitspaket(k, n.text, [], (q, id) => { const x = q.produkt.ideen.find(y => y.id === n.id); if (x) x.karte = id; }), { aus: !n.text.trim() })}</li>`).join('');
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
