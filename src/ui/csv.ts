/**
 * „Aus Datei …“ an Messreihe und Stückliste: CSV wählen, Spalten zuordnen, Vorschau ansehen, dann übernehmen.
 * Erkannt und umgerechnet wird in core/csv.ts.
 */
import { naechsteId } from '../core/modell';
import {
  csvLesen, csvText, grammMoeglich, messreiheAus, messVorschlag, nummernSpalte, STUECK_FELDER, stueckProgramm, stueckTeile, stueckVorschlag,
  zahlSpalten, type MessWahl, type StueckWahl, type Tabelle,
} from '../core/csv';
import { hatWerte, type Messreihe } from '../core/messreihe';
import { esc } from '../core/text';
import { inStueckliste, stuecklisteAbgleichen } from '../core/werkdateien';
import { dialog } from './dialog';
import type { Kontext } from './kontext';
import { abgleichSaetze, abgleichSortiert, abgleichText } from './werkdateien';

const MAX = 2 * 1024 * 1024;
/** so viele Zeilen zeigt die Vorschau */
const VORSCHAU = 12;

/** CSV wählen und lesen; null bei Abbruch oder Fehler (mit Meldung) */
function tabelleWaehlen(k: Kontext): Promise<{ name: string; t: Tabelle } | null> {
  return new Promise(res => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = '.csv,.txt,text/csv';
    i.onchange = async () => {
      const f = i.files?.[0]; if (!f) { res(null); return; }
      try {
        if (f.size > MAX) throw new Error('Die Datei ist größer als 2 MB.');
        res({ name: f.name, t: csvLesen(csvText(new Uint8Array(await f.arrayBuffer()))) });
      } catch (e) { k.meldung(`${f.name}: ${e instanceof Error ? e.message : String(e)}`); res(null); }
    };
    i.oncancel = () => res(null);
    i.click();
  });
}

const auswahl = (id: string, titel: string, wert: number, spalten: readonly (readonly [number, string])[]) =>
  `<label class="feld"><span>${esc(titel)}</span><select data-csv="${id}">${spalten.map(([i, n]) => `<option value="${i}"${i === wert ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;

/** Messreihe aus einer CSV-Datei; `setzen` bekommt sie erst nach der Vorschau */
export async function messreiheAusDatei(k: Kontext, bisher: Messreihe | null, setzen: (was: string, m: Messreihe) => void): Promise<void> {
  const datei = await tabelleWaehlen(k); if (!datei) return;
  const { t, name } = datei; const w: MessWahl = messVorschlag(t);
  const zs = zahlSpalten(t).filter(i => i !== nummernSpalte(t));
  if (zs.length < 2) { k.meldung(`${name}: Für eine Messreihe braucht es mindestens zwei Spalten mit Zahlen.`); return; }
  const alle = t.kopf.map((n, i) => [i, n] as const);
  const ersetzt = hatWerte(bisher);
  let m = messreiheAus(t, w).m;
  const offen = dialog({
    titel: `Messreihe aus ${name}`, abbruch: 'zu', breite: 720, klasse: 'csv',
    inhalt: `<div class="csv-wahl">${auswahl('x', 'Was habt ihr verändert? (erste Spalte)', w.x, alle)}
        <fieldset><legend>Was habt ihr gemessen?</legend>${zs.map(i => `<label class="check" data-csv-zeile="${i}"><input type="checkbox" data-csv-y="${i}"${w.y.includes(i) ? ' checked' : ''}><span>${esc(t.kopf[i])}</span></label>`).join('')}</fieldset></div>
      <label class="check" data-csv-gramm><input type="checkbox" data-csv="gramm"${w.gramm ? ' checked' : ''}><span>Gewichtskraft in N als Masse in g übernehmen (geteilt durch 9,81 N/kg)</span></label>
      <div data-csv-vorschau></div>
      ${ersetzt ? '<p class="erklaerung box klein">Eure bisherigen Messwerte werden ersetzt. Strg+Z holt sie zurück.</p>' : ''}`,
    knoepfe: [{ wert: 'zu', text: 'Abbrechen' }, { wert: 'ok', text: ersetzt ? 'Messwerte ersetzen' : 'Übernehmen', art: 'primaer' }],
    pruefen: () => m.reihen.length > 0,
  });
  const d = document.querySelector<HTMLDialogElement>('dialog.csv')!;
  const zeigen = () => {
    w.x = Number(d.querySelector<HTMLSelectElement>('[data-csv=x]')!.value);
    w.y = [...d.querySelectorAll<HTMLInputElement>('[data-csv-y]')].filter(e => e.checked).map(e => Number(e.dataset.csvY)).filter(i => i !== w.x);
    d.querySelectorAll<HTMLElement>('[data-csv-zeile]').forEach(e => { e.hidden = Number(e.dataset.csvZeile) === w.x; });
    const moeglich = grammMoeglich(t, w.y);
    d.querySelector<HTMLElement>('[data-csv-gramm]')!.hidden = !moeglich;
    w.gramm = moeglich && d.querySelector<HTMLInputElement>('[data-csv=gramm]')!.checked;
    const r = messreiheAus(t, w); m = r.m;
    d.querySelector<HTMLElement>('[data-csv-vorschau]')!.innerHTML = m.reihen.length ? `<p class="csv-titel"><b>So kommt es ins Projekt</b></p>
      ${r.hinweise.map(h => `<p class="erklaerung box klein">${esc(h)}</p>`).join('')}
      <div class="csv-tab"><table class="tabelle"><thead><tr><th class="zahl">${esc(m.x)}</th>${m.reihen.map(n => `<th class="zahl">${esc(n)}</th>`).join('')}</tr></thead>
      <tbody>${m.werte.slice(0, VORSCHAU).map(z => `<tr>${z.map(v => `<td class="zahl mono">${esc(v || '–')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      ${m.werte.length > VORSCHAU ? `<p class="erklaerung">und ${m.werte.length - VORSCHAU} weitere Zeilen</p>` : ''}` : '<p class="erklaerung">Wählt mindestens eine Spalte mit Messwerten.</p>';
    d.querySelector<HTMLButtonElement>('footer .primaer')!.disabled = !m.reihen.length;
  };
  d.addEventListener('change', zeigen); zeigen();
  if (await offen !== 'ok') return;
  setzen(`Messreihe aus ${name}`, { ...m, ...(bisher?.diagramm ? { diagramm: bisher.diagramm } : {}), ...(bisher?.klassenbreite ? { klassenbreite: bisher.klassenbreite } : {}) });
  k.meldung(`${m.werte.length} ${m.werte.length === 1 ? 'Zeile' : 'Zeilen'} aus ${name} übernommen.`);
}

/** Teile aus einer CSV-Datei in die Stückliste der Doku, mit derselben Vorschau wie bei Maßwerk */
export async function stuecklisteAusDatei(k: Kontext): Promise<void> {
  const datei = await tabelleWaehlen(k); if (!datei) return;
  const { t, name } = datei; const w: StueckWahl = stueckVorschlag(t);
  if (w.benennung < 0) w.benennung = 0;
  const keine = [[-1, '– nicht übernehmen –'] as const, ...t.kopf.map((n, i) => [i, n] as const)];
  let teile = stueckTeile(t, w), geht = false;
  const offen = dialog({
    titel: `Stückliste aus ${name}`, abbruch: 'zu', breite: 760, klasse: 'csv',
    inhalt: `<div class="csv-wahl">${STUECK_FELDER.map(([id, titel]) => auswahl(id, titel, w[id], id === 'benennung' ? keine.slice(1) : keine)).join('')}</div><div data-csv-vorschau></div>`,
    knoepfe: [{ wert: 'zu', text: 'Abbrechen' }, { wert: 'ok', text: 'In die Stückliste übernehmen', art: 'primaer' }],
    pruefen: () => geht,
  });
  const d = document.querySelector<HTMLDialogElement>('dialog.csv')!;
  const zeigen = () => {
    for (const [id] of STUECK_FELDER) w[id] = Number(d.querySelector<HTMLSelectElement>(`[data-csv=${id}]`)!.value);
    teile = stueckTeile(t, w);
    const a = stuecklisteAbgleichen(k.projekt().doku.stueckliste, teile, name); const s = abgleichSaetze(a);
    geht = teile.length > 0 && !!s.was;
    d.querySelector<HTMLElement>('[data-csv-vorschau]')!.innerHTML = teile.length ? `<p class="erklaerung">${s.text}</p>
      <div class="csv-tab"><table class="tabelle wd-teile"><thead><tr><th>Benennung</th><th class="zahl">Anzahl</th><th>Material, Norm</th>${w.quelle >= 0 ? '<th>Bezugsquelle</th>' : ''}${w.kosten >= 0 ? '<th class="zahl">Kosten in €</th>' : ''}<th>Stückliste</th></tr></thead>
      <tbody>${abgleichSortiert(a.zeilen).map(z => `<tr><td class="text">${esc(z.teil.name)}</td><td class="zahl">${esc(String(z.teil.anzahl))}</td><td class="text">${esc(z.teil.werkstoff || '–')}</td>${w.quelle >= 0 ? `<td class="text">${esc(z.teil.quelle || '–')}</td>` : ''}${w.kosten >= 0 ? `<td class="zahl">${esc(z.teil.kosten || '–')}</td>` : ''}<td class="text">${abgleichText(z)}</td></tr>`).join('')}</tbody></table></div>`
      : '<p class="erklaerung">In der Spalte für die Benennung steht nichts. Wählt eine andere.</p>';
    const b = d.querySelector<HTMLButtonElement>('footer .primaer')!; b.disabled = !geht; b.textContent = s.anders ? 'Stückliste aktualisieren' : 'In die Stückliste übernehmen';
  };
  d.addEventListener('change', zeigen); zeigen();
  if (await offen !== 'ok') return;
  k.aendern(`Stückliste aus ${name}`, q => { q.doku.stueckliste = inStueckliste(q.doku.stueckliste, teile, name, l => naechsteId('ST', l, 2), stueckProgramm(t)); });
  k.meldung(`Die Stückliste ist auf dem Stand von ${name}.`);
}
