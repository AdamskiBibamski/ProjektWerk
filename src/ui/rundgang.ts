/**
 * Mitmach-Rundgang (Konzept 5.1, Etappe 6): ein Kasten führt durch die sechs Schritte, ein Rahmen zeigt die Stelle.
 * Bei manchen Schritten macht man selbst etwas (Namen eintragen, Anforderung anlegen …); der Rundgang sieht am
 * Projekt, wenn es geschafft ist. Die App bleibt dabei bedienbar, der Kasten ist kein modaler Dialog.
 */
import { esc } from '../core/text';
import { symbolHtml } from './symbole';

export interface RundgangSchritt {
  titel: string;
  /** Erklärung; einfache Auszeichnung (<b>, <kbd>) erlaubt, kein Text von außen */
  text: string;
  /** Stelle, die der Rahmen zeigt (CSS-Selektor, Alternativen mit „ || “); ohne: Kasten in der Mitte */
  ziel?: string;
  /** beim Betreten, z. B. in den passenden Schritt wechseln */
  vorher?: () => void;
  /** Mitmach-Aufgabe und woran sie als geschafft gilt */
  aufgabe?: string;
  erledigt?: () => boolean;
}

let laufend: { ende: () => void } | null = null;
export const rundgangLaeuft = (): boolean => !!laufend;

export function rundgang(schritte: readonly RundgangSchritt[], fertig: (bisZumEnde: boolean) => void): void {
  laufend?.ende();
  const kasten = document.createElement('section');
  kasten.className = 'rundgang'; kasten.setAttribute('role', 'dialog'); kasten.setAttribute('aria-live', 'polite'); kasten.setAttribute('aria-label', 'Rundgang');
  const ring = document.createElement('div'); ring.className = 'rg-ring'; ring.hidden = true;
  document.body.append(ring, kasten);
  let i = 0; let geschafft = false;

  const zeichnen = () => {
    const s = schritte[i];
    geschafft = !!s.erledigt?.();
    const letzter = i === schritte.length - 1;
    kasten.innerHTML = `<header><span class="mono rg-nr">${i + 1} / ${schritte.length}</span><b>${esc(s.titel)}</b>
        <button type="button" class="symbolknopf klein" data-rg="ende" title="Rundgang beenden" aria-label="Rundgang beenden">${symbolHtml('schliessen', 15)}</button></header>
      <p>${s.text}</p>
      ${s.aufgabe ? `<p class="rg-aufgabe${geschafft ? ' ok' : ''}">${symbolHtml(geschafft ? 'haken' : 'hand', 15)}<span>${geschafft ? 'Geschafft! ' : 'Mach mit: '}${esc(s.aufgabe)}</span></p>` : ''}
      <footer>${i > 0 ? '<button type="button" class="knopf still" data-rg="zurueck">Zurück</button>' : ''}
        <span class="luecke"></span>
        <button type="button" class="knopf${!s.aufgabe || geschafft ? ' primaer' : ''}" data-rg="weiter">${letzter ? 'Fertig' : s.aufgabe && !geschafft ? 'Überspringen' : 'Weiter'}</button></footer>`;
    lage();
  };
  /** Stelle des Schritts; mehrere mit „ || “: die erste, die zu sehen ist */
  const stelle = () => (schritte[i].ziel ?? '').split(' || ').filter(Boolean).map(q => document.querySelector<HTMLElement>(q)).find(e => e && e.offsetParent !== null) ?? null;
  /** liegt die Stelle außerhalb des sichtbaren Teils der Fläche, dorthin rollen (nur beim Wechsel, danach rollt nur der Mensch) */
  const hinrollen = () => {
    const el = stelle(); const fl = el?.closest<HTMLElement>('.arbeitsflaeche'); if (!el || !fl || el === fl) return;
    const r = el.getBoundingClientRect(), f = fl.getBoundingClientRect();
    if (r.top < f.top || r.bottom > f.bottom) el.scrollIntoView({ block: r.height > f.height ? 'start' : 'center' });
  };
  const lage = () => {
    const el = stelle();
    // in Einheiten der Oberfläche rechnen: Bei „Größe“ ungleich 100 % sind Bildschirmpunkte andere
    const zoom = Number(getComputedStyle(document.documentElement).getPropertyValue('--zoom')) || 1;
    const b = el?.getBoundingClientRect(); const r = b ? new DOMRect(b.x / zoom, b.y / zoom, b.width / zoom, b.height / zoom) : null;
    const vw = innerWidth / zoom, vh = innerHeight / zoom; const kw = kasten.offsetWidth, kh = kasten.offsetHeight;
    if (!r || r.width === 0) {
      ring.hidden = true;
      kasten.style.left = `${Math.round((vw - kw) / 2)}px`; kasten.style.top = `${Math.round((vh - kh) / 2)}px`;
      return;
    }
    ring.hidden = false;
    const a = 4;
    Object.assign(ring.style, { left: `${r.left - a}px`, top: `${r.top - a}px`, width: `${r.width + 2 * a}px`, height: `${r.height + 2 * a}px` });
    // Platz neben der Stelle suchen: rechts, links, darunter, darüber; sonst unten rechts
    const rand = 14;
    const versuche: [number, number][] = [
      [r.right + rand, r.top], [r.left - rand - kw, r.top], [r.left, r.bottom + rand], [r.left, r.top - rand - kh],
    ];
    const passt = ([x, y]: [number, number]) => x >= 8 && x + kw <= vw - 8 && y >= 8 && y + kh <= vh - 40;
    let [x, y] = versuche.find(passt) ?? [vw - kw - 24, vh - kh - 48];
    x = Math.max(8, Math.min(vw - kw - 8, x)); y = Math.max(8, Math.min(vh - kh - 40, y));
    kasten.style.left = `${Math.round(x)}px`; kasten.style.top = `${Math.round(y)}px`;
  };
  const gehe = (n: number) => {
    if (n >= schritte.length) { ende(true); return; }
    i = Math.max(0, n);
    try { schritte[i].vorher?.(); } catch { /* Schritt bleibt trotzdem lesbar */ }
    requestAnimationFrame(() => { hinrollen(); zeichnen(); kasten.querySelector<HTMLElement>('[data-rg="weiter"]')?.focus(); });
  };
  kasten.addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-rg]'); if (!b) return;
    const w = b.dataset.rg;
    if (w === 'ende') ende(false); else if (w === 'zurueck') gehe(i - 1); else gehe(i + 1);
  });
  // Projekt beobachten: Aufgabe geschafft? Stelle verschoben?
  const takt = window.setInterval(() => {
    const s = schritte[i];
    if (s.erledigt && s.erledigt() !== geschafft) {
      const fokusImKasten = kasten.contains(document.activeElement);
      zeichnen(); if (fokusImKasten) kasten.querySelector<HTMLElement>('[data-rg="weiter"]')?.focus();
    } else lage();
  }, 400);
  window.addEventListener('resize', lage);
  const ende = (bisZumEnde: boolean) => {
    window.clearInterval(takt); window.removeEventListener('resize', lage);
    kasten.remove(); ring.remove(); laufend = null;
    fertig(bisZumEnde);
  };
  laufend = { ende: () => ende(false) };
  gehe(0);
}

export function rundgangBeenden(): void { laufend?.ende(); }
