/**
 * Lehrkraft-Bereich (Konzept 3.2, 5.7, 6.3; BEDIENSTANDARD der Werk-Familie, Abschnitt 6): ein Fenster hinter der PIN mit
 * den Reitern Unterricht, Vorlagen, Klasse und Rechner. Nur solange es offen ist, ist die Lehrkraft angemeldet; beim
 * Schließen wird wieder gesperrt.
 */
import { PRUEFGRUPPEN, pinGueltig, pinHash, type LehrEinstellungen, type PinStand, type Wirksam } from '../core/lehrkraft';
import { VORGEHEN } from '../core/schritte';
import { esc } from '../core/text';
import { isTauri } from '../platform';
import { dialog } from './dialog';
import { symbolHtml, type SymbolName } from './symbole';

let offen = false;
/** Ist der Lehrkraft-Bereich gerade offen? Dann gilt die PIN schon als eingegeben */
export const lehrkraftOffen = (): boolean => offen;

/**
 * PIN abfragen (oder beim ersten Mal festlegen, wenn weder die Schul-IT noch der Bau der App eine vorgibt). `merken`
 * speichert eine neu festgelegte PIN am PC; `null`: Hier darf keine PIN festgelegt werden (am PC eines Teams), dann
 * erklärt ein Dialog, wie die Lehrkraft weiterkommt. Ergebnis: true, wenn die Lehrkraft sich ausgewiesen hat.
 */
export async function pinFragen(w: Wirksam, pin: PinStand, zweck: string, merken: ((hash: string) => void) | null): Promise<boolean> {
  if (offen) return true;
  if (pin.quelle === 'keine') {
    if (w.festgelegt) {
      await dialog({ titel: 'Keine PIN', abbruch: 'ok', breite: 420, inhalt: '<p>Die Einstellungsdatei der Schul-IT legt alles fest, aber keine PIN. Bitte die Schul-IT, in der Datei einen <span class="mono">pinHash</span> einzutragen.</p>', knoepfe: [{ wert: 'ok', text: 'Verstanden', art: 'primaer' }] });
      return false;
    }
    if (!merken) {
      await dialog({
        titel: 'Das macht eure Lehrkraft', abbruch: 'ok', breite: 460,
        inhalt: `<p>${esc(zweck)} Das geht nur mit der PIN der Lehrkraft, und auf diesem PC ist noch keine eingerichtet.</p>
          <p class="leer-text">Für die Lehrkraft: Gib den Meilenstein an deinem PC in der Klassenübersicht frei (Menü › Lehrkraft-Bereich …). Damit es auch hier geht, trägt die Schul-IT deine PIN in die Einstellungsdatei ein.</p>`,
        knoepfe: [{ wert: 'ok', text: 'Verstanden', art: 'primaer' }],
      });
      return false;
    }
    const w1 = await dialog({
      titel: 'PIN für die Lehrkraft festlegen', abbruch: 'nein', breite: 420, fokus: '#pin1',
      inhalt: `<p>${esc(zweck)} Lege dafür eine PIN mit 4 bis 8 Ziffern fest. Schülerinnen und Schüler kennen sie nicht.</p>
        <div class="pinzeile"><label for="pin1">PIN</label><input id="pin1" type="password" inputmode="numeric" maxlength="8" autocomplete="off">
        <label for="pin2">PIN wiederholen</label><input id="pin2" type="password" inputmode="numeric" maxlength="8" autocomplete="off"></div>
        <p class="fehlertext" id="pinFehler" role="alert" hidden></p>`,
      knoepfe: [{ wert: 'nein', text: 'Abbrechen' }, { wert: 'ja', text: 'PIN festlegen', art: 'primaer' }],
      pruefen: (_w, d) => {
        const a = d.querySelector<HTMLInputElement>('#pin1')!.value.trim(), b = d.querySelector<HTMLInputElement>('#pin2')!.value.trim();
        const f = d.querySelector<HTMLElement>('#pinFehler')!;
        const fehler = !pinGueltig(a) ? 'Die PIN braucht 4 bis 8 Ziffern.' : a !== b ? 'Die beiden Eingaben stimmen nicht überein.' : '';
        f.textContent = fehler; f.hidden = !fehler;
        if (!fehler) pinNeu = a;
        return !fehler;
      },
    });
    if (w1 !== 'ja') return false;
    merken(await pinHash(pinNeu)); pinNeu = '';
    return true;
  }
  let fehler = '';
  for (;;) {
    let eingabe = '';
    const w1 = await dialog({
      titel: 'PIN der Lehrkraft', abbruch: 'nein', breite: 380, fokus: '#pin1',
      inhalt: `<p>${esc(zweck)}</p><div class="pinzeile"><label for="pin1">PIN</label><input id="pin1" type="password" inputmode="numeric" maxlength="8" autocomplete="off"></div>
        <p class="fehlertext" role="alert"${fehler ? '' : ' hidden'}>${esc(fehler)}</p>`,
      knoepfe: [{ wert: 'nein', text: 'Abbrechen' }, { wert: 'ja', text: 'Weiter', art: 'primaer' }],
      pruefen: (_w, d) => { eingabe = d.querySelector<HTMLInputElement>('#pin1')!.value.trim(); return true; },
    });
    if (w1 !== 'ja') return false;
    if ((await pinHash(eingabe)) === pin.hash) return true;
    fehler = 'Die PIN stimmt nicht. Versuche es noch einmal.';
  }
}
let pinNeu = '';

export interface BereichAktionen {
  /** Stand nach jeder Änderung neu holen (Datei der Schul-IT, dieser PC, geltende PIN) */
  stand(): { w: Wirksam; pin: PinStand };
  /** Einstellung an diesem PC ändern; gilt sofort */
  setzen(teil: Partial<LehrEinstellungen>): void;
  pinAendern(): Promise<boolean>;
  ordnerWaehlen(): Promise<string | null>;
  schluessel(): Promise<void>;
  gemerkt(): Promise<void>;
  laufwerk(): Promise<void>;
  vorlagen(): Promise<void>;
  klasse(): Promise<void>;
}

const REITER = [['unterricht', 'Unterricht'], ['vorlagen', 'Vorlagen'], ['klasse', 'Klasse'], ['rechner', 'Rechner']] as const;

/**
 * Fenster „Lehrkraft-Bereich“ (vorher PIN fragen). Änderungen gelten sofort. Was die Datei der Schul-IT vorgibt, ist
 * gesperrt und so beschriftet. Größere Werkzeuge gehen als eigenes Fenster darüber auf.
 */
export async function lehrkraftBereich(a: BereichAktionen): Promise<void> {
  const { w } = a.stand(); const e = w.e;
  const fest = (k: keyof LehrEinstellungen) => w.festgelegt || w.ausDatei.has(k);
  const aus = (k: keyof LehrEinstellungen) => fest(k) ? ' disabled' : '';
  const notiz = (k: keyof LehrEinstellungen) => fest(k) ? '<span class="festnotiz">von der Schul-IT festgelegt</span>' : '';
  const werkzeug = (id: string, sym: SymbolName, name: string, text: string) =>
    `<div class="lk-werkzeug"><p>${text}</p><button type="button" class="knopf" id="${id}">${symbolHtml(sym, 15)}${esc(name)}</button></div>`;
  const datei = w.festgelegt ? '<p class="hinweisbox"><span>Die Einstellungsdatei der Schul-IT legt alles fest. Ändern geht nur in der Datei.</span></p>'
    : w.datei ? '<p class="erklaerung">Einige Einstellungen kommen aus der Einstellungsdatei der Schul-IT und sind hier gesperrt.</p>' : '';
  const inhalt: Record<(typeof REITER)[number][0], string> = {
    unterricht: `${datei}
      <fieldset class="lk-gruppe"><legend>Modus ${notiz('modus')}</legend>
        <label class="wahl"><input type="radio" name="lkModus" value="lernen"${e.modus === 'lernen' ? ' checked' : ''}${aus('modus')}><span><b>Lernmodus</b><small>Hilfen, Methodenerklärungen und Beispiele sind sichtbar.</small></span></label>
        <label class="wahl"><input type="radio" name="lkModus" value="pruefen"${e.modus === 'pruefen' ? ' checked' : ''}${aus('modus')}><span><b>Prüfungsmodus</b><small>Für eine bewertete Projektphase: keine Beispiele, Abgabe-Sperre gilt immer.</small></span></label>
      </fieldset>
      <label class="check"><input type="checkbox" id="lkSperre"${e.abgabeSperre ? ' checked' : ''}${aus('abgabeSperre')}><span>Abgabe-Sperre: PDF und Abgabe erst, wenn der Projektcheck keine Fehler mehr zeigt (gilt auch ohne Vorlage) ${notiz('abgabeSperre')}</span></label>
      <label class="feld lk-schmal"><span>Vorgehen bei neuen Projekten ${notiz('vorgehen')}</span>
        <select id="lkVorgehen"${aus('vorgehen')}>${VORGEHEN.map(v => `<option value="${v.id}"${v.id === e.vorgehen ? ' selected' : ''}>${esc(v.name)}</option>`).join('')}</select></label>
      <fieldset class="lk-gruppe"><legend>Projektcheck: diese Prüfungen sind an ${notiz('pruefungenAus')}</legend><div class="lk-pruefungen">${PRUEFGRUPPEN.map(g =>
        `<label class="check"><input type="checkbox" data-pruef="${g.id}"${e.pruefungenAus.includes(g.id) ? '' : ' checked'}${aus('pruefungenAus')}><span>${esc(g.name)}</span></label>`).join('')}</div></fieldset>`,
    vorlagen: werkzeug('lkVorlagen', 'vorlage', 'Vorlagen-Editor öffnen …', 'Mit einer Vorlage gibst du Thema, Phasen, Meilensteine, Anforderungen und Pflichtkapitel vor. Gespeichert wird sie als Datei (<span class="mono">.pwvorlage</span>), am besten im Tauschordner der Klasse. Teams starten sie über Datei › Projektvorlage starten.'),
    klasse: werkzeug('lkKlasse', 'klasse', 'Klassenübersicht öffnen …', 'Alle Teams mit ihren Meilensteinen auf einen Blick. Dort gibst du Meilensteine frei, schreibst Rückmeldungen und füllst das Bewertungsraster aus (Export als CSV und PDF).'),
    rechner: `<label class="feld"><span>Tauschordner der Klasse ${notiz('tauschordner')}</span>
        <span class="lk-ordner"><input type="text" id="lkOrdner" value="${esc(e.tauschordner)}" placeholder="${isTauri() ? 'zum Beispiel \\\\server\\tausch\\9b' : 'im Browser: alle Testordner'}"${aus('tauschordner')}>${isTauri() && !fest('tauschordner') ? '<button type="button" class="knopf" id="lkOrdnerWahl">Wählen …</button>' : ''}</span></label>
      ${werkzeug('lkLaufwerk', 'ordner', 'Laufwerk testen …', 'Prüft, ob Lesen und Schreiben im Tauschordner klappt und ob sich zwei PCs sehen.')}
      ${werkzeug('lkSchluessel', 'schloss', 'Geschützte Projekte …', 'Dein Schlüssel für Projekte, die ein Team mit einem Passwort geschützt hat.')}
      ${isTauri() ? werkzeug('lkGemerkt', 'oeffnen', 'Gemerkte Ordner …', 'Ordner, die ProjektWerk auch nach einem Neustart lesen und schreiben darf.') : ''}
      <div id="lkPinTeil"></div>`,
  };
  const p = dialog({
    titel: 'Lehrkraft-Bereich', abbruch: 'zu', breite: 660, klasse: 'lehrkraft', fokus: '[role="tab"]',
    inhalt: `<div class="teilreiter" role="tablist" aria-label="Lehrkraft-Bereich">${REITER.map(([id, name], i) =>
        `<button type="button" class="teil${i ? '' : ' aktiv'}" role="tab" id="lkR-${id}" data-reiter="${id}" aria-controls="lkT-${id}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${name}</button>`).join('')}</div>
      <div id="lkPinHinweis"></div>
      ${REITER.map(([id], i) => `<div class="lk-teil" role="tabpanel" id="lkT-${id}" aria-labelledby="lkR-${id}"${i ? ' hidden' : ''}>${inhalt[id]}</div>`).join('')}`,
    knoepfe: [{ wert: 'zu', text: 'Schließen' }],
  });
  offen = true;
  const d = document.querySelector<HTMLDialogElement>('dialog.lehrkraft')!;
  const q = <T extends HTMLElement = HTMLInputElement>(s: string) => d.querySelector<T>(s);
  const klick = (id: string, fn: () => unknown) => q<HTMLButtonElement>('#' + id)?.addEventListener('click', () => void fn());

  const reiter = [...d.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const zeigen = (b: HTMLButtonElement) => {
    for (const r of reiter) {
      const an = r === b;
      r.classList.toggle('aktiv', an); r.setAttribute('aria-selected', String(an)); r.tabIndex = an ? 0 : -1;
      q<HTMLElement>('#lkT-' + r.dataset.reiter)!.hidden = !an;
    }
    b.focus();
  };
  for (const b of reiter) b.onclick = () => zeigen(b);
  q<HTMLElement>('[role="tablist"]')!.onkeydown = ev => {
    const i = reiter.indexOf(document.activeElement as HTMLButtonElement);
    const n = ({ ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: reiter.length - 1 } as Record<string, number>)[ev.key];
    if (n === undefined) return;
    ev.preventDefault(); zeigen(reiter[(n + reiter.length) % reiter.length]);
  };

  /** Hinweis zur Standard-PIN über jedem Reiter, dazu die Zeile unter „Rechner“ */
  const pinZeigen = () => {
    const quelle = a.stand().pin.quelle;
    q<HTMLElement>('#lkPinHinweis')!.innerHTML = quelle !== 'standard' ? '' :
      '<div class="hinweisbox lk-standardpin"><span>Auf diesem Rechner gilt noch die Standard-PIN. Lege eine eigene PIN fest, damit nur du den Lehrkraft-Bereich öffnen kannst.</span><button type="button" class="knopf" data-pin>PIN ändern …</button></div>';
    q<HTMLElement>('#lkPinTeil')!.innerHTML = quelle === 'schulit' ? '<p class="erklaerung">Die PIN ist von der Schul-IT festgelegt. Ändern geht nur in der Einstellungsdatei.</p>'
      : `<div class="lk-werkzeug"><p>Die PIN gilt für diesen PC.</p><button type="button" class="knopf" data-pin>${symbolHtml('schloss', 15)}PIN ändern …</button></div>`;
    d.querySelectorAll<HTMLButtonElement>('[data-pin]').forEach(b => { b.onclick = () => void a.pinAendern().then(neu => { if (neu) { pinZeigen(); d.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus(); } }); });
  };
  pinZeigen();

  d.querySelectorAll<HTMLInputElement>('input[name="lkModus"]').forEach(r => { r.onchange = () => a.setzen({ modus: r.value as LehrEinstellungen['modus'] }); });
  q('#lkSperre')!.onchange = () => a.setzen({ abgabeSperre: q('#lkSperre')!.checked });
  d.querySelectorAll<HTMLInputElement>('[data-pruef]').forEach(c => { c.onchange = () => a.setzen({ pruefungenAus: PRUEFGRUPPEN.filter(g => !q(`[data-pruef="${g.id}"]`)!.checked).map(g => g.id) }); });
  q<HTMLSelectElement>('#lkVorgehen')!.onchange = () => a.setzen({ vorgehen: q<HTMLSelectElement>('#lkVorgehen')!.value as LehrEinstellungen['vorgehen'] });
  const ordner = q('#lkOrdner')!; let ordnerAlt = ordner.value.trim();
  const ordnerSetzen = () => { const o = ordner.value.trim(); if (o === ordnerAlt || ordner.disabled) return; ordnerAlt = o; a.setzen({ tauschordner: o }); };
  ordner.onchange = ordnerSetzen;
  klick('lkOrdnerWahl', async () => { const o = await a.ordnerWaehlen(); if (o) { ordner.value = o; ordnerSetzen(); } });
  klick('lkVorlagen', a.vorlagen); klick('lkKlasse', a.klasse); klick('lkLaufwerk', a.laufwerk);
  klick('lkSchluessel', a.schluessel); klick('lkGemerkt', a.gemerkt);
  try { await p; } finally { ordnerSetzen(); offen = false; }
}

/** Neue PIN festlegen (nur im geöffneten Lehrkraft-Bereich) */
export async function pinAendern(merken: (hash: string) => void): Promise<boolean> {
  let pin = '';
  const w1 = await dialog({
    titel: 'Neue PIN', abbruch: 'nein', breite: 420, fokus: '#pin1',
    inhalt: `<div class="pinzeile"><label for="pin1">Neue PIN</label><input id="pin1" type="password" inputmode="numeric" maxlength="8" autocomplete="off">
      <label for="pin2">Wiederholen</label><input id="pin2" type="password" inputmode="numeric" maxlength="8" autocomplete="off"></div>
      <p class="fehlertext" id="pinFehler" role="alert" hidden></p>`,
    knoepfe: [{ wert: 'nein', text: 'Abbrechen' }, { wert: 'ja', text: 'PIN ändern', art: 'primaer' }],
    pruefen: (_w, d) => {
      const a = d.querySelector<HTMLInputElement>('#pin1')!.value.trim(), b = d.querySelector<HTMLInputElement>('#pin2')!.value.trim();
      const f = d.querySelector<HTMLElement>('#pinFehler')!;
      const fehler = !pinGueltig(a) ? 'Die PIN braucht 4 bis 8 Ziffern.' : a !== b ? 'Die beiden Eingaben stimmen nicht überein.' : '';
      f.textContent = fehler; f.hidden = !fehler; pin = a;
      return !fehler;
    },
  });
  if (w1 !== 'ja') return false;
  merken(await pinHash(pin));
  return true;
}
