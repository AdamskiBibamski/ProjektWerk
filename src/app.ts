/**
 * Oberfläche von ProjektWerk, Etappe 0: Kopfzeile, Schrittleiste ①–⑥, Kopf der Fläche mit der einen Hauptaktion,
 * Werkzeug- und Optionsleiste, rechte Leiste mit Reitern, Statuszeile, Startbild und Dialoge. Aufbau und Bedienregeln
 * nach Maßwerk (docs/Konzept.md Abschnitt 3).
 */
import { befehlsliste } from './core/befehle';
import { einstellungenLesen, FARBSCHEMATA, GROESSEN, type Einstellungen } from './core/einstellungen';
import { neuesProjekt, unterzeile, NAME_MAX, type ProjektKopf } from './core/projekt';
import { SCHRITTE, STUFEN, VORGEHEN, schrittInfo, schrittNachWechsel, schrittSichtbar, schrittZurZiffer, type Schritt } from './core/schritte';
import { BREIT_AB, REITER_NAME, REITER_TITEL, merkLesen, reiterImSchritt, zustandBeimBetreten, zustandMerken, type LeistenMerk, type ReiterId } from './core/seitenleiste';
import { esc } from './core/text';
import { anmeldename, beiDateiVonAussen, dateiname, startDatei } from './platform';
import { dialog, dialogOffen } from './ui/dialog';
import { alleMenusSchliessen, menuAnmelden } from './ui/menue';
import { schritt as optSchritt } from './ui/optschritt';
import { symbol, symbolHtml, type SymbolName } from './ui/symbole';
import { werkzeugeImSchritt } from './ui/werkzeuge';

const $ = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector(sel) as T;

/* ───────── Speicher am PC (Einstellungen, gemerkte Leiste) ───────── */
const SPEICHER = { einstellungen: 'projektwerk-einstellungen-v1', leiste: 'projektwerk-seitenleiste-v1' };
const lsLesen = (k: string): string | null => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSchreiben = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* voller oder gesperrter Speicher: nur nicht merken */ } };

/* ───────── Zustand ───────── */
interface Zustand {
  projekt: ProjektKopf | null;
  schritt: Schritt;
  leisteOffen: boolean;
  reiter: ReiterId | null;
  hilfe: boolean;
  merk: LeistenMerk;
  einstellungen: Einstellungen;
  person: string;
}
const z: Zustand = {
  projekt: null, schritt: 'auftrag', leisteOffen: true, reiter: null, hilfe: false,
  merk: merkLesen(lsLesen(SPEICHER.leiste)), einstellungen: einstellungenLesen(lsLesen(SPEICHER.einstellungen)), person: '',
};
const befehle = befehlsliste();
const vorgehen = () => z.projekt?.vorgehen ?? 'kombiniert';
const stufe = () => z.projekt?.stufe ?? 'einstieg';

/* ───────── Meldung (kurz, unten mittig) ───────── */
let meldungTimer = 0;
function meldung(text: string) {
  const m = $('#meldung'); m.textContent = text; m.hidden = false;
  clearTimeout(meldungTimer); meldungTimer = window.setTimeout(() => { m.hidden = true; }, 4000);
}

/* ───────── Einstellungen anwenden ───────── */
function einstellungenAnwenden() {
  const e = z.einstellungen;
  document.body.classList.remove('theme-hell', 'theme-kontrast');
  if (e.farbschema !== 'dunkel') document.body.classList.add('theme-' + e.farbschema);
  document.body.classList.toggle('wenig-bewegung', e.wenigBewegung);
  document.documentElement.style.setProperty('--zoom', String(e.groesse / 100));
  document.querySelectorAll<HTMLElement>('[data-farbschema]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.farbschema === e.farbschema)));
  document.querySelectorAll<HTMLElement>('[data-groesse]').forEach(b => b.setAttribute('aria-checked', String(Number(b.dataset.groesse) === e.groesse)));
  $('#mBewegung').setAttribute('aria-checked', String(e.wenigBewegung));
  lsSchreiben(SPEICHER.einstellungen, JSON.stringify(e));
}

/* ───────── Kopfzeile ───────── */
function kopfZeichnen() {
  $('#projName').textContent = z.projekt ? z.projekt.name : 'Kein Projekt geöffnet';
  $('#projSub').textContent = z.projekt ? unterzeile(z.projekt) : 'Lege über Datei ein neues Projekt an';
}

/* ───────── Schrittleiste ───────── */
function schrittleisteAufbauen() {
  const nav = $('#schrittleiste');
  nav.innerHTML = '';
  for (const s of SCHRITTE) {
    const b = document.createElement('button');
    b.className = 'schritt'; b.dataset.schritt = s.id; b.title = `${s.titel} (Alt+${s.nr})`;
    b.innerHTML = `<span class="schrittnr" aria-hidden="true">${s.nr}</span>${symbolHtml(s.id as SymbolName, 20)}<span class="schrittname">${esc(s.name)}</span><i class="schrittok" aria-hidden="true" hidden></i>`;
    b.setAttribute('aria-label', `${s.nr} ${s.name}`);
    b.onclick = () => schrittWaehlen(s.id, true);
    nav.appendChild(b);
  }
  nav.appendChild(document.createElement('hr'));
  const vorlage = document.createElement('button');
  vorlage.className = 'schritt'; vorlage.id = 'lVorlage'; vorlage.disabled = true;
  vorlage.title = 'Projektvorlage der Lehrkraft: kommt mit Etappe 5 des Projektplans';
  vorlage.innerHTML = `${symbolHtml('vorlage', 20)}<span class="schrittname">Vorlage</span>`;
  nav.appendChild(vorlage);
  const hilfe = document.createElement('button');
  hilfe.className = 'schritt'; hilfe.id = 'lHilfe'; hilfe.title = 'Hilfe zum Nachschlagen (F1)';
  hilfe.innerHTML = `${symbolHtml('hilfe', 20)}<span class="schrittname">Hilfe</span>`;
  hilfe.onclick = () => hilfeUmschalten();
  nav.appendChild(hilfe);
}

function schrittleisteZeichnen() {
  document.querySelectorAll<HTMLButtonElement>('#schrittleiste [data-schritt]').forEach(b => {
    const id = b.dataset.schritt as Schritt;
    b.hidden = !schrittSichtbar(id, vorgehen());
    b.setAttribute('aria-current', id === z.schritt ? 'step' : 'false');
    b.setAttribute('aria-pressed', String(id === z.schritt));
  });
  $('#lHilfe').setAttribute('aria-pressed', String(z.hilfe));
}

/** Schritt wählen; ein Klick auf den aktiven Schritt klappt die rechte Leiste auf und zu (wie Maßwerk) */
function schrittWaehlen(s: Schritt, perKlick = false) {
  if (perKlick && s === z.schritt) { leisteUmschalten(); return; }
  befehle.alleBeenden();
  z.schritt = s; z.hilfe = false;
  const r = reiterImSchritt(s, { hilfe: false });
  const st = zustandBeimBetreten(z.merk, s, r, { breit: window.innerWidth >= BREIT_AB });
  z.leisteOffen = st.offen; z.reiter = st.reiter;
  allesZeichnen();
}

/* ───────── Fläche: Kopf, Werkzeuge, Optionen, Inhalt ───────── */
function flaecheZeichnen() {
  const info = schrittInfo(z.schritt);
  $('#schrittTitel').textContent = `${info.nr} ${info.name}`;

  // genau eine Petrol-Hauptaktion je Ansicht: ohne Projekt „Neues Projekt“ in der Fläche, sonst die des Schritts
  const haupt = $('#hauptaktion'); haupt.innerHTML = '';
  if (z.projekt && info.hauptaktion) {
    const b = document.createElement('button');
    b.className = 'knopf primaer'; b.disabled = true; b.textContent = info.hauptaktion;
    b.title = `${info.hauptaktion}: kommt mit der nächsten Version`;
    haupt.appendChild(b);
  }

  const wz = $('#werkzeuge'); wz.innerHTML = '';
  for (const w of werkzeugeImSchritt(z.schritt, stufe())) {
    const b = document.createElement('button');
    b.className = 'symbolknopf'; b.disabled = true;
    b.title = `${w.name}${w.taste ? ' (' + w.taste + ')' : ''}: kommt mit der nächsten Version`;
    b.setAttribute('aria-label', w.name);
    b.appendChild(symbol(w.symbol, 17));
    wz.appendChild(b);
  }
  wz.hidden = !z.projekt;

  const opt = $('#optionen');
  opt.hidden = !z.projekt;
  // Etappe 0: noch kein Befehl; die Leiste zeigt die Form, die Befehle später nutzen
  opt.innerHTML = befehle.aktiv() ? '' : '<span class="ohinweis">Kein Werkzeug gewählt. Die Werkzeuge dieses Schritts kommen mit der nächsten Version.</span>';

  const fl = $('#arbeitsflaeche');
  if (!z.projekt) {
    fl.innerHTML = `<div class="leer"><p class="leer-titel">Noch kein Projekt geöffnet</p><p class="leer-text">Lege ein <span class="schluessel">neues Projekt</span> an. Öffnen von Team-Projekten kommt mit der nächsten Version.</p><button class="knopf primaer" id="leerNeu">${symbolHtml('plus')}Neues Projekt</button></div>`;
    $('#leerNeu').onclick = () => void neuesProjektDialog();
  } else {
    fl.innerHTML = `<div class="leer"><p class="leer-titel">${esc(info.name)}</p><p class="leer-text">${esc(info.inhalt)}</p><p class="leer-text klein">Dieser Schritt kommt mit der nächsten Version (Etappe 1 und 2 des Projektplans).</p></div>`;
  }
}

/* ───────── Rechte Leiste mit Reitern ───────── */
const REITER_SYMBOL: Record<ReiterId, SymbolName> = { auswahl: 'auswahl', verlauf: 'verlauf', check: 'check', hilfe: 'hilfe' };

function leisteZeichnen() {
  const leiste = $('#seitenleiste');
  leiste.classList.toggle('zu', !z.leisteOffen);
  const reiter = reiterImSchritt(z.schritt, { hilfe: z.hilfe });
  if (!z.reiter || !reiter.includes(z.reiter)) z.reiter = reiter[0];

  const bar = $('#reiterleiste'); bar.innerHTML = '';
  for (const r of reiter) {
    const b = document.createElement('button');
    b.className = 'reiter' + (r === z.reiter ? ' aktiv' : '');
    b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(r === z.reiter));
    b.tabIndex = r === z.reiter ? 0 : -1;
    b.title = REITER_TITEL[r]; b.dataset.reiter = r;
    b.innerHTML = `${symbolHtml(REITER_SYMBOL[r], 15)}<span>${esc(REITER_NAME[r])}</span>`;
    b.onclick = () => reiterWaehlen(r);
    bar.appendChild(b);
  }
  const zu = document.createElement('button');
  zu.className = 'symbolknopf einklappen'; zu.title = 'Leiste einklappen'; zu.setAttribute('aria-label', 'Leiste einklappen');
  zu.appendChild(symbol('einklappen', 15)); zu.onclick = () => leisteUmschalten();
  bar.appendChild(zu);
  // Pfeiltasten wechseln den Reiter (wie Maßwerk)
  bar.onkeydown = e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = reiter.indexOf(z.reiter!), n = reiter[(i + (e.key === 'ArrowRight' ? 1 : reiter.length - 1)) % reiter.length];
    reiterWaehlen(n); bar.querySelector<HTMLElement>(`[data-reiter="${n}"]`)?.focus();
  };

  $('#seiteninhalt').innerHTML = reiterInhalt(z.reiter!);

  // eingeklappt: Streifen mit Symbolen der Reiter, Klick klappt auf
  const st = $('#streifen'); st.innerHTML = '';
  const auf = document.createElement('button');
  auf.className = 'symbolknopf'; auf.title = 'Leiste aufklappen'; auf.setAttribute('aria-label', 'Leiste aufklappen');
  auf.appendChild(symbol('ausklappen', 15)); auf.onclick = () => leisteUmschalten();
  st.appendChild(auf);
  for (const r of reiter) {
    const b = document.createElement('button');
    b.className = 'symbolknopf'; b.title = REITER_NAME[r]; b.setAttribute('aria-label', REITER_NAME[r]);
    b.appendChild(symbol(REITER_SYMBOL[r], 15));
    b.onclick = () => { z.leisteOffen = true; reiterWaehlen(r); };
    st.appendChild(b);
  }
}

function reiterInhalt(r: ReiterId): string {
  switch (r) {
    case 'auswahl': return '<div class="leer klein"><p class="leer-titel">Nichts ausgewählt</p><p class="leer-text">Wähle etwas auf der Fläche aus. Dann stehen hier seine Eigenschaften.</p></div>';
    case 'verlauf': return '<div class="leer klein"><p class="leer-titel">Noch keine Änderungen</p><p class="leer-text">Hier steht später, wer im Team wann was geändert hat.</p></div>';
    case 'check': return z.projekt
      ? '<div class="befund ok"><span class="befund-zeichen" aria-hidden="true">✓</span><div><p class="befund-titel">Noch nichts zu prüfen</p><p class="befund-text">Der Projektcheck prüft später zum Beispiel, ob jede Anforderung ein Prüfkriterium hat.</p></div></div>'
      : '<div class="leer klein"><p class="leer-titel">Kein Projekt</p><p class="leer-text">Der Projektcheck braucht ein Projekt.</p></div>';
    case 'hilfe': return hilfeInhalt();
  }
}

function hilfeInhalt(): string {
  const schritte = SCHRITTE.filter(s => schrittSichtbar(s.id, vorgehen()))
    .map(s => `<li><b>${s.nr} ${esc(s.name)}</b>: ${esc(s.titel.split(': ').slice(1).join(': '))}</li>`).join('');
  return `<div class="hilfe">
    <p class="hkopf">So ist ProjektWerk aufgebaut</p>
    <p>Die Leiste links führt euch durch das Projekt. Ein Klick auf den aktiven Schritt klappt diese Leiste auf und zu.</p>
    <ol class="hliste">${schritte}</ol>
    <p class="hkopf">Tasten</p>
    <dl class="htasten">
      <dt><kbd>Alt</kbd> + <kbd>1</kbd> … <kbd>6</kbd></dt><dd>Schritt wählen</dd>
      <dt><kbd>Esc</kbd></dt><dd>bricht ab und schließt Menüs</dd>
      <dt><kbd>F1</kbd></dt><dd>Hilfe auf und zu</dd>
      <dt><kbd>Strg</kbd> + <kbd>N</kbd></dt><dd>neues Projekt</dd>
    </dl>
  </div>`;
}

function reiterWaehlen(r: ReiterId) {
  z.reiter = r;
  if (r !== 'hilfe') { z.merk = zustandMerken(z.merk, z.schritt, { reiter: r }); lsSchreiben(SPEICHER.leiste, JSON.stringify(z.merk)); }
  leisteZeichnen();
}

function leisteUmschalten() {
  z.leisteOffen = !z.leisteOffen;
  z.merk = zustandMerken(z.merk, z.schritt, { offen: z.leisteOffen }); lsSchreiben(SPEICHER.leiste, JSON.stringify(z.merk));
  leisteZeichnen();
}

function hilfeUmschalten() {
  z.hilfe = !z.hilfe;
  if (z.hilfe) { z.leisteOffen = true; z.reiter = 'hilfe'; } else if (z.reiter === 'hilfe') z.reiter = null;
  schrittleisteZeichnen(); leisteZeichnen();
}

/* ───────── Statuszeile ───────── */
function statusZeichnen() {
  $('#stCheck').innerHTML = z.projekt
    ? `<span class="punkt ok" aria-hidden="true"></span>Projektcheck: noch nichts zu prüfen`
    : 'Kein Projekt';
  $('#stCheck').title = 'Öffnet den Projektcheck';
  $('#stOrt').innerHTML = `${symbolHtml('ordner', 13)}<span>${z.projekt ? 'Nur auf diesem PC, noch nicht gespeichert' : 'Kein Projektordner'}</span>`;
  $('#stPerson').innerHTML = z.person ? `${symbolHtml('person', 13)}<span>${esc(z.person)}</span>` : '';
  $('#stPerson').title = z.person ? 'Windows-Anmeldename: steht später bei deinen Einträgen' : '';
}

function allesZeichnen() {
  kopfZeichnen(); schrittleisteZeichnen(); flaecheZeichnen(); leisteZeichnen(); statusZeichnen();
}

/* ───────── Dialoge: Neues Projekt, Startbild, Über ───────── */
async function neuesProjektDialog(): Promise<void> {
  const radios = (name: string, liste: readonly { id: string; zeile1: string; zeile2: string }[], gewaehlt: string) =>
    liste.map(e => `<label class="wahl"><input type="radio" name="${name}" value="${e.id}"${e.id === gewaehlt ? ' checked' : ''}><span><b>${esc(e.zeile1)}</b><small>${esc(e.zeile2)}</small></span></label>`).join('');
  const inhalt = `
    <label class="feld"><span>Name des Projekts</span><input id="npName" type="text" maxlength="${NAME_MAX}" value="Neues Projekt" autocomplete="off"></label>
    <fieldset class="wahlgruppe"><legend>Stufe</legend>${radios('npStufe', STUFEN.map(s => ({ id: s.id, zeile1: s.name, zeile2: s.klassen })), 'einstieg')}</fieldset>
    <fieldset class="wahlgruppe"><legend>Vorgehen</legend>${radios('npVorgehen', VORGEHEN.map(v => ({ id: v.id, zeile1: v.name, zeile2: v.erklaerung })), 'kombiniert')}</fieldset>
    <p class="fehlertext" id="npFehler" role="alert" hidden></p>`;
  let ergebnis = null as ProjektKopf | null;
  const w = await dialog({
    titel: 'Neues Projekt', inhalt, abbruch: 'abbrechen', breite: 480, fokus: '#npName',
    knoepfe: [{ wert: 'abbrechen', text: 'Abbrechen' }, { wert: 'anlegen', text: 'Anlegen', art: 'primaer' }],
    pruefen: (_w, d) => {
      const wert = (n: string) => (d.querySelector<HTMLInputElement>(`input[name="${n}"]:checked`)?.value) || '';
      const r = neuesProjekt({ name: d.querySelector<HTMLInputElement>('#npName')!.value, stufe: wert('npStufe'), vorgehen: wert('npVorgehen') });
      const f = d.querySelector<HTMLElement>('#npFehler')!;
      if (!r.ok) { f.textContent = r.fehler; f.hidden = false; d.querySelector<HTMLInputElement>('#npName')!.focus(); return false; }
      ergebnis = r.projekt; return true;
    },
  });
  const neu = ergebnis;
  if (w !== 'anlegen' || !neu) return;
  z.projekt = neu;
  z.schritt = schrittNachWechsel('auftrag', neu.vorgehen);
  schrittWaehlen(z.schritt);
  meldung(`Projekt „${neu.name}“ angelegt. Speichern kommt mit der nächsten Version.`);
}

async function startbild(): Promise<void> {
  const inhalt = `
    <div class="start-marke"><b>Projekt<span>Werk</span></b><small>Projekte planen, umsetzen und dokumentieren</small></div>
    <p class="start-frage">Woran arbeitet ihr heute?</p>
    <div class="kacheln">
      <button class="kachel" disabled title="Kommt mit der nächsten Version">${symbolHtml('oeffnen', 20)}<b>Team-Projekt öffnen</b><small>aus dem Tauschordner eurer Klasse</small></button>
      <button class="kachel" disabled title="Kommt mit Etappe 5 des Projektplans">${symbolHtml('vorlage', 20)}<b>Projektvorlage starten</b><small>Thema und Rahmen von der Lehrkraft</small></button>
    </div>
    <p class="start-hinweis">Öffnen und Vorlagen kommen mit den nächsten Versionen.</p>`;
  const w = await dialog({
    titel: 'Willkommen', inhalt, abbruch: 'zu', breite: 560, klasse: 'startbild',
    knoepfe: [{ wert: 'zu', text: 'Schließen' }, { wert: 'neu', text: 'Neues Projekt', art: 'primaer' }],
  });
  if (w === 'neu') await neuesProjektDialog();
}

async function ueberDialog(): Promise<void> {
  const inhalt = `
    <p><b>ProjektWerk 0.1</b> (Etappe 0: Grundgerüst). Schülerprojekte nach VDI 2222 und Scrum planen, umsetzen und dokumentieren. Teil der Werk-Familie mit Maßwerk und RoboWerk.</p>
    <p>Freie Software unter der GNU General Public License, Version 3 oder später. Läuft offline, ohne Konto und ohne Cloud.</p>
    <p class="hkopf">Verwendete Bibliotheken</p>
    <div id="biblListe" class="bibl"><p class="leer-text">Wird geladen …</p></div>`;
  const p = dialog({ titel: 'Über ProjektWerk', inhalt, abbruch: 'zu', breite: 560, knoepfe: [{ wert: 'zu', text: 'Schließen', art: 'primaer' }] });
  void import('./ui/bibliotheken').then(m => m.bibliothekenZeigen($('#biblListe'))).catch(() => { $('#biblListe').innerHTML = '<p class="leer-text">Die Liste ließ sich nicht laden.</p>'; });
  await p;
}

/* ───────── Menüs ───────── */
function menusAufbauen() {
  document.querySelectorAll<HTMLElement>('[data-symbol]').forEach(el => {
    el.replaceWith(symbol(el.dataset.symbol as SymbolName, Number(el.dataset.groesse || 15)));
  });
  $('#mFarbschema').innerHTML = FARBSCHEMATA.map(f => `<button role="menuitemradio" data-farbschema="${f.id}" aria-checked="false">${esc(f.name)}</button>`).join('');
  $('#mGroesse').innerHTML = GROESSEN.map(g => `<button role="menuitemradio" data-groesse="${g}" aria-checked="false">${g} %</button>`).join('');
  menuAnmelden($('#kDatei'), $('#mDatei'));
  menuAnmelden($('#kMenue'), $('#mMenue'));
  document.querySelectorAll<HTMLElement>('[data-farbschema]').forEach(b => {
    b.onclick = () => { z.einstellungen = { ...z.einstellungen, farbschema: b.dataset.farbschema as Einstellungen['farbschema'] }; einstellungenAnwenden(); };
  });
  document.querySelectorAll<HTMLElement>('[data-groesse]').forEach(b => {
    b.onclick = () => { z.einstellungen = { ...z.einstellungen, groesse: Number(b.dataset.groesse) as Einstellungen['groesse'] }; einstellungenAnwenden(); };
  });
  $('#mBewegung').onclick = () => { z.einstellungen = { ...z.einstellungen, wenigBewegung: !z.einstellungen.wenigBewegung }; einstellungenAnwenden(); };
  $('#mNeu').onclick = () => void neuesProjektDialog();
  $('#mStart').onclick = () => void startbild();
  $('#mHilfe').onclick = () => hilfeUmschalten();
  $('#mUeber').onclick = () => void ueberDialog();
  $('#stCheck').onclick = () => { z.leisteOffen = true; reiterWaehlen('check'); };
}

/* ───────── Tasten ───────── */
function tastenAnmelden() {
  document.addEventListener('keydown', e => {
    if (dialogOffen()) return; // Dialoge regeln ihre Tasten selbst
    if (e.key === 'Escape') { if (alleMenusSchliessen(true)) return; befehle.abbrechen(); flaecheZeichnen(); return; }
    if (e.key === 'F1') { e.preventDefault(); hilfeUmschalten(); return; }
    if (e.altKey && !e.ctrlKey && /^[1-6]$/.test(e.key)) {
      const s = schrittZurZiffer(Number(e.key), vorgehen());
      if (s) { e.preventDefault(); schrittWaehlen(s); }
      return;
    }
    if (e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'n') { e.preventDefault(); void neuesProjektDialog(); return; }
    if (e.ctrlKey && !e.altKey && e.key.toLowerCase() === 's') { e.preventDefault(); meldung('Speichern kommt mit der nächsten Version.'); }
  });
}

/* ───────── Start ───────── */
export async function appStarten(): Promise<void> {
  menusAufbauen();
  schrittleisteAufbauen();
  einstellungenAnwenden();
  tastenAnmelden();
  schrittWaehlen('auftrag');

  z.person = await anmeldename();
  statusZeichnen();

  const meldeDatei = (pfad: string) => meldung(`„${dateiname(pfad)}“ kann diese Version noch nicht öffnen. Das kommt mit der nächsten Version.`);
  void beiDateiVonAussen(meldeDatei);
  const datei = await startDatei();
  if (datei) meldeDatei(datei); else await startbild();
}
