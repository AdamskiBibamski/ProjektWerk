/**
 * Rückfrage bei einem Konflikt im Team (Konzept 1.3): „Tim hat dieses Arbeitspaket vor 2 Minuten geändert. Seine
 * Fassung übernehmen oder deine behalten?“ Zu sehen sind nur die Felder, die beide verschieden geändert haben; alles
 * andere ist schon zusammengeführt. Nie wird stillschweigend überschrieben; „Später“ lässt beide Fassungen stehen.
 */
import { dateiName, feldName, wertGanz, type Konflikt } from '../core/abgleich';
import type { Projekt } from '../core/modell';
import { esc } from '../core/text';
import { dialog } from './dialog';

export type Antwort = 'mein' | 'ihr' | 'spaeter';

/** „vor 2 Minuten“, „um 10:32“, „am 03.02.“ */
export function wannLesbar(iso: string, jetzt = new Date()): string {
  const d = new Date(iso); if (isNaN(+d)) return '';
  const min = Math.round((+jetzt - +d) / 60000);
  if (min < 1) return 'gerade eben';
  if (min < 60) return `vor ${min} ${min === 1 ? 'Minute' : 'Minuten'}`;
  const uhr = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  if (d.toDateString() === jetzt.toDateString()) return `um ${uhr}`;
  return `am ${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}. um ${uhr}`;
}

export async function konfliktFragen(k: Konflikt, p: Projekt, name: string, nr: number, von: number): Promise<Antwort> {
  const was = dateiName(k.datei, p); const wann = wannLesbar(k.wann);
  const kopf = von > 1 ? `<p class="leer-text klein">Rückfrage ${nr} von ${von}</p>` : '';
  const inhalt = k.geloescht === 'ihr'
    ? `${kopf}<p><b>${esc(name)}</b> hat <b>${esc(was)}</b> ${esc(wann)} gelöscht. Du hast es inzwischen geändert.</p><p>Willst du es behalten oder auch löschen?</p>`
    : k.geloescht === 'mein'
      ? `${kopf}<p>Du hast <b>${esc(was)}</b> gelöscht. <b>${esc(name)}</b> hat es ${esc(wann)} noch geändert.</p><p>Soll es gelöscht bleiben oder mit ${esc(name)}s Änderungen zurückkommen?</p>`
      : `${kopf}<p><b>${esc(name)}</b> hat <b>${esc(was)}</b> ${esc(wann)} geändert, du auch. Diese Felder habt ihr verschieden geändert:</p>
        <table class="tabelle konflikt"><thead><tr><th>Feld</th><th>Deine Fassung</th><th>${esc(name)}s Fassung</th></tr></thead>
        <tbody>${k.unterschiede.map(u => `<tr><td class="text feld">${esc(feldName(u.pfad))}</td><td class="text">${esc(wertGanz(u.mein))}</td><td class="text">${esc(wertGanz(u.ihr))}</td></tr>`).join('')}</tbody></table>
        <p class="leer-text klein">Alles andere ist schon zusammengeführt. Wollt ihr aus beiden Fassungen etwas behalten, kopiere deine zuerst und füge sie danach wieder ein.</p>
        <p class="zeilenknoepfe"><button type="button" class="knopf klein" id="kfKopieren">Meine Fassung kopieren</button><span class="leer-text klein" id="kfKopiert" role="status"></span></p>`;
  const knoepfe = k.geloescht === 'ihr'
    ? [{ wert: 'spaeter', text: 'Später' }, { wert: 'ihr', text: 'Auch löschen' }, { wert: 'mein', text: 'Behalten', art: 'primaer' as const }]
    : k.geloescht === 'mein'
      ? [{ wert: 'spaeter', text: 'Später' }, { wert: 'ihr', text: 'Zurückholen' }, { wert: 'mein', text: 'Gelöscht lassen', art: 'primaer' as const }]
      : [{ wert: 'spaeter', text: 'Später' }, { wert: 'ihr', text: `${name}s Fassung` }, { wert: 'mein', text: 'Meine behalten', art: 'primaer' as const }];
  const offen = dialog({ titel: 'Zwei Fassungen', inhalt, abbruch: 'spaeter', breite: 720, knoepfe, klasse: 'konflikt-dlg' });
  const d = document.querySelector<HTMLDialogElement>('dialog.konflikt-dlg')!;
  const kopieren = d.querySelector<HTMLButtonElement>('#kfKopieren');
  if (kopieren) kopieren.onclick = async () => {
    const text = k.unterschiede.length === 1 ? wertGanz(k.unterschiede[0].mein) : k.unterschiede.map(u => `${feldName(u.pfad)}:\n${wertGanz(u.mein)}`).join('\n\n');
    const status = d.querySelector<HTMLElement>('#kfKopiert')!;
    try { await navigator.clipboard.writeText(text); status.textContent = 'Kopiert. Einfügen mit Strg+V.'; }
    catch { status.textContent = 'Kopieren geht hier nicht. Markiere den Text oben und drücke Strg+C.'; }
  };
  const w = await offen;
  return w as Antwort;
}
