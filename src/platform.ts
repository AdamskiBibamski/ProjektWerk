/**
 * Plattform-Schicht nach dem Muster von Maßwerk (src/platform.ts): in der Windows-App über Tauri, im Browser
 * (Entwicklung) mit einfachen Ersatzlösungen.
 */
export const isTauri = (): boolean => typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

/** Datei, mit der die App gestartet wurde (Doppelklick auf projekt.pw, .pwz, .pwvorlage); null, wenn keine */
export async function startDatei(): Promise<string | null> {
  if (!isTauri()) return null;
  try {
    const { invoke } = await import('@tauri-apps/api/core');
    return await invoke<string | null>('startdatei');
  } catch { return null; }
}

/** Windows-Anmeldename; im Browser leer */
export async function anmeldename(): Promise<string> {
  if (!isTauri()) {
    // im Browser zum Testen: ?konto=lena spielt den Windows-Anmeldenamen
    try { return (new URLSearchParams(location.search).get('konto') || '').replace(/[^\p{L}\p{N}._-]+/gu, '').slice(0, 40); } catch { return ''; }
  }
  try {
    const { invoke } = await import('@tauri-apps/api/core');
    return await invoke<string>('anmeldename');
  } catch { return ''; }
}

/**
 * Nur ein Programmfenster: Ein zweiter Start meldet seine Datei hier (Ereignis „datei-oeffnen“, src-tauri/src/lib.rs).
 */
export async function beiDateiVonAussen(fn: (pfad: string) => void): Promise<void> {
  if (!isTauri()) return;
  try {
    const { listen } = await import('@tauri-apps/api/event');
    await listen<string>('datei-oeffnen', e => fn(e.payload));
  } catch { /* ohne Ereignisse öffnet ein zweiter Doppelklick nichts */ }
}

/** Dateiname ohne Ordner */
export const dateiname = (pfad: string): string => pfad.split(/[\\/]/).pop() || pfad;

/**
 * Einstellungsdatei der Schul-IT (`projektwerk-einstellungen.json` neben der EXE oder in `C:\Users\Public\ProjektWerk\`)
 * als Text; null, wenn es keine gibt. Im Browser zum Testen aus dem Speicher (`projektwerk-schuldatei`).
 */
export async function schulDatei(): Promise<string | null> {
  if (!isTauri()) { try { return localStorage.getItem('projektwerk-schuldatei'); } catch { return null; } }
  try {
    const { invoke } = await import('@tauri-apps/api/core');
    return await invoke<string | null>('schuleinstellungen');
  } catch { return null; }
}
