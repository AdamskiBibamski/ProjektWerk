/**
 * Kapitel „Umsetzung“ der Doku als Arbeitsfluss (BP 2.3): auf wenigen Seiten wer was wann und wie viel erledigt hat.
 * 1. Kennzahlen, 2. Wer hat was gemacht (mit Anteil), 3. Zeitleiste aller Arbeitspakete, 4. Burndown je Sprint
 * (ohne Sprints: erledigt über die Zeit), 5. je Sprint Ziel, Ergebnis, Vorführen und Rückblick in kurz.
 */
import {
  begonnenAm, beitraege, burndown, burnup, erledigtAm, kennzahlen, nummern, schaetzKurz, sprintKarten, tageZwischen, zahlText, zeitraum,
  type Burndown,
} from './arbeitsfluss';
import { BEGRIFFE } from './begriffe';
import { mitSprints as sprintsImVorgehen } from './schritte';
import { kuerzel, nummer, tageDazu, type Karte, type Person, type Projekt } from './modell';
import { FARBE, type Satz, type Schrift } from './satz';

const HELL = '#b9dcdd', BAND = '#f3f5f8', ZEILE = '#e6e9ee', OFFEN = FARBE.fehlt;
const kurzDatum = (d: string) => d ? `${d.slice(8, 10)}.${d.slice(5, 7)}.` : '';
const datum = (d: string) => d ? `${kurzDatum(d)}${d.slice(0, 4)}` : '';

/** Text auf Breite kürzen (mit …) */
function passend(s: Satz, t: string, b: number, f: Schrift, g: number): string {
  if (s.m(t, f, g) <= b) return t;
  let x = t; while (x.length > 1 && s.m(x + '…', f, g) > b) x = x.slice(0, -1);
  return x.trimEnd() + '…';
}
const text = (s: Satz, x: number, y: number, t: string, o: { g?: number; f?: Schrift; farbe?: string; a?: 'l' | 'm' | 'r' } = {}) =>
  s.op({ t: 'text', x, y, s: o.g ?? 8, f: o.f ?? 'sans', text: t, farbe: o.farbe ?? FARBE.text, a: o.a ?? 'l' });
const linie = (s: Satz, x1: number, y1: number, x2: number, y2: number, b = 0.25, farbe: string = FARBE.linie) => s.op({ t: 'linie', x1, y1, x2, y2, b, farbe });
const flaeche = (s: Satz, x: number, y: number, w: number, h: number, farbe: string) => s.op({ t: 'flaeche', x, y, w, h, farbe });
/** gestrichelt (für die Ideallinie) */
function strich(s: Satz, x1: number, y1: number, x2: number, y2: number, farbe: string) {
  const l = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.floor(l / 1.6));
  for (let i = 0; i < n; i += 2) { const a = i / n, b = Math.min(1, (i + 1) / n); linie(s, x1 + (x2 - x1) * a, y1 + (y2 - y1) * a, x1 + (x2 - x1) * b, y1 + (y2 - y1) * b, 0.3, farbe); }
}

export function arbeitsflussSetzen(s: Satz, p: Projekt, heute: string): void {
  const z = kennzahlen(p); const e = z.einheit; const zr = zeitraum(p, heute);
  const mitSprints = sprintsImVorgehen(p.vorgehen) && p.sprints.length > 0;
  const teile = [
    `${z.pakete} Arbeitspakete, ${z.erledigt} erledigt`,
    ...(e.punkte ? [`${zahlText(z.summe)} ${e.name}, davon ${zahlText(z.summeErledigt)} erledigt`] : []),
    ...(mitSprints ? [`${p.sprints.length} ${p.sprints.length === 1 ? 'Sprint' : 'Sprints'}`] : []),
    ...(zr ? [`${datum(zr.von)} bis ${datum(zr.bis)}`] : []),
  ];
  s.text(teile.join(' · '), { s: 10, f: 'fett', nach: 1 });
  if (z.ohneSchaetzung) s.text(`${z.ohneSchaetzung} ${z.ohneSchaetzung === 1 ? 'Arbeitspaket ist nicht geschätzt und zählt' : 'Arbeitspakete sind nicht geschätzt und zählen'} 0 ${e.name}.`, { s: 8.5, farbe: FARBE.grau });
  s.abstand(2);

  if (p.team.length || p.karten.length) { s.ueberschrift('Wer hat was gemacht?', 2); werTabelle(s, p); }
  if (p.karten.length && zr) { s.ueberschrift('Zeitleiste: was wann', 2); zeitleiste(s, p, heute, zr); }

  if (mitSprints) {
    const bds = [...p.sprints].sort((a, b) => nummer(a.id) - nummer(b.id)).map(sp => ({ sp, bd: burndown(p, sp, heute) })).filter(x => x.bd);
    if (bds.length) {
      s.ueberschrift('Burndown je Sprint', 2);
      s.text(`Wie viel nach jedem Tag noch offen war (${e.name}). Gestrichelt: gleichmäßig bis zum Sprintende.`, { s: 8.5, farbe: FARBE.grau, nach: 1 });
      const bw = (s.breite - 8) / 2, h = 34;
      for (let i = 0; i < bds.length; i += 2) {
        s.platz(h + 16);
        const y = s.y;
        bds.slice(i, i + 2).forEach((x, j) => burndownZeichnen(s, s.links + j * (bw + 8), y, bw, h, `Sprint ${nummer(x.sp.id)}${x.sp.ziel ? `: ${x.sp.ziel}` : ''}`, x.bd!));
        s.y = y + h + 15;
      }
    }
  } else {
    const bu = burnup(p, heute);
    if (bu && bu.tage.length > 1) {
      s.ueberschrift('Erledigt über die Zeit', 2);
      const h = 40; s.platz(h + 16); const y = s.y;
      kurve(s, s.links, y, s.breite * 0.7, h, `${bu.einheit.name}: erledigt (Linie) und insgesamt (grau)`, bu.tage, [{ werte: bu.gesamt, farbe: FARBE.hell, b: 0.35 }, { werte: bu.erledigt, farbe: FARBE.akzent, b: 0.6, punkte: true }], Math.max(1, ...bu.gesamt));
      s.y = y + h + 15;
    }
  }

  if (mitSprints) sprintsKurz(s, p);
  else {
    const ohne = p.karten.filter(k => k.spalte !== 'erledigt');
    if (ohne.length) s.text(`Noch offen: ${nummern(ohne)}.`, { s: 9, farbe: FARBE.grau });
  }
}

/* ───────── Wer hat was gemacht ───────── */

function werTabelle(s: Satz, p: Projekt) {
  const e = kennzahlen(p).einheit; const b = beitraege(p);
  const summe = b.reduce((n, x) => n + x.punkte, 0) || 1;
  const x0 = s.links, w = s.breite;
  const sp = { name: x0, ap: x0 + 44, pkt: x0 + 60, balken: x0 + 79, nr: x0 + 121 };
  const g = 8.5, zh = 5.6;
  s.platz(zh * 2 + 2);
  flaeche(s, x0, s.y, w, zh, FARBE.kopf);
  const yk = s.grundlinie(s.y, g);
  text(s, sp.name + 1.5, yk, 'Person', { g, f: 'fett', farbe: FARBE.grau });
  text(s, sp.ap + 14, yk, 'Erledigt', { g, f: 'fett', farbe: FARBE.grau, a: 'r' });
  text(s, sp.pkt + 14, yk, e.punkte ? e.kurz : '', { g, f: 'fett', farbe: FARBE.grau, a: 'r' });
  text(s, sp.balken, yk, 'Anteil', { g, f: 'fett', farbe: FARBE.grau });
  text(s, sp.nr, yk, 'Arbeitspakete (erledigt · offen)', { g, f: 'fett', farbe: FARBE.grau });
  s.y += zh; linie(s, x0, s.y, x0 + w, s.y, 0.35, FARBE.grau);
  for (const x of b) {
    const nrText = [x.erledigt.length ? nummern(x.erledigt) : '', x.offen.length ? `offen: ${nummern(x.offen)}` : ''].filter(Boolean).join(' · ') || '–';
    const zeilen = s.umbrechen(nrText, x0 + w - sp.nr - 1, 'sans', g);
    const h = Math.max(zh, zeilen.length * s.zeilenhoehe(g) + 1.6);
    s.platz(h);
    const y = s.grundlinie(s.y + 0.8, g);
    const name = x.person ? (x.person.name || 'ohne Namen') : 'ohne Verantwortliche';
    text(s, sp.name + 1.5, y, passend(s, name, 43, x.person ? 'sans' : 'kursiv', g), { g, f: x.person ? 'sans' : 'kursiv', farbe: x.person ? FARBE.text : FARBE.grau });
    text(s, sp.ap + 14, y, String(x.erledigt.length), { g, a: 'r' });
    if (e.punkte) text(s, sp.pkt + 14, y, zahlText(x.punkte), { g, a: 'r' });
    const anteil = x.punkte / summe, bb = 28;
    flaeche(s, sp.balken, s.y + 1.6, bb, 2.4, BAND);
    if (anteil > 0) flaeche(s, sp.balken, s.y + 1.6, Math.max(0.6, bb * anteil), 2.4, x.person ? FARBE.akzent : FARBE.hell);
    text(s, sp.balken + bb + 1.5, y, `${Math.round(anteil * 100)} %`, { g: 7.5, farbe: FARBE.grau });
    zeilen.forEach((t, i) => text(s, sp.nr, y + i * s.zeilenhoehe(g), t, { g }));
    s.y += h; linie(s, x0, s.y, x0 + w, s.y, 0.2);
  }
  s.text(e.punkte ? `Anteil an den erledigten ${e.name}; gemeinsame Arbeitspakete zählen für jede Person anteilig.` : 'Anteil an den erledigten Arbeitspaketen; gemeinsame zählen anteilig.', { s: 7.5, farbe: FARBE.grau });
  s.abstand(3);
}

/* ───────── Zeitleiste ───────── */

function zeitleiste(s: Satz, p: Projekt, heute: string, zr: { von: string; bis: string }) {
  const g = 7.6, zh = 4.6;
  const e = kennzahlen(p).einheit;
  const lx = s.links, tw = 64, kw = 16, pw = e.punkte ? 8 : 0;
  const ax = lx + tw + kw + pw + 3, aw = s.links + s.breite - ax;
  const n = Math.max(1, tageZwischen(zr.von, zr.bis) + 1);
  const px = (tag: string) => ax + Math.max(0, Math.min(n, tageZwischen(zr.von, tag))) / n * aw;
  const tagB = aw / n;
  const sprints = sprintsImVorgehen(p.vorgehen) ? [...p.sprints].sort((a, b) => nummer(a.id) - nummer(b.id)).filter(x => x.beginn && x.ende) : [];
  const imZeitraum = heute >= zr.von && heute <= zr.bis;
  // Marken der Zeitachse: Beginn jedes Sprints, ohne Sprints jeder Monatsanfang (bei kurzen Projekten jeder Montag)
  const marken: string[] = [];
  if (sprints.length) for (const sp of sprints) marken.push(sp.beginn);
  else {
    const kurz = n <= 42;
    for (let i = 0; i < n; i++) { const d = tageDazu(zr.von, i); if (kurz ? new Date(d + 'T12:00:00').getDay() === 1 : d.endsWith('-01')) marken.push(d); }
  }
  const keineMarke = (x: number) => marken.every(d => Math.abs(px(d) - x) > 9);

  const kopf = () => {
    s.platz(zh * 5);
    const y = s.y, y1 = s.grundlinie(y, g), y2 = s.grundlinie(y + 3.6, g - 0.6);
    sprints.forEach((sp, i) => {
      const x1 = px(sp.beginn), x2 = px(sp.ende) + tagB, b = x2 - x1;
      if (i % 2 === 0) flaeche(s, x1, y - 0.6, b, 3.9, BAND);
      const name = b >= s.m('Sprint 9', 'fett', g) + 2 ? `Sprint ${nummer(sp.id)}` : `S${nummer(sp.id)}`;
      text(s, (x1 + x2) / 2, y1, passend(s, name, Math.max(4, b - 1), 'fett', g), { g, f: 'fett', farbe: FARBE.akzent, a: 'm' });
    });
    text(s, lx, y2 + 0.4, 'Nr.  Arbeitspaket', { g, f: 'fett', farbe: FARBE.grau });
    text(s, lx + tw, y2 + 0.4, 'Wer', { g, f: 'fett', farbe: FARBE.grau });
    if (e.punkte) text(s, lx + tw + kw + pw - 1, y2 + 0.4, e.kurz, { g, f: 'fett', farbe: FARBE.grau, a: 'r' });
    let frei = ax;
    for (const d of marken) { const x = px(d); if (x < frei) continue; text(s, x + 0.6, y2, kurzDatum(d), { g: g - 0.6, farbe: FARBE.grau }); frei = x + s.m(kurzDatum(d), 'sans', g - 0.6) + 3; }
    if (keineMarke(ax)) text(s, ax + 0.6, y2, kurzDatum(zr.von), { g: g - 0.6, farbe: FARBE.grau });
    if (frei < ax + aw - 10) text(s, ax + aw, y2, kurzDatum(zr.bis), { g: g - 0.6, farbe: FARBE.grau, a: 'r' });
    s.y += 8.2; linie(s, lx, s.y, lx + s.breite, s.y, 0.35, FARBE.grau);
    return s.y;
  };
  let oben = kopf(); let yl = oben;
  // Bänder und Hilfslinien liegen unter den Zeilen (was zuerst gezeichnet ist, liegt unten)
  const grund = (von: number, bis: number, zeilen: number) => {
    sprints.forEach((sp, i) => { if (i % 2 === 0) { const x1 = px(sp.beginn), x2 = px(sp.ende) + tagB; flaeche(s, x1, von, x2 - x1, bis - von, BAND); } });
    for (const d of marken) linie(s, px(d), von, px(d), bis, 0.15, FARBE.linie);
    for (let i = 1; i < zeilen; i++) linie(s, lx, von + i * zh, lx + s.breite, von + i * zh, 0.1, ZEILE);
    if (imZeitraum) linie(s, px(heute) + tagB / 2, von, px(heute) + tagB / 2, bis, 0.3, OFFEN);
  };
  const karten = [...p.karten].sort((a, b) => (begonnenAm(a) || '9') .localeCompare(begonnenAm(b) || '9') || nummer(a.id) - nummer(b.id));
  let abschnitt: Karte[] = []; let offenDa = false;
  const ausgeben = () => {
    if (!abschnitt.length) return;
    grund(oben, oben + abschnitt.length * zh, abschnitt.length);
    for (const k of abschnitt) zeile(k);
    abschnitt = [];
  };
  const zeile = (k: Karte) => {
    const y = s.y, yt = s.grundlinie(y + 0.35, g);
    text(s, lx, yt, String(nummer(k.id)), { g, farbe: FARBE.grau });
    text(s, lx + 6, yt, passend(s, k.titel || 'ohne Titel', tw - 9, k.titel ? 'sans' : 'kursiv', g), { g, f: k.titel ? 'sans' : 'kursiv' });
    const wer = k.verantwortlich.map(id => p.team.find(m => m.id === id)).filter((m): m is Person => !!m).map(kuerzel).join(' ');
    text(s, lx + tw, yt, passend(s, wer || '–', kw - 2, 'sans', g - 0.8), { g: g - 0.8, farbe: wer ? FARBE.text : FARBE.hell });
    if (e.punkte) text(s, lx + tw + kw + pw - 1, yt, schaetzKurz(k.punkte, p.stufe) || '–', { g, a: 'r', farbe: k.punkte ? FARBE.text : FARBE.hell });
    const an = k.verlauf?.[0]?.nach === 'zuTun' ? k.verlauf[0].am : '';
    const beg = begonnenAm(k), fertig = erledigtAm(k);
    // offene Pakete laufen bis heute; liegt heute außerhalb des Zeitraums (etwa im Musterprojekt), bis zu seinem Ende
    const bisHeute = heute >= zr.von && heute < zr.bis ? heute : zr.bis;
    const ende = fertig || (beg ? bisHeute : '');
    const mitte = y + zh / 2;
    if (an) linie(s, px(an), mitte, px(beg || fertig || bisHeute) + (beg || fertig ? 0 : tagB), mitte, 0.3, FARBE.hell);
    if (beg || fertig) {
      const x1 = px(beg || fertig), x2 = Math.max(px(ende) + tagB, x1 + 1.4);
      flaeche(s, x1, y + 1.1, x2 - x1, zh - 2.2, fertig ? FARBE.akzent : HELL);
      if (!fertig) { offenDa = true; linie(s, x2, y + 0.9, x2, y + zh - 0.9, 0.5, OFFEN); }
    } else if (!an) text(s, ax + 1, yt, 'nicht begonnen', { g: g - 0.8, f: 'kursiv', farbe: FARBE.hell });
    s.y += zh;
  };
  for (const k of karten) {
    if (yl + zh > s.unten) { s.y = oben; ausgeben(); s.neueSeite(); oben = kopf(); yl = oben; }
    abschnitt.push(k); yl += zh;
  }
  s.y = oben; ausgeben();
  linie(s, lx, s.y, lx + s.breite, s.y, 0.25, FARBE.grau);
  // Legende
  s.y += 2.2; const ly = s.grundlinie(s.y, 7.5); let x = lx;
  const eintrag = (zeichnen: () => void, t: string) => { zeichnen(); text(s, x + 7, ly, t, { g: 7.5, farbe: FARBE.grau }); x += 9 + s.m(t, 'sans', 7.5) + 4; };
  eintrag(() => linie(s, x, s.y + 1.6, x + 5, s.y + 1.6, 0.3, FARBE.hell), 'wartet in „Zu tun“');
  eintrag(() => flaeche(s, x, s.y + 0.6, 5, 2, FARBE.akzent), 'begonnen bis erledigt');
  if (offenDa) eintrag(() => flaeche(s, x, s.y + 0.6, 5, 2, HELL), 'noch in Bearbeitung');
  if (sprints.length) eintrag(() => flaeche(s, x, s.y + 0.2, 5, 2.8, BAND), 'Sprint');
  if (imZeitraum) eintrag(() => linie(s, x + 2.5, s.y, x + 2.5, s.y + 3, 0.3, OFFEN), 'heute');
  s.y += 6;
  if (p.karten.some(k => !k.verlauf?.length && k.spalte !== 'zuTun')) s.text('Bei Arbeitspaketen aus älteren Versionen ist nur der letzte Spaltenwechsel bekannt.', { s: 7.5, farbe: FARBE.grau, nach: 1 });
  s.abstand(2);
}

/* ───────── Diagramme ───────── */

function burndownZeichnen(s: Satz, x: number, y: number, w: number, h: number, titel: string, bd: Burndown) {
  const n = bd.tage.length; const endeI = bd.ende >= 0 ? bd.ende : n - 1;
  const ideal = bd.tage.map((_, i) => i <= endeI ? bd.start * (1 - i / Math.max(1, endeI)) : 0);
  kurve(s, x, y, w, h, titel, bd.tage, [
    { werte: ideal, farbe: FARBE.grau, b: 0.3, gestrichelt: true },
    { werte: bd.offen, farbe: FARBE.akzent, b: 0.6, punkte: true },
  ], bd.max, endeI < n - 1 ? endeI : -1);
}

interface Reihe { werte: (number | null)[]; farbe: string; b: number; gestrichelt?: boolean; punkte?: boolean }
function kurve(s: Satz, x: number, y: number, w: number, h: number, titel: string, tage: string[], reihen: Reihe[], max: number, markeI = -1) {
  const g = 7.2, links = 7, top = y + 5, cw = w - links, ch = h - 5;
  text(s, x, s.grundlinie(y - 1, 8.2), passend(s, titel, w, 'fett', 8.2), { g: 8.2, f: 'fett' });
  const n = tage.length;
  const px = (i: number) => x + links + (n === 1 ? cw / 2 : i / (n - 1) * cw);
  const py = (v: number) => top + ch - v / max * ch;
  linie(s, x + links, top + ch, x + w, top + ch, 0.3, FARBE.grau);
  linie(s, x + links, top, x + links, top + ch, 0.3, FARBE.grau);
  linie(s, x + links, top, x + w, top, 0.15, FARBE.linie);
  text(s, x + links - 1.2, top + 1.6, zahlText(max), { g, farbe: FARBE.grau, a: 'r' });
  text(s, x + links - 1.2, top + ch + 0.8, '0', { g, farbe: FARBE.grau, a: 'r' });
  text(s, x + links, top + ch + 3.6, kurzDatum(tage[0]), { g, farbe: FARBE.grau });
  text(s, x + w, top + ch + 3.6, kurzDatum(tage[n - 1]), { g, farbe: FARBE.grau, a: 'r' });
  if (markeI >= 0) { strich(s, px(markeI), top, px(markeI), top + ch, OFFEN); text(s, px(markeI), top + ch + 3.6, 'Ende', { g: g - 0.4, farbe: OFFEN, a: 'm' }); }
  for (const r of reihen) {
    for (let i = 1; i < n; i++) {
      const a = r.werte[i - 1], b = r.werte[i]; if (a === null || b === null) continue;
      if (r.gestrichelt) strich(s, px(i - 1), py(a), px(i), py(b), r.farbe);
      else linie(s, px(i - 1), py(a), px(i), py(b), r.b, r.farbe);
    }
    if (r.punkte && n <= 31) r.werte.forEach((v, i) => { if (v !== null) flaeche(s, px(i) - 0.55, py(v) - 0.55, 1.1, 1.1, r.farbe); });
  }
}

/* ───────── Sprints in kurz ───────── */

function sprintsKurz(s: Satz, p: Projekt) {
  const e = kennzahlen(p).einheit;
  // Mehrzahl einmal mit deutschem Wort (Einstieg), die einzelnen Sprints dann kurz: „Sprint 1 · …“
  s.ueberschrift(p.stufe === 'einstieg' ? 'Sprints (Arbeitsabschnitte): Ziel, Ergebnis, Rückblick' : 'Sprints: Ziel, Ergebnis, Rückblick', 2);
  const name = (b: 'review' | 'retro') => p.stufe === 'einstieg' ? BEGRIFFE[b].deutsch : BEGRIFFE[b].wort;
  for (const sp of [...p.sprints].sort((a, b) => nummer(a.id) - nummer(b.id))) {
    const k = sprintKarten(p, sp);
    const fertig = k.filter(x => x.spalte === 'erledigt' && (x.sprint === sp.id || !sp.abschluss || !sp.abschluss.offen.includes(x.id)));
    const offen = sp.abschluss ? k.filter(x => sp.abschluss!.offen.includes(x.id)) : k.filter(x => x.spalte !== 'erledigt');
    const zeit = [sp.beginn && kurzDatum(sp.beginn), sp.ende && datum(sp.ende)].filter(Boolean).join('–');
    s.ueberschrift([`Sprint ${nummer(sp.id)}`, zeit, sp.phase && `Phase ${sp.phase}`, sp.status === 'laeuft' ? 'läuft' : sp.status === 'geplant' ? 'geplant' : ''].filter(Boolean).join(' · '), 3);
    const summe = (l: Karte[]) => l.reduce((n, x) => n + e.wert(x), 0);
    const ergebnis = k.length ? `${fertig.length} von ${k.length} Arbeitspaketen erledigt${e.punkte ? ` (${zahlText(summe(fertig))} von ${zahlText(summe(k))} ${e.name})` : ''}${offen.length ? `; ${sp.status === 'fertig' ? 'unfertig weiter' : 'offen'}: ${nummern(offen)}` : ''}` : 'Keine Arbeitspakete.';
    const retro = [sp.gut.length && `Gut: ${sp.gut.map(n => n.text).join('; ')}`, sp.schlecht.length && `Nicht gut: ${sp.schlecht.map(n => n.text).join('; ')}`, sp.aendern.length && `Ändern wir: ${sp.aendern.map(n => n.text).join('; ')}`].filter(Boolean).join('\n');
    s.felder([
      ['Ziel', sp.ziel || '–'],
      ['Ergebnis', ergebnis],
      ...(sp.gezeigt || sp.rueckmeldung ? [[name('review'), [sp.gezeigt, sp.rueckmeldung && `Rückmeldung: ${sp.rueckmeldung}`].filter(Boolean).join('\n')] as [string, string]] : []),
      ...(retro ? [[name('retro'), retro] as [string, string]] : []),
    ], { breiteLinks: 30 });
  }
}
