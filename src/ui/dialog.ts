/**
 * Dialoge und Rückfragen (Designsystem 8.3): eigener Dialog statt confirm()/alert(), Promise als Ergebnis,
 * Abbrechen links, Hauptaktion rechts, gefährliche Aktion nie vorausgewählt, Fokus danach zurück.
 */
import { systemDialogOffen } from '../systemdialog';
import { esc } from '../core/text';

export interface DialogOptionen {
  titel: string;
  /** Inhalt als HTML (vorher maskiert!) */
  inhalt: string;
  /** Knöpfe im Fuß von links nach rechts; der letzte mit `art: 'primaer'` ist die Hauptaktion */
  knoepfe: { wert: string; text: string; art?: 'primaer' | 'gefahr' | 'standard' }[];
  /** Wert, den Esc liefert */
  abbruch: string;
  /** Element, das den Fokus bekommt (Selektor im Dialog); sonst die Hauptaktion bzw. bei Gefahr „Abbrechen“ */
  fokus?: string;
  breite?: number;
  /** Wird vor dem Schließen mit dem Wert gerufen; false hält den Dialog offen (z. B. bei ungültiger Eingabe) */
  pruefen?: (wert: string, d: HTMLDialogElement) => boolean;
  klasse?: string;
  /** Eingaben schützen: Sind Textfelder ausgefüllt, fragen Esc und „Abbrechen“ erst nach */
  schuetzen?: boolean;
}

/** Offener Dialog: alle anderen Eingaben ruhen, solange er offen ist */
/** eigener Dialog oder Dialog von Windows offen */
export const dialogOffen = (): boolean => systemDialogOffen() || !!document.querySelector('dialog[open]');

export function dialog(o: DialogOptionen): Promise<string> {
  return new Promise(res => {
    const vorher = document.activeElement as HTMLElement | null;
    const d = document.createElement('dialog');
    d.className = 'dlg' + (o.klasse ? ' ' + o.klasse : '');
    if (o.breite) d.style.width = o.breite + 'px';
    const titelId = 'dlg-' + Math.random().toString(36).slice(2);
    d.setAttribute('aria-labelledby', titelId);
    d.innerHTML = `<header><h2 id="${titelId}">${esc(o.titel)}</h2></header><div class="dlg-inhalt">${o.inhalt}</div>`
      + `<footer>${o.knoepfe.map(k => `<button type="button" class="knopf${k.art === 'primaer' ? ' primaer' : k.art === 'gefahr' ? ' gefahr' : ''}" data-wert="${esc(k.wert)}">${esc(k.text)}</button>`).join('')}</footer>`;
    document.body.appendChild(d);
    const ausgefuellt = () => [...d.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('textarea, input[type="text"], input:not([type])')].some(x => x.value.trim() !== x.defaultValue.trim());
    let fragt = false;
    const abbrechen = async () => {
      if (fragt) return;
      if (o.schuetzen && ausgefuellt()) {
        fragt = true;
        const weg = await frage('Eingaben verwerfen?', 'Was hier eingetippt ist, wurde noch nicht eingetragen und geht verloren.', 'Verwerfen', true);
        fragt = false; if (!weg) return;
      }
      fertig(o.abbruch);
    };
    const fertig = (wert: string) => {
      if (wert !== o.abbruch && o.pruefen && !o.pruefen(wert, d)) return;
      d.close(); d.remove();
      if (vorher && document.contains(vorher)) vorher.focus();
      res(wert);
    };
    d.querySelectorAll<HTMLButtonElement>('footer [data-wert]').forEach(b => { b.onclick = () => { if (b.dataset.wert === o.abbruch) void abbrechen(); else fertig(b.dataset.wert!); }; });
    d.addEventListener('cancel', e => { e.preventDefault(); void abbrechen(); });
    // Enter in einem Eingabefeld löst die Hauptaktion aus (Wert zuerst), nie eine Gefahr-Aktion
    d.addEventListener('keydown', e => {
      // Esc selbst abfangen: Nach dem zweiten Esc schließt Chromium einen Dialog sonst auch gegen `preventDefault` in „cancel“
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); void abbrechen(); return; }
      const t = e.target as HTMLElement;
      if (e.key === 'Enter' && (t.tagName === 'INPUT' && (t as HTMLInputElement).type !== 'checkbox')) {
        const haupt = o.knoepfe.find(k => k.art === 'primaer');
        if (haupt) { e.preventDefault(); fertig(haupt.wert); }
      }
    });
    d.showModal();
    const gefahr = o.knoepfe.some(k => k.art === 'gefahr');
    const ziel = o.fokus ? d.querySelector<HTMLElement>(o.fokus)
      : gefahr ? d.querySelector<HTMLElement>(`footer [data-wert="${CSS.escape(o.abbruch)}"]`)
      : d.querySelector<HTMLElement>('footer .primaer');
    ziel?.focus();
    if (ziel instanceof HTMLInputElement) ziel.select();
  });
}

/**
 * Rückfrage mit Ja/Abbrechen: `if (!await frage(…)) return`. Bei `gefahr` ist der Knopf rot und „Abbrechen“ hat den
 * Fokus, damit Enter nichts verwirft.
 */
export async function frage(titel: string, text: string, ja = 'OK', gefahr = false): Promise<boolean> {
  const w = await dialog({
    titel, inhalt: `<p>${esc(text)}</p>`, abbruch: 'nein', breite: 420,
    knoepfe: [{ wert: 'nein', text: 'Abbrechen' }, { wert: 'ja', text: ja, art: gefahr ? 'gefahr' : 'primaer' }],
  });
  return w === 'ja';
}
