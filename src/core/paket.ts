/**
 * Gepacktes Projekt `.pwz` (Konzept 6.2): derselbe Projektordner als ZIP, für Abgabe, Archiv und USB-Stick, wie
 * Maßwerks `.mwz`. Rein, damit testbar.
 */
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import { EINSTIEG, type Dateien } from './ordner';

export function packen(d: Dateien): Uint8Array {
  const z: Record<string, Uint8Array> = {};
  for (const [pfad, inhalt] of Object.entries(d)) z[pfad] = strToU8(inhalt);
  return zipSync(z, { level: 6 });
}

/** Paket entpacken; nur Textdateien des Projektordners, Pfade mit „/“. Wirft mit verständlichem Text. */
export function entpacken(daten: Uint8Array): Dateien {
  let z: Record<string, Uint8Array>;
  try { z = unzipSync(daten); } catch { throw new Error('Die Datei ist kein ProjektWerk-Paket oder beschädigt.'); }
  const d: Dateien = {};
  for (const [roh, inhalt] of Object.entries(z)) {
    const pfad = roh.replace(/\\/g, '/').replace(/^\/+/, '');
    if (!pfad || pfad.endsWith('/') || pfad.split('/').includes('..')) continue;
    if (!(pfad === EINSTIEG || pfad.endsWith('.json'))) continue;
    d[pfad] = strFromU8(inhalt);
  }
  if (d[EINSTIEG] === undefined) throw new Error('Im Paket fehlt projekt.pw. Ist das wirklich ein ProjektWerk-Paket?');
  return d;
}
