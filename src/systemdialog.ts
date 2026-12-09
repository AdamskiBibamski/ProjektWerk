/**
 * Merkt sich, ob gerade ein Dialog von Windows offen ist (Öffnen, Speichern, Ordner wählen). Solange er offen ist,
 * pausieren Einlesen und automatisches Speichern: Jede Dateiabfrage läuft über den Hauptthread der App, und der
 * Dialog hängt an diesem Thread. Ohne Pause ruckelt er, sobald im Projektordner viele Dateien liegen.
 */
let offen = 0;
export const systemDialogOffen = (): boolean => offen > 0;

export async function imSystemDialog<T>(fn: () => Promise<T>): Promise<T> {
  offen++;
  try { return await fn(); } finally { offen--; }
}
