/**
 * Kleiner Baukasten für die Flächen: Felder und Knöpfe als HTML-Text mit Schlüssel `data-k`. Der Schlüssel dient zwei
 * Dingen: Änderungen und Klicks finden ihre Funktion, und nach dem Neuzeichnen bekommt dasselbe Feld wieder den Fokus
 * (app.ts). Eine Änderung zählt beim Verlassen des Feldes (Ereignis „change“), nicht bei jedem Tastendruck: So wird
 * aus einem Satz ein Schritt zum Rückgängigmachen.
 */
import { esc } from '../core/text';
import { symbolHtml, type SymbolName } from './symbole';

export interface FeldOpt {
  ph?: string;
  max?: number;
  /** nur lesen (zum Beispiel aus der Vorlage gesperrt) */
  gesperrt?: string;
  label?: string;
  /** Hinweis beim Darüberfahren */
  titel?: string;
  typ?: 'text' | 'date' | 'number';
  klasse?: string;
  liste?: string;
  min?: number;
  schritt?: number;
}
export interface KnopfOpt { klasse?: string; titel?: string; label?: string; aus?: string | boolean; gedrueckt?: boolean }

export class Formular {
  private aenderungen = new Map<string, (v: string) => void>();
  private klicks = new Map<string, () => void>();

  private attr(k: string, o: FeldOpt) {
    return `data-k="${esc(k)}"${o.ph ? ` placeholder="${esc(o.ph)}"` : ''}${o.max ? ` maxlength="${o.max}"` : ''}`
      + `${o.label ? ` aria-label="${esc(o.label)}"` : ''}${o.gesperrt ? ` readonly title="${esc(o.gesperrt)}"` : o.titel ? ` title="${esc(o.titel)}"` : ''}`
      + `${o.klasse ? ` class="${o.klasse}"` : ''}${o.liste ? ` list="${o.liste}"` : ''}`;
  }

  inp(k: string, wert: string | number, fn: (v: string) => void, o: FeldOpt = {}): string {
    if (!o.gesperrt) this.aenderungen.set(k, fn);
    const zusatz = o.typ === 'number' ? `${o.min !== undefined ? ` min="${o.min}"` : ''}${o.schritt ? ` step="${o.schritt}"` : ''} inputmode="decimal"` : '';
    return `<input type="${o.typ || 'text'}" value="${esc(String(wert))}" autocomplete="off" ${this.attr(k, o)}${zusatz}>`;
  }

  ta(k: string, wert: string, fn: (v: string) => void, o: FeldOpt & { zeilen?: number } = {}): string {
    if (!o.gesperrt) this.aenderungen.set(k, fn);
    return `<textarea rows="${o.zeilen || 2}" ${this.attr(k, o)}>${esc(wert)}</textarea>`;
  }

  sel(k: string, wert: string, optionen: readonly (readonly [string, string])[], fn: (v: string) => void, o: FeldOpt = {}): string {
    if (o.gesperrt) {
      const text = optionen.find(x => x[0] === wert)?.[1] ?? wert;
      return `<input type="text" value="${esc(text)}" ${this.attr(k, o)}>`;
    }
    this.aenderungen.set(k, fn);
    return `<select ${this.attr(k, o)}>${optionen.map(([w, t]) => `<option value="${esc(w)}"${w === wert ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  }

  /** Gruppe zum Auswählen (wie Optionsfelder), als Knöpfe mit aria-pressed */
  wahl(k: string, wert: string, optionen: readonly (readonly [string, string])[], fn: (v: string) => void, label: string): string {
    return `<span class="segment" role="group" aria-label="${esc(label)}">${optionen.map(([w, t]) =>
      this.knopf(`${k}=${w}`, esc(t), () => fn(w === wert ? '' : w), { klasse: 'seg', gedrueckt: w === wert })).join('')}</span>`;
  }

  knopf(k: string, inhalt: string, fn: () => void, o: KnopfOpt = {}): string {
    if (!o.aus) this.klicks.set(k, fn);
    const titel = typeof o.aus === 'string' ? o.aus : o.titel;
    return `<button type="button" data-k="${esc(k)}" class="${o.klasse ?? 'knopf'}"${titel ? ` title="${esc(titel)}"` : ''}`
      + `${o.label ? ` aria-label="${esc(o.label)}"` : ''}${o.aus ? ' disabled' : ''}${o.gedrueckt !== undefined ? ` aria-pressed="${o.gedrueckt}"` : ''}>${inhalt}</button>`;
  }

  /** Symbolknopf mit Tooltip */
  sym(k: string, symbol: SymbolName, titel: string, fn: () => void, o: KnopfOpt = {}): string {
    return this.knopf(k, symbolHtml(symbol, 15), fn, { ...o, klasse: 'symbolknopf klein' + (o.klasse ? ' ' + o.klasse : ''), titel, label: titel });
  }

  /** Funktionen an das Ziel hängen (einmal je Zeichnen) */
  anbinden(ziel: HTMLElement): void {
    ziel.onchange = e => {
      const el = (e.target as HTMLElement).closest<HTMLInputElement>('[data-k]');
      const fn = el && this.aenderungen.get(el.dataset.k!);
      if (fn) fn(el.value);
    };
    ziel.onclick = e => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('button[data-k]');
      const fn = el && this.klicks.get(el.dataset.k!);
      if (fn) { e.preventDefault(); fn(); }
    };
  }
}
