/**
 * Dateien aus Maßwerk, RoboWerk und SimWerk an Arbeitspaketen und Tests (Etappe 6): anhängen (Kopie in den
 * Projektordner), mit dem Programm öffnen, bei Maßwerk die Teile ansehen und in die Stückliste der Doku übernehmen.
 */
import { naechsteId, type Projekt } from '../core/modell';
import { esc } from '../core/text';
import { anzeigeName, ENDUNGEN, inStueckliste, masswerkTeile, MAX_BYTES, PROGRAMME, programmVon, werkdateiName, type Werkdatei } from '../core/werkdateien';
import { anhangAblegen } from './bilder';
import { dialog } from './dialog';
import type { Formular } from './formular';
import type { Kontext } from './kontext';
import { symbolHtml } from './symbole';

async function pruef8(d: Uint8Array): Promise<string> {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', d as BufferSource));
  return Array.from(h.slice(0, 4), b => b.toString(16).padStart(2, '0')).join('');
}

/** Dateien wählen und in den Speicher der Anhänge legen; Ergebnis: Namen in `anhaenge/` */
export function werkdateienWaehlen(k: Kontext): Promise<string[]> {
  return new Promise(resolve => {
    const i = document.createElement('input');
    i.type = 'file'; i.multiple = true; i.accept = ENDUNGEN.map(e => '.' + e).join(',');
    i.onchange = async () => {
      const namen: string[] = []; const fehler: string[] = [];
      for (const f of Array.from(i.files || [])) {
        if (f.size > MAX_BYTES) { fehler.push(`${f.name} ist größer als ${MAX_BYTES / 1024 / 1024} MB`); continue; }
        const d = new Uint8Array(await f.arrayBuffer());
        const n = werkdateiName(f.name, await pruef8(d));
        if (!n) { fehler.push(`${f.name} ist keine Datei aus Maßwerk, RoboWerk oder SimWerk`); continue; }
        anhangAblegen(n, d); namen.push(n);
      }
      if (fehler.length) k.meldung(`Nicht angehängt: ${fehler.join('; ')}.`);
      resolve(namen);
    };
    i.oncancel = () => resolve([]);
    i.click();
  });
}

type Halter = { dateien: Werkdatei[] };

/** Abschnitt „Dateien aus der Werk-Familie“ in den Eigenschaften; `finde` holt Arbeitspaket oder Test aus dem Projekt */
export function werkdateienAbschnitt(f: Formular, k: Kontext, schluessel: string, x: Halter, was: string, finde: (q: Projekt) => Halter): string {
  const zeilen = x.dateien.map((d, i) => {
    const pr = programmVon(d.datei); const name = anzeigeName(d.datei);
    const am = d.am ? new Date(d.am) : null;
    const unter = [pr ? PROGRAMME[pr].name : '', am && !isNaN(+am) ? `${am.getDate()}.${am.getMonth() + 1}.` : '', d.von].filter(Boolean).join(' · ');
    return `<li><span class="wd-zeichen ${pr ?? ''}" aria-hidden="true">${symbolHtml('anhang', 13)}</span>
      <span class="wd-text"><b title="${esc(name)}">${esc(name)}</b><small>${esc(unter)}</small></span>
      <span class="wd-knoepfe">${f.knopf(`${schluessel}-wo${i}`, 'Öffnen', () => k.dateiOeffnen(d.datei), { klasse: 'still klein', titel: pr ? `In ${PROGRAMME[pr].name} öffnen` : 'Öffnen' })}
      ${pr === 'masswerk' ? f.knopf(`${schluessel}-wt${i}`, 'Teile …', () => void teileZeigen(k, d.datei), { klasse: 'still klein', titel: 'Teile aus dieser Maßwerk-Datei ansehen und in die Stückliste übernehmen' }) : ''}
      ${f.sym(`${schluessel}-ww${i}`, 'loeschen', 'Verweis entfernen (die Datei bleibt im Projektordner)', () => k.aendern(`Datei entfernt: ${name}`, q => { finde(q).dateien.splice(i, 1); }))}</span></li>`;
  }).join('');
  return `<div class="feld"><span>Dateien aus Maßwerk, RoboWerk, SimWerk</span>
    ${zeilen ? `<ul class="werkdateien">${zeilen}</ul>` : ''}
    <p class="zeilenknoepfe">${f.knopf(`${schluessel}-wneu`, `${symbolHtml('anhang', 15)}Datei anhängen`, () => void werkdateiAn(k, was, finde))}</p></div>`;
}

/** Dateien wählen und an Arbeitspaket oder Test hängen */
export async function werkdateiAn(k: Kontext, was: string, finde: (q: Projekt) => Halter): Promise<void> {
  const namen = await werkdateienWaehlen(k); if (!namen.length) return;
  const am = new Date().toISOString(); const von = k.person();
  k.aendern(namen.length === 1 ? `Datei an ${was}: ${anzeigeName(namen[0])}` : `${namen.length} Dateien an ${was}`, q => {
    const h = finde(q); for (const n of namen) if (!h.dateien.some(d => d.datei === n)) h.dateien.push({ datei: n, am, von });
  });
}

/** Teile einer Maßwerk-Datei zeigen; auf Wunsch in die Stückliste der Doku */
async function teileZeigen(k: Kontext, datei: string): Promise<void> {
  let teile;
  try { teile = masswerkTeile(await k.dateiText(datei)); } catch (e) { k.meldung(e instanceof Error ? e.message : String(e)); return; }
  const name = anzeigeName(datei);
  const neu = inStueckliste(k.projekt().doku.stueckliste, teile, datei, i => `x${i}`).length;
  const w = await dialog({
    titel: `Teile in ${name}`, abbruch: 'zu', breite: 640,
    inhalt: teile.length ? `<table class="tabelle wd-teile"><thead><tr><th>Teil</th><th class="zahl">Anzahl</th><th>Werkstoff</th><th class="zahl">Dicke (mm)</th><th>Fertigung</th><th>Maß (mm)</th></tr></thead><tbody>
      ${teile.map(t => `<tr><td class="text">${esc(t.name)}</td><td class="zahl">${t.anzahl}</td><td class="text">${esc(t.werkstoff || '–')}</td><td class="zahl">${esc(t.dicke || '–')}</td><td class="text">${esc(t.fertigung || '–')}</td><td class="text">${esc(t.mass || '–')}</td></tr>`).join('')}</tbody></table>
      <p class="erklaerung">${neu ? `${neu === teile.length ? 'Alle Teile können' : `${neu} von ${teile.length} Teilen können`} in die Stückliste der Dokumentation. Kosten und Bezugsquelle ergänzt ihr dort.` : 'Alle Teile stehen schon in der Stückliste der Doku.'}</p>`
      : '<p>In dieser Datei stehen keine Teile (zum Beispiel ein Fachwerk).</p>',
    knoepfe: [{ wert: 'zu', text: 'Schließen' }, ...(neu ? [{ wert: 'ok', text: 'In die Stückliste übernehmen', art: 'primaer' as const }] : [])],
  });
  if (w !== 'ok') return;
  k.aendern(`Stückliste aus ${name}`, q => {
    const zeilen = inStueckliste(q.doku.stueckliste, teile, datei, () => '');
    for (const z of zeilen) { z.id = naechsteId('ST', q.doku.stueckliste, 2); q.doku.stueckliste.push(z); }
  });
  k.meldung(`${neu} ${neu === 1 ? 'Teil steht' : 'Teile stehen'} jetzt in der Stückliste (Dokumentation, Ergänzen).`);
}
