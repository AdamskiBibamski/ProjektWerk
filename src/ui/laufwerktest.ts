/**
 * Laufwerktest (Konzept 1.3 und Etappe 3, „Messung auf einem Schul-PC“): Klappt Lesen, Schreiben und Umbenennen im
 * Tauschordner, wie schnell ist das Einlesen, und sehen sich zwei PCs? Am besten auf zwei PCs gleichzeitig im selben
 * Ordner starten. Das Ergebnis ist ein Text zum Kopieren, zum Beispiel für die Schul-IT.
 */
import { imSystemDialog } from '../systemdialog';
import { esc } from '../core/text';
import { isTauri } from '../platform';
import { sicherSchreiben, verbinden } from '../laufwerk';
import { dialog } from './dialog';

const ORDNER = 'projektwerk-laufwerktest';
const DAUER_S = 30;
const TAKT_S = 5;
const ANZAHL = 30;

interface Ablage {
  ort: string;
  anlegen(): Promise<void>;
  schreiben(name: string, text: string): Promise<void>;
  lesen(name: string): Promise<string>;
  liste(): Promise<string[]>;
  loeschen(name: string): Promise<void>;
}

async function tauriAblage(): Promise<Ablage | null> {
  const { open } = await import('@tauri-apps/plugin-dialog');
  const eltern = await imSystemDialog(() => open({ directory: true, recursive: true, title: 'Ordner für den Test wählen (zum Beispiel der Tauschordner der Klasse)' }));
  if (!eltern || Array.isArray(eltern)) return null;
  const f = await import('@tauri-apps/plugin-fs');
  const d = verbinden(eltern, ORDNER);
  return {
    ort: d,
    async anlegen() { if (!(await f.exists(d))) await f.mkdir(d, { recursive: true }); },
    schreiben: (n, t) => sicherSchreiben(verbinden(d, n), t),
    lesen: n => f.readTextFile(verbinden(d, n)),
    async liste() { const l = await f.readDir(d); const out: string[] = []; for (const e of l) if (e.isFile && e.name.endsWith('.json')) { await f.stat(verbinden(d, e.name)); out.push(e.name); } return out; },
    loeschen: n => f.remove(verbinden(d, n)),
  };
}

function browserAblage(): Ablage {
  const k = (n: string) => `projektwerk-laufwerktest:${n}`;
  return {
    ort: 'Testordner im Browser',
    async anlegen() { /* nichts */ },
    async schreiben(n, t) { localStorage.setItem(k(n), t); },
    async lesen(n) { const v = localStorage.getItem(k(n)); if (v === null) throw new Error('Datei fehlt'); return v; },
    async liste() { const o: string[] = []; for (let i = 0; i < localStorage.length; i++) { const x = localStorage.key(i)!; if (x.startsWith(k(''))) o.push(x.slice(k('').length)); } return o; },
    async loeschen(n) { localStorage.removeItem(k(n)); },
  };
}

const ms = async <T>(fn: () => Promise<T>): Promise<[T, number]> => { const t = performance.now(); const r = await fn(); return [r, Math.round(performance.now() - t)]; };

export async function laufwerkTesten(pc: string, konto: string): Promise<void> {
  const ablage = isTauri() ? await tauriAblage() : browserAblage();
  if (!ablage) return;
  const zeilen: string[] = []; let fertig = false; let abgebrochen = false;
  const inhalt = `<p>Der Test schreibt kleine Dateien in <span class="mono">${esc(ablage.ort)}</span>, liest sie wieder und schaut ${DAUER_S} Sekunden lang, ob andere PCs mittesten. Starte ihn am besten auf zwei PCs gleichzeitig.</p>
    <pre class="testausgabe" id="ltAus" aria-live="polite">Test läuft …</pre>`;
  const d = dialog({ titel: 'Laufwerk testen', inhalt, abbruch: 'zu', breite: 600, klasse: 'laufwerktest-dlg',
    knoepfe: [{ wert: 'kopieren', text: 'Ergebnis kopieren' }, { wert: 'zu', text: 'Schließen', art: 'primaer' }],
    pruefen: w => { if (w === 'kopieren') { void navigator.clipboard?.writeText(zeilen.join('\n')); return false; } abgebrochen = true; return true; } });
  const aus = document.querySelector<HTMLElement>('#ltAus')!;
  const zeig = (z: string) => { zeilen.push(z); aus.textContent = zeilen.join('\n') + (fertig ? '' : '\n…'); aus.scrollTop = aus.scrollHeight; };
  // Name dieses Testlaufs: PC und Konto (im Browser teilen sich Tabs eine PC-Kennung)
  const ich = `${pc}${konto ? '-' + konto.replace(/[^\p{L}\p{N}_-]+/gu, '') : ''}`;
  const marke = `pc-${ich}.json`;
  try {
    zeig(`ProjektWerk Laufwerktest · ${new Date().toLocaleString('de-DE')} · PC ${pc}${konto ? ` · Konto ${konto}` : ''}`);
    zeig(`Ort: ${ablage.ort}`);
    await ablage.anlegen();
    const [, tSchreiben] = await ms(async () => { for (let i = 0; i < ANZAHL; i++) await ablage.schreiben(`${ich}-${i}.json`, JSON.stringify({ i, pc, fuell: 'x'.repeat(400) })); });
    zeig(`✓ ${ANZAHL} Dateien geschrieben (über temporäre Datei und Umbenennen): ${tSchreiben} ms, ${Math.round(tSchreiben / ANZAHL)} ms je Datei`);
    const [, tUeber] = await ms(() => ablage.schreiben(`${ich}-0.json`, JSON.stringify({ i: 0, pc, neu: true })));
    const zurueck = JSON.parse(await ablage.lesen(`${ich}-0.json`));
    zeig(zurueck.neu ? `✓ vorhandene Datei überschrieben: ${tUeber} ms` : '✕ Überschreiben hat nicht geklappt');
    const [liste, tListe] = await ms(() => ablage.liste());
    zeig(`✓ Ordner eingelesen (${liste.length} Dateien mit Stempel): ${tListe} ms`);
    const [, tLesen] = await ms(async () => { for (let i = 0; i < ANZAHL; i++) await ablage.lesen(`${ich}-${i}.json`); });
    zeig(`✓ ${ANZAHL} Dateien gelesen: ${tLesen} ms, ${Math.round(tLesen / ANZAHL)} ms je Datei`);
    zeig(`Jetzt ${DAUER_S} s lang alle ${TAKT_S} s: eigene Marke schreiben, Ordner einlesen, andere PCs suchen …`);
    const gesehen = new Map<string, number>(); let maxEinlesen = 0; let fehler = 0;
    for (let s = 0; s < DAUER_S && !abgebrochen; s += TAKT_S) {
      try {
        await ablage.schreiben(marke, JSON.stringify({ pc: ich, konto, zeit: new Date().toISOString() }));
        const [l, t] = await ms(() => ablage.liste()); maxEinlesen = Math.max(maxEinlesen, t);
        for (const n of l.filter(x => x.startsWith('pc-') && x !== marke)) {
          try { const o = JSON.parse(await ablage.lesen(n)); const alter = Math.round((Date.now() - +new Date(o.zeit)) / 1000); if (alter < 60) gesehen.set(String(o.pc), alter); } catch { fehler++; }
        }
      } catch { fehler++; }
      await new Promise(r => setTimeout(r, TAKT_S * 1000));
    }
    zeig(`✓ Einlesen dauerte höchstens ${maxEinlesen} ms${fehler ? `, ${fehler} Lesefehler (zum Beispiel halb geschriebene Datei)` : ', keine Lesefehler'}`);
    zeig(gesehen.size ? `✓ andere PCs im selben Ordner gesehen: ${[...gesehen.keys()].join(', ')}` : '– keinen anderen PC gesehen (nur dieser PC hat getestet)');
    for (let i = 0; i < ANZAHL; i++) { try { await ablage.loeschen(`${ich}-${i}.json`); } catch { /* egal */ } }
    try { await ablage.loeschen(marke); } catch { /* egal */ }
    zeig('✓ eigene Testdateien wieder gelöscht');
    zeig(tListe < 1500 && maxEinlesen < 2500 ? 'Ergebnis: Der Ordner eignet sich für Projektordner.' : 'Ergebnis: Das Laufwerk ist langsam. Projektordner gehen, aber Änderungen anderer erscheinen verzögert.');
  } catch (e) {
    zeig(`✕ Fehler: ${e instanceof Error ? e.message : String(e)}`);
    zeig('Ergebnis: In diesem Ordner kann ProjektWerk nicht arbeiten. Bitte das Ergebnis an die Schul-IT geben.');
  }
  fertig = true; aus.textContent = zeilen.join('\n');
  await d;
}
