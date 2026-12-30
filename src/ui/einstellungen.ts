/**
 * Fenster „Einstellungen“ (BEDIENSTANDARD der Werk-Familie): Farbschema, Größe der Oberfläche, Bewegung. Jede Auswahl
 * wirkt sofort, deshalb gibt es unten nur „Schließen“.
 */
import { FARBSCHEMATA, GROESSEN, type Einstellungen } from '../core/einstellungen';
import { esc } from '../core/text';
import { dialog } from './dialog';

const reihe = (id: string, name: string, liste: readonly (readonly [string | number, string])[], gewaehlt: string | number) =>
  `<div class="feld"><span id="${id}Name">${esc(name)}</span><div class="segment" role="radiogroup" id="${id}" aria-labelledby="${id}Name">${liste.map(([w, t]) =>
    `<button type="button" class="seg" role="radio" data-wert="${w}" aria-checked="${w === gewaehlt}" tabindex="${w === gewaehlt ? 0 : -1}">${esc(t)}</button>`).join('')}</div></div>`;

/** Knopfreihe mit einer Auswahl: Klick oder Pfeiltasten wählen */
function reiheAnbinden(el: HTMLElement, waehlen: (wert: string) => void) {
  const knoepfe = [...el.querySelectorAll<HTMLButtonElement>('[role="radio"]')];
  const nimm = (b: HTMLButtonElement) => {
    for (const x of knoepfe) { x.setAttribute('aria-checked', String(x === b)); x.tabIndex = x === b ? 0 : -1; }
    b.focus(); waehlen(b.dataset.wert!);
  };
  for (const b of knoepfe) b.onclick = () => nimm(b);
  el.onkeydown = e => {
    const i = knoepfe.indexOf(document.activeElement as HTMLButtonElement); if (i < 0) return;
    const n = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? i - 1 : null;
    if (n === null) return;
    e.preventDefault(); nimm(knoepfe[(n + knoepfe.length) % knoepfe.length]);
  };
}

export async function einstellungenDialog(e: Einstellungen, setzen: (teil: Partial<Einstellungen>) => void): Promise<void> {
  const p = dialog({
    titel: 'Einstellungen', abbruch: 'zu', breite: 560, klasse: 'einstellungen', fokus: '[role="radio"][tabindex="0"]',
    inhalt: `<section class="dlg-abschnitt"><h3>Darstellung</h3>
      ${reihe('esFarbe', 'Farbschema', FARBSCHEMATA.map(f => [f.id, f.name] as const), e.farbschema)}
      ${reihe('esGroesse', 'Größe der Oberfläche', GROESSEN.map(g => [g, `${g} %`] as const), e.groesse)}
      <button type="button" class="schalter" role="switch" id="esBewegung" aria-checked="${e.wenigBewegung}"><i aria-hidden="true"></i><span>Bewegung reduzieren</span></button>
    </section>`,
    knoepfe: [{ wert: 'zu', text: 'Schließen' }],
  });
  const d = document.querySelector<HTMLDialogElement>('dialog.einstellungen')!;
  reiheAnbinden(d.querySelector<HTMLElement>('#esFarbe')!, w => setzen({ farbschema: w as Einstellungen['farbschema'] }));
  reiheAnbinden(d.querySelector<HTMLElement>('#esGroesse')!, w => setzen({ groesse: Number(w) as Einstellungen['groesse'] }));
  const b = d.querySelector<HTMLButtonElement>('#esBewegung')!;
  b.onclick = () => { const an = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(an)); setzen({ wenigBewegung: an }); };
  await p;
}
