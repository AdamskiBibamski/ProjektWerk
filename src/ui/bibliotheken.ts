/**
 * Liste der verwendeten Bibliotheken mit Lizenz und Lizenztext (erzeugt von `npm run bibliotheken`, wie Maßwerk).
 */
import { esc } from '../core/text';

interface Paket { name: string; version: string; license: string; url: string; t?: number }
interface Liste { js: Paket[]; rust: Paket[]; texts: string[] }

export async function bibliothekenZeigen(ziel: HTMLElement): Promise<void> {
  const daten = (await import('../bibliotheken.json')).default as Liste;
  const zeile = (p: Paket) => `<details class="bibl-eintrag"><summary><b>${esc(p.name)}</b> <span class="mono">${esc(p.version)}</span> · ${esc(p.license)}</summary>`
    + `<p class="mono klein">${esc(p.url)}</p>${p.t !== undefined ? `<pre>${esc(daten.texts[p.t])}</pre>` : ''}</details>`;
  ziel.innerHTML = `<p class="bibl-kopf">In der Oberfläche (JavaScript): ${daten.js.length}</p>${daten.js.map(zeile).join('')}`
    + `<p class="bibl-kopf">In der Windows-App (Rust, Tauri): ${daten.rust.length}</p>${daten.rust.length ? daten.rust.map(zeile).join('') : '<p class="leer-text">Noch nicht erzeugt: npm run bibliotheken mit Rust ausführen.</p>'}`
    + '<p class="bibl-kopf">Schriften</p><p class="leer-text">IBM Plex Sans und IBM Plex Mono, SIL Open Font License 1.1 (in der JavaScript-Liste unter @fontsource; für das PDF zusätzlich im Programm unter assets/schriften mit OFL.txt, eingebettet ins PDF).</p>';
}
