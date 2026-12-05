/**
 * Passwortschutz für Projekte (Etappe 6): Ein Team kann sein Projekt mit einem Passwort schützen; die Lehrkraft kann
 * jedes geschützte Projekt immer öffnen.
 *
 * Verfahren (nur Web Crypto, offline):
 * - Jedes geschützte Projekt hat einen eigenen Projektschlüssel K (AES-GCM, 256 Bit). Damit sind alle Dateien des
 *   Projektordners verschlüsselt, auch Fotos und Dateien aus der Werk-Familie. Der Pfad der Datei ist als
 *   Zusatzangabe gebunden: Vertauschen oder Verändern fällt auf.
 * - K liegt zweimal im Kopf von `projekt.pw`: einmal mit einem Schlüssel aus dem Passwort des Teams (PBKDF2-SHA-256)
 *   und einmal für die Lehrkraft (ECDH P-256 mit ihrem öffentlichen Schlüssel und einem Einmal-Schlüssel).
 * - Der Schlüssel der Lehrkraft liegt in `projektwerk-lehrkraft.json`: der öffentliche Teil offen, der private Teil mit
 *   ihrem Schlüssel-Passwort verschlüsselt. So kann sie an jedem PC öffnen, ohne dass Schülerinnen und Schüler mit der
 *   Datei etwas anfangen können.
 * - Passwort ändern packt nur K neu ein; die Dateien bleiben, wie sie sind.
 *
 * Rein (außer `crypto.subtle`), damit testbar.
 */
import type { Dateien } from './ordner';
import type { Bilder } from './paket';

export const EINSTIEG = 'projekt.pw';
export const LEHR_DATEI = 'projektwerk-lehrkraft.json';
const LEHR_FORMAT = 'projektwerk-lehrkraft-schluessel';
/** PBKDF2-Runden (OWASP 2023 für SHA-256) */
export const RUNDEN = 600_000;
export const PASSWORT_MIN = 6;
export const LEHR_PASSWORT_MIN = 10;

const sub = () => globalThis.crypto.subtle;
const enc = new TextEncoder(); const dec = new TextDecoder();
const zufall = (n: number) => globalThis.crypto.getRandomValues(new Uint8Array(n));
export const b64 = (d: Uint8Array): string => { let s = ''; for (let i = 0; i < d.length; i += 0x8000) s += String.fromCharCode(...d.subarray(i, i + 0x8000)); return btoa(s); };
export const unb64 = (s: string): Uint8Array => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const buf = (d: Uint8Array) => d as BufferSource;

/** Fehler mit Text für Menschen */
export class SchutzFehler extends Error {
  constructor(public grund: 'passwort' | 'lehrkraft' | 'kaputt' | 'neu' | 'fehlt', text: string) { super(text); }
}

interface Eingepackt { iv: string; daten: string }
type FuerLehrkraft = Eingepackt & { fp: string; einmal: JsonWebKey; name?: string };
/** Öffentlicher Schlüssel einer Lehrkraft, mit Namen für Menschen (zum Beispiel „Frau Berger“ oder „Notfall Schulleitung“) */
export interface LehrOeffentlich { jwk: JsonWebKey; fp: string; name: string }
export interface SchutzKopf {
  v: 1;
  /** Kennung des Projektschlüssels: gleich = derselbe Schlüssel (nur das Passwort hat sich geändert) */
  kid: string;
  passwort: Eingepackt & { salz: string; runden: number };
  /** eingepackt für den ersten Schlüssel der Lehrkräfte (so lesen auch Versionen bis 0.8 den Kopf) */
  lehrkraft: FuerLehrkraft;
  /** eingepackt für weitere Lehrkräfte (Liste `lehrkraftSchluessel` der Einstellungsdatei) */
  weitere?: FuerLehrkraft[];
  gesetztVon: string;
  gesetztAm: string;
}
/** Geöffneter Schutz: Kopf und Projektschlüssel */
export interface Schluessel { kopf: SchutzKopf; k: CryptoKey }

/* ───────── Schlüssel ableiten und einpacken ───────── */

async function ausPasswort(passwort: string, salz: Uint8Array, runden: number): Promise<CryptoKey> {
  const basis = await sub().importKey('raw', buf(enc.encode(passwort.normalize('NFC'))), 'PBKDF2', false, ['deriveKey']);
  return sub().deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: buf(salz), iterations: runden }, basis, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function einpacken(schluessel: CryptoKey, daten: Uint8Array, zusatz: string): Promise<Eingepackt> {
  const iv = zufall(12);
  const ct = new Uint8Array(await sub().encrypt({ name: 'AES-GCM', iv: buf(iv), additionalData: buf(enc.encode(zusatz)) }, schluessel, buf(daten)));
  return { iv: b64(iv), daten: b64(ct) };
}
async function auspacken(schluessel: CryptoKey, e: Eingepackt, zusatz: string): Promise<Uint8Array> {
  return new Uint8Array(await sub().decrypt({ name: 'AES-GCM', iv: buf(unb64(e.iv)), additionalData: buf(enc.encode(zusatz)) }, schluessel, buf(unb64(e.daten))));
}
const kAusRoh = (roh: Uint8Array) => sub().importKey('raw', buf(roh), 'AES-GCM', true, ['encrypt', 'decrypt']);

/** Fingerabdruck eines öffentlichen Schlüssels: 16 Hex-Zeichen in Vierergruppen */
export async function fingerabdruck(jwk: JsonWebKey): Promise<string> {
  const h = new Uint8Array(await sub().digest('SHA-256', buf(enc.encode(`${jwk.crv}|${jwk.x}|${jwk.y}`))));
  return Array.from(h.slice(0, 8), b => b.toString(16).padStart(2, '0')).join('').toUpperCase().replace(/(.{4})(?!$)/g, '$1 ');
}

async function fuerLehrkraft(roh: Uint8Array, oeffentlich: JsonWebKey, kid: string, name = ''): Promise<FuerLehrkraft> {
  const lk = await sub().importKey('jwk', oeffentlich, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const einmal = await sub().generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveKey']);
  const geteilt = await sub().deriveKey({ name: 'ECDH', public: lk }, einmal.privateKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const pub = await sub().exportKey('jwk', einmal.publicKey);
  return { ...(await einpacken(geteilt, roh, `lehrkraft|${kid}`)), fp: await fingerabdruck(oeffentlich), einmal: { kty: pub.kty, crv: pub.crv, x: pub.x, y: pub.y }, ...(name ? { name: name.slice(0, 80) } : {}) };
}

/** K für alle Lehrkräfte einpacken (doppelte Fingerabdrücke fallen weg); mindestens eine */
async function fuerLehrkraefte(roh: Uint8Array, lehr: readonly LehrOeffentlich[], kid: string): Promise<Pick<SchutzKopf, 'lehrkraft' | 'weitere'>> {
  const eindeutig = lehr.filter((l, i) => lehr.findIndex(x => x.fp === l.fp) === i);
  if (!eindeutig.length) throw new SchutzFehler('fehlt', 'Es gibt keinen Schlüssel der Lehrkraft.');
  const alle = await Promise.all(eindeutig.map(l => fuerLehrkraft(roh, l.jwk, kid, l.name)));
  return { lehrkraft: alle[0], ...(alle.length > 1 ? { weitere: alle.slice(1) } : {}) };
}
/** Für wen der Kopf eingepackt ist */
export const lehrEintraege = (kopf: SchutzKopf): FuerLehrkraft[] => [kopf.lehrkraft, ...(kopf.weitere ?? [])];
export const lehrFps = (kopf: SchutzKopf): string[] => lehrEintraege(kopf).map(l => l.fp);
/** Ist der Kopf genau für diese Lehrkräfte eingepackt? */
export function lehrGleich(kopf: SchutzKopf, lehr: readonly LehrOeffentlich[]): boolean {
  const a = new Set(lehrFps(kopf)), b = new Set(lehr.map(l => l.fp));
  return a.size === b.size && [...a].every(x => b.has(x));
}
async function fuerPasswort(roh: Uint8Array, passwort: string, kid: string, runden: number): Promise<SchutzKopf['passwort']> {
  const salz = zufall(16);
  return { ...(await einpacken(await ausPasswort(passwort, salz, runden), roh, `passwort|${kid}`)), salz: b64(salz), runden };
}

/** Neuen Schutz anlegen: Projektschlüssel K, eingepackt für das Passwort und für jede Lehrkraft der Liste */
export async function schutzAnlegen(passwort: string, lehr: readonly LehrOeffentlich[], wer: string, jetzt: string, runden = RUNDEN): Promise<Schluessel> {
  if (passwort.length < PASSWORT_MIN) throw new SchutzFehler('passwort', `Das Passwort braucht mindestens ${PASSWORT_MIN} Zeichen.`);
  const roh = zufall(32); const kid = b64(zufall(9));
  const kopf: SchutzKopf = { v: 1, kid, passwort: await fuerPasswort(roh, passwort, kid, runden), ...(await fuerLehrkraefte(roh, lehr, kid)), gesetztVon: wer, gesetztAm: jetzt };
  return { kopf, k: await kAusRoh(roh) };
}

/** Mit dem Passwort des Teams öffnen; wirft bei falschem Passwort */
export async function mitPasswort(kopf: SchutzKopf, passwort: string): Promise<Schluessel> {
  try {
    const roh = await auspacken(await ausPasswort(passwort, unb64(kopf.passwort.salz), kopf.passwort.runden), kopf.passwort, `passwort|${kopf.kid}`);
    return { kopf, k: await kAusRoh(roh) };
  } catch { throw new SchutzFehler('passwort', 'Das Passwort stimmt nicht.'); }
}

/** Mit dem privaten Schlüssel einer Lehrkraft öffnen, für die der Kopf eingepackt ist */
export async function mitLehrkraft(kopf: SchutzKopf, privat: CryptoKey, fp: string): Promise<Schluessel> {
  const e = lehrEintraege(kopf).find(l => l.fp === fp);
  if (!e) throw new SchutzFehler('lehrkraft', `Dieses Projekt ist für andere Schlüssel geschützt (${lehrEintraege(kopf).map(l => l.name ? `${l.name} ${l.fp}` : l.fp).join(', ')}).`);
  try {
    const einmal = await sub().importKey('jwk', e.einmal, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    const geteilt = await sub().deriveKey({ name: 'ECDH', public: einmal }, privat, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    return { kopf, k: await kAusRoh(await auspacken(geteilt, e, `lehrkraft|${kopf.kid}`)) };
  } catch { throw new SchutzFehler('lehrkraft', 'Der Schlüssel der Lehrkraft passt nicht zu diesem Projekt.'); }
}

/** Neues Passwort: K bleibt, nur der Kopf ändert sich; dabei auch für die aktuellen Lehrkräfte neu einpacken (leer: wie bisher) */
export async function passwortNeu(s: Schluessel, passwort: string, lehr: readonly LehrOeffentlich[] | null, wer: string, jetzt: string, runden = RUNDEN): Promise<Schluessel> {
  if (passwort.length < PASSWORT_MIN) throw new SchutzFehler('passwort', `Das Passwort braucht mindestens ${PASSWORT_MIN} Zeichen.`);
  const roh = new Uint8Array(await sub().exportKey('raw', s.k));
  const { weitere: _alt, ...ohne } = s.kopf;
  const kopf: SchutzKopf = {
    ...(lehr?.length ? ohne : s.kopf), passwort: await fuerPasswort(roh, passwort, s.kopf.kid, runden),
    ...(lehr?.length ? await fuerLehrkraefte(roh, lehr, s.kopf.kid) : {}),
    gesetztVon: wer, gesetztAm: jetzt,
  };
  return { kopf, k: s.k };
}

/** Nur die Lehrkräfte neu einpacken (Liste der Schul-IT hat sich geändert); Passwort und K bleiben */
export async function lehrkraefteNeu(s: Schluessel, lehr: readonly LehrOeffentlich[]): Promise<Schluessel> {
  const roh = new Uint8Array(await sub().exportKey('raw', s.k));
  const { weitere: _alt, ...ohne } = s.kopf;
  return { kopf: { ...ohne, ...(await fuerLehrkraefte(roh, lehr, s.kopf.kid)) }, k: s.k };
}

/* ───────── Dateien ───────── */

const TEXT_MARKE = 'projektwerk-geschuetzt';
const BIN_MARKE = enc.encode('PWG1');

const obj = (v: unknown): Record<string, unknown> | null => v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : null;
function kopfPruefen(v: unknown): SchutzKopf | null {
  const k = obj(v); if (!k || k.v !== 1 || typeof k.kid !== 'string') return null;
  const p = obj(k.passwort), l = obj(k.lehrkraft);
  if (!p || !l || typeof p.salz !== 'string' || typeof p.runden !== 'number' || typeof p.iv !== 'string' || typeof p.daten !== 'string') return null;
  const lehrOk = (x: Record<string, unknown> | null) => !!x && typeof x.fp === 'string' && !!obj(x.einmal) && typeof x.iv === 'string' && typeof x.daten === 'string';
  if (!lehrOk(l)) return null;
  if (k.weitere !== undefined && (!Array.isArray(k.weitere) || !k.weitere.every(x => lehrOk(obj(x))))) return null;
  return k as unknown as SchutzKopf;
}

/** Schutz aus dem Text von `projekt.pw`; null = nicht geschützt */
export function schutzKopfLesen(text: string | undefined): SchutzKopf | null {
  if (!text) return null;
  try { return kopfPruefen(obj(JSON.parse(text.replace(/^﻿/, '')))?.geschuetzt); } catch { return null; }
}
/** ist dieser Text verschlüsselt? */
export function istGeschuetztText(pfad: string, text: string): boolean {
  if (pfad === EINSTIEG) return schutzKopfLesen(text) !== null;
  return text.includes(`"${TEXT_MARKE}"`);
}
export const istGeschuetztBin = (d: Uint8Array): boolean => d.length > 16 && BIN_MARKE.every((b, i) => d[i] === b);

export async function textVer(pfad: string, text: string, s: Schluessel): Promise<string> {
  const e = await einpacken(s.k, enc.encode(text), `datei|${pfad}`);
  return JSON.stringify(pfad === EINSTIEG ? { format: 'projektwerk', geschuetzt: s.kopf, ...e } : { format: TEXT_MARKE, kid: s.kopf.kid, ...e }) + '\n';
}
export async function textEnt(pfad: string, text: string, s: Schluessel): Promise<string> {
  try {
    const o = JSON.parse(text);
    return dec.decode(await auspacken(s.k, { iv: o.iv, daten: o.daten }, `datei|${pfad}`));
  } catch { throw new SchutzFehler('kaputt', `${pfad} ist beschädigt oder gehört nicht zu diesem Projekt.`); }
}
export async function binVer(name: string, d: Uint8Array, s: Schluessel): Promise<Uint8Array> {
  const iv = zufall(12);
  const ct = new Uint8Array(await sub().encrypt({ name: 'AES-GCM', iv: buf(iv), additionalData: buf(enc.encode(`anhang|${name}`)) }, s.k, buf(d)));
  const r = new Uint8Array(4 + 12 + ct.length); r.set(BIN_MARKE); r.set(iv, 4); r.set(ct, 16);
  return r;
}
export async function binEnt(name: string, d: Uint8Array, s: Schluessel): Promise<Uint8Array> {
  try {
    return new Uint8Array(await sub().decrypt({ name: 'AES-GCM', iv: buf(d.subarray(4, 16)), additionalData: buf(enc.encode(`anhang|${name}`)) }, s.k, buf(d.subarray(16))));
  } catch { throw new SchutzFehler('kaputt', `Der Anhang ${name} ist beschädigt oder gehört nicht zu diesem Projekt.`); }
}

/** alle Texte verschlüsseln (projekt.pw mit Kopf) */
export async function dateienVer(d: Dateien, s: Schluessel): Promise<Dateien> {
  const r: Dateien = {};
  for (const [p, t] of Object.entries(d)) r[p] = await textVer(p, t, s);
  return r;
}
/**
 * Texte entschlüsseln. Unverschlüsselte Dateien (zum Beispiel von einem PC, der vom Schutz noch nichts wusste) gehen
 * durch und stehen in `klar`, damit sie beim nächsten Speichern verschlüsselt werden; beschädigte stehen in `kaputt`.
 */
export async function dateienEnt(d: Dateien, s: Schluessel | null): Promise<{ dateien: Dateien; klar: string[]; kaputt: string[] }> {
  const dateien: Dateien = {}; const klar: string[] = []; const kaputt: string[] = [];
  for (const [p, t] of Object.entries(d)) {
    if (!istGeschuetztText(p, t)) { dateien[p] = t; if (s) klar.push(p); continue; }
    if (!s) throw new SchutzFehler('neu', 'Das Projekt ist mit einem Passwort geschützt.');
    try { dateien[p] = await textEnt(p, t, s); } catch { kaputt.push(p); }
  }
  return { dateien, klar, kaputt };
}
export async function bilderVer(b: Bilder, s: Schluessel): Promise<Bilder> {
  const r: Bilder = {};
  for (const [n, d] of Object.entries(b)) r[n] = istGeschuetztBin(d) ? d : await binVer(n, d, s);
  return r;
}
export async function bilderEnt(b: Bilder, s: Schluessel | null): Promise<{ bilder: Bilder; kaputt: string[] }> {
  const bilder: Bilder = {}; const kaputt: string[] = [];
  for (const [n, d] of Object.entries(b)) {
    if (!istGeschuetztBin(d)) { bilder[n] = d; continue; }
    if (!s) throw new SchutzFehler('neu', 'Das Projekt ist mit einem Passwort geschützt.');
    try { bilder[n] = await binEnt(n, d, s); } catch { kaputt.push(n); }
  }
  return { bilder, kaputt };
}

/* ───────── Schlüssel der Lehrkraft ───────── */

export interface LehrSchluesselDatei {
  format: typeof LEHR_FORMAT;
  v: 1;
  oeffentlich: JsonWebKey;
  fp: string;
  privat: Eingepackt & { salz: string; runden: number };
  angelegt: string;
  hinweis: string;
}

/** Schlüsselpaar der Lehrkraft anlegen; der private Teil wird mit ihrem Schlüssel-Passwort verschlüsselt */
export async function lehrSchluesselAnlegen(passwort: string, jetzt: string, runden = RUNDEN): Promise<{ datei: LehrSchluesselDatei; privat: CryptoKey }> {
  if (passwort.length < LEHR_PASSWORT_MIN) throw new SchutzFehler('passwort', `Das Schlüssel-Passwort braucht mindestens ${LEHR_PASSWORT_MIN} Zeichen.`);
  const paar = await sub().generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveKey']);
  const pub = await sub().exportKey('jwk', paar.publicKey);
  const oeffentlich: JsonWebKey = { kty: pub.kty, crv: pub.crv, x: pub.x, y: pub.y };
  const pkcs8 = new Uint8Array(await sub().exportKey('pkcs8', paar.privateKey));
  const salz = zufall(16);
  const privat = { ...(await einpacken(await ausPasswort(passwort, salz, runden), pkcs8, 'lehrkraft-privat')), salz: b64(salz), runden };
  const datei: LehrSchluesselDatei = {
    format: LEHR_FORMAT, v: 1, oeffentlich, fp: await fingerabdruck(oeffentlich), privat, angelegt: jetzt,
    hinweis: 'Schlüssel der Lehrkraft für geschützte ProjektWerk-Projekte. Der private Teil ist mit dem Schlüssel-Passwort verschlüsselt. Nicht löschen: Ohne diese Datei und das Passwort öffnet die Lehrkraft geschützte Projekte nicht.',
  };
  return { datei, privat: await privatImport(pkcs8) };
}
const privatImport = (pkcs8: Uint8Array) => sub().importKey('pkcs8', buf(pkcs8), { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']);

export function lehrSchluesselLesen(text: string | null | undefined): LehrSchluesselDatei | null {
  if (!text) return null;
  try {
    const o = obj(JSON.parse(text.replace(/^﻿/, '')));
    const pub = obj(o?.oeffentlich), p = obj(o?.privat);
    if (!o || o.format !== LEHR_FORMAT || !pub || pub.crv !== 'P-256' || typeof pub.x !== 'string' || typeof pub.y !== 'string') return null;
    if (!p || typeof p.salz !== 'string' || typeof p.iv !== 'string' || typeof p.daten !== 'string' || typeof p.runden !== 'number') return null;
    return o as unknown as LehrSchluesselDatei;
  } catch { return null; }
}
/** öffentlicher Schlüssel: JWK oder ganze Schlüsseldatei */
export function oeffentlichLesen(v: unknown): JsonWebKey | null {
  const o = obj(v); if (!o) return null;
  const jwk = obj(o.oeffentlich) ?? o;
  return jwk.kty === 'EC' && jwk.crv === 'P-256' && typeof jwk.x === 'string' && typeof jwk.y === 'string' ? { kty: 'EC', crv: 'P-256', x: jwk.x, y: jwk.y } : null;
}
/**
 * `lehrkraftSchluessel` der Einstellungsdatei: ein Schlüssel oder eine Liste; jeder Eintrag ein JWK (mit `name`) oder
 * eine ganze Schlüsseldatei. Ungültige Einträge und doppelte fallen weg.
 */
export async function oeffentlicheLesen(v: unknown): Promise<LehrOeffentlich[]> {
  const r: LehrOeffentlich[] = [];
  for (const e of (Array.isArray(v) ? v : [v]).slice(0, 20)) {
    const jwk = oeffentlichLesen(e); if (!jwk) continue;
    const fp = await fingerabdruck(jwk);
    const n = obj(e)?.name;
    if (!r.some(x => x.fp === fp)) r.push({ jwk, fp, name: typeof n === 'string' ? n.trim().slice(0, 80) : '' });
  }
  return r;
}
/** Eintrag für die Einstellungsdatei (öffentlicher Teil mit Namen) */
export const eintragFuerEinstellungen = (l: LehrOeffentlich): Record<string, string> => ({ name: l.name, kty: 'EC', crv: 'P-256', x: l.jwk.x ?? '', y: l.jwk.y ?? '' });

export async function lehrSchluesselOeffnen(datei: LehrSchluesselDatei, passwort: string): Promise<CryptoKey> {
  try {
    const pkcs8 = await auspacken(await ausPasswort(passwort, unb64(datei.privat.salz), datei.privat.runden), datei.privat, 'lehrkraft-privat');
    return await privatImport(pkcs8);
  } catch { throw new SchutzFehler('passwort', 'Das Schlüssel-Passwort stimmt nicht.'); }
}

/** Passwortstärke grob, für einen Hinweis (keine Regel) */
export function passwortHinweis(p: string): string {
  if (p.length < PASSWORT_MIN) return `Noch ${PASSWORT_MIN - p.length} Zeichen.`;
  const arten = [/[a-zäöüß]/, /[A-ZÄÖÜ]/, /\d/, /[^\wäöüÄÖÜß]/].filter(r => r.test(p)).length;
  return p.length >= 12 || (p.length >= 8 && arten >= 3) ? 'Gut.' : 'Geht. Länger ist sicherer, zum Beispiel ein kurzer Satz.';
}
