/**
 * ② Backlog (Konzept 5.2): die Aufgabenliste, aus der jeder Sprint seine Arbeitspakete nimmt. Einträge als einfache
 * Aufgabe oder (Stufe Profi) als User Story, mit Verknüpfung zu Anforderungen; Reihenfolge = Wichtigkeit.
 * Stufe Profi: dazu die Definition of Done des Teams.
 */
import { begriff } from '../core/begriffe';
import { angelegt, ausEintrag, schaetzName, schaetzWert, schaetzAuswahl } from '../core/arbeitsfluss';
import { heftText } from '../core/heft';
import { leereKarte, naechsteId, nummer, type BacklogEintrag, type Projekt } from '../core/modell';
import { mitSprints, type Stufe } from '../core/schritte';
import { esc } from '../core/text';
import { Formular } from './formular';
import type { Kontext } from './kontext';
import { symbolHtml } from './symbole';

/** Auswahl für `f.sel` (Werte als Text) */
export const schaetzOptionen = (stufe: Stufe) => schaetzAuswahl(stufe).map(([n, t]) => [String(n), t] as const);

const be = (q: Projekt, id: string) => q.backlog.find(x => x.id === id)!;

export function backlogNeu(k: Kontext, text = ''): void {
  const id = naechsteId('B', k.projekt().backlog);
  k.teilWaehlen('backlog');
  k.aendern('Neuer Backlog-Eintrag', p => { p.backlog.push({ id, text, anforderungen: [], punkte: 0 }); }, `b-${id}-text`);
}

/** Anforderungen in den Backlog übernehmen: die gewählte, sonst alle, die noch keinen Eintrag haben */
export function inDenBacklog(k: Kontext): void {
  const p = k.projekt(); const aus = k.auswahl();
  const liste = p.anforderungen.filter(a => a.text.trim() && (aus ? a.id === aus : !p.backlog.some(b => b.anforderungen.includes(a.id))));
  if (!liste.length) { k.meldung(aus ? 'Diese Anforderung hat keinen Text.' : 'Alle Anforderungen stehen schon im Backlog.'); return; }
  k.aendern(`${liste.length === 1 ? `Anforderung ${nummer(liste[0].id)}` : `${liste.length} Anforderungen`} in den Backlog übernommen`, q => {
    for (const a of liste) q.backlog.push({ id: naechsteId('B', q.backlog), text: a.text, anforderungen: [a.id], punkte: 0 });
  });
  k.meldung(`${liste.length} ${liste.length === 1 ? 'Eintrag' : 'Einträge'} im ${begriff('backlog', p.stufe)}. Schreibt sie ruhig in kleinere Aufgaben um.`);
}

/** Eintrag als Arbeitspaket aufs Board (in den laufenden Sprint, sonst ohne Sprint) */
export function aufsBoard(k: Kontext, eintrag: string, sprint: string): string {
  const p = k.projekt(); const b = p.backlog.find(x => x.id === eintrag); if (!b) return '';
  const id = naechsteId('K', p.karten);
  k.aendern(`Arbeitspaket ${nummer(id)} aus dem Backlog`, q => {
    q.karten.push({ ...leereKarte(id, b.text), sprint, ...ausEintrag(b), ...angelegt(k.heute()) });
  });
  return id;
}

export function backlogZeichnen(f: Formular, k: Kontext): string {
  const p = k.projekt(); const lern = k.lern(); const profi = p.stufe === 'profi'; const schaetzen = true;
  const imBoard = (b: BacklogEintrag) => p.karten.filter(x => x.backlog === b.id);
  const ANF = [['', '+ Anforderung'] as const, ...p.anforderungen.map(a => [a.id, `${nummer(a.id)} ${a.text.slice(0, 40)}`] as const)];
  const zeile = (b: BacklogEintrag, i: number) => {
    const karten = imBoard(b);
    return `<li class="bl-zeile" data-ziel="${b.id}">
      <span class="nr mono">${i + 1}</span>
      <div class="bl-haupt">
        ${f.ta(`b-${b.id}-text`, b.text, v => k.aendern('Backlog-Eintrag geändert', q => { be(q, b.id).text = v.trim(); }), { zeilen: 1, max: 500, label: 'Eintrag', ph: profi ? 'Als … möchte ich …, damit …' : lern ? 'z. B. Rahmen aus Holzleisten zusägen' : 'Aufgabe oder User Story' })}
        <div class="bl-fuss">
          ${b.versuch ? `<span class="chip" title="${mitSprints(p.vorgehen) ? 'Versuch aus der Vorlage: kommt mit dem Sprint als Arbeitspaket aufs Board' : 'Versuch: mit dem Board-Symbol wird er ein Arbeitspaket'}">${symbolHtml('versuch', 12)}${b.versuch.art === 'nawi' ? 'Versuch, naturwissenschaftlich' : 'Versuch, technisch'}</span>` : ''}
          ${b.phase ? `<span class="chip" title="Aus der Vorlage: gehört zu dieser Phase">${symbolHtml('planen', 12)}${esc(b.phase)}</span>` : ''}
          ${(b.heft || b.versuch?.heft) && !k.pruefung() ? `<span class="chip" title="Im Arbeitsheft">${symbolHtml('heft', 12)}${esc(heftText(b.heft || b.versuch!.heft!))}</span>` : ''}
          ${b.anforderungen.map(a => `<span class="chip verweis">${symbolHtml('anforderungen', 12)}Anf. ${nummer(a)}${f.knopf(`b-${b.id}-a-${a}`, '×', () => k.aendern('Verknüpfung gelöst', q => { be(q, b.id).anforderungen = be(q, b.id).anforderungen.filter(x => x !== a); }), { klasse: 'chip-weg', label: `Verknüpfung mit Anforderung ${nummer(a)} lösen` })}</span>`).join('')}
          ${p.anforderungen.length ? f.sel(`b-${b.id}-anf`, '', ANF.filter(([id]) => !b.anforderungen.includes(id)), v => { if (v) k.aendern('Mit Anforderung verknüpft', q => { be(q, b.id).anforderungen.push(v); }); }, { label: 'Mit Anforderung verknüpfen', klasse: 'klein-sel' }) : ''}
          ${karten.length ? `<span class="chip ok" title="Arbeitspakete auf dem Board">${symbolHtml('umsetzung', 12)}${karten.map(x => nummer(x.id)).join(', ')}</span>` : ''}
        </div>
      </div>
      ${schaetzen ? `<span class="bl-groesse"><small aria-hidden="true">${esc(schaetzName(p.stufe))}</small>${f.sel(`b-${b.id}-gr`, String(schaetzWert(b.punkte, p.stufe)), schaetzOptionen(p.stufe), v => k.aendern('Schätzung geändert', q => { be(q, b.id).punkte = Number(v) || 0; }), { label: schaetzName(p.stufe) })}</span>` : ''}
      <span class="bl-aktion">
        ${f.sym(`b-${b.id}-board`, 'umsetzung', 'Als Arbeitspaket aufs Board', () => { const id = aufsBoard(k, b.id, k.sprintAnsicht() ?? ''); if (id) k.meldung(`Arbeitspaket ${nummer(id)} liegt jetzt in der Durchführung unter „Zu tun“.`); })}
        ${f.sym(`b-${b.id}-hoch`, 'hoch', 'Wichtiger (nach oben)', () => k.aendern('Backlog umsortiert', q => tausch(q.backlog, i, i - 1)), { aus: i === 0 })}
        ${f.sym(`b-${b.id}-runter`, 'runter', 'Weniger wichtig (nach unten)', () => k.aendern('Backlog umsortiert', q => tausch(q.backlog, i, i + 1)), { aus: i === p.backlog.length - 1 })}
        ${f.sym(`b-${b.id}-weg`, 'loeschen', 'Eintrag löschen', () => k.aendern('Backlog-Eintrag gelöscht', q => { q.backlog = q.backlog.filter(x => x.id !== b.id); }))}
      </span>
    </li>`;
  };
  const dod = profi ? `<section class="abschnitt" id="ab-dod">
    <h2>Definition of Done</h2>
    <p class="erklaerung">Wann ist ein Arbeitspaket wirklich fertig? Diese Punkte erscheinen als Häkchenliste an jedem Arbeitspaket.</p>
    <ol class="regeln">${p.dod.map((d, i) => `<li>${f.inp(`dod-${i}`, d, v => k.aendern('Definition of Done geändert', q => { if (v.trim()) q.dod[i] = v.trim(); else q.dod.splice(i, 1); }), { max: 200, label: `Punkt ${i + 1}`, ph: 'z. B. getestet und Foto im Projekt' })}${f.sym(`dod-${i}-weg`, 'loeschen', 'Punkt löschen', () => k.aendern('Punkt der Definition of Done gelöscht', q => { q.dod.splice(i, 1); }))}</li>`).join('')}</ol>
    <p class="zeilenknoepfe">${f.knopf('dod-neu', `${symbolHtml('plus', 15)}Punkt hinzufügen`, () => { const i = p.dod.length; k.aendern('Punkt der Definition of Done', q => { q.dod.push(''); }, `dod-${i}`); })}</p>
  </section>` : '';
  return `${lern ? `<p class="erklaerung box">Der ${esc(begriff('backlog', p.stufe))} sammelt alles, was zu tun ist. Oben steht das Wichtigste. ${mitSprints(p.vorgehen) ? 'Zu Beginn jedes Sprints holt ihr euch daraus Arbeitspakete aufs Board. Eure Lehrkraft (Product Owner) hilft beim Sortieren.' : 'Mit dem Board-Symbol wird ein Eintrag ein Arbeitspaket in der Durchführung.'}</p>` : ''}
    ${p.backlog.length ? `<ol class="backlog">${p.backlog.map(zeile).join('')}</ol>` : `<div class="leer"><p class="leer-titel">Der ${esc(begriff('backlog', p.stufe))} ist leer</p><p class="leer-text">Übernehmt Anforderungen mit <span class="schluessel">In den Backlog übernehmen</span> oder legt Aufgaben mit <span class="schluessel">Neuer Eintrag</span> an.</p></div>`}
    <p class="zeilenknoepfe">${f.knopf('b-neu', `${symbolHtml('plus', 15)}Neuer Eintrag`, () => backlogNeu(k))}${f.knopf('b-alle', `${symbolHtml('backlog', 15)}Anforderungen übernehmen`, () => { k.waehlen(null); inDenBacklog(k); })}</p>
    ${dod}`;
}

const tausch = <T>(a: T[], i: number, j: number) => { if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; };
