/**
 * Speichern und Öffnen (Konzept 6). In der Windows-App über Tauri: Projektordner auf dem Tauschlaufwerk, jede Datei
 * erst als temporäre Datei geschrieben und dann umbenannt, damit ein Abbruch nie eine halbe Datei hinterlässt; dazu
 * `.pwz`. Im Browser (Entwicklung) nur `.pwz` zum Herunterladen und Hochladen.
 */
import { ANHAENGE, EINSTIEG, UNTERORDNER, ordnerName, type Dateien } from './core/ordner';
import { bildnameOk, entpackenAlles, packen, type Bilder } from './core/paket';
import { isTauri } from './platform';

export type Ort =
  | { art: 'ordner'; pfad: string }
  | { art: 'paket'; pfad: string }
  | { art: 'download'; name: string };

const trenner = (p: string) => p.includes('\\') ? '\\' : '/';
export const verbinden = (a: string, ...teile: string[]): string => {
  const t = trenner(a); let r = a.replace(/[\\/]+$/, '');
  for (const x of teile) r += t + x.split('/').join(t);
  return r;
};
const elternOrdner = (p: string) => p.replace(/[\\/][^\\/]*$/, '');

/** Ort für Menschen: Ordner- oder Dateiname */
export function ortName(o: Ort | null): string {
  if (!o) return '';
  if (o.art === 'download') return o.name;
  return o.pfad.split(/[\\/]/).filter(Boolean).pop() || o.pfad;
}

/* ───────── Tauri ───────── */

const fs = () => import('@tauri-apps/plugin-fs');
const dlg = () => import('@tauri-apps/plugin-dialog');

async function sicherSchreiben(ziel: string, inhalt: string | Uint8Array): Promise<void> {
  const f = await fs();
  const tmp = ziel + '.tmp';
  if (typeof inhalt === 'string') await f.writeTextFile(tmp, inhalt); else await f.writeFile(tmp, inhalt);
  await f.rename(tmp, ziel);
}

/** Geänderte Dateien in den Projektordner schreiben, Entferntes löschen; neue Fotos dazuschreiben (Fotos nie löschen) */
export async function ordnerSchreiben(ordner: string, schreiben: Dateien, loeschen: string[], bilder: Bilder = {}): Promise<void> {
  const f = await fs();
  if (!(await f.exists(ordner))) await f.mkdir(ordner, { recursive: true });
  const neueBilder = Object.keys(bilder).filter(bildnameOk);
  if (neueBilder.length) {
    const d = verbinden(ordner, ANHAENGE); if (!(await f.exists(d))) await f.mkdir(d, { recursive: true });
    for (const n of neueBilder) { const ziel = verbinden(d, n); if (!(await f.exists(ziel))) await sicherSchreiben(ziel, bilder[n]); }
  }
  const unter = new Set(Object.keys(schreiben).filter(p => p.includes('/')).map(p => p.split('/')[0]));
  for (const u of unter) { const d = verbinden(ordner, u); if (!(await f.exists(d))) await f.mkdir(d, { recursive: true }); }
  // projekt.pw zuletzt: Wer mitten im Speichern öffnet, findet nie einen Einstieg, der auf Fehlendes zeigt
  const reihe = Object.keys(schreiben).sort((a, b) => (a === EINSTIEG ? 1 : 0) - (b === EINSTIEG ? 1 : 0));
  for (const p of reihe) await sicherSchreiben(verbinden(ordner, p), schreiben[p]);
  for (const p of loeschen) { const d = verbinden(ordner, p); if (await f.exists(d)) await f.remove(d); }
}

/** Alle Dateien eines Projektordners lesen, dazu die Fotos */
export async function ordnerLesen(ordner: string): Promise<{ dateien: Dateien; bilder: Bilder }> {
  const f = await fs();
  const d: Dateien = {};
  d[EINSTIEG] = await f.readTextFile(verbinden(ordner, EINSTIEG));
  for (const u of UNTERORDNER) {
    const pfad = verbinden(ordner, u);
    if (!(await f.exists(pfad))) continue;
    for (const e of await f.readDir(pfad)) {
      if (!e.isFile || !e.name.endsWith('.json')) continue;
      d[`${u}/${e.name}`] = await f.readTextFile(verbinden(pfad, e.name));
    }
  }
  const bilder: Bilder = {};
  const anh = verbinden(ordner, ANHAENGE);
  if (await f.exists(anh)) for (const e of await f.readDir(anh)) if (e.isFile && bildnameOk(e.name)) bilder[e.name] = await f.readFile(verbinden(anh, e.name));
  return { dateien: d, bilder };
}

/** Datei `projekt.pw` oder `.pwz` lesen; Ergebnis mit dem Ort, an dem später gespeichert wird */
export async function dateiLesen(pfad: string): Promise<{ dateien: Dateien; bilder: Bilder; ort: Ort }> {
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
