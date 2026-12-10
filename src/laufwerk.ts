/**
 * Zugriff auf einen Projektordner (Konzept 1.3): lesen, schreiben und „was hat sich geändert?“ fürs Einlesen alle paar
 * Sekunden. In der Windows-App über Tauri auf dem (Netz-)Laufwerk. Im Browser gibt es zum Entwickeln und Testen einen
 * Testordner im Speicher des Browsers (Adresse mit `?testordner`): Zwei Browser-Tabs verhalten sich dann wie zwei PCs
 * am selben Tauschordner.
 *
 * Jede Datei wird erst unter einem eigenen temporären Namen geschrieben und dann umbenannt. Der Name enthält eine
 * Zufallszahl, damit zwei PCs, die gleichzeitig dieselbe Datei schreiben, sich nicht die halbe Datei überschreiben.
 */
import { ANHAENGE, EINSTIEG, UNTERORDNER, type Dateien } from './core/ordner';
import { anhangnameOk, type Bilder } from './core/paket';
import { VERLAUF } from './core/teamverlauf';
import { isTauri } from './platform';

/** Pfad → Stempel (Änderungszeit und Größe); ändert sich der Stempel, wird die Datei neu gelesen */
export type Stand = Record<string, string>;

export interface Laufwerk {
  /** Stempel aller Dateien, die ProjektWerk im Ordner verwaltet (Projekt, Verlauf, Fotos) */
  stand(ordner: string): Promise<Stand>;
  texteLesen(ordner: string, pfade: readonly string[]): Promise<Dateien>;
  bilderLesen(ordner: string, namen: readonly string[]): Promise<Bilder>;
  /**
   * schreiben, löschen; Fotos nur dazu, nie überschreiben oder löschen; `projekt.pw` zuletzt. `ersetzen`: vorhandene
   * Anhänge doch überschreiben (nur beim Ein- und Ausschalten des Passwortschutzes, gleicher Inhalt, anders verpackt)
   */
  schreiben(ordner: string, schreiben: Dateien, loeschen: readonly string[], bilder: Bilder, ersetzen?: boolean): Promise<void>;
  /** gibt es den Ordner mit projekt.pw? */
  istProjekt(ordner: string): Promise<boolean>;
}

const ORDNER = [...UNTERORDNER, VERLAUF];
const zufall = () => Math.random().toString(36).slice(2, 8);
const reihe = (d: Dateien) => Object.keys(d).sort((a, b) => (a === EINSTIEG ? 1 : 0) - (b === EINSTIEG ? 1 : 0));

/* ───────── Tauri ───────── */

const trenner = (p: string) => p.includes('\\') ? '\\' : '/';
export const verbinden = (a: string, ...teile: string[]): string => {
  const t = trenner(a); let r = a.replace(/[\\/]+$/, '');
  for (const x of teile) r += t + x.split('/').join(t);
  return r;
};
const fs = () => import('@tauri-apps/plugin-fs');

/**
 * Eigene Befehle der App (src-tauri/src/laufwerk.rs). Sie laufen im Hintergrund: `stat`, `exists` und `rename` des
 * Dateiplugins laufen auf dem Hauptthread und lassen auf einem Netzlaufwerk die Eingabe stocken.
 */
const befehl = async <T>(name: string, args: Record<string, unknown>): Promise<T> => (await import('@tauri-apps/api/core')).invoke<T>(name, args);

/** Ordner, die es in dieser Sitzung schon gab: nicht bei jedem Speichern wieder nachfragen */
const gibtEs = new Set<string>();
async function ordnerDa(pfad: string): Promise<void> {
  if (gibtEs.has(pfad)) return;
  const f = await fs();
  if (!(await f.exists(pfad))) await f.mkdir(pfad, { recursive: true });
  gibtEs.add(pfad);
}

export async function sicherSchreiben(ziel: string, inhalt: string | Uint8Array): Promise<void> {
  const f = await fs();
  const tmp = `${ziel}.${zufall()}.tmp`;
  if (typeof inhalt === 'string') await f.writeTextFile(tmp, inhalt); else await f.writeFile(tmp, inhalt);
  try { await befehl('ersetzen_durch', { von: tmp, nach: ziel }); } catch (e) { try { await f.remove(tmp); } catch { /* egal */ } throw e; }
}

export const tauriLaufwerk: Laufwerk = {
  async stand(ordner) {
    const roh = await befehl<Stand>('ordner_stand', { ordner, unter: [...ORDNER, ANHAENGE] });
    const st: Stand = {};
    for (const [k, v] of Object.entries(roh)) {
      const [u, name] = k.split('/');
      if (name === undefined ? k === EINSTIEG : (u === ANHAENGE ? anhangnameOk(name) : name.endsWith('.json'))) st[k] = v;
    }
    return st;
  },
  async texteLesen(ordner, pfade) {
    const f = await fs(); const d: Dateien = {};
    for (const p of pfade) { try { d[p] = await f.readTextFile(verbinden(ordner, p)); } catch { /* inzwischen gelöscht */ } }
    return d;
  },
  async bilderLesen(ordner, namen) {
    const f = await fs(); const b: Bilder = {};
    for (const n of namen) if (anhangnameOk(n)) { try { b[n] = await f.readFile(verbinden(ordner, ANHAENGE, n)); } catch { /* fehlt */ } }
    return b;
  },
  async schreiben(ordner, schreiben, loeschen, bilder, ersetzen = false) {
    const f = await fs();
    await ordnerDa(ordner);
    const neu = Object.keys(bilder).filter(anhangnameOk);
    if (neu.length) {
      const d = verbinden(ordner, ANHAENGE); await ordnerDa(d);
      for (const n of neu) { const z = verbinden(d, n); if (ersetzen || !(await f.exists(z))) await sicherSchreiben(z, bilder[n]); }
    }
    for (const u of new Set(Object.keys(schreiben).filter(p => p.includes('/')).map(p => p.split('/')[0]))) await ordnerDa(verbinden(ordner, u));
    for (const p of reihe(schreiben)) await sicherSchreiben(verbinden(ordner, p), schreiben[p]);
    for (const p of loeschen) { const d = verbinden(ordner, p); if (await f.exists(d)) await f.remove(d); }
  },
  async istProjekt(ordner) { const f = await fs(); return f.exists(verbinden(ordner, EINSTIEG)); },
};

/* ───────── Testordner im Browser ───────── */

const TEST = 'projektwerk-testordner:';
const testSchluessel = (ordner: string, pfad: string) => `${TEST}${ordner}/${pfad}`;
const b64 = (d: Uint8Array) => { let s = ''; for (const x of d) s += String.fromCharCode(x); return btoa(s); };
const unb64 = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
/** Testordner können „nicht erreichbar“ geschaltet werden (zum Prüfen von „nicht verbunden“) */
export const testWeg = (): boolean => localStorage.getItem(TEST + '!weg') === '1';
const pruefen = () => { if (testWeg()) throw new Error('Der Testordner ist nicht erreichbar (zum Testen abgeschaltet).'); };

export const testLaufwerk: Laufwerk = {
  async stand(ordner) {
    pruefen(); const st: Stand = {}; const vor = `${TEST}${ordner}/`;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!; if (!k.startsWith(vor) || k.endsWith('#stempel')) continue;
      st[k.slice(vor.length)] = localStorage.getItem(k + '#stempel') || '0';
    }
    return st;
  },
  async texteLesen(ordner, pfade) {
    pruefen(); const d: Dateien = {};
    for (const p of pfade) { const v = localStorage.getItem(testSchluessel(ordner, p)); if (v !== null) d[p] = v; }
    return d;
  },
  async bilderLesen(ordner, namen) {
    pruefen(); const b: Bilder = {};
    for (const n of namen) { const v = localStorage.getItem(testSchluessel(ordner, `${ANHAENGE}/${n}`)); if (v !== null) b[n] = unb64(v); }
    return b;
  },
  async schreiben(ordner, schreiben, loeschen, bilder, ersetzen = false) {
    pruefen();
    const setze = (p: string, v: string) => { const k = testSchluessel(ordner, p); localStorage.setItem(k, v); localStorage.setItem(k + '#stempel', `${Date.now()}|${zufall()}`); };
    for (const [n, d] of Object.entries(bilder)) if (anhangnameOk(n) && (ersetzen || localStorage.getItem(testSchluessel(ordner, `${ANHAENGE}/${n}`)) === null)) setze(`${ANHAENGE}/${n}`, b64(d));
    for (const p of reihe(schreiben)) setze(p, schreiben[p]);
    for (const p of loeschen) { const k = testSchluessel(ordner, p); localStorage.removeItem(k); localStorage.removeItem(k + '#stempel'); }
  },
  async istProjekt(ordner) { return localStorage.getItem(testSchluessel(ordner, EINSTIEG)) !== null; },
};

/** Namen der Testordner im Browser */
export function testOrdner(): string[] {
  const o = new Set<string>();
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; if (k.startsWith(TEST) && k.endsWith('/' + EINSTIEG)) o.add(k.slice(TEST.length, -EINSTIEG.length - 1)); }
  return [...o].sort();
}

export const testModus = (): boolean => !isTauri() && typeof location !== 'undefined' && new URLSearchParams(location.search).has('testordner');
export const laufwerk = (): Laufwerk => isTauri() ? tauriLaufwerk : testLaufwerk;
