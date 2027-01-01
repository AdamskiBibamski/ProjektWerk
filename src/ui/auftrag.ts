/**
 * ① Auftrag (Konzept 5.1): Steckbrief, „Ist das machbar?“, Team mit Rollen und Stärken, Teamvertrag, Termine.
 */
import { begriff } from '../core/begriffe';
import { mitSprints } from '../core/schritte';
import { aufgabenListe, aufgabeUmschalten, datumLesbar, naechsteId, termineSortiert, type Machbar, type Person, type Projekt, type Rolle, type Sprintlaenge, type Termin, type TerminArt } from '../core/modell';
import { esc } from '../core/text';
import { Formular } from './formular';
import { GESPERRT, type Kontext } from './kontext';
import { symbolHtml } from './symbole';

const MACHBAR: readonly (readonly [Machbar, string])[] = [['ja', 'ja'], ['unsicher', 'unsicher'], ['nein', 'nein']];
const TERMINART: readonly (readonly [TerminArt, string])[] = [['beginn', 'Beginn'], ['phase', 'Phase'], ['meilenstein', 'Meilenstein'], ['abgabe', 'Abgabe']];
const AUFGABEN = ['Zeitwächter', 'Materialwart', 'Protokoll', 'Fotos', 'Präsentation'];
const STAERKEN = ['Konstruieren', 'Elektrik', 'Programmieren', 'Fertigen', 'Dokumentieren', 'Präsentieren'];

/** Worauf sich eine Rückmeldung bezieht, lesbar */
function zielText(p: Projekt, id: string): string {
  const t = p.termine.find(x => x.id === id); if (t) return `Meilenstein ${t.titel}`;
  const a = p.anforderungen.find(x => x.id === id); if (a) return `${a.id} ${a.text}`.slice(0, 60);
  const k = p.karten.find(x => x.id === id); if (k) return `Arbeitspaket ${k.titel}`.slice(0, 60);
  return id;
}

export function rollenListe(p: Projekt): readonly (readonly [Rolle, string])[] {
  return !mitSprints(p.vorgehen)
    ? [['mitglied', 'Teammitglied'], ['scrumMaster', 'Projektleitung']]
    : [['mitglied', 'Teammitglied'], ['scrumMaster', begriff('scrumMaster', p.stufe)]];
}

/** Person ins Team: am eigenen PC mit Anmeldename; Ergebnis ist der Schlüssel des Namensfelds */
export function personHinzufuegen(k: Kontext, ich = false): void {
  const id = naechsteId('P', k.projekt().team, 2);
  k.aendern(ich ? 'Mich ins Team eingetragen' : 'Person ins Team', p => {
    p.team.push({ id, name: '', klasse: '', konto: ich ? k.person() : '', rolle: 'mitglied', aufgabe: '', staerken: '' });
  }, `p-${id}-name`);
}

export function terminHinzufuegen(k: Kontext): void {
  const id = naechsteId('T', k.projekt().termine, 2);
  k.aendern('Termin angelegt', p => { p.termine.push({ id, titel: '', datum: '', art: 'meilenstein' }); }, `t-${id}-titel`);
}

export function auftragZeichnen(ziel: HTMLElement, k: Kontext): void {
  const p = k.projekt(); const sb = p.steckbrief; const f = new Formular(); const lern = k.lern();
  const setze = (was: string, fn: (q: Projekt, v: string) => void) => (v: string) => k.aendern(was, q => fn(q, v.trim()));

  const vorlage = p.vorlage ? `<section class="auftragskasten">
      <p class="abschnitt-kopf">${symbolHtml('vorlage', 15)}Auftrag von eurer Lehrkraft</p>
      <p class="auftragstext">${esc(p.vorlage.auftrag)}</p>
      ${p.vorlage.phasen.length ? `<p class="phasen">${p.vorlage.phasen.map((ph, i) => `<span class="chip">${i + 1} ${esc(ph.name)} · ${ph.wochen} ${ph.wochen === 1 ? 'Woche' : 'Wochen'}</span>`).join('')}</p>` : ''}
    </section>` : '';

  const g = k.gelesen();
  const rm = [...p.rueckmeldungen].sort((a, b) => b.zeit.localeCompare(a.zeit));
  const neuIds = rm.filter(r => !g.has(r.id)).map(r => r.id);
  const rueckmeldungen = rm.length ? `<section class="rueckmeldungen" id="ab-rueckmeldung" aria-label="Rückmeldung eurer Lehrkraft">
      <p class="abschnitt-kopf">${symbolHtml('rueckmeldung', 15)}Rückmeldung eurer Lehrkraft${neuIds.length ? `<span class="rm-neu">${neuIds.length === 1 ? 'neu' : `${neuIds.length} neu`}</span>` : ''}
        ${neuIds.length ? `<button type="button" class="knopf klein" data-rm-gelesen>${symbolHtml('haken', 12)}Gelesen</button>` : ''}</p>
      <ol>${rm.slice(0, neuIds.length > 3 ? neuIds.length : 3).map(r => `<li class="${g.has(r.id) ? '' : 'neu'}"><span class="rm-kopf">${esc(datumLesbar(r.zeit.slice(0, 10)))}${r.ziel ? ` · ${esc(zielText(p, r.ziel))}` : ''}</span><p>${esc(r.text)}</p></li>`).join('')}</ol>
      ${rm.length > 3 && neuIds.length <= 3 ? `<p class="leer-text klein">und ${rm.length - 3} ältere</p>` : ''}
    </section>` : '';

  const steckbrief = `<section class="abschnitt" id="ab-steckbrief">
    <h2>Steckbrief</h2>
    <div class="raster2">
      <label class="feld"><span>Thema</span>${f.inp('sb-thema', sb.thema, setze('Thema geändert', (q, v) => { q.steckbrief.thema = v; }), { max: 200, ph: lern ? 'z. B. Solarfahrzeug' : '' })}</label>
      <label class="feld"><span>Für wen?</span>${f.inp('sb-fuerWen', sb.fuerWen, setze('„Für wen?“ geändert', (q, v) => { q.steckbrief.fuerWen = v; }), { max: 300, ph: lern ? 'z. B. Kinder, die Technik ausprobieren' : '' })}</label>
    </div>
    <label class="feld"><span>Problemstellung: Welches Problem löst ihr?</span>${f.ta('sb-problem', sb.problem, setze('Problemstellung geändert', (q, v) => { q.steckbrief.problem = v; }), { zeilen: 2, ph: lern ? 'z. B. Ein Fahrzeug soll ohne Batterie fahren, nur mit Sonnenlicht.' : '' })}</label>
    <label class="feld"><span>Ziel in einem Satz</span>${f.inp('sb-ziel', sb.ziel, setze('Ziel geändert', (q, v) => { q.steckbrief.ziel = v; }), { max: 500, ph: lern ? 'z. B. Unser Fahrzeug fährt bei Sonne 5 m geradeaus in unter 20 Sekunden.' : '' })}</label>
  </section>`;

  const machbar = `<section class="abschnitt" id="ab-machbar">
    <h2>Ist das machbar?</h2>
    ${lern ? '<p class="erklaerung">Schätzt ehrlich ab, bevor ihr loslegt. „Unsicher“ ist eine gute Antwort: Dann wisst ihr, worauf ihr achten müsst.</p>' : ''}
    <div class="machbar">
      ${(['Zeit', 'Material', 'Können'] as const).map(was => {
        const feld = ({ Zeit: 'machbarZeit', Material: 'machbarMaterial', Können: 'machbarKoennen' } as const)[was];
        const frage = { Zeit: 'Reicht die Zeit bis zur Abgabe?', Material: 'Gibt es das Material und Werkzeug?', Können: 'Können wir das, oder lernen wir es rechtzeitig?' }[was];
        return `<div class="machbar-zeile" data-ziel="${feld}"><span>${esc(frage)}</span>${f.wahl('sb-' + feld, sb[feld], MACHBAR, v => k.aendern(`Machbarkeit ${was}`, q => { q.steckbrief[feld] = v as Machbar; }), frage)}</div>`;
      }).join('')}
    </div>
    <label class="feld"><span>Notiz dazu</span>${f.ta('sb-machbarNotiz', sb.machbarNotiz, setze('Notiz zur Machbarkeit', (q, v) => { q.steckbrief.machbarNotiz = v; }), { zeilen: 2, ph: lern ? 'z. B. Zahnräder müssen wir erst lasern lernen.' : '' })}</label>
  </section>`;

  const rollen = rollenListe(p);
  const ichDrin = !!k.person() && p.team.some(m => m.konto === k.person());
  const personZeile = (m: Person) => `<tr data-ziel="${m.id}">
      <td>${f.inp(`p-${m.id}-name`, m.name, setze('Name geändert', (q, v) => { pers(q, m.id).name = v; }), { max: 80, label: 'Name', ph: 'Vor- und Nachname' })}</td>
      <td class="schmal">${f.inp(`p-${m.id}-klasse`, m.klasse, setze('Klasse geändert', (q, v) => { pers(q, m.id).klasse = v; }), { max: 20, label: 'Klasse', ph: lern ? '8b' : '' })}</td>
      <td>${f.sel(`p-${m.id}-rolle`, m.rolle, rollen, v => k.aendern('Rolle geändert', q => { pers(q, m.id).rolle = v as Rolle; }), { label: 'Rolle' })}</td>
      <td class="aufgaben-zelle">${aufgabenWahl(m)}</td>
      <td class="staerken">${f.inp(`p-${m.id}-staerken`, m.staerken, setze('Stärken geändert', (q, v) => { pers(q, m.id).staerken = v; }), { max: 200, label: 'Stärken', liste: 'dlStaerken', ph: lern ? 'z. B. Elektrik, Fertigen' : '' })}</td>
      <td class="aktion">${m.konto ? `<span class="konto mono" title="Windows-Anmeldename">${esc(m.konto)}</span>` : k.person() && !ichDrin && m.name.trim() ? f.knopf(`p-${m.id}-ich`, 'Das bin ich', () => k.aendern('Anmeldenamen eingetragen', q => { pers(q, m.id).konto = k.person(); }, `p-${m.id}-name`), { klasse: 'knopf klein', titel: `Mit deinem Anmeldenamen ${k.person()} verbinden: Dann gehören Tagebuch und Reflexion zu dir` }) : ''}${f.sym(`p-${m.id}-weg`, 'loeschen', 'Aus dem Team nehmen', () => k.aendern('Person aus dem Team genommen', q => { q.team = q.team.filter(x => x.id !== m.id); }))}</td>
    </tr>`;
  /** Mehrere Aufgaben je Person: die üblichen zum Antippen, eigene dazuschreiben (im Zweierteam hat jede Person mehrere) */
  const aufgabenWahl = (m: Person) => {
    const hat = aufgabenListe(m.aufgabe);
    const alle = [...AUFGABEN, ...hat.filter(a => !AUFGABEN.some(x => x.toLowerCase() === a.toLowerCase()))];
    const umschalten = (t: string) => k.aendern(`Aufgabe ${t}`, q => { pers(q, m.id).aufgabe = aufgabeUmschalten(pers(q, m.id).aufgabe, t); });
    return `<span class="aufgabenwahl" role="group" aria-label="Aufgaben im Team von ${esc(m.name || 'dieser Person')}">${alle.map((a, i) => f.knopf(`p-${m.id}-auf-${i}`, esc(a),
      () => umschalten(a), { klasse: 'chip waehlbar' + (a.length > 13 ? ' breit' : ''), gedrueckt: hat.some(x => x.toLowerCase() === a.toLowerCase()) })).join('')}`
      + `${f.inp(`p-${m.id}-aufneu`, '', v => { const neu = aufgabenListe(v).filter(n => !hat.some(x => x.toLowerCase() === n.toLowerCase())); if (neu.length) umschalten(neu.join(', ')); }, { max: 40, label: 'Eigene Aufgabe dazu', ph: '+ eigene', klasse: 'aufgabe-neu' })}</span>`;
  };
  const team = `<section class="abschnitt" id="ab-team" data-ziel="team">
    <h2>Team</h2>
    ${p.team.length ? `<table class="tabelle team"><thead><tr><th>Name</th><th>Klasse</th><th>Rolle</th><th>Aufgabe im Team</th><th>Stärken</th><th class="aktion"></th></tr></thead><tbody>${p.team.map(personZeile).join('')}</tbody></table>` : `<p class="leer-text">Noch niemand eingetragen. Zwei bis fünf Personen sind ein gutes Team.</p>`}
    <p class="zeilenknoepfe">${f.knopf('team-neu', `${symbolHtml('personNeu', 15)}Person hinzufügen`, () => personHinzufuegen(k))}${k.person() && !ichDrin ? f.knopf('team-ich', `${symbolHtml('person', 15)}Mich eintragen`, () => personHinzufuegen(k, true), { titel: `Mit deinem Anmeldenamen ${k.person()}` }) : ''}</p>
    ${mitSprints(p.vorgehen) ? `<p class="erklaerung">${esc(begriff('productOwner', p.stufe))} ist eure Lehrkraft. ${lern ? 'Der Scrum Master (Teamleitung) leitet die Kurzbesprechung und achtet darauf, dass alle mitarbeiten können.' : ''}</p>` : ''}
    <datalist id="dlStaerken">${STAERKEN.map(a => `<option value="${a}">`).join('')}</datalist>
  </section>`;

  const regeln = p.teamvertrag;
  const BEISPIELE = ['z. B. Wir lassen einander ausreden.', 'z. B. Wer fehlt, holt sich die Infos beim Scrum Master.', 'z. B. Werkzeug kommt am Stundenende zurück.'];
  const vertrag = `<section class="abschnitt" id="ab-vertrag" data-ziel="teamvertrag">
    <h2>Teamvertrag</h2>
    ${lern ? '<p class="erklaerung">Drei bis fünf Regeln, die ihr euch selbst gebt. Im Rückblick schaut ihr, ob ihr euch daran gehalten habt.</p>' : ''}
    <ol class="regeln">${regeln.map((r, i) => `<li>${f.inp(`r-${i}`, r, v => k.aendern('Regel geändert', q => { if (v.trim()) q.teamvertrag[i] = v.trim(); else q.teamvertrag.splice(i, 1); }), { max: 300, label: `Regel ${i + 1}`, ph: lern ? BEISPIELE[i] ?? '' : '' })}${f.sym(`r-${i}-weg`, 'loeschen', 'Regel löschen', () => k.aendern('Regel gelöscht', q => { q.teamvertrag.splice(i, 1); }))}</li>`).join('')}</ol>
    <p class="zeilenknoepfe">${f.knopf('r-neu', `${symbolHtml('plus', 15)}Regel hinzufügen`, () => {
      const i = regeln.length; k.aendern('Regel hinzugefügt', q => { q.teamvertrag.push(''); }, `r-${i}`);
    }, { aus: regeln.length >= 8 ? 'Mehr als acht Regeln merkt sich niemand.' : false })}</p>
  </section>`;

  const terminZeile = (t: Termin) => {
    const g = t.gesperrt ? GESPERRT : undefined;
    return `<tr data-ziel="${t.id}">
      <td class="datum">${f.inp(`t-${t.id}-datum`, t.datum, v => k.aendern('Termin verschoben', q => { term(q, t.id).datum = /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : ''; }), { typ: 'date', label: 'Datum', gesperrt: g })}</td>
      <td class="wochentag">${t.datum ? esc(datumLesbar(t.datum).slice(0, 2)) : ''}</td>
      <td>${f.inp(`t-${t.id}-titel`, t.titel, setze('Termin umbenannt', (q, v) => { term(q, t.id).titel = v; }), { max: 120, label: 'Termin', ph: lern ? 'z. B. erste Probefahrt' : '', gesperrt: g })}</td>
      <td class="mittel">${f.sel(`t-${t.id}-art`, t.art, TERMINART, v => k.aendern('Art des Termins geändert', q => { term(q, t.id).art = v as TerminArt; }), { label: 'Art', gesperrt: g })}</td>
      <td class="aktion">${g ? `<span class="schloss" title="${GESPERRT}">${symbolHtml('schloss', 13)}</span>` : f.sym(`t-${t.id}-weg`, 'loeschen', 'Termin löschen', () => k.aendern('Termin gelöscht', q => { q.termine = q.termine.filter(x => x.id !== t.id); }))}</td>
    </tr>`;
  };
  const SPRINT: readonly (readonly [Sprintlaenge, string])[] = [['fest', 'feste Länge (2 Wochen)'], ['phase', 'ein Sprint je Phase'], ['frei', 'frei, mit der Lehrkraft']];
  const termine = `<section class="abschnitt" id="ab-termine" data-ziel="termine">
    <h2>Termine</h2>
    ${p.termine.length ? `<table class="tabelle"><thead><tr><th>Datum</th><th class="leer"></th><th>Termin</th><th>Art</th><th class="aktion"></th></tr></thead><tbody>${termineSortiert(p.termine).map(terminZeile).join('')}</tbody></table>` : '<p class="leer-text">Noch keine Termine.</p>'}
    <p class="zeilenknoepfe">${f.knopf('t-neu', `${symbolHtml('termin', 15)}Termin hinzufügen`, () => terminHinzufuegen(k))}</p>
    ${mitSprints(p.vorgehen) ? `<div class="feld"><span>${esc(begriff('sprint', p.stufe))}: Länge</span>${f.wahl('sprintlaenge', p.sprintlaenge, SPRINT, v => { if (v) k.aendern('Sprintlänge geändert', q => { q.sprintlaenge = v as Sprintlaenge; }); }, 'Sprintlänge')}</div>
      <p class="erklaerung">Kurzbesprechung und Board gibt es jede Stunde, egal wie lang ein Sprint ist. Sprints plant ihr unter Planen.</p>` : ''}
  </section>`;

  ziel.innerHTML = `<div class="blatt">${rueckmeldungen}${vorlage}${steckbrief}${machbar}${team}${vertrag}${termine}</div>`;
  f.anbinden(ziel);
  const gl = ziel.querySelector<HTMLElement>('[data-rm-gelesen]');
  if (gl) gl.onclick = () => k.gelesenMerken(neuIds);
}

const pers = (q: Projekt, id: string) => q.team.find(x => x.id === id)!;
const term = (q: Projekt, id: string) => q.termine.find(x => x.id === id)!;
