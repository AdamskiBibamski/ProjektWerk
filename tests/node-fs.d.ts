/** Nur für Tests, die Dateien aus dem Repository lesen (ohne @types/node) */
declare module 'node:fs' {
  export function readFileSync(pfad: string): Uint8Array;
  export function readFileSync(pfad: string, kodierung: 'utf8'): string;
}
