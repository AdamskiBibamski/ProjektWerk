/**
 * Forschungskreis über den Schritten ② bis ⑥ eines Forschungsvorhabens: sechs Stationen auf einem Kreis,
 * die aktuelle leuchtet, erledigte tragen einen Haken. Ein Klick auf eine Station springt in ihren Schritt.
 */
import { forschungskreis, type KreisPunkt } from '../core/forschung';
import type { Schritt } from '../core/schritte';
import { esc } from '../core/text';
import type { Kontext } from './kontext';
import { symbolHtml } from './symbole';

const SPEICHER = 'projektwerk.forschungskreis';
const B = 380, H = 236, CX = B / 2, CY = H / 2, R = 82, RP = 18;
const NR: Record<string, string> = { anforderungen: '②', loesung: '③', umsetzung: '④', pruefen: '⑤', doku: '⑥' };

const winkel = (i: number) => (-90 + i * 60) * Math.PI / 180;
const punkt = (w: number, r = R) => [CX + r * Math.cos(w), CY + r * Math.sin(w)] as const;

/** Bogen auf dem Kreis von Station i zu i+1, an beiden Enden um die Station gekürzt */
function bogen(i: number): string {
  const luecke = (RP + 4) / R;
  const [x1, y1] = punkt(winkel(i) + luecke), [x2, y2] = punkt(winkel(i + 1) - luecke);
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${R} ${R} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

/** Lage der Beschriftung außen an der Station: oben, unten, rechts oder links */
function beschriftung(i: number): string {
  const [x, y] = punkt(winkel(i));
  if (i === 0) return `left:${x}px;top:${y - RP - 24}px;transform:translateX(-50%)`;
  if (i === 3) return `left:${x}px;top:${y + RP + 5}px;transform:translateX(-50%)`;
  return i < 3 ? `left:${x + RP + 8}px;top:${y - 10}px` : `right:${B - x + RP + 8}px;top:${y - 10}px`;
}

function zu(): boolean { try { return localStorage.getItem(SPEICHER) === 'zu'; } catch { return false; } }
function merken(v: boolean) { try { if (v) localStorage.setItem(SPEICHER, 'zu'); else localStorage.removeItem(SPEICHER); } catch { /* egal */ } }

function html(punkte: KreisPunkt[], schritt: Schritt, eingeklappt: boolean): string {
  const hier = punkte.filter(x => x.schritt === schritt);
  const naechster = punkte.find(x => !x.fertig);
  const klasse = (x: KreisPunkt) => `fk-punkt${x.schritt === schritt ? ' hier' : ''}${x.fertig ? ' fertig' : ''}${x === naechster ? ' naechster' : ''}`;
  const titel = (x: KreisPunkt) => `${x.name} (${NR[x.schritt]})${x.fertig ? ': erledigt' : ''}`;
  if (eingeklappt) {
    return `<div class="fk-zeile">${punkte.map(x => `<button type="button" class="${klasse(x)}" data-fk="${x.id}" title="${esc(titel(x))}">${x.fertig ? symbolHtml('haken', 11) : ''}<span>${esc(x.name)}</span></button>`).join('<span class="fk-pfeil" aria-hidden="true">→</span>')}
      <button type="button" class="symbolknopf klein fk-auf" data-fk-auf="1" title="Forschungskreis groß zeigen" aria-label="Forschungskreis groß zeigen">${symbolHtml('pfeilRunter', 15)}</button></div>`;
  }
  const pfeile = punkte.map((_, i) => `<path d="${bogen(i)}" class="${i === 5 ? 'zurueck' : punkte[i].fertig ? 'fertig' : ''}" marker-end="url(#fk-spitze)"/>`).join('');
  const knoten = punkte.map((x, i) => {
    const [px, py] = punkt(winkel(i));
    return `<button type="button" class="${klasse(x)}" data-fk="${x.id}" style="left:${px - RP}px;top:${py - RP}px" title="${esc(titel(x))}" aria-label="${esc(titel(x))}">${x.fertig ? symbolHtml('haken', 20) : `<span class="fk-nr">${i + 1}</span>`}</button>
      <span class="fk-name${x.schritt === schritt ? ' hier' : ''}" style="${beschriftung(i)}" aria-hidden="true">${esc(x.name)}</span>`;
  }).join('');
  const weiter = naechster && naechster.schritt !== schritt
    ? `<button type="button" class="knopf klein" data-fk="${naechster.id}">Weiter zu ${NR[naechster.schritt]} ${esc(naechster.name)}</button>` : '';
  return `<div class="fk-kreis" style="width:${B}px;height:${H}px">
      <svg viewBox="0 0 ${B} ${H}" width="${B}" height="${H}" aria-hidden="true">
        <defs><marker id="fk-spitze" viewBox="0 0 10 10" refX="7" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto"><path d="M1 1.5 L7 5 L1 8.5"/></marker></defs>${pfeile}
      </svg>${knoten}
    </div>
    <div class="fk-text">
      <p class="fk-titel">Forschungskreis<button type="button" class="symbolknopf klein" data-fk-zu="1" title="Forschungskreis klein zeigen" aria-label="Forschungskreis klein zeigen">${symbolHtml('pfeilRunter', 15)}</button></p>
      <p>Ihr seid hier: <b>${hier.map(x => esc(x.name)).join(' und ')}</b></p>
      ${naechster ? `<p class="fk-tipp">${naechster.schritt === schritt || hier.includes(naechster) ? '' : `Als Nächstes: <b>${esc(naechster.name)}</b>. `}${esc(naechster.tipp)}</p>` : '<p class="fk-tipp">Der Kreis ist einmal rum. Aus eurem Ausblick kann eine neue Frage werden.</p>'}
      ${weiter}
    </div>`;
}

/** Setzt den Kreis oben ins Blatt des Schritts; ohne Blatt (oder außerhalb von ②–⑥) passiert nichts */
export function forschungskreisEinsetzen(fl: HTMLElement, k: Kontext, schritt: Schritt): void {
  if (schritt === 'auftrag') return;
  const blatt = fl.querySelector('.blatt'); if (!blatt) return;
  const p = k.projekt();
  const punkte = forschungskreis(p.forschung, !!p.doku.abgegeben);
  const el = document.createElement('section');
  el.setAttribute('aria-label', 'Forschungskreis');
  const zeichnen = () => {
    const e = zu(); el.className = 'forschungskreis' + (e ? ' eingeklappt' : '');
    el.innerHTML = html(punkte, schritt, e);
  };
  el.addEventListener('click', ev => {
    const t = (ev.target as HTMLElement).closest<HTMLElement>('[data-fk],[data-fk-zu],[data-fk-auf]'); if (!t) return;
    ev.stopPropagation();
    if (t.dataset.fkZu) { merken(true); zeichnen(); return; }
    if (t.dataset.fkAuf) { merken(false); zeichnen(); return; }
    const x = punkte.find(y => y.id === t.dataset.fk);
    if (x && x.schritt !== schritt) k.springen(x.schritt);
  });
  zeichnen();
  blatt.prepend(el);
}
