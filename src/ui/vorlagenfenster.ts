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
}

const zeichen = (ok: boolean | null, spaet = false) => ok ? `<span class="vf-zeichen ok" aria-label="erreicht">${symbolHtml('haken', 12)}</span>`
  : spaet ? '<span class="vf-zeichen spaet" aria-label="überfällig">!</span>' : '<span class="vf-zeichen offen" aria-label="offen"></span>';

/** `mitHeft`: Verweise ins Arbeitsheft zeigen (nicht im Prüfungsmodus) */
export function vorlagenfensterZeichnen(el: HTMLElement, p: Projekt, heute: string, eingeklappt: boolean, mitHeft: boolean, a: FensterAktionen): void {
  const v = p.vorlage; if (!v) { el.hidden = true; return; }
  el.hidden = false; el.classList.toggle('zu', eingeklappt);
  const ms = meilensteine(p, heute);
  const fertig = ms.filter(m => m.fertig).length;
  const kopf = `<div class="vf-kopf">
      <button type="button" class="vf-titel" data-vf="klappen" aria-expanded="${!eingeklappt}" title="${eingeklappt ? 'Aufklappen' : 'Einklappen'}">${symbolHtml('vorlage', 15)}<span>Vorlage: ${esc(v.name)}</span><small>${fertig} von ${ms.length}</small></button>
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
  el.onclick = e => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-vf]'); if (!b) return;
    const id = b.dataset.id ?? '';
    switch (b.dataset.vf) {
      case 'klappen': a.einklappen(); break;
      case 'zu': a.schliessen(); break;
      case 'frei': a.freigeben(id); break;
      case 'zurueck': a.zuruecknehmen(id); break;
      case 'springen': a.springen(id); break;
    }
  };
}
