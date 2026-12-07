/**
 * Vorlagenfenster (Konzept 5.8, wie Maßwerks Aufgabenfenster): schwebt über der Fläche, einklappbar. Ziel-Kasten mit
 * dem Auftrag der Lehrkraft, „Fertig, wenn …“ und die Meilensteine mit Häkchen aus dem Stand des Projekts. Meilensteine
 * mit Freigabe gibt die Lehrkraft hier mit ihrer PIN frei.
 */
import { kapitelListe } from '../core/doku';
import { meilensteine, PRUEFUNG_NAME, type MeilensteinPruefung } from '../core/meilensteine';
import { datumLesbar, type Projekt } from '../core/modell';
import { esc } from '../core/text';
import { symbolHtml } from './symbole';

export interface FensterAktionen {
  freigeben(terminId: string): void;
  zuruecknehmen(terminId: string): void;
  einklappen(): void;
  schliessen(): void;
  springen(terminId: string): void;
  /** Fenster am Kopf verschoben (Lage relativ zur Fläche) oder mit `null` zurück an den rechten Rand */
  verschieben(lage: Lage | null): void;
}

/** Lage des Fensters in Pixeln, links oben relativ zur Fläche */
export interface Lage { x: number; y: number }

const RAND = 4;
const zwischen = (w: number, min: number, max: number) => Math.min(Math.max(w, min), Math.max(min, max));

/** Setzt die gemerkte Lage, eingepasst in die Fläche (auch nach Größenänderung des Fensters). `null`: rechter Rand wie gestaltet. */
export function lageAnwenden(el: HTMLElement, lage: Lage | null): void {
  const box = el.parentElement;
  if (!lage || !box || el.hidden) { el.style.left = el.style.top = el.style.right = el.style.maxHeight = ''; el.classList.remove('verschoben'); return; }
  const x = zwischen(lage.x, RAND, box.clientWidth - el.offsetWidth - RAND);
  const y = zwischen(lage.y, RAND, box.clientHeight - 44);
  el.style.left = `${x}px`; el.style.top = `${y}px`; el.style.right = 'auto';
  el.style.maxHeight = `${Math.max(120, box.clientHeight - y - 12)}px`;
  el.classList.add('verschoben');
}

const zeichen = (ok: boolean | null, spaet = false) => ok ? `<span class="vf-zeichen ok" aria-label="erreicht">${symbolHtml('haken', 12)}</span>`
  : spaet ? '<span class="vf-zeichen spaet" aria-label="überfällig">!</span>' : '<span class="vf-zeichen offen" aria-label="offen"></span>';

/** `mitHeft`: Verweise ins Arbeitsheft zeigen (nicht im Prüfungsmodus) */
export function vorlagenfensterZeichnen(el: HTMLElement, p: Projekt, heute: string, eingeklappt: boolean, mitHeft: boolean, a: FensterAktionen, verschoben = false): void {
  const v = p.vorlage; if (!v) { el.hidden = true; return; }
  el.hidden = false; el.classList.toggle('zu', eingeklappt);
  const ms = meilensteine(p, heute);
  const fertig = ms.filter(m => m.fertig).length;
  const kopf = `<div class="vf-kopf">
      <button type="button" class="vf-titel" data-vf="klappen" aria-expanded="${!eingeklappt}" title="${eingeklappt ? 'Aufklappen' : 'Einklappen'} · am Kopf ziehen zum Verschieben">${symbolHtml('vorlage', 15)}<span>Vorlage: ${esc(v.name)}</span><small>${fertig} von ${ms.length}</small></button>
      ${verschoben ? `<button type="button" class="symbolknopf klein" data-vf="rand" title="Zurück an den rechten Rand" aria-label="Vorlagenfenster zurück an den rechten Rand">${symbolHtml('rueck', 14)}</button>` : ''}
      <button type="button" class="symbolknopf klein" data-vf="zu" title="Vorlagenfenster schließen (wieder öffnen links über „Vorlage“)" aria-label="Vorlagenfenster schließen">${symbolHtml('schliessen', 14)}</button>
    </div>`;
  if (eingeklappt) { el.innerHTML = kopf; anbinden(el, a); return; }

  const fest = p.anforderungen.filter(x => x.art === 'F');
  const festOk = fest.filter(x => p.tests.some(t => t.anforderung === x.id && t.ergebnis === 'erfuellt')).length;
  const pflicht = kapitelListe(p).filter(k => k.pflicht); const pflichtOk = pflicht.filter(k => !k.leer).length;
  const auto = [
    ...(fest.length ? [{ ok: festOk === fest.length, text: `Festforderungen im Test erfüllt: ${festOk} von ${fest.length}` }] : []),
    ...(pflicht.length ? [{ ok: pflichtOk === pflicht.length, text: `Pflichtkapitel mit Inhalt: ${pflichtOk} von ${pflicht.length}` }] : []),
  ];
  const fertigWenn = (v.fertigWenn ?? []).map(t => `<li><span class="vf-punkt"></span><span>${esc(t)}</span></li>`).join('')
    + auto.map(x => `<li>${zeichen(x.ok)}<span>${esc(x.text)}</span></li>`).join('');
  const zeilen = ms.map(m => {
    const t = m.termin;
    const unter = [t.datum ? datumLesbar(t.datum) : 'ohne Datum', t.pruefung ? PRUEFUNG_NAME[t.pruefung as MeilensteinPruefung] ?? '' : t.art === 'abgabe' ? 'Abgabe' : ''].filter(Boolean).join(' · ');
    const heft = mitHeft && t.heft ? `<span class="vf-heft">${symbolHtml('heft', 12)}${esc(t.heft)}</span>` : '';
    const frei = t.freigabe ? (m.freigegeben
      ? `<span class="vf-frei ok">freigegeben${t.freigegeben?.am ? ' am ' + esc(datumLesbar(t.freigegeben.am.slice(0, 10))) : ''}</span><button type="button" class="still klein" data-vf="zurueck" data-id="${esc(t.id)}" title="Freigabe zurücknehmen (PIN der Lehrkraft)">zurücknehmen</button>`
      : `<button type="button" class="knopf klein" data-vf="frei" data-id="${esc(t.id)}" title="Die Lehrkraft gibt diesen Meilenstein mit ihrer PIN frei">${symbolHtml('schloss', 12)}Freigeben …</button>`) : '';
    return `<li class="${m.fertig ? 'fertig' : ''}">${zeichen(m.fertig, m.ueberfaellig)}<span class="vf-ms"><button type="button" class="vf-ms-titel" data-vf="springen" data-id="${esc(t.id)}">${esc(t.titel)}</button><small>${esc(unter)}</small>${heft}${frei ? `<span class="vf-frei-zeile">${frei}</span>` : ''}</span></li>`;
  }).join('');
  el.innerHTML = `${kopf}<div class="vf-inhalt">
    <div class="vf-ziel"><span class="abschnitt-kopf">${symbolHtml('auftrag', 13)}Auftrag</span><p>${esc(v.auftrag)}</p>${mitHeft && v.heft?.titel ? `<p class="vf-heft">${symbolHtml('heft', 12)}Dazu: ${esc(v.heft.titel)}</p>` : ''}</div>
    ${fertigWenn ? `<p class="vf-ueber">Fertig, wenn …</p><ul class="vf-liste">${fertigWenn}</ul>` : ''}
    ${zeilen ? `<p class="vf-ueber">Meilensteine</p><ol class="vf-liste vf-meilensteine">${zeilen}</ol>` : ''}
  </div>`;
  anbinden(el, a);
}

function anbinden(el: HTMLElement, a: FensterAktionen) {
  ziehenAnbinden(el, a);
  el.onclick = e => {
    if (el.dataset.gezogen) { delete el.dataset.gezogen; return; }
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-vf]'); if (!b) return;
    const id = b.dataset.id ?? '';
    switch (b.dataset.vf) {
      case 'klappen': a.einklappen(); break;
      case 'zu': a.schliessen(); break;
      case 'rand': a.verschieben(null); break;
      case 'frei': a.freigeben(id); break;
      case 'zurueck': a.zuruecknehmen(id); break;
      case 'springen': a.springen(id); break;
    }
  };
}

/** Am Kopf ziehen (Maus, Stift, Finger): erst ab ein paar Pixeln Weg, damit ein Klick weiter ein- und ausklappt.
 * Bewegen und Loslassen hören auf das ganze Fenster, weil der Zeiger beim schnellen Ziehen den Kopf verlässt. */
function ziehenAnbinden(el: HTMLElement, a: FensterAktionen) {
  el.onpointerdown = e => {
    const t = e.target as Element;
    if (e.button !== 0 || !t.closest('.vf-kopf') || t.closest('[data-vf="zu"], [data-vf="rand"]')) return;
    const box = el.parentElement?.getBoundingClientRect(); const r = el.getBoundingClientRect(); if (!box) return;
    const start = { px: e.clientX, py: e.clientY, x: r.left - box.left, y: r.top - box.top }; let zieht = false;
    const bewegen = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId) return;
      const dx = m.clientX - start.px, dy = m.clientY - start.py;
      if (!zieht) { if (Math.hypot(dx, dy) < 5) return; zieht = true; el.classList.add('zieht'); }
      m.preventDefault();
      lageAnwenden(el, { x: start.x + dx, y: start.y + dy });
    };
    const ende = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId) return;
      window.removeEventListener('pointermove', bewegen); window.removeEventListener('pointerup', ende); window.removeEventListener('pointercancel', ende);
      if (!zieht) return;
      el.classList.remove('zieht'); el.dataset.gezogen = '1'; setTimeout(() => delete el.dataset.gezogen, 0);
      a.verschieben({ x: parseFloat(el.style.left) || 0, y: parseFloat(el.style.top) || 0 });
    };
    window.addEventListener('pointermove', bewegen); window.addEventListener('pointerup', ende); window.addEventListener('pointercancel', ende);
  };
  el.onkeydown = e => {
    if (!e.altKey || !(e.target as HTMLElement).closest('.vf-titel')) return;
    const schritt = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!schritt) return;
    e.preventDefault();
    const box = el.parentElement?.getBoundingClientRect(); const r = el.getBoundingClientRect(); if (!box) return;
    a.verschieben({ x: r.left - box.left + schritt[0] * 24, y: r.top - box.top + schritt[1] * 24 });
  };
}
