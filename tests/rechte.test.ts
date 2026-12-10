import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { ANHAENGE, UNTERORDNER } from '../src/core/ordner';
import { VERLAUF } from '../src/core/teamverlauf';

/** Die Windows-App darf nur Pfade lesen und schreiben, die in den Rechten stehen; fehlt ein Ordner, meldet sie „forbidden path“ */
describe('Rechte der Windows-App', () => {
  const rechte = JSON.parse(readFileSync('src-tauri/capabilities/default.json', 'utf8')) as { permissions: (string | { identifier: string; allow?: { path: string }[] })[] };
  const scope = rechte.permissions.find(x => typeof x === 'object' && x.identifier === 'fs:scope') as { allow: { path: string }[] };
  const pfade = new Set(scope.allow.map(x => x.path));
  it.each([...UNTERORDNER, VERLAUF, ANHAENGE])('Ordner %s mit Inhalt ist freigegeben', o => {
    expect(pfade.has(`**/${o}`)).toBe(true);
    expect(pfade.has(`**/${o}/*`)).toBe(true);
  });
  it.each([...UNTERORDNER, VERLAUF, ANHAENGE])('Einlesen im Hintergrund (laufwerk.rs) kennt den Ordner %s', o => {
    const rs = readFileSync('src-tauri/src/laufwerk.rs', 'utf8');
    const liste = rs.slice(rs.indexOf('pub const UNTERORDNER'), rs.indexOf('];', rs.indexOf('pub const UNTERORDNER')));
    expect(liste).toContain(`"${o}"`);
  });
});
