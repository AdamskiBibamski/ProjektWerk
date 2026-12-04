/**
 * WOFF (Version 1) in TrueType umwandeln. jsPDF bettet nur TTF ein; IBM Plex liegt im Programm als WOFF (kleiner,
 * gleiche Glyphen). WOFF ist TTF mit einzeln gepackten Tabellen: auspacken und neu zusammensetzen. Rein, damit testbar.
 */
import { unzlibSync } from 'fflate';

export function woffZuTtf(w: Uint8Array): Uint8Array {
  const d = new DataView(w.buffer, w.byteOffset, w.byteLength);
  if (d.getUint32(0) !== 0x774f4646) throw new Error('Keine WOFF-Schrift.');
  const flavor = d.getUint32(4); const n = d.getUint16(12);
  const tabellen: { tag: number; pruef: number; daten: Uint8Array }[] = [];
  for (let i = 0; i < n; i++) {
    const e = 44 + i * 20;
    const tag = d.getUint32(e), off = d.getUint32(e + 4), comp = d.getUint32(e + 8), orig = d.getUint32(e + 12), pruef = d.getUint32(e + 16);
    const roh = w.subarray(off, off + comp);
    tabellen.push({ tag, pruef, daten: comp < orig ? unzlibSync(roh) : roh });
  }
  let pot = 1, log = 0; while (pot * 2 <= n) { pot *= 2; log++; }
  const kopf = 12 + 16 * n;
  const laenge = tabellen.reduce((a, t) => a + ((t.daten.length + 3) & ~3), kopf);
  const out = new Uint8Array(laenge); const o = new DataView(out.buffer);
  o.setUint32(0, flavor); o.setUint16(4, n); o.setUint16(6, pot * 16); o.setUint16(8, log); o.setUint16(10, n * 16 - pot * 16);
  let pos = kopf;
  tabellen.forEach((t, i) => {
    const e = 12 + i * 16;
    o.setUint32(e, t.tag); o.setUint32(e + 4, t.pruef); o.setUint32(e + 8, pos); o.setUint32(e + 12, t.daten.length);
    out.set(t.daten, pos); pos += (t.daten.length + 3) & ~3;
  });
  return out;
}
