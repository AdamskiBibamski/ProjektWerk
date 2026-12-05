/**
 * Fotos (Konzept 5.4): im WebView verkleinert (längste Kante 1600 px, JPEG), damit der Projektordner auf dem
 * Tauschlaufwerk klein bleibt. Name ist die Prüfsumme: Dasselbe Foto liegt nur einmal im Ordner, und ein Name ändert
 * sich nie. Fotos liegen nicht im Rückgängig-Verlauf; das Projekt verweist nur auf ihre Namen.
 */
import type { Bilder } from '../core/paket';

let KANTE_MAX = 1600;
/** längste Kante (Einstellung der Lehrkraft oder Schul-IT) */
export const kanteSetzen = (n: number): void => { KANTE_MAX = Math.max(640, Math.min(4000, Math.round(n))); };
const QUALITAET = 0.82;

/** alle Fotos im Speicher (geladen oder neu) und welche davon schon im Projektordner liegen */
const bilder: Bilder = {};
const gespeichert = new Set<string>();
const urls = new Map<string, string>();

export function bilderSetzen(b: Bilder, alleGespeichert: boolean): void {
  for (const k of Object.keys(bilder)) delete bilder[k];
  gespeichert.clear();
  for (const u of urls.values()) URL.revokeObjectURL(u);
  urls.clear();
  Object.assign(bilder, b);
  if (alleGespeichert) for (const k of Object.keys(b)) gespeichert.add(k);
}
/** Fotos, die andere PCs in den Projektordner gelegt haben, dazunehmen */
export function bilderDazu(b: Bilder): void { for (const [k, v] of Object.entries(b)) { if (!bilder[k]) bilder[k] = v; gespeichert.add(k); } }
export const alleBilder = (): Bilder => bilder;
/** Fotos, die noch nicht im Projektordner liegen */
export function neueBilder(): Bilder { const n: Bilder = {}; for (const [k, v] of Object.entries(bilder)) if (!gespeichert.has(k)) n[k] = v; return n; }
export function alsGespeichert(): void { for (const k of Object.keys(bilder)) gespeichert.add(k); }

/** Adresse zum Anzeigen; leer, wenn das Foto fehlt */
export function bildUrl(name: string): string {
  if (!bilder[name]) return '';
  let u = urls.get(name);
  if (!u) { u = URL.createObjectURL(new Blob([bilder[name] as BlobPart], { type: 'image/jpeg' })); urls.set(name, u); }
  return u;
}

async function pruefsumme(d: Uint8Array): Promise<string> {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', d as BufferSource));
  return Array.from(h.slice(0, 16), b => b.toString(16).padStart(2, '0')).join('');
}

async function ablegen(blob: Blob): Promise<string> {
  const d = new Uint8Array(await blob.arrayBuffer());
  const name = (await pruefsumme(d)) + '.jpg';
  bilder[name] = d;
  return name;
}

/** Bild auf höchstens KANTE_MAX verkleinern, optional um 90° gedreht, als JPEG */
async function umrechnen(quelle: Blob, drehen = 0): Promise<Blob> {
  const bmp = await createImageBitmap(quelle);
  const s = Math.min(1, KANTE_MAX / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * s), h = Math.round(bmp.height * s);
  const quer = drehen % 180 !== 0;
  const c = document.createElement('canvas');
  c.width = quer ? h : w; c.height = quer ? w : h;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.translate(c.width / 2, c.height / 2); g.rotate((drehen * Math.PI) / 180);
  g.drawImage(bmp, -w / 2, -h / 2, w, h);
  bmp.close();
  return new Promise((ok, fehler) => c.toBlob(b => b ? ok(b) : fehler(new Error('Das Foto ließ sich nicht umrechnen.')), 'image/jpeg', QUALITAET));
}

/** Foto(s) wählen (Datei oder Kamera am Tablet); Ergebnis: Namen der neuen Fotos */
export function fotosWaehlen(mehrere = true): Promise<string[]> {
  return new Promise(resolve => {
    const i = document.createElement('input');
    i.type = 'file'; i.accept = 'image/*'; i.multiple = mehrere;
    i.onchange = async () => {
      const namen: string[] = [];
      for (const f of Array.from(i.files || [])) {
        try { namen.push(await ablegen(await umrechnen(f))); } catch { /* kein Bild: überspringen */ }
      }
      resolve(namen);
    };
    i.oncancel = () => resolve([]);
    i.click();
  });
}

/** Foto um 90° im Uhrzeigersinn drehen; Ergebnis ist ein neues Foto (der alte Name bleibt gültig) */
export async function fotoDrehen(name: string): Promise<string> {
  if (!bilder[name]) return name;
  return ablegen(await umrechnen(new Blob([bilder[name] as BlobPart], { type: 'image/jpeg' }), 90));
}

/* Dateien aus Maßwerk, RoboWerk, SimWerk liegen im selben Speicher wie die Fotos (Ordner „anhaenge“) */
export function anhangAblegen(name: string, daten: Uint8Array): void { if (!bilder[name]) bilder[name] = daten; }
export const anhangDaten = (name: string): Uint8Array | undefined => bilder[name];
export const anhangGespeichert = (name: string): boolean => gespeichert.has(name);
