/**
 * Vorlagen-Editor der Lehrkraft (Konzept 5.8): Thema, Auftrag, Phasen, Meilensteine mit Bedingung und Freigabe,
 * vorgegebene Anforderungen (sperrbar), Funktionen und Kriterien, Pflichtkapitel, Abgabe-Sperre, abgeschaltete
 * Prüfungen, „Fertig, wenn …“. Arbeitet auf einer Kopie; erst „Speichern unter …“ übernimmt.
 */
import { KAPITEL } from '../core/doku';
import { PRUEFGRUPPEN } from '../core/lehrkraft';
import { MEILENSTEIN_PRUEFUNGEN, PRUEFUNG_NAME } from '../core/meilensteine';
import { VERSUCHARTEN } from '../core/modell';
import { mitSprints, sichtbareSchritte, STUFEN, VORGEHEN } from '../core/schritte';
import { esc } from '../core/text';
import type { Vorlage } from '../core/vorlagen';
import { dialog } from './dialog';
import { symbolHtml } from './symbole';

type Liste = 'phasen' | 'meilensteine' | 'anforderungen' | 'funktionen' | 'kriterien' | 'versuche' | 'arbeitspakete';
const NEU: Record<Liste, () => unknown> = {
  phasen: () => ({ name: '', wochen: 1 }),
  meilensteine: () => ({ titel: '', tag: 7 }),
  anforderungen: () => ({ art: 'F', text: '', wert: '', einheit: '', pruefkriterium: '', gesperrt: true }),
  funktionen: () => ({ text: '', ideen: [] }),
  kriterien: () => ({ text: '', gewicht: 0, anforderung: 0 }),
  versuche: () => ({ titel: '', art: 'nawi', frage: '' }),
  arbeitspakete: () => ({ titel: '' }),
};

const opt = (liste: readonly (readonly [string, string])[], wert: string) => liste.map(([v, n]) => `<option value="${esc(v)}"${v === wert ? ' selected' : ''}>${esc(n)}</option>`).join('');
const feld = (titel: string, inhalt: string, klasse = '') => `<label class="feld${klasse ? ' ' + klasse : ''}"><span>${titel}</span>${inhalt}</label>`;
const inp = (pfad: string, wert: string | number, o: { typ?: string; ph?: string; max?: number; label?: string; klasse?: string } = {}) =>
  `<input type="${o.typ ?? 'text'}" data-p="${pfad}"${o.typ === 'number' ? ' data-zahl="1"' : ''} value="${esc(String(wert))}"${o.ph ? ` placeholder="${esc(o.ph)}"` : ''}${o.max ? ` maxlength="${o.max}"` : ''}${o.label ? ` aria-label="${esc(o.label)}"` : ''}${o.klasse ? ` class="${o.klasse}"` : ''}>`;
const haken = (pfad: string, an: boolean, text: string) => `<label class="check"><input type="checkbox" data-p="${pfad}"${an ? ' checked' : ''}><span>${text}</span></label>`;
const knopfe = (liste: Liste, i: number, n: number) => `<td class="aktion">
  <button type="button" class="symbolknopf klein" data-a="hoch:${liste}:${i}" title="Nach oben" aria-label="Nach oben"${i === 0 ? ' disabled' : ''}>${symbolHtml('hoch', 14)}</button>
  <button type="button" class="symbolknopf klein" data-a="runter:${liste}:${i}" title="Nach unten" aria-label="Nach unten"${i === n - 1 ? ' disabled' : ''}>${symbolHtml('runter', 14)}</button>
  <button type="button" class="symbolknopf klein" data-a="weg:${liste}:${i}" title="Löschen" aria-label="Löschen">${symbolHtml('loeschen', 14)}</button></td>`;
const plus = (liste: Liste, text: string) => `<p class="zeilenknoepfe"><button type="button" class="knopf" data-a="plus:${liste}">${symbolHtml('plus', 15)}${text}</button></p>`;

function html(v: Vorlage): string {
  const phasen = v.phasen.map((ph, i) => `<tr><td>${inp(`phasen.${i}.name`, ph.name, { max: 80, label: 'Name der Phase' })}</td><td class="schmal">${inp(`phasen.${i}.wochen`, ph.wochen, { typ: 'number', label: 'Wochen', klasse: 'mitte' })}</td><td class="heftspalte">${inp(`phasen.${i}.heft`, ph.heft ?? '', { max: 120, label: 'Im Arbeitsheft', ph: 'z. B. S. 24–36' })}</td>${knopfe('phasen', i, v.phasen.length)}</tr>`).join('');
  const phasenWahl = [['0', '–'], ...v.phasen.map((ph, i) => [String(i + 1), ph.name || `Phase ${i + 1}`] as const)] as const;
  const phase = (pfad: string, nr: number | undefined) => `<select data-p="${pfad}" data-zahl="1" aria-label="gehört zu Phase">${opt(phasenWahl, String(nr ?? 0))}</select>`;
  const ap = (v.arbeitspakete ?? []).map((x, i) => `<tr>
    <td>${inp(`arbeitspakete.${i}.titel`, x.titel, { max: 200, label: 'Titel des Arbeitspakets', ph: 'z. B. Übersetzung berechnen' })}</td>
    <td class="phasenspalte">${phase(`arbeitspakete.${i}.phase`, x.phase)}</td>
    <td class="heftspalte">${inp(`arbeitspakete.${i}.heft`, x.heft ?? '', { max: 120, label: 'Im Arbeitsheft', ph: 'z. B. S. 30' })}</td>${knopfe('arbeitspakete', i, (v.arbeitspakete ?? []).length)}</tr>`).join('');
  const vs = (v.versuche ?? []).map((x, i) => `<tr>
    <td>${inp(`versuche.${i}.titel`, x.titel, { max: 200, label: 'Titel des Versuchs', ph: 'z. B. Solarzelle untersuchen' })}</td>
    <td class="schmal"><select data-p="versuche.${i}.art" aria-label="Art des Versuchs">${opt(VERSUCHARTEN.map(a => [a.id, a.name] as const), x.art)}</select></td>
    <td>${inp(`versuche.${i}.frage`, x.frage, { max: 300, label: 'Forschungsfrage', ph: x.art === 'nawi' ? 'Wie hängt … von … ab?' : 'Welche/r … ist am besten?' })}</td>
    <td class="phasenspalte">${phase(`versuche.${i}.phase`, x.phase)}</td>
    <td class="heftspalte">${inp(`versuche.${i}.heft`, x.heft ?? '', { max: 120, label: 'Im Arbeitsheft', ph: 'z. B. S. 30' })}</td>${knopfe('versuche', i, (v.versuche ?? []).length)}</tr>`).join('');
  const bed = [['', 'nur Datum'], ...MEILENSTEIN_PRUEFUNGEN.map(x => [x, PRUEFUNG_NAME[x]] as const)] as const;
  const ms = v.meilensteine.map((m, i) => `<tr>
    <td>${inp(`meilensteine.${i}.titel`, m.titel, { max: 120, label: 'Meilenstein' })}</td>
    <td class="schmal">${inp(`meilensteine.${i}.tag`, m.tag, { typ: 'number', label: 'Tag ab Beginn', klasse: 'mitte' })}</td>
    <td><select data-p="meilensteine.${i}.pruefung" aria-label="Erreicht, wenn">${opt(bed, m.pruefung ?? '')}</select></td>
    <td class="zahl"><input type="checkbox" data-p="meilensteine.${i}.freigabe"${m.freigabe ? ' checked' : ''} aria-label="Freigabe durch die Lehrkraft"></td>
    <td class="heftspalte">${inp(`meilensteine.${i}.heft`, m.heft ?? '', { max: 120, label: 'Im Arbeitsheft', ph: 'z. B. S. 12' })}</td>${knopfe('meilensteine', i, v.meilensteine.length)}</tr>`).join('');
  const anf = v.anforderungen.map((a, i) => `<tr>
    <td class="zahl nr">${i + 1}</td>
    <td class="schmal"><select data-p="anforderungen.${i}.art" aria-label="Fest- oder Wunschforderung">${opt([['F', 'F'], ['W', 'W']], a.art)}</select></td>
    <td>${inp(`anforderungen.${i}.text`, a.text, { max: 500, label: 'Anforderung' })}</td>
    <td class="schmal">${inp(`anforderungen.${i}.wert`, a.wert, { max: 60, label: 'Wert' })}</td>
    <td class="schmal">${inp(`anforderungen.${i}.einheit`, a.einheit, { max: 30, label: 'Einheit' })}</td>
    <td>${inp(`anforderungen.${i}.pruefkriterium`, a.pruefkriterium, { max: 500, label: 'Prüfkriterium', ph: 'trägt sonst das Team ein' })}</td>
    <td class="zahl"><input type="checkbox" data-p="anforderungen.${i}.gesperrt"${a.gesperrt ? ' checked' : ''} aria-label="gesperrt"></td>${knopfe('anforderungen', i, v.anforderungen.length)}</tr>`).join('');
  const fu = v.funktionen.map((f, i) => `<tr><td>${inp(`funktionen.${i}.text`, f.text, { max: 200, label: 'Funktion' })}</td><td>${inp(`funktionen.${i}.ideen`, f.ideen.join('; '), { max: 1000, label: 'Beispiel-Ideen', ph: 'mit ; getrennt' })}</td>${knopfe('funktionen', i, v.funktionen.length)}</tr>`).join('');
  const anfWahl = [['0', '–'], ...v.anforderungen.map((a, i) => [String(i + 1), `${i + 1} ${a.text.slice(0, 40)}`] as const)] as const;
  const kr = v.kriterien.map((k, i) => `<tr><td>${inp(`kriterien.${i}.text`, k.text, { max: 200, label: 'Kriterium' })}</td><td class="schmal">${inp(`kriterien.${i}.gewicht`, k.gewicht, { typ: 'number', label: 'Gewicht in Prozent', klasse: 'mitte' })}</td>
    <td><select data-p="kriterien.${i}.anforderung" data-zahl="1" aria-label="aus Anforderung">${opt(anfWahl, String(k.anforderung))}</select></td>${knopfe('kriterien', i, v.kriterien.length)}</tr>`).join('');
  const summe = v.kriterien.reduce((a, k) => a + k.gewicht, 0);
  const forschen = v.vorgehen === 'forschen';
  const vdi = v.vorgehen !== 'scrum' && !forschen;
  const fo = v.forschung;
  return `
  <section class="abschnitt"><h2>Thema und Auftrag</h2>
    <div class="raster3">${feld('Name der Vorlage', inp('name', v.name, { max: 120 }))}${feld('Klasse', inp('klasse', v.klasse, { max: 60, ph: 'z. B. Klasse 8' }))}${feld('Dauer', inp('dauer', v.dauer, { max: 40, ph: 'z. B. 8 Wochen' }))}</div>
    <div class="raster3">
      ${feld('Stufe', `<select data-p="stufe">${opt(STUFEN.map(x => [x.id, `${x.name} (${x.klassen})`] as const), v.stufe)}</select>`)}
      ${feld('Vorgehen', `<select data-p="vorgehen" data-neu="1">${opt(VORGEHEN.map(x => [x.id, x.name] as const), v.vorgehen)}</select>`)}
      ${mitSprints(v.vorgehen) ? feld('Sprintlänge', `<select data-p="sprintlaenge">${opt([['fest', 'fest (2 Wochen)'], ['phase', 'ein Sprint je Phase'], ['frei', 'frei']], v.sprintlaenge)}</select>`) : ''}
    </div>
    ${feld('Thema (steht im Steckbrief)', inp('thema', v.thema, { max: 120 }))}
    ${feld('Auftrag an die Teams', `<textarea data-p="auftrag" rows="3" maxlength="4000">${esc(v.auftrag)}</textarea>`)}
    ${feld('Fertig, wenn … (eine Zeile je Punkt)', `<textarea data-p="fertigWenn" data-zeilen="1" rows="3">${esc(v.fertigWenn.join('\n'))}</textarea>`)}
  </section>
  <section class="abschnitt"><h2>Phasen</h2>
    <table class="tabelle"><thead><tr><th>Phase</th><th class="zahl schmal">Wochen</th><th class="heftspalte">im Heft</th><th class="aktion"></th></tr></thead><tbody>${phasen}</tbody></table>
    ${plus('phasen', 'Phase hinzufügen')}
  </section>
  <section class="abschnitt"><h2>Meilensteine</h2>
    <p class="erklaerung">Der Tag zählt ab Projektbeginn (7 = nach einer Woche). Mit Bedingung bekommt der Meilenstein im Vorlagenfenster ein Häkchen, sobald das Team so weit ist. Mit Freigabe gibst du ihn mit deiner PIN frei.</p>
    <table class="tabelle"><thead><tr><th>Meilenstein</th><th class="zahl schmal">Tag</th><th>Erreicht, wenn</th><th class="zahl">Freigabe</th><th class="heftspalte">im Heft</th><th class="aktion"></th></tr></thead><tbody>${ms}</tbody></table>
    ${plus('meilensteine', 'Meilenstein hinzufügen')}
    <div class="raster3">${feld('Abgabe', inp('abgabe.titel', v.abgabe.titel, { max: 120 }))}${feld('am Tag', inp('abgabe.tag', v.abgabe.tag, { typ: 'number', klasse: 'mitte' }))}</div>
  </section>
  ${forschen ? '' : `  <section class="abschnitt"><h2>Vorgegebene Anforderungen</h2>
    <p class="erklaerung">Gesperrte Anforderungen kann das Team nicht ändern, nur ergänzen. Werte, die du erst mit dem Material kennst, trägst du als „…“ ein.</p>
    ${v.anforderungen.length ? `<table class="tabelle"><thead><tr><th class="zahl nr">Nr.</th><th class="schmal">F/W</th><th>Anforderung</th><th class="schmal">Wert</th><th class="schmal">Einheit</th><th>Prüfkriterium</th><th class="zahl">gesperrt</th><th class="aktion"></th></tr></thead><tbody>${anf}</tbody></table>` : '<p class="leer-text">Keine vorgegebenen Anforderungen.</p>'}
    ${plus('anforderungen', 'Anforderung hinzufügen')}
  </section>`}
  ${vdi ? `<section class="abschnitt"><h2>Lösungsideen</h2>
    ${feld('Gesamtfunktion', inp('gesamtfunktion', v.gesamtfunktion, { max: 300 }))}
    ${v.funktionen.length ? `<table class="tabelle"><thead><tr><th>Funktion</th><th>Beispiel-Ideen für den morphologischen Kasten</th><th class="aktion"></th></tr></thead><tbody>${fu}</tbody></table>` : ''}
    ${plus('funktionen', 'Funktion hinzufügen')}
    ${v.kriterien.length ? `<table class="tabelle"><thead><tr><th>Bewertungskriterium</th><th class="zahl schmal">Gewicht %</th><th>aus Anforderung</th><th class="aktion"></th></tr></thead><tbody>${kr}</tbody>
      <tfoot><tr><td class="text"><b>Summe</b></td><td class="zahl"><b class="${summe === 100 || summe === 0 ? '' : 'fehlertext'}">${summe} %</b></td><td></td><td></td></tr></tfoot></table>` : ''}
    ${plus('kriterien', 'Kriterium hinzufügen')}
    ${haken('gewichteGesperrt', v.gewichteGesperrt, 'Kriterien und Gewichte vorgegeben: Das Team vergibt nur Punkte')}
    ${haken('kriterienGesperrt', v.kriterienGesperrt, 'Nur die Kriterien vorgegeben: Das Team legt die Gewichte selbst fest und begründet sie')}
    ${haken('skizzePflicht', !!v.skizzePflicht, 'Ideenskizze nötig: „Lösung festlegen“ verlangt ein Foto der Skizze, zum Beispiel aus dem Arbeitsheft')}
  </section>` : ''}
  ${forschen && fo ? `<section class="abschnitt"><h2>Forschungsvorhaben</h2>
    <p class="erklaerung">Startwerte für Frage und Versuchsplan. Das Team kann alles ändern; die Hypothese mit Begründung schreibt es selbst.</p>
    <div class="raster3">${feld('Art der Frage', `<select data-p="forschung.art">${opt(VERSUCHARTEN.map(a => [a.id, a.name] as const), fo.art)}</select>`)}${feld('Stufen', inp('forschung.stufen', fo.stufen, { max: 200, ph: 'z. B. 15, 20, 25, 30 °C' }))}${feld('Wiederholungen je Stufe', inp('forschung.wiederholungen', fo.wiederholungen, { typ: 'number', klasse: 'mitte' }))}</div>
    ${feld('Forschungsfrage', inp('forschung.frage', fo.frage, { max: 300, ph: 'Wie hängt … von … ab?' }))}
    <div class="raster3">${feld('Das verändern sie', inp('forschung.aendern', fo.aendern, { max: 200 }))}${feld('Das messen sie', inp('forschung.messen', fo.messen, { max: 200 }))}${feld('Womit', inp('forschung.messgeraet', fo.messgeraet, { max: 200 }))}</div>
    ${feld('Das bleibt gleich (eine Zeile je Größe)', `<textarea data-p="forschung.gleich" data-zeilen="1" rows="3">${esc(fo.gleich.join('\n'))}</textarea>`)}
    <div class="raster2">${feld('Material', `<textarea data-p="forschung.material" rows="3" maxlength="2000">${esc(fo.material)}</textarea>`)}${feld('Sicherheit', `<textarea data-p="forschung.sicherheit" rows="3" maxlength="1000">${esc(fo.sicherheit)}</textarea>`)}</div>
  </section>` : ''}
  <section class="abschnitt"><h2>Versuche</h2>
    <p class="erklaerung">Forschungsfragen, die jedes Team untersucht (BP 2.1). Jedes Team bekommt dazu ein Arbeitspaket mit Versuch: Frage, Vermutung, Planung, Messreihe, Auswertung. <b>Naturwissenschaftlich</b> heißt verstehen („Wie hängt … von … ab?“), <b>technisch</b> heißt gestalten („Was ist für unser Produkt am besten?“).</p>
    ${vs.length ? `<table class="tabelle"><thead><tr><th>Titel</th><th class="schmal">Art</th><th>Forschungsfrage</th><th class="phasenspalte">Phase</th><th class="heftspalte">im Heft</th><th class="aktion"></th></tr></thead><tbody>${vs}</tbody></table>` : '<p class="leer-text">Keine vorgegebenen Versuche. Die Teams können selbst welche anlegen.</p>'}
    ${plus('versuche', 'Versuch hinzufügen')}
  </section>
  <section class="abschnitt"><h2>Arbeitspakete</h2>
    <p class="erklaerung">Aufgaben, mit denen jedes Team startet. ${mitSprints(v.vorgehen) ? 'Sie liegen im Backlog. Startet das Team einen Sprint, sind die Arbeitspakete seiner Phase schon angekreuzt.' : 'Sie liegen von Anfang an auf dem Board unter „Zu tun“.'} Das Team kann sie ändern, löschen und ergänzen. Was schon als Versuch vorgegeben ist, brauchst du hier nicht noch einmal.</p>
    ${ap.length ? `<table class="tabelle"><thead><tr><th>Titel</th><th class="phasenspalte">Phase</th><th class="heftspalte">im Heft</th><th class="aktion"></th></tr></thead><tbody>${ap}</tbody></table>` : '<p class="leer-text">Keine vorgegebenen Arbeitspakete. Die Teams schreiben ihre selbst.</p>'}
    ${plus('arbeitspakete', 'Arbeitspaket hinzufügen')}
  </section>
  <section class="abschnitt"><h2>Arbeitsheft</h2>
    <p class="erklaerung">Arbeiten die Teams mit einem Arbeitsheft, steht hier, wo es im Heft weitergeht. ProjektWerk zeigt den Hinweis im jeweiligen Schritt, im Prüfungsmodus nicht. Genauer geht es oben in der Spalte „im Heft“: je Phase (steht dann am Sprint), Meilenstein, Versuch und Arbeitspaket. Leer lassen, was nicht gebraucht wird.</p>
    ${feld('Titel des Hefts', inp('heft.titel', v.heft?.titel ?? '', { max: 120, ph: 'z. B. Arbeitsheft Solarfahrzeug' }))}
    <div class="raster2">${sichtbareSchritte(v.vorgehen).map(x => feld(`${x.nr} ${esc(x.name)}`, inp(`heft.schritte.${x.id}`, v.heft?.schritte[x.id] ?? '', { max: 120, ph: x.id === 'anforderungen' ? 'z. B. S. 12–15: Prüfkriterien formulieren' : '' }))).join('')}</div>
  </section>
  <section class="abschnitt"><h2>Dokumentation und Projektcheck</h2>
    <p class="erklaerung">Pflichtkapitel stehen immer in der Doku; sind sie leer, kann das Team nicht abgeben.</p>
    <div class="lk-pruefungen">${KAPITEL.filter(k => forschen ? !['anforderungen', 'loesung', 'tests', 'produkt', 'stueckliste', 'bedienung'].includes(k.id) : !k.nurForschen).map(k => haken(`pflicht:${k.id}`, v.pflichtkapitel.includes(k.id), esc(k.titel))).join('')}</div>
    ${haken('abgabeSperre', v.abgabeSperre, 'Abgabe-Sperre: PDF und Abgabe erst, wenn der Projektcheck keine Fehler mehr zeigt')}
    <p class="erklaerung">Diese Prüfungen des Projektchecks sind bei Projekten aus dieser Vorlage an:</p>
    <div class="lk-pruefungen">${PRUEFGRUPPEN.map(g => haken(`pruef:${g.id}`, !v.pruefungenAus.includes(g.id), esc(g.name))).join('')}</div>
  </section>`;
}

/** Wert an einem Pfad wie „anforderungen.2.text“ setzen */
function setzen(v: Vorlage, el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): void {
  const pfad = el.dataset.p!;
  const an = el instanceof HTMLInputElement && el.type === 'checkbox' ? el.checked : null;
  if (pfad.startsWith('pflicht:')) { const id = pfad.slice(8); v.pflichtkapitel = v.pflichtkapitel.filter(x => x !== id).concat(an ? [id] : []); return; }
  if (pfad.startsWith('pruef:')) { const id = pfad.slice(6); v.pruefungenAus = v.pruefungenAus.filter(x => x !== id).concat(an ? [] : [id]); return; }
  let wert: unknown = an ?? el.value;
  if (el.dataset.zahl) wert = Math.max(0, Math.round(Number(el.value) || 0));
  if (el.dataset.zeilen) wert = el.value.split('\n').map(x => x.trim()).filter(Boolean);
  const teile = pfad.split('.');
  if (teile[0] === 'funktionen' && teile[2] === 'ideen') wert = el.value.split(';').map(x => x.trim()).filter(Boolean);
  if (teile[0] === 'meilensteine' && teile[2] === 'pruefung' && !wert) { delete (v.meilensteine[Number(teile[1])] as { pruefung?: string }).pruefung; return; }
  if (teile[0] === 'meilensteine' && teile[2] === 'freigabe' && !wert) { delete v.meilensteine[Number(teile[1])].freigabe; return; }
  let ziel = v as unknown as Record<string, unknown>;
  for (const t of teile.slice(0, -1)) ziel = ziel[t] as Record<string, unknown>;
  ziel[teile[teile.length - 1]] = wert;
}

/** Editor öffnen; Ergebnis: bearbeitete Vorlage (zum Speichern) oder null */
export async function vorlageBearbeiten(start: Vorlage): Promise<Vorlage | null> {
  const v: Vorlage = structuredClone(start);
  v.heft ??= { titel: '', schritte: {} };
  v.versuche ??= []; v.arbeitspakete ??= [];
  const p = dialog({
    titel: `Vorlagen-Editor: ${start.name}`, abbruch: 'nein', breite: 980, klasse: 'vorlageneditor',
    inhalt: '<div id="veInhalt"></div><p class="fehlertext" id="veFehler" role="alert" hidden></p>',
    knoepfe: [{ wert: 'nein', text: 'Abbrechen' }, { wert: 'ja', text: 'Speichern unter …', art: 'primaer' }],
    pruefen: (_w, d) => {
      const f = d.querySelector<HTMLElement>('#veFehler')!;
      const fehler = !v.name.trim() ? 'Gib der Vorlage einen Namen.' : !v.auftrag.trim() ? 'Schreib den Auftrag an die Teams.' : !v.phasen.length ? 'Die Vorlage braucht mindestens eine Phase.' : '';
      f.textContent = fehler; f.hidden = !fehler; return !fehler;
    },
  });
  const d = document.querySelector<HTMLDialogElement>('dialog.vorlageneditor')!;
  const box = d.querySelector<HTMLElement>('#veInhalt')!;
  const zeichnen = () => { const y = box.closest('.dlg-inhalt')?.scrollTop ?? 0; box.innerHTML = html(v); const c = box.closest('.dlg-inhalt'); if (c) c.scrollTop = y; };
  zeichnen();
  box.addEventListener('change', e => {
    const el = (e.target as HTMLElement).closest<HTMLInputElement>('[data-p]'); if (!el) return;
    setzen(v, el);
    if (v.vorgehen === 'forschen') v.forschung ??= { art: 'nawi', frage: '', aendern: '', messen: '', messgeraet: '', gleich: [], stufen: '', wiederholungen: 3, material: '', sicherheit: '' };
    if (el.dataset.neu || el.dataset.p?.startsWith('versuche.') || el.dataset.p?.startsWith('kriterien.') || /^phasen\.\d+\.name$/.test(el.dataset.p ?? '') || el.dataset.p?.startsWith('anforderungen.')) zeichnen();
  });
  // Enter in einem Feld speichert hier nicht (der Editor hat viele Felder)
  box.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') e.stopPropagation(); });
  box.addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-a]'); if (!b) return;
    const [was, liste, nr] = b.dataset.a!.split(':') as [string, Liste, string];
    const l = (v[liste] ?? []) as unknown[]; const i = Number(nr);
    if (was === 'plus') l.push(NEU[liste]());
    else if (was === 'weg') {
      l.splice(i, 1);
      // Nummern nachziehen: Kriterien → Anforderungen, Versuche und Arbeitspakete → Phasen
      const ohne = (nr: number) => nr === i + 1 ? 0 : nr > i + 1 ? nr - 1 : nr;
      if (liste === 'anforderungen') for (const k of v.kriterien) k.anforderung = ohne(k.anforderung);
      if (liste === 'phasen') for (const x of [...v.versuche!, ...v.arbeitspakete!]) x.phase = ohne(x.phase ?? 0);
    } else {
      const j = was === 'hoch' ? i - 1 : i + 1; if (j < 0 || j >= l.length) return;
      [l[i], l[j]] = [l[j], l[i]];
      const getauscht = (nr: number) => nr === i + 1 ? j + 1 : nr === j + 1 ? i + 1 : nr;
      if (liste === 'anforderungen') for (const k of v.kriterien) k.anforderung = getauscht(k.anforderung);
      if (liste === 'phasen') for (const x of [...v.versuche!, ...v.arbeitspakete!]) x.phase = getauscht(x.phase ?? 0);
    }
    zeichnen();
    if (was === 'plus') box.querySelector<HTMLElement>(`[data-p^="${liste}.${l.length - 1}."]`)?.focus();
  });
  return (await p) === 'ja' ? aufraeumen(v) : null;
}

/** Leere Heftverweise und abgeschaltete Häkchen fallen weg, damit die Datei schlank bleibt */
function aufraeumen(v: Vorlage): Vorlage {
  const h = v.heft;
  if (h) {
    h.titel = h.titel.trim();
    for (const [k, t] of Object.entries(h.schritte)) { const x = (t ?? '').trim(); if (x) h.schritte[k as keyof typeof h.schritte] = x; else delete h.schritte[k as keyof typeof h.schritte]; }
    if (!h.titel && !Object.keys(h.schritte).length) delete v.heft;
  }
  for (const m of [...v.meilensteine, ...v.phasen, ...(v.versuche ?? []), ...(v.arbeitspakete ?? [])]) { const x = (m.heft ?? '').trim(); if (x) m.heft = x; else delete m.heft; }
  for (const x of [...(v.versuche ?? []), ...(v.arbeitspakete ?? [])]) if (!x.phase) delete x.phase;
  if (!v.skizzePflicht) delete v.skizzePflicht;
  v.versuche = (v.versuche ?? []).map(x => ({ ...x, titel: x.titel.trim(), frage: x.frage.trim() })).filter(x => x.titel || x.frage);
  if (!v.versuche.length) delete v.versuche;
  v.arbeitspakete = (v.arbeitspakete ?? []).map(x => ({ ...x, titel: x.titel.trim() })).filter(x => x.titel);
  if (!v.arbeitspakete.length) delete v.arbeitspakete;
  if (v.vorgehen !== 'forschen') delete v.forschung;
  else if (v.forschung) v.forschung.wiederholungen = Math.max(1, Math.min(6, v.forschung.wiederholungen || 3));
  return v;
}
