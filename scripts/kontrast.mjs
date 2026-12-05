// Kontrastmessung nach WCAG 2.2 für alle Farbschemata (Konzept Etappe 6). Liest die Variablen aus src/styles.css,
// legt halbtransparente Flächen auf ihren Untergrund und prüft Text (4,5 : 1) und Bedienelemente (3 : 1).
// Aufruf: node scripts/kontrast.mjs [--md docs/Kontrast.md]   Rückgabe 1, wenn ein Paar durchfällt.
import { readFileSync, writeFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const block = sel => {
  const m = new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\{([^}]*)\\}').exec(css);
  if (!m) throw new Error(`Block ${sel} fehlt in styles.css`);
  return Object.fromEntries([...m[1].matchAll(/--([\w-]+):\s*([^;]+);/g)].map(x => [x[1], x[2].trim()]));
};
const basis = block(':root');
const SCHEMATA = [
  ['Dunkel', basis],
  ['Hell', { ...basis, ...block('body.theme-hell') }],
  ['Hoher Kontrast (Beamer)', { ...basis, ...block('body.theme-kontrast') }],
  ['Farbenblind (Okabe-Ito)', { ...basis, ...block('body.theme-farbenblind') }],
];

function farbe(s) {
  s = s.trim();
  let m = /^#([0-9a-f]{6})$/i.exec(s);
  if (m) { const n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255, 1]; }
  m = /^#([0-9a-f]{3})$/i.exec(s);
  if (m) return [...m[1]].map(c => parseInt(c + c, 16)).concat(1);
  m = /^rgba?\(([^)]+)\)$/.exec(s);
  if (m) { const t = m[1].split(',').map(Number); return [t[0], t[1], t[2], t.length > 3 ? t[3] : 1]; }
  throw new Error(`Farbe nicht lesbar: ${s}`);
}
const ueber = (oben, unten) => { const a = oben[3]; return [0, 1, 2].map(i => oben[i] * a + unten[i] * (1 - a)).concat(1); };
const lum = c => { const k = c.slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * k[0] + 0.7152 * k[1] + 0.0722 * k[2]; };
const kontrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

// [Vordergrund, Untergrund (Liste: unten zuerst), Mindestwert, Beschreibung]
const PAARE = [
  ['text', ['bg'], 4.5, 'Text auf Hintergrund'],
  ['text', ['surf'], 4.5, 'Text auf Fläche'],
  ['text2', ['surf'], 4.5, 'Zweittext auf Fläche'],
  ['text2', ['surf2'], 4.5, 'Zweittext auf Feld'],
  ['text3', ['surf'], 4.5, 'Dritttext (Beschriftungen) auf Fläche'],
  ['text3', ['surf2'], 4.5, 'Dritttext auf Feld'],
  ['accent-text', ['surf'], 4.5, 'Akzenttext auf Fläche'],
  ['accent-text', ['surf', 'accent-bg'], 4.5, 'Akzenttext auf Akzentfläche'],
  ['accent-on', ['accent-flaeche'], 4.5, 'Hauptknopf'],
  ['ok-text', ['surf', 'ok-bg'], 4.5, '„erfüllt“'],
  ['fehler-text', ['surf', 'fehler-bg'], 4.5, 'Fehler'],
  ['hinweis-text', ['surf', 'hinweis-bg'], 4.5, 'Hinweis'],
  ['info-text', ['surf', 'info-bg'], 4.5, 'Info'],
  ['accent', ['bg'], 3, 'Fokusrahmen auf Hintergrund'],
  ['accent', ['surf2'], 3, 'Fokusrahmen auf Feld'],
  ['ok', ['surf'], 3, 'Ampel grün'],
  ['fehler', ['surf'], 3, 'Ampel rot'],
  ['hinweis', ['surf'], 3, 'Ampel gelb'],
];

let durchgefallen = 0;
const zeilen = [];
for (const [name, v] of SCHEMATA) {
  zeilen.push(`\n## ${name}\n`, '| Paar | Vordergrund | Untergrund | Kontrast | Mindestens | |', '|---|---|---|---:|---:|---|');
  for (const [vorne, hinten, min, was] of PAARE) {
    let grund = farbe(v[hinten[0]]);
    for (const h of hinten.slice(1)) grund = ueber(farbe(v[h]), grund);
    const k = kontrast(ueber(farbe(v[vorne]), grund), grund);
    const ok = k >= min; if (!ok) durchgefallen++;
    zeilen.push(`| ${was} | \`--${vorne}\` | ${hinten.map(h => `\`--${h}\``).join(' auf ')} | ${k.toFixed(2).replace('.', ',')} : 1 | ${String(min).replace('.', ',')} : 1 | ${ok ? 'erfüllt' : '**zu wenig**'} |`);
  }
}
const kopf = `# Kontrastmessung\n\nErzeugt mit \`node scripts/kontrast.mjs --md docs/Kontrast.md\` aus \`src/styles.css\`. Maßstab: WCAG 2.2, Stufe AA –\nText mindestens 4,5 : 1, Bedienelemente und Rahmen mindestens 3 : 1. Halbtransparente Flächen sind auf ihren\nUntergrund gerechnet.\n\nErgebnis: ${durchgefallen ? `**${durchgefallen} Paare zu schwach.**` : `alle ${PAARE.length * SCHEMATA.length} Paare in allen ${SCHEMATA.length} Farbschemata erfüllt.`}\n`;
const text = kopf + zeilen.join('\n') + '\n';
const md = process.argv.indexOf('--md');
if (md > 0) writeFileSync(process.argv[md + 1], text); else console.log(text);
console.error(durchgefallen ? `${durchgefallen} Paare zu schwach` : 'Alle Paare erfüllt');
process.exit(durchgefallen ? 1 : 0);
