/**
 * Speichern und Öffnen (Konzept 6). In der Windows-App über Tauri: Projektordner auf dem Tauschlaufwerk, jede Datei
 * erst als temporäre Datei geschrieben und dann umbenannt, damit ein Abbruch nie eine halbe Datei hinterlässt; dazu
 * `.pwz`. Im Browser (Entwicklung) nur `.pwz` zum Herunterladen und Hochladen.
 */
import { ANHAENGE, EINSTIEG, ordnerName, type Dateien } from './core/ordner';
import { entpackenAlles, packen, type Bilder } from './core/paket';
import { isTauri } from './platform';
import { laufwerk, sicherSchreiben, verbinden, type Stand } from './laufwerk';

export { verbinden };

export type Ort =
  | { art: 'ordner'; pfad: string }
  | { art: 'paket'; pfad: string }
  | { art: 'download'; name: string };

/** Ort für Menschen: Ordner- oder Dateiname */
export function ortName(o: Ort | null): string {
  if (!o) return '';
  if (o.art === 'download') return o.name;
  return o.pfad.split(/[\\/]/).filter(Boolean).pop() || o.pfad;
}

/* ───────── Tauri ───────── */

const fs = () => import('@tauri-apps/plugin-fs');
const elternOrdner = (p: string) => p.replace(/[\\/][^\\/]*$/, '');
const dlg = () => import('@tauri-apps/plugin-dialog');

/** Geänderte Dateien in den Projektordner schreiben, Entferntes löschen; neue Fotos dazuschreiben (Fotos nie löschen) */
export async function ordnerSchreiben(ordner: string, schreiben: Dateien, loeschen: string[], bilder: Bilder = {}): Promise<void> {
  await laufwerk().schreiben(ordner, schreiben, loeschen, bilder);
}

/** Alle Dateien eines Projektordners lesen (Projekt und Verlauf), dazu die Fotos und den Stand fürs spätere Einlesen */
export async function ordnerLesen(ordner: string): Promise<{ dateien: Dateien; bilder: Bilder; stand: Stand }> {
  const lw = laufwerk();
  if (!(await lw.istProjekt(ordner))) throw new Error('In diesem Ordner liegt kein ProjektWerk-Projekt (projekt.pw fehlt).');
  const stand = await lw.stand(ordner);
  const pfade = Object.keys(stand);
  const dateien = await lw.texteLesen(ordner, pfade.filter(p => !p.startsWith(ANHAENGE + '/')));
  const bilder = await lw.bilderLesen(ordner, pfade.filter(p => p.startsWith(ANHAENGE + '/')).map(p => p.slice(ANHAENGE.length + 1)));
  return { dateien, bilder, stand };
}

/** Datei `projekt.pw` oder `.pwz` lesen; Ergebnis mit dem Ort, an dem später gespeichert wird */
export async function dateiLesen(pfad: string): Promise<{ dateien: Dateien; bilder: Bilder; ort: Ort; stand?: Stand }> {
  if (/\.pwz$/i.test(pfad)) {
    const f = await fs();
    return { ...entpackenAlles(await f.readFile(pfad)), ort: { art: 'paket', pfad } };
  }
  if (/\.pw$/i.test(pfad)) {
    const ordner = elternOrdner(pfad);
    return { ...(await ordnerLesen(ordner)), ort: { art: 'ordner', pfad: ordner } };
  }
  throw new Error('Diese Datei kann ProjektWerk nicht öffnen. Öffne projekt.pw im Projektordner oder ein Paket (.pwz).');
}

/** Paket schreiben */
export async function paketSchreiben(pfad: string, dateien: Dateien, bilder: Bilder = {}): Promise<void> {
  await sicherSchreiben(pfad, packen(dateien, bilder));
}

/** Ordner wählen, in dem der Projektordner angelegt wird; Ergebnis: Pfad des neuen Projektordners oder null */
export async function neuenOrdnerWaehlen(projektName: string): Promise<string | null> {
  const { open } = await dlg();
  const eltern = await open({ directory: true, recursive: true, title: 'Wo soll der Projektordner hin? (zum Beispiel der Tauschordner eurer Klasse)' });
  if (!eltern || Array.isArray(eltern)) return null;
  const f = await fs();
  let ziel = verbinden(eltern, ordnerName(projektName));
  // nie ein vorhandenes Projekt überschreiben: Nummer anhängen
  for (let i = 2; await f.exists(verbinden(ziel, EINSTIEG)); i++) ziel = verbinden(eltern, `${ordnerName(projektName)}_${i}`);
  return ziel;
}

export async function oeffnenWaehlen(): Promise<string | null> {
  const { open } = await dlg();
  const p = await open({ title: 'Projekt öffnen', filters: [{ name: 'ProjektWerk-Projekt', extensions: ['pw', 'pwz'] }] });
  return typeof p === 'string' ? p : null;
}

export async function paketZielWaehlen(name: string): Promise<string | null> {
  const { save } = await dlg();
  const p = await save({ title: 'Als Paket speichern', defaultPath: ordnerName(name) + '.pwz', filters: [{ name: 'ProjektWerk-Paket', extensions: ['pwz'] }] });
  return p || null;
}

/**
 * Datei (PDF oder Abgabe-Paket) speichern: in der App über den Speichern-Dialog, im Browser als Download.
 * `ordner` schlägt den Ort vor (zum Beispiel den Tauschordner über dem Projektordner). Ergebnis: Pfad oder Dateiname,
 * null bei Abbruch.
 */
export async function dateiSpeichernUnter(name: string, daten: Uint8Array, art: { name: string; endung: string }, ordner = ''): Promise<string | null> {
  if (!isTauri()) {
    const blob = new Blob([daten as BlobPart], { type: art.endung === 'pdf' ? 'application/pdf' : 'application/zip' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    return name;
  }
  const { save } = await dlg();
  const ziel = await save({ title: `${art.name} speichern`, defaultPath: ordner ? verbinden(ordner, name) : name, filters: [{ name: art.name, extensions: [art.endung] }] });
  if (!ziel) return null;
  await sicherSchreiben(ziel, daten);
  return ziel;
}
/** Ordner über dem Projektordner (dort liegt meist der Tauschordner der Klasse) */
export const elternVon = (pfad: string): string => elternOrdner(pfad);

/* ───────── Browser (Entwicklung) ───────── */

export function herunterladen(name: string, dateien: Dateien, bilder: Bilder = {}): void {
  const blob = new Blob([packen(dateien, bilder) as BlobPart], { type: 'application/zip' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

export function hochladen(): Promise<{ dateien: Dateien; bilder: Bilder; ort: Ort } | null> {
  return new Promise((resolve, reject) => {
    const i = document.createElement('input');
    i.type = 'file'; i.accept = '.pwz';
    i.onchange = async () => {
      const f = i.files?.[0]; if (!f) { resolve(null); return; }
      try { resolve({ ...entpackenAlles(new Uint8Array(await f.arrayBuffer())), ort: { art: 'download', name: f.name } }); } catch (e) { reject(e); }
    };
    i.oncancel = () => resolve(null);
    i.click();
  });
}

export const dateizugriff = isTauri;
