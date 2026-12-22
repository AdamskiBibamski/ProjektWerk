/**
 * PIN und Einstellungen für die Lehrkraft (Konzept 3.2, 5.7, 6.3; Bedienung wie Maßwerks „Einstellungen für die
 * Lehrkraft“): Beim ersten Mal legt die Lehrkraft eine PIN fest. Nach richtiger PIN bleibt der Zugang 15 Minuten offen.
 */
import { LEHR_STANDARD, PRUEFGRUPPEN, pinGueltig, pinHash, type LehrEinstellungen, type Wirksam } from '../core/lehrkraft';
import { VORGEHEN } from '../core/schritte';
import { esc } from '../core/text';
import { isTauri } from '../platform';
import { dialog } from './dialog';
import { symbolHtml } from './symbole';

const OFFEN_MS = 15 * 60 * 1000;
let offenBis = 0;
/** Zugang der Lehrkraft wieder schließen */
export const lehrkraftSperren = (): void => { offenBis = 0; };
export const lehrkraftOffen = (): boolean => Date.now() < offenBis;

/**
 * PIN abfragen (oder beim ersten Mal festlegen). `merken` speichert eine neu festgelegte PIN am PC; `null`: Hier darf
 * keine PIN festgelegt werden (am PC eines Teams), dann erklärt ein Dialog, wie die Lehrkraft weiterkommt.
 * Ergebnis: true, wenn die Lehrkraft sich ausgewiesen hat.
 */
export async function pinFragen(w: Wirksam, zweck: string, merken: ((hash: string) => void) | null): Promise<boolean> {
  if (lehrkraftOffen()) { offenBis = Date.now() + OFFEN_MS; return true; }
  if (!w.e.pinHash) {
    if (w.festgelegt || w.ausDatei.has('pinHash')) {
      await dialog({ titel: 'Keine PIN', abbruch: 'ok', breite: 420, inhalt: '<p>Die Einstellungsdatei der Schul-IT legt alles fest, aber keine PIN. Bitte die Schul-IT, in der Datei einen <span class="mono">pinHash</span> einzutragen.</p>', knoepfe: [{ wert: 'ok', text: 'Verstanden', art: 'primaer' }] });
      return false;
    }
    if (!merken) {
      await dialog({
        titel: 'Das macht eure Lehrkraft', abbruch: 'ok', breite: 460,
        inhalt: `<p>${esc(zweck)} Das geht nur mit der PIN der Lehrkraft, und auf diesem PC ist noch keine eingerichtet.</p>
          <p class="leer-text">Für die Lehrkraft: Gib den Meilenstein an deinem PC in der Klassenübersicht frei. Damit es auch hier geht, trägt die Schul-IT deine PIN in die Einstellungsdatei ein.</p>`,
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
    offenBis = Date.now() + OFFEN_MS;
    return true;
  }
  let fehler = '';
  for (;;) {
    let pin = '';
    const w1 = await dialog({
      titel: 'PIN der Lehrkraft', abbruch: 'nein', breite: 380, fokus: '#pin1',
      inhalt: `<p>${esc(zweck)}</p><div class="pinzeile"><label for="pin1">PIN</label><input id="pin1" type="password" inputmode="numeric" maxlength="8" autocomplete="off"></div>
        <p class="fehlertext" role="alert"${fehler ? '' : ' hidden'}>${esc(fehler)}</p>`,
      knoepfe: [{ wert: 'nein', text: 'Abbrechen' }, { wert: 'ja', text: 'Weiter', art: 'primaer' }],
      pruefen: (_w, d) => { pin = d.querySelector<HTMLInputElement>('#pin1')!.value.trim(); return true; },
    });
    if (w1 !== 'ja') return false;
    if ((await pinHash(pin)) === w.e.pinHash) { offenBis = Date.now() + OFFEN_MS; return true; }
    fehler = 'Die PIN stimmt nicht. Versuche es noch einmal.';
  }
}
let pinNeu = '';

/**
 * Dialog „Einstellungen für die Lehrkraft“. Ergebnis: neue Einstellungen für diesen PC oder null (abgebrochen).
 * Was die Datei der Schul-IT vorgibt, ist gesperrt und so beschriftet.
 */
export async function lehrkraftDialog(w: Wirksam, pc: LehrEinstellungen, aktionen: { pinAendern(): void; ordnerWaehlen(): Promise<string | null>; schluessel(): Promise<void>; gemerkt(): Promise<void> }): Promise<LehrEinstellungen | null> {
  const e = w.e;
  const fest = (k: keyof LehrEinstellungen) => w.festgelegt || w.ausDatei.has(k);
  const aus = (k: keyof LehrEinstellungen) => fest(k) ? ' disabled' : '';
  const notiz = (k: keyof LehrEinstellungen) => fest(k) ? '<span class="festnotiz">festgelegt von der Schul-IT</span>' : '';
  const pruef = PRUEFGRUPPEN.map(g => `<label class="check"><input type="checkbox" data-pruef="${g.id}"${e.pruefungenAus.includes(g.id) ? '' : ' checked'}${aus('pruefungenAus')}><span>${esc(g.name)}</span></label>`).join('');
  const inhalt = `
    ${w.festgelegt ? '<p class="hinweisbox"><span>Die Einstellungsdatei der Schul-IT legt alles fest. Ändern geht nur in der Datei.</span></p>' : w.datei ? '<p class="erklaerung">Einige Einstellungen kommen aus der Einstellungsdatei der Schul-IT und sind hier gesperrt.</p>' : ''}
    <fieldset class="lk-gruppe"><legend>Modus ${notiz('modus')}</legend>
      <label class="wahl"><input type="radio" name="lkModus" value="lernen"${e.modus === 'lernen' ? ' checked' : ''}${aus('modus')}><span><b>Lernmodus</b><small>Hilfen, Methodenerklärungen und Beispiele sind sichtbar.</small></span></label>
      <label class="wahl"><input type="radio" name="lkModus" value="pruefen"${e.modus === 'pruefen' ? ' checked' : ''}${aus('modus')}><span><b>Prüfungsmodus</b><small>Für eine bewertete Projektphase: keine Beispiele, Abgabe-Sperre gilt immer.</small></span></label>
    </fieldset>
    <label class="check"><input type="checkbox" id="lkSperre"${e.abgabeSperre ? ' checked' : ''}${aus('abgabeSperre')}><span>Abgabe-Sperre: PDF und Abgabe erst, wenn der Projektcheck keine Fehler mehr zeigt (gilt auch ohne Vorlage) ${notiz('abgabeSperre')}</span></label>
    <fieldset class="lk-gruppe"><legend>Projektcheck: diese Prüfungen sind an ${notiz('pruefungenAus')}</legend><div class="lk-pruefungen">${pruef}</div></fieldset>
    <div class="raster2">
      <label class="feld"><span>Tauschordner der Klasse ${notiz('tauschordner')}</span>
        <span class="lk-ordner"><input type="text" id="lkOrdner" value="${esc(e.tauschordner)}" placeholder="${isTauri() ? 'zum Beispiel \\\\server\\tausch\\9b' : 'im Browser: alle Testordner'}"${aus('tauschordner')}>${isTauri() && !fest('tauschordner') ? '<button type="button" class="knopf" id="lkOrdnerWahl">Wählen …</button>' : ''}</span></label>
      <label class="feld"><span>Vorgehen bei neuen Projekten ${notiz('vorgehen')}</span>
        <select id="lkVorgehen"${aus('vorgehen')}>${VORGEHEN.map(v => `<option value="${v.id}"${v.id === e.vorgehen ? ' selected' : ''}>${esc(v.name)}</option>`).join('')}</select></label>
    </div>
    <p class="lk-pin"><button type="button" class="knopf still" id="lkSchluessel">${symbolHtml('schloss', 13)}Geschützte Projekte …</button>${isTauri() ? `<button type="button" class="knopf still" id="lkGemerkt">${symbolHtml('ordner', 13)}Gemerkte Ordner …</button>` : ''}${!w.festgelegt && !w.ausDatei.has('pinHash') ? '<button type="button" class="knopf still" id="lkPin">PIN ändern …</button>' : ''}</p>`;
  let neu: LehrEinstellungen | null = null;
  const p = dialog({
    titel: 'Einstellungen für die Lehrkraft', abbruch: 'nein', breite: 620, klasse: 'lehrkraft',
    inhalt, knoepfe: w.festgelegt ? [{ wert: 'nein', text: 'Schließen', art: 'primaer' }] : [{ wert: 'nein', text: 'Abbrechen' }, { wert: 'ja', text: 'Übernehmen', art: 'primaer' }],
    pruefen: (wert, d) => {
      if (wert !== 'ja') return true;
      const q = (s: string) => d.querySelector<HTMLInputElement>(s)!;
      neu = {
        ...LEHR_STANDARD, ...pc,
        modus: (d.querySelector<HTMLInputElement>('input[name="lkModus"]:checked')?.value as LehrEinstellungen['modus']) ?? pc.modus,
        abgabeSperre: q('#lkSperre').checked,
        pruefungenAus: PRUEFGRUPPEN.filter(g => !d.querySelector<HTMLInputElement>(`[data-pruef="${g.id}"]`)!.checked).map(g => g.id),
        tauschordner: q('#lkOrdner').value.trim(),
        vorgehen: (d.querySelector<HTMLSelectElement>('#lkVorgehen')!.value as LehrEinstellungen['vorgehen']),
      };
      return true;
    },
  });
  const d = document.querySelector<HTMLDialogElement>('dialog.lehrkraft')!;
  d.querySelector<HTMLButtonElement>('#lkPin')?.addEventListener('click', () => aktionen.pinAendern());
  d.querySelector<HTMLButtonElement>('#lkSchluessel')?.addEventListener('click', () => void aktionen.schluessel());
  d.querySelector<HTMLButtonElement>('#lkGemerkt')?.addEventListener('click', () => void aktionen.gemerkt());
  d.querySelector<HTMLButtonElement>('#lkOrdnerWahl')?.addEventListener('click', () => void aktionen.ordnerWaehlen().then(o => { if (o) d.querySelector<HTMLInputElement>('#lkOrdner')!.value = o; }));
  const w1 = await p;
  return w1 === 'ja' ? neu : null;
}

/** Neue PIN festlegen (nach der alten) */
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
