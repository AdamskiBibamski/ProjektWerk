/**
 * Speichern und Öffnen (Konzept 6). In der Windows-App über Tauri: Projektordner auf dem Tauschlaufwerk, jede Datei
 * erst als temporäre Datei geschrieben und dann umbenannt, damit ein Abbruch nie eine halbe Datei hinterlässt; dazu
 * `.pwz`. Im Browser (Entwicklung) nur `.pwz` zum Herunterladen und Hochladen.
 */
import { ANHAENGE, EINSTIEG, ordnerName, type Dateien } from './core/ordner';
import { entpackenAlles, packen, type Bilder } from './core/paket';
import type { ZuletztEintrag } from './core/zuletzt';
import { isTauri } from './platform';
import { laufwerk, sicherSchreiben, testOrdner, verbinden, type Stand } from './laufwerk';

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
import { imSystemDialog } from './systemdialog';
/** Dialoge von Windows; während einer offen ist, ruht das Einlesen (siehe systemdialog.ts) */
const dlg = async () => {
  const d = await import('@tauri-apps/plugin-dialog');
  return {
    open: (o: Parameters<typeof d.open>[0]) => imSystemDialog(() => d.open(o)),
    save: (o: Parameters<typeof d.save>[0]) => imSystemDialog(() => d.save(o)),
  };
};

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

/** Datei, mit der ein zuletzt geöffnetes Projekt aufgeht */
export const zuletztDatei = (e: ZuletztEintrag): string => e.art === 'ordner' ? verbinden(e.pfad, EINSTIEG) : e.pfad;
/**
 * Gibt es ein zuletzt geöffnetes Projekt noch? `laufwerk`: Laufwerk gerade nicht erreichbar. Lässt sich das nicht
 * feststellen, gilt es als da; dann meldet das Öffnen den Fehler.
 */
export async function projektSuchen(e: ZuletztEintrag): Promise<'da' | 'fehlt' | 'laufwerk'> {
  if (!isTauri()) return testOrdner().includes(e.pfad) ? 'da' : 'fehlt';
  try { return await befehl<'da' | 'fehlt' | 'laufwerk'>('projekt_suchen', { pfad: zuletztDatei(e) }); } catch { return 'da'; }
}

export async function paketZielWaehlen(name: string): Promise<string | null> {
  const { save } = await dlg();
  const p = await save({ title: 'Speichern unter', defaultPath: ordnerName(name) + '.pwz', filters: [{ name: 'ProjektWerk-Paket', extensions: ['pwz'] }] });
  return p || null;
}

/**
 * Datei (PDF oder Abgabe-Paket) speichern: in der App über den Speichern-Dialog, im Browser als Download.
 * `ordner` schlägt den Ort vor (zum Beispiel den Tauschordner über dem Projektordner). Ergebnis: Pfad oder Dateiname,
 * null bei Abbruch.
 */
export async function dateiSpeichernUnter(name: string, daten: Uint8Array, art: { name: string; endung: string }, ordner = ''): Promise<string | null> {
  if (!isTauri()) {
    const blob = new Blob([daten as BlobPart], { type: art.endung === 'pdf' ? 'application/pdf' : art.endung === 'pwz' ? 'application/zip' : art.endung === 'csv' ? 'text/csv' : 'application/json' });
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
/** Einen Ordner wählen (darf danach gelesen und geschrieben werden); im Browser null */
export async function ordnerWaehlen(titel: string, start = ''): Promise<string | null> {
  if (!isTauri()) return null;
  const { open } = await dlg();
  const o = await open({ directory: true, recursive: true, title: titel, ...(start ? { defaultPath: start } : {}) });
  return !o || Array.isArray(o) ? null : o;
}
/* ───────── Gemerkte Ordner: bleiben nach einem Neustart freigegeben (höchstens 10, nicht zu weit gefasst) ───────── */

const befehl = async <T>(name: string, args?: Record<string, unknown>): Promise<T> => (await import('@tauri-apps/api/core')).invoke<T>(name, args);
/** Gerade im Dialog gewählten Ordner merken; Ergebnis: null oder der Grund, warum nicht */
export async function ordnerMerken(pfad: string): Promise<string | null> {
  if (!isTauri()) return null;
  try { await befehl('ordner_merken', { pfad }); return null; } catch (e) { return String(e); }
}
export async function gemerkteOrdner(): Promise<string[]> { return isTauri() ? befehl<string[]>('gemerkte_ordner').catch(() => []) : []; }
/** Ordner vergessen (ohne Pfad alle); freigegeben bleiben sie bis zum Neustart */
export async function ordnerVergessen(pfad?: string): Promise<void> { if (isTauri()) await befehl('ordner_vergessen', { pfad: pfad ?? null }); }

/** Ordner über dem Projektordner (dort liegt meist der Tauschordner der Klasse) */
export const elternVon = (pfad: string): string => elternOrdner(pfad);

/* ───────── Vorlagen der Lehrkraft (.pwvorlage) ───────── */

/** im Browser: Vorlagen im Speicher (wie Dateien im Tauschordner) */
const TESTVORLAGE = 'projektwerk-testvorlage:';

/** Vorlagen (`*.pwvorlage`) im Tauschordner, auch im Unterordner `vorlagen`; Fehler (Ordner fehlt) ergeben eine leere Liste */
export async function vorlagenImOrdner(ordner: string): Promise<{ pfad: string; text: string }[]> {
  if (!isTauri()) {
    const r: { pfad: string; text: string }[] = [];
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; if (k.startsWith(TESTVORLAGE)) r.push({ pfad: k.slice(TESTVORLAGE.length), text: localStorage.getItem(k) || '' }); }
    return r.sort((a, b) => a.pfad.localeCompare(b.pfad));
  }
  if (!ordner) return [];
  const f = await fs(); const r: { pfad: string; text: string }[] = [];
  for (const d of [ordner, verbinden(ordner, 'vorlagen')]) {
    try {
      for (const e of await f.readDir(d)) {
        if (!e.isFile || !/\.pwvorlage$/i.test(e.name)) continue;
        const pfad = verbinden(d, e.name);
        try { r.push({ pfad, text: await f.readTextFile(pfad) }); } catch { /* unlesbar: weglassen */ }
      }
    } catch { /* Ordner fehlt oder ist nicht erreichbar */ }
  }
  return r;
}

/** Vorlage aus einer Datei wählen (App: Dialog, Browser: Hochladen); null bei Abbruch */
export async function vorlageWaehlen(): Promise<{ pfad: string; text: string } | null> {
  if (!isTauri()) {
    return new Promise(resolve => {
      const i = document.createElement('input'); i.type = 'file'; i.accept = '.pwvorlage';
      i.onchange = async () => { const f = i.files?.[0]; resolve(f ? { pfad: f.name, text: await f.text() } : null); };
      i.oncancel = () => resolve(null); i.click();
    });
  }
  const { open } = await dlg();
  const pfad = await open({ title: 'Vorlage öffnen', multiple: false, directory: false, filters: [{ name: 'ProjektWerk-Vorlage', extensions: ['pwvorlage'] }] });
  if (!pfad || Array.isArray(pfad)) return null;
  return { pfad, text: await textLesen(pfad) };
}

/** Textdatei lesen (zum Beispiel eine Vorlage, die per Doppelklick kam) */
export async function textLesen(pfad: string): Promise<string> {
  if (!isTauri()) { const t = localStorage.getItem(TESTVORLAGE + pfad); if (t === null) throw new Error('Die Datei gibt es nicht.'); return t; }
  return (await fs()).readTextFile(pfad);
}

/** Vorlage speichern: App mit Dialog (vorgeschlagen im Tauschordner), Browser als Download und im Speicher */
export async function vorlageSpeichern(name: string, text: string, ordner: string): Promise<string | null> {
  if (!isTauri()) { localStorage.setItem(TESTVORLAGE + name, text); }
  return dateiSpeichernUnter(name, new TextEncoder().encode(text), { name: 'ProjektWerk-Vorlage', endung: 'pwvorlage' }, ordner);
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

/* ───────── Klassenübersicht (Lehrkraft) ───────── */

/**
 * Projektordner (mit projekt.pw) in einem Ordner und eine Ebene tiefer (zum Beispiel Klasse/Team/); im Browser die
 * Testordner. Ist der Ordner selbst nicht lesbar (fehlt oder nicht freigegeben), gibt es einen Fehler.
 */
export async function projekteIn(ordner: string): Promise<string[]> {
  if (!isTauri()) return testOrdner();
  const f = await fs(); const lw = laufwerk(); const r: string[] = [];
  if (await lw.istProjekt(ordner).catch(() => false)) return [ordner];
  const unter = async (d: string): Promise<string[]> => { try { return (await f.readDir(d)).filter(e => e.isDirectory && !e.name.startsWith('.')).map(e => verbinden(d, e.name)); } catch { return []; } };
  const oben = (await f.readDir(ordner)).filter(e => e.isDirectory && !e.name.startsWith('.')).map(e => verbinden(ordner, e.name));
  for (const a of oben) {
    if (await lw.istProjekt(a).catch(() => false)) { r.push(a); continue; }
    for (const b of await unter(a)) if (await lw.istProjekt(b).catch(() => false)) r.push(b);
  }
  return r.sort((a, b) => a.localeCompare(b, 'de'));
}

/** Nur die Texte eines Projektordners (ohne Fotos): schnell genug für alle Teams einer Klasse */
export async function ordnerTexte(ordner: string): Promise<Dateien> {
  const lw = laufwerk();
  if (!(await lw.istProjekt(ordner))) throw new Error('projekt.pw fehlt.');
  const pfade = Object.keys(await lw.stand(ordner)).filter(p => !p.startsWith(ANHAENGE + '/'));
  return lw.texteLesen(ordner, pfade);
}

/* ───────── Passwortschutz: Schlüssel der Lehrkraft, entschlüsselte Arbeitskopie ───────── */

/** im Browser: die Schlüsseldatei „im Tauschordner“ (für alle Tabs gemeinsam) */
const TEST_LEHRSCHLUESSEL = 'projektwerk-testordner-lehrkraft';
const LEHR_DATEI = 'projektwerk-lehrkraft.json';

/** `projektwerk-lehrkraft.json` in diesen Ordnern lesen; Fehlendes und Unlesbares fällt weg */
export async function lehrSchluesselTexte(ordner: readonly string[]): Promise<{ pfad: string; text: string }[]> {
  if (!isTauri()) { const t = localStorage.getItem(TEST_LEHRSCHLUESSEL); return t ? [{ pfad: 'Testordner', text: t }] : []; }
  const f = await fs(); const r: { pfad: string; text: string }[] = [];
  for (const o of new Set(ordner.filter(Boolean))) {
    const pfad = verbinden(o, LEHR_DATEI);
    // ohne exists: das liefe auf dem Hauptthread; fehlt die Datei, schlägt das Lesen fehl
    try { r.push({ pfad, text: await f.readTextFile(pfad) }); } catch { /* fehlt oder nicht erreichbar */ }
  }
  return r;
}

/** Schlüsseldatei in den Ordner der Klasse schreiben (ohne Ordner: Speichern-Dialog); Ergebnis: Pfad oder null */
export async function lehrSchluesselSchreiben(ordner: string, text: string): Promise<string | null> {
  if (!isTauri()) { localStorage.setItem(TEST_LEHRSCHLUESSEL, text); return 'Testordner'; }
  if (ordner) { const pfad = verbinden(ordner, LEHR_DATEI); await sicherSchreiben(pfad, text); return pfad; }
  return dateiSpeichernUnter(LEHR_DATEI, new TextEncoder().encode(text), { name: 'Schlüssel der Lehrkraft', endung: 'json' });
}

/** Schlüsseldatei wählen (zum Beispiel die Sicherung vom USB-Stick) */
export async function lehrSchluesselWaehlen(): Promise<string | null> {
  if (!isTauri()) {
    return new Promise(resolve => {
      const i = document.createElement('input'); i.type = 'file'; i.accept = '.json';
      i.onchange = async () => { const f = i.files?.[0]; resolve(f ? await f.text() : null); };
      i.oncancel = () => resolve(null); i.click();
    });
  }
  const { open } = await dlg();
  const p = await open({ title: 'Schlüssel der Lehrkraft öffnen', filters: [{ name: 'Schlüssel der Lehrkraft', extensions: ['json'] }] });
  return typeof p === 'string' ? (await fs()).readTextFile(p) : null;
}

/** Entschlüsselte Kopie einer Werkdatei in `%TEMP%\ProjektWerk\<Kennung>\Name` ablegen; Ergebnis: Pfad */
export async function arbeitskopie(kennung: string, name: string, daten: Uint8Array): Promise<string> {
  const { tempDir, join } = await import('@tauri-apps/api/path');
  const f = await fs();
  const ordner = await join(await tempDir(), 'ProjektWerk', kennung.replace(/[^0-9a-f]/gi, '').slice(0, 16) || 'datei');
  if (!(await f.exists(ordner))) await f.mkdir(ordner, { recursive: true });
  const pfad = await join(ordner, name.replace(/[\\/:*?"<>|]+/g, '_'));
  await f.writeFile(pfad, daten);
  return pfad;
}
