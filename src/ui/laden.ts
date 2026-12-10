/**
 * Ladebildschirm beim Öffnen: Ein Projekt auf dem Laufwerk kann ein paar Sekunden brauchen. Ohne Rückmeldung sieht
 * das aus, als hätte das Öffnen nicht geklappt. Der Schleier erscheint erst nach einem Augenblick, damit schnelles
 * Laden nicht flackert.
 */
import { esc } from '../core/text';

let el: HTMLElement | null = null; let zeitgeber = 0;

export function ladenZeigen(titel: string, text = 'Einen Moment, ProjektWerk liest die Dateien ein.'): void {
  ladenWeg();
  zeitgeber = window.setTimeout(() => {
    el = document.createElement('div');
    el.className = 'ladeschleier'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
    el.innerHTML = `<div class="ladekarte"><span class="ladekreis" aria-hidden="true"></span><p class="ladetitel">${esc(titel)}</p><p class="ladetext">${esc(text)}</p></div>`;
    document.body.appendChild(el);
  }, 150);
}

export function ladenWeg(): void {
  clearTimeout(zeitgeber); el?.remove(); el = null;
}

/** Zeigt den Ladebildschirm, solange `fn` läuft; danach (auch bei Fehlern) ist er wieder weg */
export async function mitLaden<T>(titel: string, fn: () => Promise<T>, text?: string): Promise<T> {
  ladenZeigen(titel, text);
  try { return await fn(); } finally { ladenWeg(); }
}

/** Erst den Schleier zeichnen lassen, dann eine längere Arbeit ohne Pause (Projekt aufbauen und zeichnen) */
export async function mitLadenSofort(titel: string, fn: () => void): Promise<void> {
  ladenWeg();
  el = document.createElement('div'); el.className = 'ladeschleier'; el.setAttribute('role', 'status');
  el.innerHTML = `<div class="ladekarte"><span class="ladekreis" aria-hidden="true"></span><p class="ladetitel">${esc(titel)}</p></div>`;
  document.body.appendChild(el);
  await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
  try { fn(); } finally { ladenWeg(); }
}
