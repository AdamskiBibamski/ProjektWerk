/* Übernommen aus Maßwerk (src/ui/optschritt.ts). */
/**
 * Nummerierte Schritte in der Optionsleiste (Bedienkonzept „Befehlsablauf“): Nummer und ein kurzes Wort bilden eine
 * Einheit („① Einspannen“). Der laufende Schritt ist hervorgehoben, erledigte lassen sich anklicken (zurück), kommende
 * stehen grau daneben. Erklärungen gehören in den Tooltip, nicht in die Leiste.
 */
export type SchrittZustand = 'jetzt' | 'fertig' | 'kommt';

import { esc } from '../core/text';

/**
 * HTML eines Schritts. `id`: bei „fertig“ wird daraus ein Knopf (zurück zu diesem Schritt). `tipp`: Tooltip mit der
 * Erklärung. Das Wort darf bei Platzmangel wegfallen (CSS), die Nummer bleibt; der Tooltip nennt es dann.
 */
export function schritt(nr: number | string, wort: string, zustand: SchrittZustand = 'jetzt', o: { id?: string; tipp?: string } = {}): string {
  const tipp = o.tipp ? esc(o.tipp) : esc(wort);
  const innen = `<span class="ostep">${esc(String(nr))}</span><span class="owort">${esc(wort)}</span>`;
  if (zustand === 'fertig' && o.id) return `<button class="oschritt fertig" id="${esc(o.id)}" title="Zurück zu Schritt ${esc(String(nr))}: ${esc(wort)}">${innen}</button>`;
  return `<span class="oschritt ${zustand}"${zustand === 'jetzt' ? ' aria-current="step"' : ''} title="${tipp}">${innen}</span>`;
}
