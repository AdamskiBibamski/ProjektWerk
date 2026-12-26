/**
 * Dateien aus der Werk-Familie an Arbeitspaketen und Tests (Etappe 6): anhängen (Kopie in den
 * Projektordner), mit dem Programm öffnen, bei Maßwerk die Teile ansehen und in die Stückliste der Doku übernehmen.
 */
import { naechsteId, type Projekt } from '../core/modell';
import { esc } from '../core/text';
import { anzeigeName, ENDUNGEN, inStueckliste, masswerkTeile, MAX_BYTES, PROGRAMME, programmNamen, programmVon, stuecklisteAbgleichen, werkdateiName, type Abgleich, type Werkdatei } from '../core/werkdateien';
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
        if (!n) { fehler.push(`${f.name} ist keine Datei aus ${programmNamen('oder')}`); continue; }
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
  return `<div class="feld"><span>Dateien aus ${programmNamen('und')}</span>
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

/** Spalte „Stückliste“ der Vorschau: was die Übernahme mit dieser Zeile macht */
export function abgleichText(a: Abgleich): string {
  const material = a.material === undefined ? '' : `<br><small>Material dort: ${esc(a.material || 'leer')}, bleibt so</small>`;
  switch (a.art) {
    case 'neu': return '<b>neu</b>';
    case 'gleich': return `unverändert${material}`;
    case 'pruefen': return 'steht mehrfach da, bleibt so';
    case 'anders': return (a.alt === String(a.teil.anzahl) ? `<b>${a.weg.length + 1} Zeilen → 1</b>` : `<b>Anzahl ${esc(a.alt)} → ${a.teil.anzahl}</b>`) + material;
  }
}

/** was sich ändert, steht oben */
export function abgleichSortiert<A extends Abgleich>(zeilen: readonly A[]): A[] {
  const rang: Record<Abgleich['art'], number> = { anders: 0, pruefen: 1, neu: 2, gleich: 3 };
  return [...zeilen].sort((a, b) => rang[a.art] - rang[b.art]);
}

/** Zusammenfassung über der Vorschau (HTML); `was` ist leer, wenn es nichts zu übernehmen gibt */
export function abgleichSaetze({ zeilen, fehlt }: ReturnType<typeof stuecklisteAbgleichen>): { was: string; anders: number; text: string } {
  const zaehle = (art: Abgleich['art']) => zeilen.filter(z => z.art === art).length;
  const neu = zaehle('neu'), anders = zaehle('anders'), pruefen = zaehle('pruefen');
  const was = [neu ? `${neu} ${neu === 1 ? 'Teil kommt' : 'Teile kommen'} dazu` : '', anders ? `${anders} ${anders === 1 ? 'Zeile wird' : 'Zeilen werden'} aktualisiert` : ''].filter(Boolean).join(', ');
  const text = [
    was ? `Stückliste der Dokumentation: ${was}.` : pruefen ? '' : 'Alle Teile stehen schon in der Stückliste der Doku.',
    anders ? 'Kosten, Bezugsquelle und „Warum“ bleiben erhalten.' : neu ? 'Kosten und Bezugsquelle ergänzt ihr dort.' : '',
    pruefen ? `${pruefen} ${pruefen === 1 ? 'Teil steht' : 'Teile stehen'} mehrfach in der Stückliste, mit eigenen Angaben in mehreren Zeilen. Fasst sie dort selbst zusammen.` : '',
    fehlt.length ? `Nicht mehr in der Datei, bleibt in der Stückliste: ${[...new Set(fehlt.map(t => t.benennung))].map(esc).join(', ')}.` : '',
  ].filter(Boolean).join(' ');
  return { was, anders, text };
}

/** Teile einer Maßwerk-Datei zeigen, mit Vorschau, was sich in der Stückliste der Doku ändert; übernommen wird auf Knopfdruck */
async function teileZeigen(k: Kontext, datei: string): Promise<void> {
  let teile: ReturnType<typeof masswerkTeile>;
  try { teile = masswerkTeile(await k.dateiText(datei)); } catch (e) { k.meldung(e instanceof Error ? e.message : String(e)); return; }
  const name = anzeigeName(datei);
  const ab = stuecklisteAbgleichen(k.projekt().doku.stueckliste, teile, datei); const { was, anders, text } = abgleichSaetze(ab);
  const w = await dialog({
    titel: `Teile in ${name}`, abbruch: 'zu', breite: 760,
    inhalt: teile.length ? `<p class="erklaerung">${text}</p>
      <table class="tabelle wd-teile"><thead><tr><th>Teil</th><th class="zahl">Anzahl</th><th>Werkstoff</th><th class="zahl">Dicke (mm)</th><th>Fertigung</th><th>Maß (mm)</th><th>Stückliste</th></tr></thead><tbody>
      ${abgleichSortiert(ab.zeilen).map(a => { const t = a.teil; return `<tr><td class="text">${esc(t.name)}${t.kennung ? `<br><small>${esc(t.kennung)}</small>` : ''}</td><td class="zahl">${t.anzahl}</td><td class="text">${esc(t.werkstoff || '–')}</td><td class="zahl">${esc(t.dicke || '–')}</td><td class="text">${esc(t.fertigung || '–')}</td><td class="text">${esc(t.mass || '–')}</td><td class="text">${abgleichText(a)}</td></tr>`; }).join('')}</tbody></table>`
      : '<p>In dieser Datei stehen keine Teile (zum Beispiel ein Fachwerk).</p>',
    knoepfe: [{ wert: 'zu', text: 'Schließen' }, ...(was ? [{ wert: 'ok', text: anders ? 'Stückliste aktualisieren' : 'In die Stückliste übernehmen', art: 'primaer' as const }] : [])],
  });
  if (w !== 'ok') return;
  k.aendern(`Stückliste aus ${name}`, q => { q.doku.stueckliste = inStueckliste(q.doku.stueckliste, teile, datei, l => naechsteId('ST', l, 2)); });
  k.meldung(`Stückliste (Dokumentation, Ergänzen) ist auf dem Stand von ${name}.`);
}
