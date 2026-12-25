/**
 * ⑥ Dokumentation (Konzept 5.6): Vorschau Seite für Seite (genau die Seiten des PDFs), Ergänzen (Deckblatt, Stückliste,
 * Zeichnungen und Pläne, Programmcode, Bedienungsanleitung) und Reflexion je Person (nur die Person selbst ändert sie).
 * Kapitel an und aus stehen rechts unter Eigenschaften.
 */
import { bauFotos, dokuName, dokuSetzen, euro, kapitelListe, PLANARTEN, zahlAus, type DokuSatz, type KapitelId } from '../core/doku';
import { naechsteId, reflexionAenderbar, reflexionVon, type PlanArt, type Projekt } from '../core/modell';
import { jpegMass, type Mass } from '../core/satz';
import { esc } from '../core/text';
import { alleBilder, bildUrl, fotoDrehen, fotosWaehlen } from './bilder';
import { stuecklisteAusDatei } from './csv';
import { Formular } from './formular';
import { teilreiter, type Kontext } from './kontext';
import { pdfWerkzeug, seiteSvg, type PdfWerkzeug } from './pdf';
import { symbolHtml } from './symbole';

export const DOKU_TEILE: readonly (readonly [string, string])[] = [['vorschau', 'Vorschau'], ['ergaenzen', 'Ergänzen']];

/* ───────── Satz (für Vorschau und PDF) ───────── */

const masse = new Map<string, Mass | null>();
export function bildMass(name: string): Mass | null {
  if (!masse.has(name)) { const d = alleBilder()[name]; if (!d) return null; masse.set(name, jpegMass(d)); }
  return masse.get(name) ?? null;
}
const heuteIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const standHeute = () => new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });

/** Doku setzen (lädt beim ersten Mal jsPDF und die Schriften) */
export async function dokuSatz(p: Projekt): Promise<{ satz: DokuSatz; w: PdfWerkzeug }> {
  const w = await pdfWerkzeug();
  return { satz: dokuSetzen(p, w.messen, bildMass, { stand: standHeute(), heute: heuteIso() }), w };
}

/** PDF als Bytes */
export async function dokuPdf(p: Projekt): Promise<Uint8Array> {
  const { satz, w } = await dokuSatz(p);
  const bilder: Record<string, Uint8Array> = {}; const alle = alleBilder();
  for (const s of satz.seiten) for (const o of s.ops) if (o.t === 'bild' && alle[o.name]) bilder[o.name] = alle[o.name];
  return w.pdf(satz.seiten, bilder, { titel: `${p.name}: ${dokuName(p)}`, autor: p.team.map(m => m.name).filter(Boolean).join(', ') });
}

/* ───────── Fläche ───────── */

let generation = 0;
/** zuletzt gesetzte Seiten (für Sprünge aus der Kapitelliste) */
let letzterSatz: DokuSatz | null = null;

export function dokuZeichnen(ziel: HTMLElement, k: Kontext): void {
  const p = k.projekt(); const f = new Formular(); const teil = k.teil();
  const kopf = teilreiter(f, k, DOKU_TEILE, 'Teile der Dokumentation');
  if (teil === 'ergaenzen') { ziel.innerHTML = `<div class="blatt">${kopf}${ergaenzenHtml(f, k, p)}</div>`; f.anbinden(ziel); return; }

  const kap = kapitelListe(p); const fehlt = kap.filter(x => x.pflicht && x.leer);
  ziel.innerHTML = `<div class="blatt vorschau-blatt">${kopf}
    ${fehlt.length ? `<p class="hinweisbox">${symbolHtml('schloss', 15)}<span>Pflichtkapitel ohne Inhalt: <b>${fehlt.map(x => esc(x.titel)).join(', ')}</b>. Sie stehen mit „fehlt noch“ in der Doku.</span></p>` : ''}
    ${p.doku.abgegeben ? `<p class="okbox">${symbolHtml('haken', 15)}<span>Abgegeben ${esc(wann(p.doku.abgegeben.zeit))} von ${esc(p.doku.abgegeben.von || 'jemandem')} als <span class="mono">${esc(p.doku.abgegeben.datei)}</span>.</span></p>` : ''}
    <div class="vorschau" id="dokuVorschau" aria-live="polite"><p class="leer-text">Vorschau wird vorbereitet …</p></div>
  </div>`;
  f.anbinden(ziel);
  const nr = ++generation;
  void dokuSatz(p).then(({ satz, w }) => {
    if (nr !== generation) return;
    const box = ziel.querySelector<HTMLElement>('#dokuVorschau'); if (!box) return;
    letzterSatz = satz;
    box.innerHTML = `<p class="vorschau-kopf">${satz.seiten.length} Seiten · A4 · so steht es im PDF</p>` +
      satz.seiten.map((s, i) => `<div class="dokuseite-huelle" data-seite="${i + 1}">${seiteSvg(s, bildUrl, w.bereinigen, i + 1)}<span class="seitennr">${i + 1}</span></div>`).join('');
  }).catch(e => {
    const box = ziel.querySelector<HTMLElement>('#dokuVorschau');
    if (box) box.innerHTML = `<p class="fehlertext">Die Vorschau ließ sich nicht erstellen: ${esc(e instanceof Error ? e.message : String(e))}</p>`;
  });
}

const wann = (iso: string) => { const d = new Date(iso); return isNaN(+d) ? '' : `am ${d.toLocaleDateString('de-DE')} um ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

/** Zur Seite eines Kapitels in der Vorschau springen */
function zuKapitel(id: KapitelId): void {
  const seite = letzterSatz?.kapitelSeiten[id]; if (!seite) return;
  document.querySelector<HTMLElement>(`.dokuseite-huelle[data-seite="${seite}"]`)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
}

/* ───────── Eigenschaften: Kapitel an und aus ───────── */

export function dokuEigenschaften(ziel: HTMLElement, k: Kontext): void {
  const p = k.projekt(); const f = new Formular();
  const kap = kapitelListe(p);
  const zeilen = kap.map(x => {
    const zustand = x.pflicht ? (x.leer ? '<span class="kmarke fehlt">fehlt</span>' : '<span class="kmarke pflicht">Pflicht</span>') : x.leer ? '<span class="kmarke">leer</span>' : '';
    const seite = x.drin && letzterSatz?.kapitelSeiten[x.id];
    return `<li class="${x.drin ? '' : 'aus'}">
      <label class="kapitel-an"><input type="checkbox" data-k="kap-${x.id}"${x.an ? ' checked' : ''}${x.pflicht ? ' disabled title="Pflichtkapitel aus der Vorlage eurer Lehrkraft"' : ''}><span><b>${esc(x.titel)}</b><small>${esc(x.erklaerung)}</small></span></label>
      <span class="kapitel-rechts">${zustand}${seite ? f.knopf(`kap-${x.id}-zu`, `S. ${seite}`, () => zuKapitel(x.id), { klasse: 'still klein', titel: 'In der Vorschau zeigen' }) : ''}</span>
    </li>`;
  }).join('');
  ziel.innerHTML = `<div class="eigenschaften">
    <p class="eig-kopf"><b>Kapitel</b></p>
    <p class="erklaerung">Deckblatt und Inhaltsverzeichnis sind immer dabei. Leere Kapitel erscheinen nicht, außer Pflichtkapitel.</p>
    <ul class="kapitelliste">${zeilen}</ul>
  </div>`;
  f.anbinden(ziel);
  ziel.onchange = e => {
    const el = e.target as HTMLInputElement; const id = el.dataset.k?.replace(/^kap-/, '');
    if (!id) return;
    const name = kap.find(x => x.id === id)?.titel ?? id;
    k.aendern(`Kapitel „${name}“ ${el.checked ? 'an' : 'aus'}`, q => { if (el.checked) delete q.doku.kapitel[id]; else q.doku.kapitel[id] = false; });
  };
}

/* ───────── Ergänzen ───────── */

function ergaenzenHtml(f: Formular, k: Kontext, p: Projekt): string {
  const d = p.doku; const lern = k.lern();
  const setze = (was: string, fn: (q: Projekt, v: string) => void) => (v: string) => k.aendern(was, q => fn(q, v.trim()));

  const fotos = [...bauFotos(p).map(x => x.name), ...d.plaene.map(x => x.foto).filter(Boolean)].filter((x, i, a) => a.indexOf(x) === i && bildUrl(x));
  const titelbild = `<div class="feld"><span>Foto auf dem Deckblatt</span>
    ${fotos.length ? `<div class="titelbilder">${f.knopf('db-bild-kein', '<span>kein Foto</span>', () => k.aendern('Kein Foto auf dem Deckblatt', q => { q.doku.titelbild = ''; }), { klasse: 'titelbild leer', gedrueckt: !d.titelbild })}${fotos.slice(0, 24).map((n, i) =>
      f.knopf(`db-bild-${i}`, `<img src="${bildUrl(n)}" alt="Foto ${i + 1}">`, () => k.aendern('Foto auf dem Deckblatt gewählt', q => { q.doku.titelbild = n; }), { klasse: 'titelbild', gedrueckt: d.titelbild === n, titel: 'Dieses Foto aufs Deckblatt' })).join('')}</div>`
      : '<p class="leer-text klein">Fotos aus Arbeitspaketen, Tagebuch und Tests können aufs Deckblatt.</p>'}</div>`;
  const deckblatt = `<section class="abschnitt" id="ab-deckblatt" data-ziel="deckblatt">
    <h2>Deckblatt</h2>
    <label class="feld"><span>Untertitel</span>${f.inp('db-untertitel', d.untertitel, setze('Untertitel geändert', (q, v) => { q.doku.untertitel = v; }), { max: 200, ph: p.steckbrief.ziel || (lern ? 'z. B. Ein Fahrzeug, das mit Sonnenlicht fährt' : '') })}</label>
    <div class="raster2">
      <label class="feld"><span>Schule</span>${f.inp('db-schule', d.schule, setze('Schule geändert', (q, v) => { q.doku.schule = v; }), { max: 200 })}</label>
      <label class="feld"><span>Lehrkraft</span>${f.inp('db-lehrkraft', d.lehrkraft, setze('Lehrkraft geändert', (q, v) => { q.doku.lehrkraft = v; }), { max: 120 })}</label>
    </div>
    ${titelbild}
  </section>`;

  // BP 2.2 (7): Werkstoffe begründet auswählen, ab Stufe Fortgeschritten je Teil eine Zeile dafür
  const mitWarum = k.projekt().stufe !== 'einstieg';
  const kosten = d.stueckliste.map(t => zahlAus(t.kosten)); const summe = kosten.reduce<number>((a, x) => a + (x ?? 0), 0);
  const teilZeile = (t: Projekt['doku']['stueckliste'][number], i: number) => `<tr data-ziel="${t.id}">
    <td class="zahl nr">${i + 1}</td>
    <td>${f.inp(`st-${t.id}-benennung`, t.benennung, setze('Stückliste geändert', (q, v) => { teil(q, t.id).benennung = v; }), { max: 200, label: 'Benennung', ph: lern && i === 0 ? 'z. B. Solarzelle 2 V' : '' })}</td>
    <td class="schmal">${f.inp(`st-${t.id}-anzahl`, t.anzahl, setze('Anzahl geändert', (q, v) => { teil(q, t.id).anzahl = v; }), { max: 20, label: 'Anzahl', klasse: 'mitte' })}</td>
    <td>${f.inp(`st-${t.id}-material`, t.material, setze('Material geändert', (q, v) => { teil(q, t.id).material = v; }), { max: 120, label: 'Material, Norm', ph: lern && i === 0 ? 'z. B. Kiefer 10 × 10' : '' })}</td>
    <td>${f.inp(`st-${t.id}-quelle`, t.quelle, setze('Bezugsquelle geändert', (q, v) => { teil(q, t.id).quelle = v; }), { max: 120, label: 'Bezugsquelle', ph: lern && i === 0 ? 'z. B. Schule' : '' })}</td>
    <td class="kosten">${f.inp(`st-${t.id}-kosten`, t.kosten, setze('Kosten geändert', (q, v) => { teil(q, t.id).kosten = v; }), { max: 20, label: 'Kosten in Euro', klasse: 'rechts' })}</td>
    <td class="aktion">${f.sym(`st-${t.id}-weg`, 'loeschen', 'Zeile löschen', () => k.aendern('Teil aus der Stückliste gelöscht', q => { q.doku.stueckliste = q.doku.stueckliste.filter(x => x.id !== t.id); }))}</td>
  </tr>${mitWarum || t.warum ? `<tr class="st-warum"><td></td><td colspan="5">${f.inp(`st-${t.id}-warum`, t.warum ?? '', setze('Werkstoffwahl begründet', (q, v) => { const x = teil(q, t.id); if (v.trim()) x.warum = v.trim(); else delete x.warum; }), { max: 300, label: `Warum dieses Material? (${t.benennung || 'Teil ' + (i + 1)})`, ph: 'Warum dieses Material?' })}</td><td></td></tr>` : ''}`;
  const stueckliste = `<section class="abschnitt" id="ab-stueckliste" data-ziel="stueckliste">
    <h2>Stückliste</h2>
    ${lern ? '<p class="erklaerung">Alle Teile, die ihr verbaut habt: was, wie viele, woraus und woher. Die Kosten werden zusammengezählt.</p>' : ''}
    ${d.stueckliste.length ? `<table class="tabelle stueckliste"><thead><tr><th class="zahl nr">Pos.</th><th>Benennung</th><th class="zahl schmal">Anzahl</th><th>Material, Norm</th><th>Bezugsquelle</th><th class="kosten rechts">Kosten in €</th><th class="aktion"></th></tr></thead>
      <tbody>${d.stueckliste.map(teilZeile).join('')}</tbody>
      ${kosten.some(x => x !== null) ? `<tfoot><tr><td></td><td class="text"><b>Summe</b></td><td></td><td></td><td></td><td class="kosten rechts text"><b>${euro(summe)}</b></td><td></td></tr></tfoot>` : ''}</table>` : '<p class="leer-text">Noch keine Teile.</p>'}
    <p class="zeilenknoepfe">${f.knopf('st-neu', `${symbolHtml('plus', 15)}Teil hinzufügen`, () => {
      const id = naechsteId('ST', k.projekt().doku.stueckliste, 2);
      k.aendern('Teil in die Stückliste', q => { q.doku.stueckliste.push({ id, benennung: '', anzahl: '1', material: '', quelle: '', kosten: '' }); }, `st-${id}-benennung`);
    })}${f.knopf('st-csv', `${symbolHtml('oeffnen', 15)}Aus Datei …`, () => void stuecklisteAusDatei(k), { titel: 'Teile aus einer CSV-Datei übernehmen, zum Beispiel die Stückliste aus SteckWerk' })}</p>
  </section>`;

  const plan = (x: Projekt['doku']['plaene'][number], i: number) => `<div class="plan" data-ziel="${x.id}">
    <figure>${bildUrl(x.foto) ? `<img src="${bildUrl(x.foto)}" alt="${esc(x.titel || 'Plan ' + (i + 1))}">` : '<span class="fehlt leer-text klein">fehlt</span>'}
      <figcaption>${f.sym(`pl-${x.id}-dreh`, 'drehen', 'Um 90° drehen', () => void fotoDrehen(x.foto).then(neu => { if (neu !== x.foto) k.aendern('Plan gedreht', q => { plan2(q, x.id).foto = neu; }); }))}${f.sym(`pl-${x.id}-weg`, 'loeschen', 'Entfernen', () => k.aendern('Plan entfernt', q => { q.doku.plaene = q.doku.plaene.filter(y => y.id !== x.id); }))}</figcaption></figure>
    <div class="plan-felder">
      <label class="feld"><span>Titel</span>${f.inp(`pl-${x.id}-titel`, x.titel, setze('Titel des Plans geändert', (q, v) => { plan2(q, x.id).titel = v; }), { max: 200, ph: lern ? 'z. B. Fahrgestell von oben' : '' })}</label>
      <label class="feld"><span>Art</span>${f.sel(`pl-${x.id}-art`, x.art, PLANARTEN, v => k.aendern('Art des Plans geändert', q => { plan2(q, x.id).art = v as PlanArt; }))}</label>
    </div>
  </div>`;
  const plaene = `<section class="abschnitt" id="ab-plaene" data-ziel="plaene">
    <h2>Zeichnungen und Pläne</h2>
    ${lern ? '<p class="erklaerung">Fotografiert oder scannt eure Zeichnungen, Schaltpläne und Datenblätter. Aus Maßwerk könnt ihr ein Bildschirmfoto nehmen.</p>' : ''}
    ${d.plaene.length ? `<div class="plaene">${d.plaene.map(plan).join('')}</div>` : '<p class="leer-text">Noch keine Zeichnungen oder Pläne.</p>'}
    <p class="zeilenknoepfe">${f.knopf('pl-neu', `${symbolHtml('foto', 15)}Zeichnung oder Plan hinzufügen`, () => void planDazu(k))}</p>
  </section>`;

  const bedienung = `<section class="abschnitt" id="ab-bedienung" data-ziel="bedienung">
    <h2>Bedienungsanleitung</h2>
    ${lern ? '<p class="erklaerung">So benutzt jemand euer Produkt, der es zum ersten Mal sieht. Zeilen, die mit „- “ beginnen, werden eine Aufzählung.</p>' : ''}
    ${f.ta('db-bedienung', d.bedienung, setze('Bedienungsanleitung geändert', (q, v) => { q.doku.bedienung = v; }), { zeilen: 6, label: 'Bedienungsanleitung', ph: lern ? '- Fahrzeug in die Sonne stellen\n- Schalter einschalten\n- Bei Wolken: Solarzelle schräg zur Sonne halten' : '' })}
  </section>`;

  const code = p.stufe !== 'einstieg' || d.code ? `<section class="abschnitt" id="ab-code" data-ziel="code">
    <h2>Programmcode</h2>
    ${f.ta('db-code', d.code, v => k.aendern('Programmcode geändert', q => { q.doku.code = v.replace(/\s+$/, ''); }), { zeilen: 6, label: 'Programmcode', klasse: 'mono code', ph: 'Programm hier einfügen (zum Beispiel aus der Arduino-Umgebung)' })}
  </section>` : '';
  // Forschungsvorhaben: kein Produkt, also weder Stückliste (Material steht im Versuchsplan) noch Bedienungsanleitung
  return p.vorgehen === 'forschen' ? `${deckblatt}${plaene}${code}` : `${deckblatt}${stueckliste}${plaene}${bedienung}${code}`;
}

const teil = (q: Projekt, id: string) => q.doku.stueckliste.find(x => x.id === id)!;
const plan2 = (q: Projekt, id: string) => q.doku.plaene.find(x => x.id === id)!;

/** Zeichnung oder Plan als Foto hinzufügen */
export async function planDazu(k: Kontext): Promise<void> {
  const namen = await fotosWaehlen(true); if (!namen.length) return;
  k.aendern(namen.length === 1 ? 'Zeichnung oder Plan hinzugefügt' : `${namen.length} Zeichnungen oder Pläne hinzugefügt`, q => {
    for (const n of namen) q.doku.plaene.push({ id: naechsteId('PL', q.doku.plaene, 2), titel: '', art: 'zeichnung', foto: n });
  }, `pl-${naechsteId('PL', k.projekt().doku.plaene, 2)}-titel`);
}

/* ───────── Reflexion (liegt im Abschluss unter Prüfen) ───────── */

export function reflexionHtml(f: Formular, k: Kontext, p: Projekt): string {
  const lern = k.lern(); const ich = k.person();
  if (!p.team.length) return `<section class="abschnitt"><h2>Reflexion</h2><p class="leer-text">Tragt zuerst unter Auftrag euer Team ein. Dann schreibt jede und jeder hier die eigene Reflexion.</p></section>`;
  const fragen = {
    produkt: 'Was ist an eurem Produkt gut gelungen? Was erfüllt es, was nicht? Was würdest du beim nächsten Mal anders bauen?',
    prozess: 'Wie habt ihr zusammengearbeitet? Was war dein Beitrag? Was hat gut geklappt, was willst du beim nächsten Projekt anders machen?',
  };
  const karten = p.team.map(m => {
    const r = p.reflexionen.find(x => x.person === m.id);
    const darf = reflexionAenderbar(m, ich);
    const gesperrt = darf ? undefined : `Nur ${m.name || 'diese Person'} kann das ändern (Anmeldename ${m.konto}).`;
    const feld = (art: 'produkt' | 'prozess', titel: string) => `<label class="feld"><span>${titel}</span>${f.ta(`rf-${m.id}-${art}`, r?.[art] ?? '', v => k.aendern(`Reflexion (${titel}) von ${m.name || 'jemandem'}`, q => { reflexionVon(q, m.id)[art] = v.trim(); }), { zeilen: 4, ph: darf && lern ? fragen[art] : darf ? '' : 'Noch nicht geschrieben.', gesperrt, label: `${titel}: Reflexion von ${m.name}` })}</label>`;
    return `<section class="abschnitt reflexion${darf ? '' : ' fremd'}" data-ziel="${m.id}">
      <h2>${esc(m.name || 'ohne Namen')}${m.konto ? ` <span class="konto mono">${esc(m.konto)}</span>` : ''}${!darf ? `<span class="schloss" title="${esc(gesperrt!)}">${symbolHtml('schloss', 13)}</span>` : ''}</h2>
      ${feld('produkt', 'Produkt')}${feld('prozess', 'Prozess')}
      ${!m.konto ? '<p class="leer-text klein">Ohne Anmeldenamen im Auftrag kann jede und jeder im Team hier schreiben.</p>' : ''}
    </section>`;
  }).join('');
  return `${lern ? '<p class="erklaerung">Jede und jeder schreibt die eigene Reflexion, getrennt nach Produkt (was ihr gebaut habt) und Prozess (wie ihr gearbeitet habt). Ändern kann sie nur, wer am eigenen Anmeldenamen sitzt.</p>' : ''}${karten}`;
}
