/**
 * Forschungsvorhaben (Vorgehen „forschen“): ② Frage, ③ Versuchsplan und ⑤ Auswerten. Board, Sprints und Tagebuch
 * in ④ bleiben wie in jedem Scrum-Projekt; gemessen wird in die Messreihe des Plans.
 */
import { begriff } from '../core/begriffe';
import {
  frageFertig, kennwerte, zahlText, type Kennwerte, messreiheAusPlan, messstand, planFertig, stufenListe, VERLAESSLICH, WIEDERHOLUNGEN_MAX,
  type Forschung, type Quelle, type Verlaesslich,
} from '../core/forschung';
import { naechsteId, URTEILE, VERSUCHARTEN, type Projekt, type Urteil, type VersuchArt } from '../core/modell';
import { esc } from '../core/text';
import { backlogZeichnen } from './backlog';
import { bildUrl, fotoDrehen, fotosWaehlen } from './bilder';
import { Formular } from './formular';
import { teilreiter, type Kontext } from './kontext';
import { messreiheAbschnitt } from './messreihe';
import { symbolHtml } from './symbole';

const fo = (q: Projekt): Forschung => q.forschung;

/** Beispiele im Lernmodus; bewusst nicht aus dem Musterprojekt, damit nichts abgeschrieben wird */
const BEISPIEL: Record<VersuchArt, Record<'beobachtung' | 'frage' | 'hypothese' | 'begruendung' | 'aendern' | 'messen' | 'messgeraet' | 'gleich' | 'stufen', string>> = {
  nawi: {
    beobachtung: 'z. B. Im Sommer trocknet die Wäsche schneller als im Winter.',
    frage: 'z. B. Wie hängt die Verdunstung von Wasser von der Temperatur ab?',
    hypothese: 'z. B. Je wärmer es ist, desto mehr Wasser verdunstet in einer Stunde.',
    begruendung: 'z. B. Bei höherer Temperatur bewegen sich die Teilchen schneller und verlassen leichter die Oberfläche.',
    aendern: 'z. B. Temperatur in °C', messen: 'z. B. verdunstete Masse in g', messgeraet: 'z. B. Küchenwaage (0,1 g)', gleich: 'z. B. Wassermenge',
    stufen: 'z. B. 20, 30, 40, 50 °C',
  },
  technik: {
    beobachtung: 'z. B. Unser Papierflieger stürzt nach wenigen Metern ab.',
    frage: 'z. B. Welche Flügelform lässt den Flieger am weitesten fliegen?',
    hypothese: 'z. B. Breite Flügel mit hochgebogenen Enden, weil sie mehr Auftrieb geben.',
    begruendung: '',
    aendern: 'z. B. Flügelform', messen: 'z. B. Flugweite in m', messgeraet: 'z. B. Maßband', gleich: 'z. B. Papiersorte',
    stufen: 'z. B. 1, 2, 3 (Form A, B, C)',
  },
};

/* ───────── ② Frage ───────── */

export function quelleNeu(k: Kontext): void {
  const id = naechsteId('Q', k.projekt().forschung.quellen, 2);
  k.teilWaehlen('frage');
  k.aendern('Quelle hinzugefügt', q => { fo(q).quellen.push({ id, titel: '', fundstelle: '', verlaesslich: '', notiz: '' }); }, `fq-${id}-titel`);
}

export async function aufbauFoto(k: Kontext): Promise<void> {
  if (k.projekt().forschung.aufbau.length >= 12) { k.meldung('Höchstens 12 Bilder vom Aufbau.'); return; }
  const neu = await fotosWaehlen(true); if (!neu.length) return;
  k.aendern(neu.length === 1 ? 'Foto vom Aufbau' : `${neu.length} Fotos vom Aufbau`, q => { for (const x of neu) if (!fo(q).aufbau.includes(x) && fo(q).aufbau.length < 12) fo(q).aufbau.push(x); });
}

/** Werkzeug „Messreihe“: zur Tabelle in ⑤, und wenn es noch keine gibt, aus dem Plan anlegen */
export function zurMessreihe(k: Kontext): void {
  const fr = k.projekt().forschung;
  if (fr.messreihe) { k.springen('pruefen', 'auswerten'); return; }
  if (!stufenListe(fr.stufen).length) { k.springen('loesung'); k.meldung('Tragt zuerst im Versuchsplan die Stufen ein, dann entsteht daraus die Messreihe.'); return; }
  messreiheAnlegen(k);
}

export function frageTeile(p: Projekt): [string, string][] {
  return [['frage', 'Frage und Hypothese'], ['backlog', begriff('backlog', p.stufe)]];
}

export function frageZeichnen(ziel: HTMLElement, k: Kontext): void {
  const p = k.projekt(); const f = new Formular(); const lern = k.lern(); const fr = p.forschung; const nawi = fr.art === 'nawi';
  const reiter = teilreiter(f, k, frageTeile(p), 'Teile von Frage');
  if (k.teil() === 'backlog') {
    ziel.innerHTML = `<div class="blatt breit">${reiter}${backlogZeichnen(f, k)}</div>`;
    f.anbinden(ziel); return;
  }
  const ph = (feld: keyof typeof BEISPIEL.nawi, sonst = '') => lern ? BEISPIEL[fr.art][feld] : sonst;
  const setze = (was: string, fn: (x: Forschung, v: string) => void) => (v: string) => k.aendern(was, q => fn(fo(q), v.trim()));

  const quelle = (x: Quelle, i: number) => {
    const sq = (was: string, fn: (y: Quelle, v: string) => void) => (v: string) => k.aendern(was, q => { const y = fo(q).quellen.find(z => z.id === x.id); if (y) fn(y, v.trim()); });
    return `<tr>
      <td class="nr mono">${i + 1}</td>
      <td>${f.ta(`fq-${x.id}-titel`, x.titel, sq(`Quelle ${i + 1} geändert`, (y, v) => { y.titel = v; }), { zeilen: 1, max: 300, label: 'Titel der Quelle', ph: lern ? 'z. B. Schulbuch Biologie 9/10' : 'Titel, Autor' })}</td>
      <td>${f.inp(`fq-${x.id}-fund`, x.fundstelle, sq(`Fundstelle bei Quelle ${i + 1}`, (y, v) => { y.fundstelle = v; }), { max: 300, label: 'Fundstelle', ph: lern ? 'S. 112 oder Internetadresse' : 'Seite, Adresse, Datum' })}</td>
      <td class="art">${f.sel(`fq-${x.id}-verl`, x.verlaesslich, [['', '–'], ...VERLAESSLICH], v => k.aendern(`Verlässlichkeit von Quelle ${i + 1}`, q => { const y = fo(q).quellen.find(z => z.id === x.id); if (y) y.verlaesslich = v as Verlaesslich; }), { label: 'Wie verlässlich ist die Quelle?' })}</td>
      <td>${f.ta(`fq-${x.id}-notiz`, x.notiz, sq(`Notiz zu Quelle ${i + 1}`, (y, v) => { y.notiz = v; }), { zeilen: 1, max: 1000, label: 'Was steht drin?', ph: lern ? 'Was steht drin, das euch hilft?' : '' })}</td>
      <td class="aktion">${f.sym(`fq-${x.id}-weg`, 'loeschen', `Quelle ${i + 1} löschen`, () => k.aendern(`Quelle ${i + 1} gelöscht`, q => { fo(q).quellen = fo(q).quellen.filter(z => z.id !== x.id); }))}</td>
    </tr>`;
  };

  ziel.innerHTML = `<div class="blatt breit forschung">${reiter}
    <section class="abschnitt">
      <h2>Was wollt ihr herausfinden?${frageFertig(fr) ? `<span class="chip ok">${symbolHtml('haken', 12)}vollständig</span>` : ''}</h2>
      <div class="feld"><span>Art der Frage</span>${f.wahl('ff-art', fr.art, VERSUCHARTEN.map(x => [x.id, `${x.name} (${x.kurz})`] as const), v => { if (v) k.aendern('Art der Frage', q => { fo(q).art = v as VersuchArt; }); }, 'Art der Frage')}</div>
      ${lern ? `<p class="erklaerung box klein">${nawi
        ? '<b>Naturwissenschaftlich</b> heißt: Ihr wollt <b>verstehen</b>, wie zwei Größen zusammenhängen. Die Hypothese sagt vorher, was herauskommt, und warum.'
        : '<b>Technisch</b> heißt: Ihr wollt herausfinden, welche Lösung <b>am besten</b> ist. Legt in der Hypothese fest, was ihr erwartet.'} Eine gute Frage lässt sich mit einer Messung beantworten.</p>` : ''}
      <label class="feld"><span>Beobachtung: Was ist euch aufgefallen?</span>${f.ta('ff-beob', fr.beobachtung, setze('Beobachtung geändert', (x, v) => { x.beobachtung = v; }), { zeilen: 2, max: 1000, ph: ph('beobachtung', 'Anlass für eure Frage') })}</label>
      <label class="feld"><span>Forschungsfrage</span>${f.ta('ff-frage', fr.frage, setze('Forschungsfrage geändert', (x, v) => { x.frage = v; }), { zeilen: 2, max: 300, ph: ph('frage', nawi ? 'Wie hängt … von … ab?' : 'Welche/r … ist am besten für …?') })}</label>
      <label class="feld"><span>Hypothese: Was vermutet ihr?</span>${f.ta('ff-hyp', fr.hypothese, setze('Hypothese geändert', (x, v) => { x.hypothese = v; }), { zeilen: 2, max: 600, ph: ph('hypothese', nawi ? 'Je …, desto …' : 'Wir erwarten …') })}</label>
      <label class="feld"><span>${nawi ? 'Begründung: Warum vermutet ihr das?' : 'Begründung (wenn ihr eine habt)'}</span>${f.ta('ff-begr', fr.begruendung, setze('Begründung geändert', (x, v) => { x.begruendung = v; }), { zeilen: 2, max: 1500, ph: ph('begruendung', nawi ? 'mit eurem Fachwissen: weil …' : 'weil …') })}</label>
    </section>
    <section class="abschnitt">
      <h2>Vorwissen und Quellen</h2>
      ${lern ? '<p class="erklaerung box klein">Was weiß man schon? Schreibt auf, was ihr gelesen habt, und woher. Prüft jede Quelle: Wer hat sie geschrieben, und kann man ihr trauen?</p>' : ''}
      <label class="feld"><span>Was wisst ihr schon?</span>${f.ta('ff-vorw', fr.vorwissen, setze('Vorwissen geändert', (x, v) => { x.vorwissen = v; }), { zeilen: 3, max: 3000, ph: lern ? 'z. B. Wasser verdunstet auch unter 100 °C. Wind beschleunigt das Verdunsten [1].' : 'mit Verweis auf die Quelle, z. B. [1]' })}</label>
      ${fr.quellen.length ? `<table class="tabelle quellen" aria-label="Quellen">
        <thead><tr><th class="nr">Nr.</th><th>Quelle</th><th>Fundstelle</th><th class="art">Verlässlich?</th><th>Was steht drin?</th><th class="aktion"></th></tr></thead>
        <tbody>${fr.quellen.map(quelle).join('')}</tbody></table>` : ''}
      <p class="zeilenknoepfe">${f.knopf('ff-qneu', `${symbolHtml('plus', 15)}Quelle`, () => quelleNeu(k), { aus: fr.quellen.length >= 30 ? 'Höchstens 30 Quellen' : false })}</p>
    </section>
  </div>`;
  f.anbinden(ziel);
}

/* ───────── ③ Versuchsplan ───────── */

export function planZeichnen(ziel: HTMLElement, k: Kontext): void {
  const p = k.projekt(); const f = new Formular(); const lern = k.lern(); const fr = p.forschung;
  const ph = (feld: keyof typeof BEISPIEL.nawi, sonst = '') => lern ? BEISPIEL[fr.art][feld] : sonst;
  const setze = (was: string, fn: (x: Forschung, v: string) => void) => (v: string) => k.aendern(was, q => fn(fo(q), v.trim()));
  const st = stufenListe(fr.stufen); const n = Math.max(1, fr.wiederholungen || 1);

  const gleich = fr.gleich.map((g, i) => `<li>${f.inp(`fp-g${i}`, g, v => k.aendern('Konstante Größe geändert', q => { fo(q).gleich[i] = v.trim(); }), { max: 200, label: `Gleich bleibt ${i + 1}`, ph: i === 0 ? ph('gleich') : '' })}
    ${f.sym(`fp-gw${i}`, 'loeschen', 'Entfernen', () => k.aendern('Konstante Größe entfernt', q => { fo(q).gleich.splice(i, 1); }))}</li>`).join('');
  const fotos = fr.aufbau.length ? `<div class="fotos">${fr.aufbau.map((b, i) => `<figure>${bildUrl(b) ? `<img src="${bildUrl(b)}" alt="Aufbau ${i + 1}">` : '<span class="fehlt leer-text klein">fehlt</span>'}
    <figcaption>${f.sym(`fp-fd${i}`, 'drehen', 'Um 90° drehen', () => void fotoDrehen(b).then(neu => { if (neu !== b) k.aendern('Foto gedreht', q => { fo(q).aufbau[i] = neu; }); }), { klasse: 'drehen' })}${f.sym(`fp-fw${i}`, 'loeschen', 'Foto entfernen', () => k.aendern('Foto vom Aufbau entfernt', q => { fo(q).aufbau.splice(i, 1); }))}</figcaption></figure>`).join('')}</div>` : '';

  ziel.innerHTML = `<div class="blatt breit forschung">
    <section class="abschnitt">
      <h2>Variablen${planFertig(fr) ? `<span class="chip ok">${symbolHtml('haken', 12)}Plan vollständig</span>` : ''}</h2>
      ${fr.frage ? `<p class="forschungsfrage">${symbolHtml('versuch', 14)}${esc(fr.frage)}</p>` : ''}
      ${lern ? '<p class="erklaerung box klein">Ein fairer Versuch verändert <b>nur eine</b> Größe. Alles andere bleibt gleich, sonst wisst ihr am Ende nicht, woher der Unterschied kommt.</p>' : ''}
      <div class="raster2">
        <label class="feld"><span>Das verändern wir (unabhängige Variable)</span>${f.inp('fp-aendern', fr.aendern, setze('Veränderte Größe geändert', (x, v) => { x.aendern = v; }), { max: 200, ph: ph('aendern', 'Größe mit Einheit') })}</label>
        <label class="feld"><span>Das messen wir (abhängige Variable)</span>${f.inp('fp-messen', fr.messen, setze('Gemessene Größe geändert', (x, v) => { x.messen = v; }), { max: 200, ph: ph('messen', 'Größe mit Einheit') })}</label>
      </div>
      <label class="feld"><span>Womit messt ihr? (Messgerät, Genauigkeit)</span>${f.inp('fp-geraet', fr.messgeraet, setze('Messgerät geändert', (x, v) => { x.messgeraet = v; }), { max: 200, ph: ph('messgeraet') })}</label>
      <div class="feld"><span>Das bleibt gleich (Kontrollvariablen)</span>
        ${gleich ? `<ul class="gleichliste">${gleich}</ul>` : ''}
        <p class="zeilenknoepfe">${f.knopf('fp-gneu', `${symbolHtml('plus', 15)}Größe, die gleich bleibt`, () => k.aendern('Konstante Größe hinzugefügt', q => { fo(q).gleich.push(''); }, `fp-g${fr.gleich.length}`), { aus: fr.gleich.length >= 20 ? 'Höchstens 20' : false })}</p>
      </div>
    </section>
    <section class="abschnitt">
      <h2>Messplan</h2>
      <div class="raster2">
        <label class="feld"><span>Stufen von „${esc(fr.aendern || 'das verändern wir')}“</span>${f.inp('fp-stufen', fr.stufen, setze('Stufen geändert', (x, v) => { x.stufen = v; }), { max: 200, ph: ph('stufen', 'Zahlen mit Komma und Leerzeichen getrennt') })}</label>
        <label class="feld"><span>Wiederholungen je Stufe</span>${f.sel('fp-wdh', String(n), Array.from({ length: WIEDERHOLUNGEN_MAX }, (_, i) => [String(i + 1), String(i + 1)] as const), v => k.aendern('Wiederholungen geändert', q => { fo(q).wiederholungen = Number(v); }), { label: 'Wiederholungen je Stufe' })}</label>
      </div>
      <p class="messplan">${st.length ? `${st.length} Stufen (${st.map(esc).join(' · ')}) × ${n} ${n === 1 ? 'Messung' : 'Wiederholungen'} = <b>${st.length * n} Messwerte</b>` : '<span class="leer-text">Tragt die Stufen ein, zum Beispiel „10, 15, 20, 25“.</span>'}
        ${lern && st.length && n < 3 ? '<br><span class="leer-text klein">Tipp: Mit drei Wiederholungen seht ihr, wie stark die Werte schwanken.</span>' : ''}</p>
      <label class="feld"><span>Ablauf: Was macht ihr nacheinander?</span>${f.ta('fp-ablauf', fr.ablauf, setze('Ablauf geändert', (x, v) => { x.ablauf = v; }), { zeilen: 4, max: 2000, ph: lern ? '1. … 2. … 3. … So genau, dass eine andere Gruppe es nachmachen kann.' : '1. … 2. … 3. …' })}</label>
    </section>
    <section class="abschnitt">
      <h2>Aufbau und Material</h2>
      <div class="feld"><span>Aufbau (Skizze oder Foto)</span>${fotos}
        <p class="zeilenknoepfe">${f.knopf('fp-foto', `${symbolHtml('foto', 15)}Skizze oder Foto`, () => void aufbauFoto(k), { aus: fr.aufbau.length >= 12 ? 'Höchstens 12 Bilder' : false })}</p></div>
      <div class="raster2">
        <label class="feld"><span>Material und Geräte</span>${f.ta('fp-material', fr.material, setze('Material geändert', (x, v) => { x.material = v; }), { zeilen: 3, max: 2000, ph: lern ? 'je Zeile ein Teil mit Anzahl' : '' })}</label>
        <label class="feld"><span>Sicherheit</span>${f.ta('fp-sicher', fr.sicherheit, setze('Sicherheit geändert', (x, v) => { x.sicherheit = v; }), { zeilen: 3, max: 1000, ph: lern ? 'z. B. heiße Platte nicht anfassen, Schutzbrille' : '' })}</label>
      </div>
      <label class="feld"><span>Vorversuch: Was habt ihr ausprobiert, was habt ihr danach geändert?</span>${f.ta('fp-vorv', fr.vorversuch, setze('Vorversuch geändert', (x, v) => { x.vorversuch = v; }), { zeilen: 2, max: 2000 })}</label>
    </section>
    ${messreiheKnopf(f, k)}
  </div>`;
  f.anbinden(ziel);
}

/** Messreihe aus dem Plan anlegen, oder zeigen, wie weit sie ist */
function messreiheKnopf(f: Formular, k: Kontext): string {
  const fr = k.projekt().forschung;
  if (fr.messreihe) {
    const m = messstand(fr);
    return `<p class="zeilenknoepfe">${symbolHtml('messen', 15)} Messreihe: ${m.da} von ${m.geplant || '?'} Messwerten
      ${f.knopf('fp-zur-mr', 'Zur Messreihe', () => k.springen('pruefen', 'auswerten'), { klasse: 'knopf klein' })}</p>`;
  }
  return `<p class="zeilenknoepfe">${f.knopf('fp-mr', `${symbolHtml('messen', 15)}Messreihe aus dem Plan anlegen`, () => messreiheAnlegen(k), { aus: stufenListe(fr.stufen).length ? false : 'Zuerst die Stufen eintragen', titel: 'Tabelle mit einer Zeile je Stufe und einer Spalte je Wiederholung' })}</p>`;
}

export function messreiheAnlegen(k: Kontext): void {
  k.aendern('Messreihe aus dem Plan angelegt', q => { fo(q).messreihe = messreiheAusPlan(fo(q)); });
  k.springen('pruefen', 'auswerten');
}

/* ───────── ⑤ Auswerten ───────── */

export function auswertenZeichnen(k: Kontext, f: Formular): string {
  const p = k.projekt(); const fr = p.forschung; const lern = k.lern(); const nawi = fr.art === 'nawi';
  const setze = (was: string, fn: (x: Forschung, v: string) => void) => (v: string) => k.aendern(was, q => fn(fo(q), v.trim()));
  const ta = (key: string, wert: string, was: string, fn: (x: Forschung, v: string) => void, zeilen: number, max: number, ph = '') => f.ta(key, wert, setze(was, fn), { zeilen, max, ph });
  const kw = kennwerte(fr.messreihe); const profi = k.stufe() === 'profi';
  const stand = messstand(fr);

  const messen = fr.messreihe
    ? `${messreiheAbschnitt(f, 'fa-m', fr.messreihe, {
        aendern: (was, fn, fokus) => k.aendern(was, q => { const m = fo(q).messreihe; if (m) fn(m); }, fokus),
        setzen: (was, neu, fokus) => k.aendern(was, q => { fo(q).messreihe = neu ? messreiheAusPlan(fo(q)) : null; }, fokus),
        titel: 'Messwerte', diagramm: '', zeile: 'Stufe', reihe: 'Wiederholung',
      })}
      <p class="messplan">${stand.geplant ? `${stand.da} von ${stand.geplant} geplanten Messwerten${stand.da >= stand.geplant ? ` ${symbolHtml('haken', 13)}` : ''}` : `${stand.da} Messwerte`}</p>`
    : `<div class="leer"><p class="leer-titel">Noch keine Messwerte</p><p class="leer-text">Die Tabelle entsteht aus eurem Versuchsplan in Schritt 3: eine Zeile je Stufe, eine Spalte je Wiederholung.</p>
        <p>${f.knopf('fa-mneu', `${symbolHtml('messen', 15)}Messreihe aus dem Plan anlegen`, () => messreiheAnlegen(k), { klasse: 'knopf', aus: stufenListe(fr.stufen).length ? false : 'Zuerst in Schritt 3 die Stufen eintragen' })}</p></div>`;

  const ergebnisse = kw.length ? `<div class="kennwerte-raster">
      <table class="tabelle kennwerte" aria-label="Kennwerte je Stufe">
        <thead><tr><th class="zahl">${esc(fr.messreihe?.x || 'Stufe')}</th><th class="zahl" title="Anzahl der Messwerte">n</th><th class="zahl">Mittelwert</th><th class="zahl">Median</th><th class="zahl">kleinster</th><th class="zahl">größter</th><th class="zahl" title="größter minus kleinster Wert">Spannweite</th></tr></thead>
        <tbody>${kw.map(w => `<tr><td class="zahl mono">${zahlText(w.stufe)}</td><td class="zahl mono">${w.n}</td><td class="zahl mono"><b>${zahlText(w.mittel)}</b></td><td class="zahl mono">${zahlText(w.median)}</td><td class="zahl mono">${zahlText(w.min)}</td><td class="zahl mono">${zahlText(w.max)}</td><td class="zahl mono">${zahlText(w.max - w.min)}</td></tr>`).join('')}</tbody>
      </table>
      ${streuSvg(kw, { x: fr.messreihe?.x || fr.aendern, y: fr.messreihe?.reihen.length === 1 ? fr.messreihe.reihen[0] : fr.messen, verbinden: nawi, box: profi })}
    </div>
    ${lern ? '<p class="erklaerung box klein"><b>Mittelwert</b>: alle Werte addieren und durch ihre Anzahl teilen. <b>Median</b>: der mittlere Wert, wenn man sie der Größe nach ordnet; ein Ausreißer verschiebt ihn kaum. <b>Spannweite</b>: größter minus kleinster Wert. Je größer sie ist, desto stärker schwanken eure Messungen.</p>' : ''}`
    : '<p class="leer-text">Kennwerte und Diagramm erscheinen, sobald in einer Stufe eine Zahl steht.</p>';

  const deutung = nawi
    ? `<div class="feld"><span>Hypothese</span>${fr.hypothese ? `<p class="forschungsfrage">${esc(fr.hypothese)}</p>` : ''}${f.wahl('fa-urteil', fr.urteil, URTEILE, v => k.aendern('Hypothese bewertet', q => { fo(q).urteil = v as Urteil; }), 'Hypothese bestätigt, widerlegt oder unklar')}</div>`
    : `<label class="feld"><span>Entscheidung: Welche Lösung nehmt ihr?</span>${ta('fa-entsch', fr.entscheidung, 'Entscheidung geändert', (x, v) => { x.entscheidung = v; }, 2, 1000, lern ? 'z. B. Form B, weil sie im Mittel am weitesten flog und am wenigsten schwankte.' : '')}</label>`;

  return `<div class="forschung">
    <section class="abschnitt"><h2>Messwerte</h2>${messen}</section>
    <section class="abschnitt"><h2>Ergebnisse</h2>${ergebnisse}</section>
    <section class="abschnitt"><h2>Deutung</h2>
      <label class="feld"><span>Was zeigen die Ergebnisse?</span>${ta('fa-ausw', fr.auswertung, 'Auswertung geändert', (x, v) => { x.auswertung = v; }, 3, 3000, lern ? 'z. B. Von 20 °C bis 40 °C steigt der Mittelwert gleichmäßig. Bei 50 °C …' : 'Zusammenhang mit Zahlen aus der Tabelle')}</label>
      ${deutung}
    </section>
    <section class="abschnitt"><h2>Fehlerbetrachtung</h2>
      ${lern ? '<p class="erklaerung box klein"><b>Zufällige Fehler</b> streuen mal nach oben, mal nach unten (Ablesen, Schwankungen); Wiederholen hilft. <b>Systematische Fehler</b> verschieben alle Werte in eine Richtung (falsch eingestelltes Gerät, Wärme von der Lampe); Wiederholen hilft da nicht.</p>' : ''}
      <div class="raster2">
        <label class="feld"><span>Zufällige Fehler</span>${ta('fa-fz', fr.fehlerZufall, 'Zufällige Fehler geändert', (x, v) => { x.fehlerZufall = v; }, 3, 1500)}</label>
        <label class="feld"><span>Systematische Fehler</span>${ta('fa-fs', fr.fehlerSystem, 'Systematische Fehler geändert', (x, v) => { x.fehlerSystem = v; }, 3, 1500)}</label>
      </div>
      <div class="raster3">
        <label class="feld"><span title="Kommt bei anderen, die genauso messen, dasselbe heraus?">Objektiv?</span>${ta('fa-go', fr.guete.objektiv, 'Objektivität geändert', (x, v) => { x.guete.objektiv = v; }, 2, 600, lern ? 'Würde eine andere Gruppe dasselbe ablesen?' : '')}</label>
        <label class="feld"><span title="Kommt beim Wiederholen dasselbe heraus?">Reliabel (zuverlässig)?</span>${ta('fa-gr', fr.guete.reliabel, 'Reliabilität geändert', (x, v) => { x.guete.reliabel = v; }, 2, 600, lern ? 'Wie ähnlich sind eure Wiederholungen?' : '')}</label>
        <label class="feld"><span title="Messt ihr wirklich das, was die Frage meint?">Valide (gültig)?</span>${ta('fa-gv', fr.guete.valide, 'Validität geändert', (x, v) => { x.guete.valide = v; }, 2, 600, lern ? 'Messt ihr das, was die Frage meint?' : '')}</label>
      </div>
    </section>
    <section class="abschnitt"><h2>Fazit und Ausblick</h2>
      <label class="feld"><span>Antwort auf die Forschungsfrage</span>${ta('fa-fazit', fr.fazit, 'Fazit geändert', (x, v) => { x.fazit = v; }, 2, 2000, fr.frage ? `Antwort auf: ${fr.frage}` : '')}</label>
      <label class="feld"><span>Ausblick: Was würdet ihr als Nächstes untersuchen oder besser machen?</span>${ta('fa-ausbl', fr.ausblick, 'Ausblick geändert', (x, v) => { x.ausblick = v; }, 2, 1500)}</label>
    </section>
  </div>`;
}

/** Diagramm je Stufe: Einzelwerte, Spannweite (kleinster bis größter Wert), Mittelwert; mit `box` Quartile und Median */
export function streuSvg(kw: readonly Kennwerte[], o: { x: string; y: string; verbinden: boolean; box: boolean }): string {
  if (!kw.length) return '';
  o = { ...o, y: o.y.replace(/\s*\(.*\)\s*$/, '').slice(0, 40) };
  const B = 320, H = 180, L = 38, R = 10, O = 10, U = 34;
  const alle = kw.flatMap(w => w.werte); const lo = Math.min(...alle); const hi = Math.max(...alle);
  const schritt = runderSchritt(((hi - (lo >= 0 && lo <= hi * 0.6 ? 0 : lo)) || 1) / 4);
  const y0 = lo >= 0 && lo <= hi * 0.6 ? 0 : Math.floor(lo / schritt) * schritt;
  const y1 = Math.max(y0 + schritt, Math.ceil(hi / schritt) * schritt);
  const x0 = kw[0].stufe, x1 = kw[kw.length - 1].stufe; const rand = kw.length > 1 ? 14 : 0;
  const sx = (x: number) => kw.length > 1 ? L + rand + ((x - x0) / (x1 - x0)) * (B - L - R - 2 * rand) : (L + B - R) / 2;
  const sy = (y: number) => O + (1 - (y - y0) / (y1 - y0)) * (H - O - U);
  const t = (v: number) => zahlText(v);
  const ticks: number[] = []; for (let v = y0; v <= y1 + schritt / 2 && ticks.length < 9; v += schritt) ticks.push(Math.round(v * 1e6) / 1e6);
  const stufen = kw.map(w => {
    const x = sx(w.stufe);
    const punkte = w.werte.map((v, j) => `<circle class="einzel" cx="${(x - 13 + (j - (w.n - 1) / 2) * 2).toFixed(1)}" cy="${sy(v).toFixed(1)}" r="2.2"/>`).join('');
    const box = o.box && w.n >= 4 ? `<rect class="box" x="${(x - 5).toFixed(1)}" y="${sy(w.q3).toFixed(1)}" width="10" height="${Math.max(1, sy(w.q1) - sy(w.q3)).toFixed(1)}" rx="1.5"/><line class="median" x1="${(x - 5).toFixed(1)}" x2="${(x + 5).toFixed(1)}" y1="${sy(w.median).toFixed(1)}" y2="${sy(w.median).toFixed(1)}"/>` : '';
    return `<g class="stufe"><title>${esc(o.x || 'Stufe')} ${t(w.stufe)}: Mittelwert ${t(w.mittel)}, Median ${t(w.median)}, von ${t(w.min)} bis ${t(w.max)} (n = ${w.n})</title>
      <rect class="treffer" x="${(x - 16).toFixed(1)}" y="${O}" width="32" height="${H - O - U}"/>
      <line class="spanne" x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${sy(w.max).toFixed(1)}" y2="${sy(w.min).toFixed(1)}"/>
      <line class="spanne" x1="${(x - 3).toFixed(1)}" x2="${(x + 3).toFixed(1)}" y1="${sy(w.max).toFixed(1)}" y2="${sy(w.max).toFixed(1)}"/><line class="spanne" x1="${(x - 3).toFixed(1)}" x2="${(x + 3).toFixed(1)}" y1="${sy(w.min).toFixed(1)}" y2="${sy(w.min).toFixed(1)}"/>
      ${box}${punkte}<circle class="mittel" cx="${x.toFixed(1)}" cy="${sy(w.mittel).toFixed(1)}" r="4"/>
      <text x="${x.toFixed(1)}" y="${H - U + 13}" text-anchor="middle">${t(w.stufe)}</text></g>`;
  }).join('');
  const linie = o.verbinden && kw.length > 1 ? `<polyline class="linie" points="${kw.map(w => `${sx(w.stufe).toFixed(1)},${sy(w.mittel).toFixed(1)}`).join(' ')}"/>` : '';
  return `<figure class="mdiagramm-rahmen streu"><svg class="mdiagramm" viewBox="0 0 ${B} ${H}" role="img" aria-label="Diagramm: Mittelwert und Spannweite von ${esc(o.y || 'Messwert')} je ${esc(o.x || 'Stufe')}">
    ${ticks.map(v => `<line class="gitter" x1="${L}" x2="${B - R}" y1="${sy(v).toFixed(1)}" y2="${sy(v).toFixed(1)}"/><text x="${L - 4}" y="${(sy(v) + 3).toFixed(1)}" text-anchor="end">${t(v)}</text>`).join('')}
    <line class="achse" x1="${L}" y1="${H - U}" x2="${B - R}" y2="${H - U}"/>
    ${linie}${stufen}
    <text x="${(L + B - R) / 2}" y="${H - 4}" text-anchor="middle" class="achsname">${esc(o.x || 'Stufe')}</text>
    <text x="10" y="${(O + H - U) / 2}" text-anchor="middle" class="achsname" transform="rotate(-90 10 ${(O + H - U) / 2})">${esc(o.y || 'Messwert')}</text>
  </svg><figcaption class="mlegende"><span><span class="lg einzel" aria-hidden="true"></span>Einzelwerte</span><span><span class="lg mittel" aria-hidden="true"></span>Mittelwert</span><span><span class="lg spanne" aria-hidden="true"></span>Spannweite</span>${o.box ? '<span><span class="lg box" aria-hidden="true"></span>mittlere Hälfte (Q1 bis Q3), Strich: Median</span>' : ''}</figcaption></figure>`;
}

/** 1, 2, 2,5 oder 5 mal eine Zehnerpotenz: gut lesbare Schritte an der Achse */
function runderSchritt(roh: number): number {
  const e = 10 ** Math.floor(Math.log10(roh)); const r = roh / e;
  return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * e;
}
