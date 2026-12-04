/**
 * ② Anforderungen (Konzept 5.2): Anforderungsliste nach VDI mit Fest- und Wunschforderung, Wert, Einheit,
 * Prüfkriterium. Eine Zeile anklicken wählt sie aus; Quelle, Änderungsvermerk, Verschieben und Löschen stehen dann
 * im Reiter „Eigenschaften“.
 */
import { naechsteId, nummer, type Anforderung, type Art, type Projekt } from '../core/modell';
import { esc } from '../core/text';
import { Formular } from './formular';
import { backlogZeichnen } from './backlog';
import { begriff } from '../core/begriffe';
import { GESPERRT, teilreiter, type Kontext } from './kontext';
import { symbolHtml } from './symbole';

const ART: readonly (readonly [Art, string])[] = [['F', 'F'], ['W', 'W']];
const anf = (q: Projekt, id: string) => q.anforderungen.find(a => a.id === id)!;

export function anforderungNeu(k: Kontext): void {
  const id = naechsteId('A', k.projekt().anforderungen);
  k.aendern('Neue Anforderung', p => {
    p.anforderungen.push({ id, text: '', art: 'F', wert: '', einheit: '', pruefkriterium: '', quelle: '', aenderung: '' });
  }, `a-${id}-text`);
  k.waehlen(id);
}

/** Festforderungen zuerst, sonst Reihenfolge behalten */
export function anforderungenSortieren(k: Kontext): void {
  k.aendern('Anforderungen sortiert: Festforderungen zuerst', p => {
    p.anforderungen = [...p.anforderungen.filter(a => a.art === 'F'), ...p.anforderungen.filter(a => a.art === 'W')];
  });
}

export function anforderungVerschieben(k: Kontext, id: string, um: -1 | 1): void {
  const l = k.projekt().anforderungen; const i = l.findIndex(a => a.id === id); const j = i + um;
  if (i < 0 || j < 0 || j >= l.length) return;
  k.aendern(`Anforderung ${nummer(id)} verschoben`, p => { const [a] = p.anforderungen.splice(i, 1); p.anforderungen.splice(j, 0, a); });
}

export function anforderungLoeschen(k: Kontext, id: string): void {
  const a = k.projekt().anforderungen.find(x => x.id === id);
  if (!a || a.gesperrt) return;
  k.aendern(`Anforderung ${nummer(id)} gelöscht`, p => { p.anforderungen = p.anforderungen.filter(x => x.id !== id); });
  k.waehlen(null);
  k.meldung(`Anforderung ${nummer(id)} gelöscht. Strg+Z holt sie zurück.`);
}

export function anforderungenZeichnen(ziel: HTMLElement, k: Kontext): void {
  const p = k.projekt(); const f = new Formular(); const lern = k.lern(); const aus = k.auswahl();
  const setze = (id: string, was: string, fn: (a: Anforderung, v: string) => void) => (v: string) => k.aendern(was, q => fn(anf(q, id), v.trim()));

  const zeile = (a: Anforderung) => {
    const g = a.gesperrt ? GESPERRT : undefined; const nr = nummer(a.id);
    return `<tr data-ziel="${a.id}" class="${a.id === aus ? 'gewaehlt' : ''}${a.art === 'F' ? ' fest' : ''}">
      <td class="nr mono">${nr}${a.gesperrt ? `<span class="schloss" title="${GESPERRT}">${symbolHtml('schloss', 12)}</span>` : ''}</td>
      <td class="art">${f.sel(`a-${a.id}-art`, a.art, ART, v => k.aendern(`Anforderung ${nr}: ${v === 'F' ? 'Festforderung' : 'Wunschforderung'}`, q => { anf(q, a.id).art = v as Art; }), { label: 'Fest- oder Wunschforderung', gesperrt: g })}</td>
      <td>${f.ta(`a-${a.id}-text`, a.text, setze(a.id, `Anforderung ${nr} geändert`, (x, v) => { x.text = v; }), { zeilen: 1, max: 500, label: 'Anforderung', gesperrt: g, ph: lern ? 'z. B. fährt mindestens 5 m geradeaus' : 'Anforderung' })}</td>
      <td class="wert">${f.inp(`a-${a.id}-wert`, a.wert, setze(a.id, `Wert bei Anforderung ${nr}`, (x, v) => { x.wert = v; }), { max: 80, label: 'Wert', ph: lern ? 'z. B. 5' : '' })}</td>
      <td class="einheit">${f.inp(`a-${a.id}-einheit`, a.einheit, setze(a.id, `Einheit bei Anforderung ${nr}`, (x, v) => { x.einheit = v; }), { max: 30, label: 'Einheit', ph: lern ? 'm' : '' })}</td>
      <td>${f.ta(`a-${a.id}-pruef`, a.pruefkriterium, setze(a.id, `Prüfkriterium bei Anforderung ${nr}`, (x, v) => { x.pruefkriterium = v; }), { zeilen: 1, max: 500, label: 'Prüfkriterium', ph: lern ? 'z. B. Strecke abmessen und dreimal fahren lassen' : 'Wie prüfen wir das?' })}</td>
    </tr>`;
  };

  const mitBacklog = p.vorgehen !== 'vdi';
  const reiter = mitBacklog ? teilreiter(f, k, [['liste', 'Anforderungsliste'], ['backlog', begriff('backlog', p.stufe)]], 'Teile der Anforderungen') : '';
  if (mitBacklog && k.teil() === 'backlog') {
    ziel.innerHTML = `<div class="blatt breit">${reiter}${backlogZeichnen(f, k)}</div>`;
    f.anbinden(ziel);
    return;
  }
  const fest = p.anforderungen.filter(a => a.art === 'F').length;
  ziel.innerHTML = `<div class="blatt breit">${reiter}
    ${lern ? `<p class="erklaerung box"><b>F</b> = Festforderung: muss unbedingt erfüllt sein, sonst ist das Produkt nicht fertig. <b>W</b> = Wunschforderung: soll möglichst gut erfüllt sein; daraus werden später eure Bewertungskriterien. Das <b>Prüfkriterium</b> sagt, wie ihr am Ende zeigt, dass die Anforderung erfüllt ist.</p>` : ''}
    ${p.anforderungen.length ? `<table class="tabelle anforderungen" aria-label="Anforderungsliste">
      <thead><tr><th class="nr">Nr.</th><th class="art" title="Festforderung oder Wunschforderung">F/W</th><th>Anforderung</th><th class="wert">Wert</th><th class="einheit">Einheit</th><th>Prüfkriterium</th></tr></thead>
      <tbody>${p.anforderungen.map(zeile).join('')}</tbody></table>
      <p class="tabellenfuss">${p.anforderungen.length} Anforderungen, davon ${fest} Fest- und ${p.anforderungen.length - fest} Wunschforderungen</p>`
    : `<div class="leer"><p class="leer-titel">Noch keine Anforderungen</p><p class="leer-text">Was muss euer Produkt können? Legt mit <span class="schluessel">Neue Anforderung</span> die erste an.</p></div>`}
  </div>`;
  f.anbinden(ziel);
}

/** Zeile anklicken oder hineintabben wählt sie aus (app.ts hört auf „focusin“ der Fläche) */
export function zeileGewaehlt(ziel: HTMLElement, k: Kontext, el: HTMLElement): void {
  const tr = el.closest<HTMLElement>('tr[data-ziel]');
  if (!tr || tr.dataset.ziel === k.auswahl()) return;
  ziel.querySelectorAll('tr.gewaehlt').forEach(x => x.classList.remove('gewaehlt'));
  tr.classList.add('gewaehlt'); k.waehlen(tr.dataset.ziel!);
}

/** Reiter „Eigenschaften“ für die ausgewählte Anforderung */
export function anforderungEigenschaften(ziel: HTMLElement, k: Kontext, id: string): boolean {
  const p = k.projekt(); const a = p.anforderungen.find(x => x.id === id); if (!a) return false;
  const f = new Formular(); const i = p.anforderungen.indexOf(a); const nr = nummer(a.id);
  ziel.innerHTML = `<div class="eigenschaften">
    <p class="eig-kopf"><b>Anforderung ${nr}</b><span class="chip">${a.art === 'F' ? 'Festforderung' : 'Wunschforderung'}</span></p>
    <p class="eig-text">${esc(a.text) || '<span class="leer-text">ohne Text</span>'}</p>
    ${a.gesperrt ? `<p class="erklaerung">${symbolHtml('schloss', 13)} ${GESPERRT} Wert, Einheit und Prüfkriterium tragt ihr selbst ein.</p>` : ''}
    <label class="feld"><span>Quelle</span>${f.inp(`e-${a.id}-quelle`, a.quelle, v => k.aendern(`Quelle bei Anforderung ${nr}`, q => { anf(q, a.id).quelle = v.trim(); }), { max: 120, ph: 'z. B. Auftrag, Gespräch mit der Lehrkraft', gesperrt: a.gesperrt ? GESPERRT : undefined })}</label>
    <label class="feld"><span>Änderungsvermerk</span>${f.ta(`e-${a.id}-aenderung`, a.aenderung, v => k.aendern(`Änderungsvermerk bei Anforderung ${nr}`, q => { anf(q, a.id).aenderung = v.trim(); }), { zeilen: 2, max: 300, ph: 'Was wurde wann und warum geändert?' })}</label>
    ${verknuepfungen(k, a.id)}
    <p class="zeilenknoepfe">
      ${f.knopf('e-hoch', `${symbolHtml('hoch', 15)}Nach oben`, () => anforderungVerschieben(k, a.id, -1), { aus: i === 0 })}
      ${f.knopf('e-runter', `${symbolHtml('runter', 15)}Nach unten`, () => anforderungVerschieben(k, a.id, 1), { aus: i === p.anforderungen.length - 1 })}
    </p>
    <p class="zeilenknoepfe">${f.knopf('e-weg', `${symbolHtml('loeschen', 15)}Anforderung löschen`, () => anforderungLoeschen(k, a.id), { klasse: 'knopf gefahr', aus: a.gesperrt ? GESPERRT : false })}</p>
  </div>`;
  f.anbinden(ziel);
  return true;
}

/** Was an der Anforderung hängt: Backlog-Einträge, Arbeitspakete, Test */
function verknuepfungen(k: Kontext, id: string): string {
  const p = k.projekt();
  const bl = p.backlog.filter(b => b.anforderungen.includes(id)); const ka = p.karten.filter(c => c.anforderungen.includes(id));
  const t = p.tests.find(x => x.anforderung === id);
  const erg = t?.ergebnis ? { erfuellt: '✓ erfüllt', teilweise: '~ teilweise erfüllt', nicht: '✕ nicht erfüllt' }[t.ergebnis] : '';
  if (!bl.length && !ka.length && !erg) return '';
  return `<p class="abschnitt-kopf">Verknüpft</p><ul class="hliste">
    ${bl.length ? `<li>${esc(begriff('backlog', p.stufe))}: ${bl.map(b => `Eintrag ${p.backlog.indexOf(b) + 1}`).join(', ')}</li>` : ''}
    ${ka.length ? `<li>Arbeitspakete: ${ka.map(c => nummer(c.id)).join(', ')}</li>` : ''}
    ${erg ? `<li>Test: ${erg}</li>` : ''}</ul>`;
}
