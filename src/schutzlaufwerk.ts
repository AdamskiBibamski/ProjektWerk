/**
 * Laufwerk mit Passwortschutz: liest und schreibt wie das darunterliegende Laufwerk, ver- und entschlüsselt aber
 * unterwegs. So bleiben Einlesen, Abgleich und Speichern im Team (app.ts) unverändert: Sie sehen nur Klartext.
 *
 * Erkennt beim Einlesen, wenn ein anderer PC den Schutz ein- oder ausgeschaltet oder das Passwort geändert hat.
 */
import { bilderEnt, bilderVer, dateienEnt, dateienVer, EINSTIEG, schutzKopfLesen, SchutzFehler, type Schluessel, type SchutzKopf } from './core/schutz';
import type { Laufwerk } from './laufwerk';

export interface SchutzZustand {
  aktuell(): Schluessel | null;
  /** gleicher Projektschlüssel, neuer Kopf (Passwort auf einem anderen PC geändert) */
  kopfNeu(kopf: SchutzKopf): void;
  /** auf einem anderen PC ausgeschaltet */
  entfernt(): void;
  /** Dateien, die unverschlüsselt im geschützten Ordner liegen: beim nächsten Speichern verschlüsseln */
  klar: Set<string>;
}

export function geschuetzt(lw: Laufwerk, z: SchutzZustand): Laufwerk {
  return {
    stand: o => lw.stand(o),
    istProjekt: o => lw.istProjekt(o),
    async texteLesen(ordner, pfade) {
      const roh = await lw.texteLesen(ordner, pfade);
      let s = z.aktuell();
      if (roh[EINSTIEG] !== undefined) {
        const kopf = schutzKopfLesen(roh[EINSTIEG]);
        if (kopf && (!s || kopf.kid !== s.kopf.kid)) throw new SchutzFehler('neu', 'Das Projekt ist jetzt mit einem Passwort geschützt.');
        if (kopf && s && JSON.stringify(kopf) !== JSON.stringify(s.kopf)) { z.kopfNeu(kopf); s = { kopf, k: s.k }; }
        if (!kopf && s) { z.entfernt(); s = null; z.klar.clear(); }
      }
      const r = await dateienEnt(roh, s);
      for (const p of r.klar) z.klar.add(p);
      return r.dateien;
    },
    async bilderLesen(ordner, namen) {
      return (await bilderEnt(await lw.bilderLesen(ordner, namen), z.aktuell())).bilder;
    },
    async schreiben(ordner, schreiben, loeschen, bilder, ersetzen) {
      const s = z.aktuell();
      if (!s) { await lw.schreiben(ordner, schreiben, loeschen, bilder, ersetzen); return; }
      await lw.schreiben(ordner, await dateienVer(schreiben, s), loeschen, await bilderVer(bilder, s), ersetzen);
      for (const p of Object.keys(schreiben)) z.klar.delete(p);
    },
  };
}
