/**
 * Gepacktes Projekt `.pwz` (Konzept 6.2): derselbe Projektordner als ZIP, für Abgabe, Archiv und USB-Stick, wie
 * Maßwerks `.mwz`. Fotos liegen darin unter `anhaenge/`. Rein, damit testbar.
 */
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import { werkdateinameOk } from './werkdateien';
import { ANHAENGE, EINSTIEG, type Dateien } from './ordner';

export type Bilder = Record<string, Uint8Array>;

/** Erlaubter Name eines Fotos: Prüfsumme und .jpg */
export const bildnameOk = (n: string): boolean => /^[0-9a-f]{8,64}\.jpg$/.test(n);
/** Fotos und Dateien aus der Werk-Familie in `anhaenge/` */
export const anhangnameOk = (n: string): boolean => bildnameOk(n) || werkdateinameOk(n);

/** `extra`: weitere Dateien (Abgabe: abgabe.json, Dokumentation als PDF) */
export function packen(d: Dateien, bilder: Bilder = {}, extra: Record<string, Uint8Array> = {}): Uint8Array {
  const z: Record<string, Uint8Array | [Uint8Array, { level: 0 }]> = {};
  for (const [pfad, inhalt] of Object.entries(extra)) z[pfad] = inhalt;
  for (const [pfad, inhalt] of Object.entries(d)) z[pfad] = strToU8(inhalt);
  // JPEG ist schon gepackt: nur ablegen
  for (const [name, daten] of Object.entries(bilder)) if (anhangnameOk(name)) z[`${ANHAENGE}/${name}`] = [daten, { level: 0 }];
  return zipSync(z, { level: 6 });
}

/** Paket entpacken: Textdateien des Projektordners und Fotos. Wirft mit verständlichem Text. */
export function entpackenAlles(daten: Uint8Array): { dateien: Dateien; bilder: Bilder } {
  let z: Record<string, Uint8Array>;
  try { z = unzipSync(daten); } catch { throw new Error('Die Datei ist kein ProjektWerk-Paket oder beschädigt.'); }
  const d: Dateien = {}; const bilder: Bilder = {};
  for (const [roh, inhalt] of Object.entries(z)) {
    const pfad = roh.replace(/\\/g, '/').replace(/^\/+/, '');
    if (!pfad || pfad.endsWith('/') || pfad.split('/').includes('..')) continue;
    if (pfad.startsWith(ANHAENGE + '/')) { const n = pfad.slice(ANHAENGE.length + 1); if (anhangnameOk(n)) bilder[n] = inhalt; continue; }
    if (!(pfad === EINSTIEG || pfad.endsWith('.json'))) continue;
    d[pfad] = strFromU8(inhalt);
  }
  if (d[EINSTIEG] === undefined) throw new Error('Im Paket fehlt projekt.pw. Ist das wirklich ein ProjektWerk-Paket?');
  return { dateien: d, bilder };
}

export const entpacken = (daten: Uint8Array): Dateien => entpackenAlles(daten).dateien;
