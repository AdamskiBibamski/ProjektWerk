/**
 * Dialoge zum Passwortschutz (Etappe 6): Passwort beim Öffnen, Schutz einschalten, Passwort ändern, Schutz ausschalten,
 * Schlüssel der Lehrkraft anlegen und öffnen. Die Prüfung selbst (PBKDF2, dauert einen Moment) macht der Aufrufer;
 * die Dialoge kommen mit einer Fehlermeldung wieder, wenn sie nicht klappt.
 */
import { LEHR_PASSWORT_MIN, PASSWORT_MIN, passwortHinweis } from '../core/schutz';
import { esc } from '../core/text';
import { programmNamen } from '../core/werkdateien';
import { dialog } from './dialog';
import { symbolHtml } from './symbole';

const fehlerZeile = (f: string) => `<p class="fehlertext" id="swFehler" role="alert"${f ? '' : ' hidden'}>${esc(f)}</p>`;
const feld = (id: string, text: string, auto = 'off') => `<label class="feld"><span>${text}</span><input id="${id}" type="password" autocomplete="${auto}" maxlength="200"></label>`;
const wert = (d: HTMLElement, id: string) => d.querySelector<HTMLInputElement>('#' + id)?.value ?? '';
/** Wer das Projekt immer öffnen kann: „Schlüssel ab12“ oder „Frau Berg (ab12), Notfall (cd34)“ */
export type LehrAnzeige = readonly { name: string; fp: string }[];
export const lehrText = (lehr: LehrAnzeige): string =>
  lehr.map(l => l.name ? `${esc(l.name)} (<span class="mono">${esc(l.fp)}</span>)` : `Schlüssel <span class="mono">${esc(l.fp)}</span>`).join(', ');
const zeigeFehler = (d: HTMLElement, f: string) => { const e = d.querySelector<HTMLElement>('#swFehler')!; e.textContent = f; e.hidden = !f; return !f; };

/** Hinweis unter einem neuen Passwort, live */
function hinweisAnbinden(id: string, ziel: string): void {
  const i = document.querySelector<HTMLInputElement>('#' + id); const h = document.querySelector<HTMLElement>('#' + ziel);
  if (i && h) i.addEventListener('input', () => { h.textContent = i.value ? passwortHinweis(i.value) : ''; });
}

/** Geschütztes Projekt öffnen: Passwort oder als Lehrkraft. Ergebnis: Eingabe oder null (abgebrochen) */
export async function passwortFragen(name: string, fehler: string, lehrkraft: boolean): Promise<{ art: 'passwort'; passwort: string } | { art: 'lehrkraft' } | null> {
  let pw = '';
  const w = await dialog({
    titel: 'Geschütztes Projekt', abbruch: 'nein', breite: 440, fokus: '#swPw',
    inhalt: `<p class="sw-kopf">${symbolHtml('schloss', 17)}<span><b>${esc(name)}</b> ist mit einem Passwort geschützt. Gib das Passwort eures Teams ein.</span></p>
      ${feld('swPw', 'Passwort', 'current-password')}${fehlerZeile(fehler)}
      <p class="leer-text klein">Passwort vergessen? Eure Lehrkraft kann das Projekt öffnen und ein neues Passwort setzen.</p>`,
    knoepfe: [...(lehrkraft ? [{ wert: 'lehrkraft', text: 'Als Lehrkraft öffnen …' }] : []), { wert: 'nein', text: 'Abbrechen' }, { wert: 'ja', text: 'Öffnen', art: 'primaer' as const }],
    pruefen: (w1, d) => { if (w1 !== 'ja') return true; pw = wert(d, 'swPw'); return zeigeFehler(d, pw ? '' : 'Gib das Passwort ein.'); },
  });
  if (w === 'lehrkraft') return { art: 'lehrkraft' };
  return w === 'ja' ? { art: 'passwort', passwort: pw } : null;
}

/** Schutz einschalten: neues Passwort zweimal; zeigt, dass die Lehrkraft immer öffnen kann */
export async function schutzEinschaltenDialog(lehr: LehrAnzeige, fehler = ''): Promise<string | null> {
  let pw = '';
  const p = dialog({
    titel: 'Projekt mit Passwort schützen', abbruch: 'nein', breite: 500, fokus: '#swNeu1',
    inhalt: `<p>Dann kann nur öffnen, wer das Passwort kennt. Alle Dateien im Projektordner werden verschlüsselt, auch Fotos und Dateien aus ${programmNamen('und')}.</p>
      <div class="raster2">${feld('swNeu1', 'Neues Passwort', 'new-password')}${feld('swNeu2', 'Wiederholen', 'new-password')}</div>
      <p class="leer-text klein" id="swHinweis"></p>${fehlerZeile(fehler)}
      <ul class="sw-liste">
        <li>Sagt das Passwort allen im Team. Jede und jeder gibt es beim Öffnen einmal ein.</li>
        <li>${symbolHtml('schloss', 13)} Eure <b>Lehrkraft kann das Projekt immer öffnen</b> (${lehrText(lehr)}) und ein vergessenes Passwort zurücksetzen.</li>
        <li>Das Passwort schützt vor Lesen und unbemerktem Ändern, nicht vor Löschen. Dafür sorgen die Rechte im Tauschordner.</li>
      </ul>`,
    knoepfe: [{ wert: 'nein', text: 'Abbrechen' }, { wert: 'ja', text: 'Schützen', art: 'primaer' }],
    pruefen: (w1, d) => {
      if (w1 !== 'ja') return true;
      const a = wert(d, 'swNeu1'), b = wert(d, 'swNeu2');
      pw = a;
      return zeigeFehler(d, a.length < PASSWORT_MIN ? `Das Passwort braucht mindestens ${PASSWORT_MIN} Zeichen.` : a !== b ? 'Die beiden Eingaben stimmen nicht überein.' : '');
    },
  });
  hinweisAnbinden('swNeu1', 'swHinweis');
  return (await p) === 'ja' ? pw : null;
}

/**
 * Geschütztes Projekt: Passwort ändern oder Schutz ausschalten. `alteNoetig`: bisheriges Passwort abfragen (nicht,
 * wenn die Lehrkraft geöffnet hat). Ergebnis: Wahl mit Eingaben oder null.
 */
export async function schutzAendernDialog(alteNoetig: boolean, lehr: LehrAnzeige, fehler = ''): Promise<{ art: 'aendern'; alt: string; neu: string } | { art: 'aus'; alt: string } | null> {
  let r: { art: 'aendern'; alt: string; neu: string } | { art: 'aus'; alt: string } | null = null;
  const p = dialog({
    titel: 'Passwortschutz', abbruch: 'nein', breite: 500, fokus: alteNoetig ? '#swAlt' : '#swNeu1', klasse: 'sw-aendern',
    inhalt: `<p class="sw-kopf">${symbolHtml('schloss', 17)}<span>Dieses Projekt ist mit einem Passwort geschützt. Die Lehrkraft kann es immer öffnen (${lehrText(lehr)}).</span></p>
      ${alteNoetig ? feld('swAlt', 'Bisheriges Passwort', 'current-password') : '<p class="hinweisbox"><span>Als Lehrkraft geöffnet: Du kannst ein neues Passwort setzen, ohne das alte zu kennen.</span></p>'}
      <div class="raster2">${feld('swNeu1', 'Neues Passwort', 'new-password')}${feld('swNeu2', 'Wiederholen', 'new-password')}</div>
      <p class="leer-text klein" id="swHinweis"></p>${fehlerZeile(fehler)}`,
    knoepfe: [{ wert: 'aus', text: 'Schutz ausschalten', art: 'gefahr' }, { wert: 'nein', text: 'Abbrechen' }, { wert: 'aendern', text: 'Passwort ändern', art: 'primaer' }],
    pruefen: (w1, d) => {
      if (w1 === 'nein') return true;
      const alt = wert(d, 'swAlt');
      if (alteNoetig && !alt) return zeigeFehler(d, 'Gib zuerst das bisherige Passwort ein.');
      if (w1 === 'aus') { r = { art: 'aus', alt }; return true; }
      const a = wert(d, 'swNeu1'), b = wert(d, 'swNeu2');
      r = { art: 'aendern', alt, neu: a };
      return zeigeFehler(d, a.length < PASSWORT_MIN ? `Das neue Passwort braucht mindestens ${PASSWORT_MIN} Zeichen.` : a !== b ? 'Die beiden Eingaben stimmen nicht überein.' : '');
    },
  });
  hinweisAnbinden('swNeu1', 'swHinweis');
  const w = await p;
  return w === 'nein' ? null : r;
}

/** Ohne Schlüssel der Lehrkraft gibt es keinen Schutz: erklären, was zu tun ist */
export async function keinLehrSchluessel(): Promise<void> {
  await dialog({
    titel: 'Noch kein Schlüssel der Lehrkraft', abbruch: 'ok', breite: 480,
    inhalt: `<p>Ein Passwort geht erst, wenn eure Lehrkraft einen Schlüssel eingerichtet hat. So kann sie geschützte Projekte immer öffnen, auch wenn ihr das Passwort vergesst.</p>
      <p class="leer-text klein">Lehrkraft: Menü › Lehrkraft-Bereich › Rechner › Geschützte Projekte › Schlüssel anlegen. Er liegt dann als <span class="mono">projektwerk-lehrkraft.json</span> im Tauschordner der Klasse.</p>`,
    knoepfe: [{ wert: 'ok', text: 'Verstanden', art: 'primaer' }],
  });
}

/** Schlüssel-Passwort der Lehrkraft (zum Öffnen geschützter Projekte) */
export async function lehrPasswortFragen(fp: string, fehler: string): Promise<string | null> {
  let pw = '';
  const w = await dialog({
    titel: 'Schlüssel der Lehrkraft', abbruch: 'nein', breite: 440, fokus: '#swLk',
    inhalt: `<p>Geschützte Projekte öffnest du mit deinem Schlüssel <span class="mono">${esc(fp)}</span>. Gib dein Schlüssel-Passwort ein. Aus dem Lehrkraft-Bereich heraus bleibt er offen, bis du den Bereich schließt.</p>
      ${feld('swLk', 'Schlüssel-Passwort', 'current-password')}${fehlerZeile(fehler)}`,
    knoepfe: [{ wert: 'nein', text: 'Abbrechen' }, { wert: 'ja', text: 'Öffnen', art: 'primaer' }],
    pruefen: (w1, d) => { if (w1 !== 'ja') return true; pw = wert(d, 'swLk'); return zeigeFehler(d, pw ? '' : 'Gib das Schlüssel-Passwort ein.'); },
  });
  return w === 'ja' ? pw : null;
}

/** Neuen Schlüssel der Lehrkraft anlegen: Schlüssel-Passwort zweimal */
export async function lehrSchluesselNeuDialog(ersetzt: string): Promise<string | null> {
  let pw = '';
  const p = dialog({
    titel: 'Schlüssel für geschützte Projekte anlegen', abbruch: 'nein', breite: 520, fokus: '#swNeu1',
    inhalt: `<p>Mit diesem Schlüssel öffnest du jedes Projekt, das ein Team mit einem Passwort schützt. Er wird als <span class="mono">projektwerk-lehrkraft.json</span> im Tauschordner der Klasse gespeichert: der öffentliche Teil offen, der private Teil mit deinem Schlüssel-Passwort verschlüsselt.</p>
      ${ersetzt ? `<p class="hinweisbox"><span>Es gibt schon einen Schlüssel (<span class="mono">${esc(ersetzt)}</span>). Projekte, die damit geschützt sind, öffnest du nur mit der alten Datei. Bewahre sie auf.</span></p>` : ''}
      <div class="raster2">${feld('swNeu1', `Schlüssel-Passwort (mindestens ${LEHR_PASSWORT_MIN} Zeichen)`, 'new-password')}${feld('swNeu2', 'Wiederholen', 'new-password')}</div>
      <p class="leer-text klein" id="swHinweis"></p>${fehlerZeile('')}
      <p class="leer-text klein">Ohne Datei und Passwort kommt niemand mehr an geschützte Projekte, auch du nicht. Lege eine Kopie der Datei zum Beispiel auf einen USB-Stick.</p>`,
    knoepfe: [{ wert: 'nein', text: 'Abbrechen' }, { wert: 'ja', text: 'Anlegen', art: 'primaer' }],
    pruefen: (w1, d) => {
      if (w1 !== 'ja') return true;
      const a = wert(d, 'swNeu1'), b = wert(d, 'swNeu2'); pw = a;
      return zeigeFehler(d, a.length < LEHR_PASSWORT_MIN ? `Das Schlüssel-Passwort braucht mindestens ${LEHR_PASSWORT_MIN} Zeichen.` : a !== b ? 'Die beiden Eingaben stimmen nicht überein.' : '');
    },
  });
  hinweisAnbinden('swNeu1', 'swHinweis');
  return (await p) === 'ja' ? pw : null;
}
