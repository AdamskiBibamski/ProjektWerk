/** Legt das Musterprojekt als Paket an: npm run muster → beispiele/Musterprojekt_Kresse.pwz */
import { writeFileSync } from 'node:fs';
import { kresseMuster } from '../src/core/muster';
import { schreibplan } from '../src/core/ordner';
import { packen } from '../src/core/paket';

const p = kresseMuster();
const d = schreibplan(p, {}, 'muster', '2027-03-10T12:00:00.000Z').dateien;
writeFileSync(new URL('../beispiele/Musterprojekt_Kresse.pwz', import.meta.url), packen(d));
console.log(`beispiele/Musterprojekt_Kresse.pwz: ${Object.keys(d).length} Dateien`);
