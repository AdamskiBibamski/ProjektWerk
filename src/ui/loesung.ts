/**
 * ③ Lösungsideen (Konzept 5.3): drei Teile auf der Fläche, Funktionen · Morphologischer Kasten · Bewertung.
 * Im Kasten wählt man eine Variante und klickt je Funktion eine Teillösung an; die Wahl jeder Variante ist als
 * Linienzug in ihrer Farbe und mit ihrer Nummer sichtbar (nie nur Farbe).
 */
import { besteVarianten, ergebnis, gewichtSumme, naechsteId, PUNKTE_MAX, varianteVollstaendig, type Loesung, type Projekt, type Variante } from '../core/modell';
import { esc } from '../core/text';
import { bildUrl, fotoDrehen, fotosWaehlen } from './bilder';
import { Formular } from './formular';
import { GESPERRT, teilreiter, type Kontext, type LoesungTeil } from './kontext';
import { symbolHtml } from './symbole';

export const TEILE: readonly (readonly [LoesungTeil, string])[] = [['funktionen', 'Funktionen'], ['kasten', 'Morphologischer Kasten'], ['bewertung', 'Bewertung']];
export const VARIANTEN_MAX = 4;
const PUNKTE: readonly (readonly [string, string])[] = [['', '–'], ...Array.from({ length: PUNKTE_MAX + 1 }, (_, i) => [String(i), String(i)] as const)];
const PUNKTE_TEXT = ['gar nicht', 'kaum', 'teilweise', 'gut', 'sehr gut'];

const fu = (q: Projekt, id: string) => q.loesung.funktionen.find(x => x.id === id)!;
const tl = (q: Projekt, id: string) => q.loesung.teilloesungen.find(x => x.id === id)!;
const va = (q: Projekt, id: string) => q.loesung.varianten.find(x => x.id === id)!;
const kr = (q: Projekt, id: string) => q.loesung.kriterien.find(x => x.id === id)!;
/** Farbnummer 1–4 einer Variante nach ihrer Stelle */
const farbe = (l: Loesung, id: string) => (l.varianten.findIndex(v => v.id === id) % VARIANTEN_MAX) + 1;

export function funktionNeu(k: Kontext): void {
  const id = naechsteId('F', k.projekt().loesung.funktionen, 2);
  k.teilWaehlen('funktionen');
  k.aendern('Neue Funktion', p => { p.loesung.funktionen.push({ id, text: '' }); }, `f-${id}`);
}

export function varianteNeu(k: Kontext): void {
  const l = k.projekt().loesung;
  if (l.varianten.length >= VARIANTEN_MAX) { k.meldung(`Mehr als ${VARIANTEN_MAX} Varianten lassen sich nicht mehr gut vergleichen.`); return; }
  const id = naechsteId('V', l.varianten, 1);
  k.teilWaehlen('kasten');
  k.aendern('Neue Variante', p => { p.loesung.varianten.push({ id, name: `Variante ${id.slice(2)}`, wahl: {} }); });
  k.varianteWaehlen(id);
}

export function kriteriumNeu(k: Kontext): void {
  const l = k.projekt().loesung;
  if (l.gewichteGesperrt || l.kriterienGesperrt) { k.meldung(GESPERRT); return; }
  const id = naechsteId('K', l.kriterien, 2);
  k.teilWaehlen('bewertung');
  k.aendern('Neues Kriterium', p => { p.loesung.kriterien.push({ id, text: '', gewicht: 0 }); }, `k-${id}-text`);
}

/** Wunschforderungen als Kriterien übernehmen (die noch nicht da sind); Gewichte gleich verteilt, wenn alle neu sind */
export function kriterienAusWunsch(k: Kontext): void {
  const p = k.projekt(); const l = p.loesung;
  if (l.gewichteGesperrt || l.kriterienGesperrt) { k.meldung(GESPERRT); return; }
  const neu = p.anforderungen.filter(a => a.art === 'W' && a.text.trim() && !l.kriterien.some(c => c.anforderung === a.id));
  if (!neu.length) { k.meldung(p.anforderungen.some(a => a.art === 'W') ? 'Alle Wunschforderungen sind schon Kriterien.' : 'Es gibt noch keine Wunschforderungen. Legt sie unter Anforderungen an.'); return; }
  k.teilWaehlen('bewertung');
  k.aendern(`${neu.length} Kriterien aus Wunschforderungen`, q => {
    const leer = !q.loesung.kriterien.length;
    for (const a of neu) q.loesung.kriterien.push({ id: naechsteId('K', q.loesung.kriterien, 2), text: a.text, gewicht: 0, anforderung: a.id });
    if (leer) {
      const n = q.loesung.kriterien.length; const basis = Math.floor(100 / n);
      q.loesung.kriterien.forEach((c, i) => { c.gewicht = basis + (i < 100 - basis * n ? 1 : 0); });
    }
  });
  k.meldung(`${neu.length} ${neu.length === 1 ? 'Kriterium' : 'Kriterien'} übernommen. Prüft die Gewichte.`);
}

export function loesungZeichnen(ziel: HTMLElement, k: Kontext): void {
  const f = new Formular(); const teil = k.teil() as LoesungTeil;
  const reiter = teilreiter(f, k, TEILE.map(([t, n]) => [t, esc(n)] as const), 'Teile der Lösungsideen');
  const inhalt = teil === 'funktionen' ? funktionen(k, f) : teil === 'kasten' ? kasten(k, f) : bewertung(k, f);
  ziel.innerHTML = `<div class="blatt breit">${reiter}${inhalt}</div>`;
  f.anbinden(ziel);
  if (teil === 'kasten') linienZeichnen(ziel, k.projekt().loesung);
}

/* ───────── a Funktionen ───────── */
function funktionen(k: Kontext, f: Formular): string {
  const l = k.projekt().loesung; const lern = k.lern();
  const zeilen = l.funktionen.map((x, i) => `<li data-ziel="${x.id}">
    <span class="nr mono">${i + 1}</span>
    ${f.inp(`f-${x.id}`, x.text, v => k.aendern('Funktion geändert', q => { fu(q, x.id).text = v.trim(); }), { max: 200, label: `Funktion ${i + 1}`, ph: lern ? 'z. B. Energie speichern' : '' })}
    <span class="anzahl" title="Teillösungen im morphologischen Kasten">${(n => `${n} ${n === 1 ? 'Idee' : 'Ideen'}`)(l.teilloesungen.filter(t => t.funktion === x.id).length)}</span>
    ${f.sym(`f-${x.id}-hoch`, 'hoch', 'Nach oben', () => k.aendern('Funktion verschoben', q => tausch(q.loesung.funktionen, i, i - 1)), { aus: i === 0 })}
    ${f.sym(`f-${x.id}-runter`, 'runter', 'Nach unten', () => k.aendern('Funktion verschoben', q => tausch(q.loesung.funktionen, i, i + 1)), { aus: i === l.funktionen.length - 1 })}
    ${f.sym(`f-${x.id}-weg`, 'loeschen', 'Funktion löschen (mit ihren Teillösungen)', () => k.aendern('Funktion gelöscht', q => {
      q.loesung.funktionen = q.loesung.funktionen.filter(y => y.id !== x.id);
      q.loesung.teilloesungen = q.loesung.teilloesungen.filter(t => t.funktion !== x.id);
      for (const v of q.loesung.varianten) delete v.wahl[x.id];
    }))}
  </li>`).join('');
  return `${lern ? '<p class="erklaerung box">Was muss euer Produkt <b>tun</b>? Schreibt jede Funktion als Substantiv und Verb: „Energie wandeln“, „Fahrzeug lenken“. Noch keine Lösungen hier, die kommen in den morphologischen Kasten.</p>' : ''}
    <section class="abschnitt">
      <label class="feld"><span>Gesamtfunktion: Was macht das Produkt als Ganzes?</span>${f.inp('f-gesamt', l.gesamtfunktion, v => k.aendern('Gesamtfunktion geändert', q => { q.loesung.gesamtfunktion = v.trim(); }), { max: 200, ph: lern ? 'z. B. Fahrzeug mit Sonnenenergie bewegen' : '' })}</label>
      <p class="abschnitt-kopf">Teilfunktionen</p>
      ${l.funktionen.length ? `<ol class="funktionen">${zeilen}</ol>` : '<p class="leer-text">Noch keine Teilfunktionen.</p>'}
      <p class="zeilenknoepfe">${f.knopf('f-neu', `${symbolHtml('plus', 15)}Funktion hinzufügen`, () => funktionNeu(k))}</p>
    </section>`;
}

const tausch = <T>(a: T[], i: number, j: number) => { if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; };

/* ───────── b Morphologischer Kasten ───────── */
function kasten(k: Kontext, f: Formular): string {
  const l = k.projekt().loesung; const lern = k.lern(); const aktiv = k.variante();
  if (!l.funktionen.length) return `<div class="leer"><p class="leer-titel">Erst Funktionen</p><p class="leer-text">Der Kasten hat eine Zeile je Funktion. Legt zuerst unter <span class="schluessel">a Funktionen</span> die Funktionen an.</p></div>`;
  const varianten = l.varianten.map(v => {
    const voll = varianteVollstaendig(l, v);
    return f.knopf(`v-${v.id}`, `<span class="vmarke v${farbe(l, v.id)}">${v.id.slice(2)}</span>${esc(v.name)}${voll ? symbolHtml('haken', 13) : ''}`,
      () => k.varianteWaehlen(v.id === aktiv ? null : v.id), { klasse: 'variante' + (v.id === aktiv ? ' aktiv' : ''), gedrueckt: v.id === aktiv, titel: voll ? 'vollständig' : 'noch nicht für jede Funktion gewählt' });
  }).join('');
  const zeilen = l.funktionen.map((fn, i) => {
    const tls = l.teilloesungen.filter(t => t.funktion === fn.id);
    const zellen = tls.map(t => {
      const marken = l.varianten.filter(v => v.wahl[fn.id] === t.id);
      const gewaehlt = !!aktiv && l.varianten.find(v => v.id === aktiv)?.wahl[fn.id] === t.id;
      const bild = t.foto && bildUrl(t.foto) ? `<img class="tl-bild" src="${bildUrl(t.foto)}" alt="Skizze: ${esc(t.text || 'Idee')}">` : '';
      return `<div class="tl${gewaehlt ? ' gewaehlt' : ''}" data-tl="${t.id}">
        ${bild}${f.ta(`tl-${t.id}`, t.text, v => k.aendern('Teillösung geändert', q => { tl(q, t.id).text = v.trim(); }), { zeilen: 2, max: 200, label: `Teillösung für ${fn.text}` })}
        <div class="tl-fuss">
          <span class="marken">${marken.map(v => `<span class="vmarke v${farbe(l, v.id)}" title="${esc(v.name)}">${v.id.slice(2)}</span>`).join('')}</span>
          ${aktiv ? f.sym(`tl-${t.id}-wahl`, 'haken', `Für ${l.varianten.find(v => v.id === aktiv)?.name} wählen`, () => k.aendern('Teillösung für Variante gewählt', q => {
            const v = va(q, aktiv); if (v.wahl[fn.id] === t.id) delete v.wahl[fn.id]; else v.wahl[fn.id] = t.id;
          }), { gedrueckt: gewaehlt, klasse: 'wahlknopf' }) : ''}
          ${t.foto ? f.sym(`tl-${t.id}-bildweg`, 'schliessen', 'Skizze von dieser Idee entfernen', () => k.aendern('Skizze entfernt', q => { delete tl(q, t.id).foto; }))
            : f.sym(`tl-${t.id}-bild`, 'skizze', 'Skizze oder Foto zu dieser Idee (zum Beispiel aus dem Arbeitsheft)', () => void fotosWaehlen(false).then(n => { if (n[0]) k.aendern('Skizze zur Idee', q => { tl(q, t.id).foto = n[0]; }); }))}
          ${f.sym(`tl-${t.id}-weg`, 'loeschen', 'Teillösung löschen', () => k.aendern('Teillösung gelöscht', q => {
            q.loesung.teilloesungen = q.loesung.teilloesungen.filter(x => x.id !== t.id);
            for (const v of q.loesung.varianten) if (v.wahl[fn.id] === t.id) delete v.wahl[fn.id];
          }))}
        </div>
      </div>`;
    }).join('');
    const neuId = naechsteId('TL', l.teilloesungen);
    return `<div class="kzeile" data-ziel="${fn.id}">
      <div class="kfunktion"><span class="nr mono">${i + 1}</span>${esc(fn.text) || '<span class="leer-text">ohne Text</span>'}</div>
      <div class="kzellen">${zellen}${f.knopf(`tl-neu-${fn.id}`, `${symbolHtml('plus', 15)}<span>Idee</span>`, () => k.aendern('Neue Teillösung', q => { q.loesung.teilloesungen.push({ id: neuId, funktion: fn.id, text: '' }); }, `tl-${neuId}`), { klasse: 'tl-neu', titel: `Neue Teillösung für „${fn.text}“` })}</div>
    </div>`;
  }).join('');
  const av = aktiv ? l.varianten.find(v => v.id === aktiv) : undefined;
  return `${lern ? '<p class="erklaerung box">Sammelt je Funktion mehrere Ideen (Teillösungen). Eine Skizze dazu könnt ihr mit dem Stift-Symbol als Foto anhängen. Dann stellt ihr Varianten zusammen: Variante anklicken und je Zeile mit dem Haken eine Idee wählen.</p>' : ''}
    <div class="variantenleiste"><span class="abschnitt-kopf">Varianten</span>${varianten}${f.knopf('v-neu', `${symbolHtml('plus', 15)}Variante`, () => varianteNeu(k), { klasse: 'knopf', aus: l.varianten.length >= VARIANTEN_MAX ? `Höchstens ${VARIANTEN_MAX} Varianten` : false })}</div>
    ${av ? `<p class="variante-hinweis">Wählt für <b>${esc(av.name)}</b> je Zeile eine Idee mit dem Haken. ${varianteVollstaendig(l, av) ? 'Fertig: Die Variante ist vollständig.' : ''}</p>` : ''}
    <div class="kasten" id="kasten">${zeilen}<svg class="linien" aria-hidden="true"></svg></div>`;
}

/** Linienzug je Variante durch die gewählten Teillösungen (nach dem Zeichnen, aus den Lagen der Zellen) */
export function linienZeichnen(ziel: HTMLElement, l: Loesung): void {
  const box = ziel.querySelector<HTMLElement>('#kasten'); const svg = box?.querySelector<SVGSVGElement>(':scope > svg.linien');
  if (!box || !svg) return;
  const b = box.getBoundingClientRect(); const zoom = Number(getComputedStyle(document.documentElement).getPropertyValue('--zoom')) || 1;
  svg.setAttribute('width', String(box.scrollWidth)); svg.setAttribute('height', String(box.scrollHeight));
  svg.innerHTML = l.varianten.map((v, i) => {
    const punkte = l.funktionen.map(fn => v.wahl[fn.id]).filter(Boolean).map(id => box.querySelector<HTMLElement>(`[data-tl="${id}"]`)).filter((e): e is HTMLElement => !!e)
      .map(e => { const r = e.getBoundingClientRect(); return `${(r.left - b.left) / zoom + r.width / zoom / 2 + (i - 1.5) * 6},${(r.top - b.top) / zoom + r.height / zoom - 10}`; });
    return punkte.length > 1 ? `<polyline class="vlinie v${farbe(l, v.id)}" points="${punkte.join(' ')}"/>` : '';
  }).join('');
}

/* ───────── c Bewertung ───────── */
function bewertung(k: Kontext, f: Formular): string {
  const p = k.projekt(); const l = p.loesung; const lern = k.lern();
  const voll = l.varianten.filter(v => varianteVollstaendig(l, v));
  if (!voll.length) return `<div class="leer"><p class="leer-titel">Noch keine vollständige Variante</p><p class="leer-text">Bewertet werden Varianten aus dem <span class="schluessel">b Morphologischen Kasten</span>, bei denen für jede Funktion eine Idee gewählt ist.</p></div>`;
  const g = l.gewichteGesperrt || l.kriterienGesperrt ? GESPERRT : undefined;
  const gw = l.gewichteGesperrt ? GESPERRT : undefined;
  const summe = gewichtSumme(l); const summeOk = Math.abs(summe - 100) < 0.01;
  const beste = besteVarianten(l);
  const kopf = `<tr><th>Kriterium</th><th class="zahl">Gewicht in %</th>${voll.map(v => `<th class="zahl"><span class="vmarke v${farbe(l, v.id)}">${v.id.slice(2)}</span>${esc(v.name)}</th>`).join('')}<th class="aktion"></th></tr>`;
  const zeilen = l.kriterien.map(c => `<tr data-ziel="${c.id}">
    <td>${f.inp(`k-${c.id}-text`, c.text, v => k.aendern('Kriterium geändert', q => { kr(q, c.id).text = v.trim(); }), { max: 200, label: 'Kriterium', gesperrt: g, ph: lern ? 'z. B. möglichst leicht' : '' })}</td>
    <td class="zahl">${f.inp(`k-${c.id}-gewicht`, c.gewicht, v => k.aendern('Gewicht geändert', q => { const n = Number(v.replace(',', '.')); kr(q, c.id).gewicht = Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 0; }), { typ: 'number', min: 0, schritt: 5, label: 'Gewicht in Prozent', gesperrt: gw, klasse: 'kurz' })}</td>
    ${voll.map(v => `<td class="zahl">${f.sel(`k-${c.id}-${v.id}`, String(l.punkte[v.id]?.[c.id] ?? ''), PUNKTE, w => k.aendern('Punkte vergeben', q => {
      const pk = (q.loesung.punkte[v.id] ||= {}); if (w === '') delete pk[c.id]; else pk[c.id] = Number(w);
    }), { label: `Punkte für ${v.name}: ${c.text}`, klasse: 'kurz' })}</td>`).join('')}
    <td class="aktion">${g ? `<span class="schloss" title="${GESPERRT}">${symbolHtml('schloss', 13)}</span>` : f.sym(`k-${c.id}-weg`, 'loeschen', 'Kriterium löschen', () => k.aendern('Kriterium gelöscht', q => {
      q.loesung.kriterien = q.loesung.kriterien.filter(x => x.id !== c.id);
      for (const pk of Object.values(q.loesung.punkte)) delete pk[c.id];
    }))}</td>
  </tr>`).join('');
  const fuss = `<tr class="summe"><td>Summe und Ergebnis</td><td class="zahl ${summeOk ? '' : 'falsch'}">${summeOk ? '' : '<span aria-hidden="true">✕ </span>'}${Math.round(summe * 10) / 10} %</td>${voll.map(v => {
    const e = ergebnis(l, v.id); const best = beste.includes(v.id) && beste.length < voll.length;
    return `<td class="zahl${best ? ' beste' : ''}">${e === null ? '–' : `${String(e).replace('.', ',')} %`}${best ? `<span class="chip">beste</span>` : ''}</td>`;
  }).join('')}<td></td></tr>`;
  const gew = l.gewaehlt ? l.varianten.find(v => v.id === l.gewaehlt) : undefined;
  return `${lern ? `<p class="erklaerung box">Vergebt für jede Variante und jedes Kriterium 0 bis ${PUNKTE_MAX} Punkte: ${PUNKTE_TEXT.map((t, i) => `${i} = ${t}`).join(', ')}. Das Gewicht sagt, wie wichtig ein Kriterium ist; alle zusammen ergeben 100 %.</p>` : ''}
    ${gw ? `<p class="erklaerung">${symbolHtml('schloss', 13)} Kriterien und Gewichte kommen aus der Vorlage. Ihr vergebt die Punkte und begründet eure Wahl.</p>` : g ? `<p class="erklaerung">${symbolHtml('schloss', 13)} Die Kriterien kommen aus der Vorlage. Die Gewichte legt ihr selbst fest; begründet sie in eurer Begründung.</p>` : ''}
    <table class="tabelle bewertung"><thead>${kopf}</thead><tbody>${zeilen}</tbody><tfoot>${fuss}</tfoot></table>
    ${g ? '' : `<p class="zeilenknoepfe">${f.knopf('k-neu', `${symbolHtml('plus', 15)}Kriterium hinzufügen`, () => kriteriumNeu(k))}${f.knopf('k-wunsch', `${symbolHtml('uebernehmen', 15)}Aus Wunschforderungen übernehmen`, () => kriterienAusWunsch(k))}</p>`}
    ${l.varianten.length > voll.length ? `<p class="leer-text">${l.varianten.length - voll.length} ${l.varianten.length - voll.length === 1 ? 'Variante ist' : 'Varianten sind'} noch unvollständig und fehlen hier.</p>` : ''}
    <section class="abschnitt festgelegt" id="ab-festgelegt" data-ziel="ab-festgelegt">
      <h2>Eure Lösung</h2>
      ${gew ? `<p><span class="vmarke v${farbe(l, gew.id)}">${gew.id.slice(2)}</span><b>${esc(gew.name)}</b> ist festgelegt.</p>
        <label class="feld"><span>Begründung</span>${f.ta('l-begruendung', l.begruendung, v => k.aendern('Begründung geändert', q => { q.loesung.begruendung = v.trim(); }), { zeilen: 3, ph: 'Warum habt ihr euch für diese Variante entschieden?' })}</label>
        ${skizzen(k, f)}`
        : `<p class="leer-text">Noch nicht festgelegt. Wenn ihr bewertet habt, legt ihr oben mit <span class="schluessel">Lösung festlegen</span> eure Variante fest und begründet die Wahl.</p>`}
    </section>`;
}

/** Ideenskizzen der gewählten Lösung (BP 2.2 (4)): Fotos, zum Beispiel von der Skizze im Arbeitsheft */
function skizzen(k: Kontext, f: Formular): string {
  const p = k.projekt(); const l = p.loesung; const liste = l.skizzen ?? [];
  const bilder = liste.map((n, i) => `<figure>${bildUrl(n) ? `<img src="${bildUrl(n)}" alt="Ideenskizze ${i + 1}">` : '<span class="fehlt leer-text klein">fehlt</span>'}
    <figcaption>${f.sym(`ls-${i}-dreh`, 'drehen', 'Um 90° drehen', () => void fotoDrehen(n).then(neu => { if (neu !== n) k.aendern('Skizze gedreht', q => { (q.loesung.skizzen ??= [])[i] = neu; }); }))}${f.sym(`ls-${i}-weg`, 'loeschen', 'Skizze entfernen', () => k.aendern('Skizze entfernt', q => {
      q.loesung.skizzen = (q.loesung.skizzen ?? []).filter((_, j) => j !== i); if (!q.loesung.skizzen.length) delete q.loesung.skizzen;
    }))}</figcaption></figure>`).join('');
  return `<div class="feld"><span>Ideenskizze${p.vorlage?.skizzePflicht ? ' (Pflicht)' : ''}</span>
    ${bilder ? `<div class="fotos">${bilder}</div>` : `<p class="leer-text klein">Noch keine Skizze. Zeichnet eure Lösung, zum Beispiel im Arbeitsheft, und fügt ein Foto davon ein.</p>`}
    <p class="zeilenknoepfe">${f.knopf('ls-neu', `${symbolHtml('skizze', 15)}Skizze hinzufügen …`, () => void skizzeHinzufuegen(k))}</p></div>`;
}
export async function skizzeHinzufuegen(k: Kontext): Promise<void> {
  const n = await fotosWaehlen(true); if (!n.length) return;
  k.aendern(n.length === 1 ? 'Ideenskizze hinzugefügt' : `${n.length} Ideenskizzen hinzugefügt`, q => { q.loesung.skizzen = [...(q.loesung.skizzen ?? []), ...n].slice(0, 12); });
}

/** Reiter „Eigenschaften“ für die gewählte Variante */
export function varianteEigenschaften(ziel: HTMLElement, k: Kontext, id: string): boolean {
  const l = k.projekt().loesung; const v = l.varianten.find(x => x.id === id); if (!v) return false;
  const f = new Formular();
  const wahl = l.funktionen.map(fn => { const t = l.teilloesungen.find(x => x.id === v.wahl[fn.id]); return `<li><span class="leer-text">${esc(fn.text)}:</span> ${t ? esc(t.text) || 'ohne Text' : '<i>noch offen</i>'}</li>`; }).join('');
  ziel.innerHTML = `<div class="eigenschaften">
    <p class="eig-kopf"><span class="vmarke v${farbe(l, v.id)}">${v.id.slice(2)}</span><b>${esc(v.name)}</b></p>
    <label class="feld"><span>Name</span>${f.inp(`ev-${v.id}-name`, v.name, x => k.aendern('Variante umbenannt', q => { va(q, v.id).name = x.trim() || v.name; }), { max: 80 })}</label>
    <p class="abschnitt-kopf">Gewählte Ideen</p><ul class="hliste">${wahl}</ul>
    <p class="zeilenknoepfe">${f.knopf('ev-weg', `${symbolHtml('loeschen', 15)}Variante löschen`, () => {
      k.aendern(`${v.name} gelöscht`, q => {
        q.loesung.varianten = q.loesung.varianten.filter(x => x.id !== v.id); delete q.loesung.punkte[v.id];
        if (q.loesung.gewaehlt === v.id) { q.loesung.gewaehlt = null; }
      });
      k.varianteWaehlen(null);
    }, { klasse: 'knopf gefahr' })}</p>
  </div>`;
  f.anbinden(ziel);
  return true;
}

export type { Variante };
