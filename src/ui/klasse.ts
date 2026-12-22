/**
 * Klassenübersicht der Lehrkraft (Konzept 5.9): alle Projektordner eines Tauschordners auf einen Blick, Team ×
 * Meilenstein, dazu Phase, Sprint, Arbeitspakete, Projektcheck und letzte Aktivität (nur „heute“, „diese Woche“,
 * „älter“). Ein Klick öffnet die Detailansicht eines Teams: Überblick mit Meilensteinen (Freigabe), Tagebuch je
 * Person, Rückmeldung an das Team und das Bewertungsraster.
 *
 * Liest nur. Geschrieben wird allein, was die Lehrkraft ausdrücklich tut (Freigabe, Rückmeldung), und das über
 * `KlassenAktionen` in den Ordner des Teams. Das Bewertungsraster bleibt am PC der Lehrkraft.
 */
import { belege, BEREICHE, KOMPETENZEN, kompetenzNr, STUFEN, TEAM, type Bewertung, type Stufe } from '../core/bewertung';
import { AKTIVITAET_TEXT, meilensteinSpalten, type Aktivitaet, type TeamStand } from '../core/klasse';
import { PRUEFUNG_NAME, type MeilensteinPruefung, type MeilensteinStand } from '../core/meilensteine';
import { datumLesbar, type Projekt } from '../core/modell';
import { esc } from '../core/text';
import { symbolHtml, type SymbolName } from './symbole';

export interface KlassenDaten {
  ordner: string;
  teams: TeamStand[];
  /** Ordner, die nicht lesbar waren */
  fehler: { ordner: string; grund: string }[];
}

export interface KlassenAktionen {
  laden(ordner: string): Promise<KlassenDaten>;
  ordnerWaehlen(): Promise<string | null>;
  /** Freigabe in den Projektordner schreiben; neuer Stand oder null (abgebrochen, Fehler schon gemeldet) */
  freigeben(t: TeamStand, terminId: string, frei: boolean): Promise<TeamStand | null>;
  rueckmelden(t: TeamStand, ziel: string, text: string): Promise<TeamStand | null>;
  bewertung(p: Projekt): Bewertung;
  bewertungMerken(b: Bewertung): void;
  exportCsv(t: TeamStand, b: Bewertung): Promise<void>;
  exportPdf(t: TeamStand, b: Bewertung): Promise<void>;
  meldung(text: string): void;
}

type Teil = 'ueberblick' | 'tagebuch' | 'rueckmeldung' | 'bewertung';
const TEILE: { id: Teil; name: string; sym: SymbolName }[] = [
  { id: 'ueberblick', name: 'Überblick', sym: 'check' }, { id: 'tagebuch', name: 'Tagebuch je Person', sym: 'tagebuch' },
  { id: 'rueckmeldung', name: 'Rückmeldung', sym: 'rueckmeldung' }, { id: 'bewertung', name: 'Bewertungsraster', sym: 'bewertung' },
];

const teamName = (t: TeamStand) => t.projekt.name || t.ordner.split(/[\\/]/).filter(Boolean).pop() || t.ordner;
const ordnerKurz = (o: string) => o.split(/[\\/]/).filter(Boolean).slice(-2).join(' › ');
const punkt = (a: string) => `<span class="punkt ${a === 'rot' ? 'fehler' : a === 'gelb' ? 'hinweis' : 'ok'}" aria-hidden="true"></span>`;
const aktivHtml = (a: Aktivitaet) => `<span class="kl-aktiv ${a || 'nie'}">${esc(AKTIVITAET_TEXT[a])}</span>`;

/** Zeichen für einen Meilenstein in der Tabelle */
function msZeichen(m: MeilensteinStand | undefined): string {
  if (!m) return '<span class="kl-ms leer" aria-label="kein solcher Meilenstein">·</span>';
  const t = m.termin.datum ? datumLesbar(m.termin.datum) : 'ohne Datum';
  if (m.fertig) return `<span class="kl-ms ok" title="erreicht (${esc(t)})" aria-label="erreicht">${symbolHtml('haken', 13)}</span>`;
  if (m.wartetAufFreigabe && m.erreicht !== false) return `<span class="kl-ms frei" title="wartet auf deine Freigabe (${esc(t)})" aria-label="wartet auf Freigabe">${symbolHtml('schloss', 12)}</span>`;
  if (m.ueberfaellig) return `<span class="kl-ms spaet" title="überfällig seit ${esc(t)}" aria-label="überfällig">!</span>`;
  return `<span class="kl-ms offen" title="offen, fällig ${esc(t)}" aria-label="offen"></span>`;
}

/** Klassenübersicht als Vollbild-Dialog; endet, wenn die Lehrkraft schließt */
export function klassenuebersicht(start: KlassenDaten, a: KlassenAktionen): Promise<void> {
  return new Promise(res => {
    let daten = start;
    let auswahl: number | null = null;
    let teil: Teil = 'ueberblick';
    let person = '';
    let laedt = false;
    const vorher = document.activeElement as HTMLElement | null;
    const d = document.createElement('dialog');
    d.className = 'klasse';
    d.setAttribute('aria-labelledby', 'klTitel');
    document.body.appendChild(d);

    const schliessen = () => { d.close(); d.remove(); if (vorher && document.contains(vorher)) vorher.focus(); res(); };
    d.addEventListener('cancel', e => { e.preventDefault(); if (auswahl !== null) { auswahl = null; zeichnen(); } else schliessen(); });

    const kopf = () => `<header class="kl-kopf">
        ${auswahl !== null ? `<button type="button" class="knopf still" data-kl="zurueck">${symbolHtml('zurueck', 15)}Alle Teams</button>` : ''}
        <h2 id="klTitel">${symbolHtml('klasse', 17)}<span>${auswahl !== null ? esc(teamName(daten.teams[auswahl])) : 'Klassenübersicht'}</span></h2>
        <span class="kl-ordner mono" title="${esc(auswahl !== null ? daten.teams[auswahl].ordner : daten.ordner)}">${esc(auswahl !== null ? ordnerKurz(daten.teams[auswahl].ordner) : daten.ordner || 'Testordner im Browser')}</span>
        <span class="kl-luecke"></span>
        <button type="button" class="knopf" data-kl="neu" ${laedt ? 'disabled' : ''} title="Alle Projektordner neu einlesen">${symbolHtml('neuLaden', 15)}Neu einlesen</button>
        ${auswahl === null ? `<button type="button" class="knopf" data-kl="ordner" title="Anderen Tauschordner der Klasse wählen">${symbolHtml('oeffnen', 15)}Ordner …</button>` : ''}
        <button type="button" class="symbolknopf" data-kl="zu" title="Klassenübersicht schließen (Esc)" aria-label="Schließen">${symbolHtml('schliessen', 17)}</button>
      </header>`;

    function zeichnen() {
      const scroll = d.querySelector('.kl-inhalt')?.scrollTop ?? 0;
      const gleich = d.dataset.ansicht === `${auswahl}:${teil}`;
      d.innerHTML = kopf() + `<div class="kl-inhalt">${auswahl === null ? tabelle() : detail(daten.teams[auswahl])}</div>`;
      d.dataset.ansicht = `${auswahl}:${teil}`;
      if (gleich) d.querySelector('.kl-inhalt')!.scrollTop = scroll;
    }

    /* ───────── Tabelle Team × Meilenstein ───────── */
    function tabelle(): string {
      const t = daten.teams;
      const fehler = daten.fehler.length ? `<p class="kl-fehler">${daten.fehler.length === 1 ? 'Ein Ordner war' : `${daten.fehler.length} Ordner waren`} nicht lesbar: ${daten.fehler.map(f => `<span class="mono" title="${esc(f.grund)}">${esc(ordnerKurz(f.ordner))}</span>`).join(', ')}</p>` : '';
      if (!t.length) return `${fehler}<div class="kl-leer"><p><b>In diesem Ordner liegen keine Projekte.</b></p><p>Die Klassenübersicht sucht Ordner mit <span class="mono">projekt.pw</span> im gewählten Ordner und eine Ebene darunter (zum Beispiel <span class="mono">Klasse 8a\\Team Blau</span>).</p></div>`;
      const spalten = meilensteinSpalten(t);
      const kopfMs = spalten.map(s => `<th class="zahl kl-msk" title="${esc(s)}"><span>${esc(s)}</span></th>`).join('');
      const zeilen = t.map((x, i) => {
        const ms = spalten.map(s => `<td class="zahl">${msZeichen(x.meilensteine.find(m => m.termin.titel === s))}</td>`).join('');
        const namen = x.projekt.team.map(m => m.name).filter(Boolean).join(', ');
        const neu = x.projekt.rueckmeldungen.length;
        return `<tr data-team="${i}" tabindex="0">
          <td class="text"><b>${esc(teamName(x))}</b>${namen ? `<small>${esc(namen)}</small>` : ''}</td>
          <td class="text">${esc(x.phase || '–')}</td>
          <td class="text">${esc(x.sprint || '–')}</td>
          <td class="zahl mono" title="zu tun · in Bearbeitung · erledigt">${x.karten.zuTun} · ${x.karten.inArbeit} · ${x.karten.erledigt}</td>
          ${ms}
          <td class="text kl-check">${punkt(x.ampel)}${x.befunde.length ? `${x.befunde.length} ${x.befunde.length === 1 ? 'Hinweis' : 'Hinweise'}` : 'alles erfüllt'}</td>
          <td class="text">${aktivHtml(x.aktiv)}</td>
          <td class="zahl">${neu ? `<span class="zaehler">${neu}</span>` : ''}</td>
        </tr>`;
      }).join('');
      const wartet = t.reduce((n, x) => n + x.meilensteine.filter(m => m.wartetAufFreigabe && m.erreicht !== false).length, 0);
      return `${fehler}<p class="kl-zeile">${t.length} ${t.length === 1 ? 'Team' : 'Teams'}${wartet ? ` · <b>${wartet} ${wartet === 1 ? 'Meilenstein wartet' : 'Meilensteine warten'} auf deine Freigabe</b>` : ''}. Ein Klick auf ein Team zeigt Einzelheiten.</p>
        <div class="kl-rahmen"><table class="tabelle kl-tabelle">
          <thead><tr><th>Team</th><th>Phase</th><th>Sprint</th><th class="zahl" title="Arbeitspakete: zu tun · in Bearbeitung · erledigt">Arbeitspakete</th>${kopfMs}<th>Projektcheck</th><th>Zuletzt aktiv</th><th class="zahl" title="Rückmeldungen von dir">${symbolHtml('rueckmeldung', 13)}</th></tr></thead>
          <tbody>${zeilen}</tbody>
        </table></div>
        <p class="kl-legende"><span class="kl-ms ok klein">${symbolHtml('haken', 10)}</span> erreicht · <span class="kl-ms frei klein">${symbolHtml('schloss', 9)}</span> wartet auf Freigabe · <b class="kl-ms spaet klein">!</b> überfällig · Zeiten nur grob: heute, diese Woche, älter.</p>`;
    }

    /* ───────── Detail eines Teams ───────── */
    function detail(t: TeamStand): string {
      const reiter = `<div class="teilreiter kl-teile" role="tablist">${TEILE.map(x => `<button type="button" role="tab" class="teil${x.id === teil ? ' aktiv' : ''}" aria-selected="${x.id === teil}" data-teil="${x.id}">${symbolHtml(x.sym, 15)}<span>${esc(x.name)}</span>${x.id === 'rueckmeldung' && t.projekt.rueckmeldungen.length ? `<i class="zaehler">${t.projekt.rueckmeldungen.length}</i>` : ''}</button>`).join('')}</div>`;
      const inhalt = teil === 'ueberblick' ? ueberblick(t) : teil === 'tagebuch' ? tagebuch(t) : teil === 'rueckmeldung' ? rueckmeldung(t) : bewertung(t);
      return reiter + `<div class="kl-teil">${inhalt}</div>`;
    }

    function ueberblick(t: TeamStand): string {
      const p = t.projekt; const s = p.steckbrief;
      const felder = [['Thema', s.thema], ['Ziel', s.ziel], ['Vorlage', p.vorlage?.name ?? ''], ['Phase', t.phase], ['Sprint', t.sprint]]
        .filter(([, v]) => v).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
      const personen = t.personen.map(m => `<tr>
          <td class="text"><b>${esc(m.name)}</b>${m.rolle === 'scrumMaster' ? '<small>Teamleitung</small>' : ''}</td>
          <td class="zahl">${m.tage}</td><td class="zahl">${m.eintraege}</td><td class="zahl">${m.erledigt}</td>
          <td class="text">${aktivHtml(m.aktiv)}</td><td class="text">${m.reflexion ? `<span class="kl-ja">${symbolHtml('haken', 12)}geschrieben</span>` : '<span class="kl-nein">fehlt</span>'}</td>
        </tr>`).join('');
      /** Freigegeben mit dem Anmeldenamen eines Teammitglieds: dann am PC des Teams, nicht hier */
      const amTeamPc = (von?: string) => von ? p.team.find(m => m.konto && m.konto.toLowerCase() === von.toLowerCase())?.name || '' : '';
      const ms = t.meilensteine.map(m => {
        const x = m.termin;
        const unter = [x.datum ? datumLesbar(x.datum) : 'ohne Datum', x.pruefung ? PRUEFUNG_NAME[x.pruefung as MeilensteinPruefung] ?? '' : x.art === 'abgabe' ? 'Abgabe' : ''].filter(Boolean).join(' · ');
        const zustand = m.erreicht === null ? '' : m.erreicht ? '<span class="kl-ja">Bedingung erfüllt</span>' : '<span class="kl-nein">Bedingung noch nicht erfüllt</span>';
        const frei = x.freigabe ? (m.freigegeben
          ? `<span class="kl-ja">freigegeben${x.freigegeben?.am ? ' am ' + esc(datumLesbar(x.freigegeben.am.slice(0, 10))) : ''}</span>${amTeamPc(x.freigegeben?.von) ? `<span class="kl-team-pc" title="Mit der PIN an einem PC des Teams freigegeben, nicht in der Klassenübersicht. Warst du das nicht, nimm die Freigabe zurück.">am PC von ${esc(amTeamPc(x.freigegeben?.von))}</span>` : ''}<button type="button" class="still klein" data-kl="zurueckn" data-id="${esc(x.id)}">zurücknehmen</button>`
          : `<button type="button" class="knopf klein${m.erreicht !== false ? ' primaer' : ''}" data-kl="frei" data-id="${esc(x.id)}">${symbolHtml('schloss', 12)}Freigeben</button>`) : '';
        return `<li>${msZeichen(m)}<span class="kl-ms-text"><b>${esc(x.titel)}</b><small>${esc(unter)}</small></span><span class="kl-ms-stand">${zustand}${frei}</span></li>`;
      }).join('');
      const befunde = t.befunde.map(b => `<li class="${b.art}"><span class="befund-zeichen" aria-hidden="true">${b.art === 'fehler' ? '✕' : '!'}</span><span><b>${esc(b.titel)}</b><small>${esc(b.warum)}</small></span></li>`).join('');
      return `<div class="kl-raster">
        <section class="kl-karte"><h3>Projekt</h3><dl class="kl-felder">${felder || '<dt>Steckbrief</dt><dd>noch leer</dd>'}</dl>
          <p class="kl-ap">Arbeitspakete: ${t.karten.zuTun} zu tun · ${t.karten.inArbeit} in Bearbeitung · ${t.karten.erledigt} erledigt</p></section>
        <section class="kl-karte"><h3>Meilensteine</h3>${ms ? `<ol class="kl-msliste">${ms}</ol>` : '<p class="kl-still">Dieses Projekt hat keine Meilensteine.</p>'}</section>
        <section class="kl-karte breit"><h3>Team</h3>${personen ? `<table class="tabelle"><thead><tr><th>Person</th><th class="zahl">Tage mit Tagebuch</th><th class="zahl">Einträge</th><th class="zahl" title="Arbeitspakete erledigt, für die die Person verantwortlich ist">Arbeitspakete erledigt</th><th>Zuletzt aktiv</th><th>Reflexion</th></tr></thead><tbody>${personen}</tbody></table><p class="kl-still">Sichtbar statt gemessen: Die Zahlen sind Belege, keine Wertung.</p>` : '<p class="kl-still">Noch niemand im Team eingetragen.</p>'}</section>
        <section class="kl-karte breit"><h3>${punkt(t.ampel)}Projektcheck</h3>${befunde ? `<ul class="kl-befunde">${befunde}</ul>` : '<p class="kl-still">Der Projektcheck findet nichts, was fehlt oder nicht passt.</p>'}</section>
      </div>`;
    }

    function tagebuch(t: TeamStand): string {
      const p = t.projekt;
      if (!p.team.length) return '<p class="kl-still">Noch niemand im Team eingetragen.</p>';
      if (!p.team.some(m => m.id === person)) person = p.team[0].id;
      const wahl = `<div class="kl-personen" role="group" aria-label="Person">${p.team.map(m => {
        const n = p.tagebuch.filter(x => x.person === m.id && x.eintraege.length).length;
        return `<button type="button" class="knopf${m.id === person ? ' gewaehlt' : ''}" aria-pressed="${m.id === person}" data-person="${esc(m.id)}">${symbolHtml('person', 13)}${esc(m.name || 'ohne Namen')}<small>${n} ${n === 1 ? 'Tag' : 'Tage'}</small></button>`;
      }).join('')}</div>`;
      const tage = p.tagebuch.filter(x => x.person === person && x.eintraege.length).sort((a, b) => b.datum.localeCompare(a.datum));
      const karten = p.karten.filter(k => k.verantwortlich.includes(person));
      const liste = tage.map(x => `<li><h4>${esc(datumLesbar(x.datum))}</h4>${x.eintraege.map(e => e.art === 'standup'
        ? `<dl class="kl-standup"><dt>Gemacht</dt><dd>${esc(e.gestern) || '–'}</dd><dt>Jetzt</dt><dd>${esc(e.heute) || '–'}</dd>${e.hindernis.trim() ? `<dt>Hält auf</dt><dd class="kl-hindernis">${esc(e.hindernis)}</dd>` : ''}</dl>`
        : `<p class="kl-abschluss"><span class="kl-art">Stundenabschluss</span>${esc(e.text) || '–'}${e.foto ? ` <span class="kl-foto">${symbolHtml('foto', 12)}Foto</span>` : ''}</p>`).join('')}</li>`).join('');
      const ap = karten.length ? `<p class="kl-still">Verantwortlich für: ${karten.map(k => `${esc(k.titel || k.id)} (${k.spalte === 'erledigt' ? 'erledigt' : k.spalte === 'zuTun' ? 'zu tun' : 'in Bearbeitung'})`).join(' · ')}</p>` : '';
      return `${wahl}${ap}${liste ? `<ol class="kl-tagebuch">${liste}</ol>` : '<p class="kl-still">Noch keine Einträge im Tagebuch.</p>'}`;
    }

    function rueckmeldung(t: TeamStand): string {
      const p = t.projekt;
      const ziele = [['', 'ganzes Projekt'], ...t.meilensteine.map(m => [m.termin.id, `Meilenstein: ${m.termin.titel}`]),
        ...p.anforderungen.map(x => [x.id, `${x.id} ${x.text}`.slice(0, 80)]), ...p.karten.map(k => [k.id, `Arbeitspaket: ${k.titel}`.slice(0, 80)])];
      const zielName = (id: string) => ziele.find(z => z[0] === id)?.[1] ?? id;
      const alt = [...p.rueckmeldungen].sort((a, b) => b.zeit.localeCompare(a.zeit)).map(r => `<li><span class="kl-rm-kopf">${esc(datumLesbar(r.zeit.slice(0, 10)))} · ${esc(zielName(r.ziel))}</span><p>${esc(r.text)}</p></li>`).join('');
      return `<div class="kl-rm">
        <section class="kl-karte"><h3>Neue Rückmeldung an das Team</h3>
          <p class="kl-still">Das Team sieht sie im Auftrag mit einem Punkt, bis es sie gelesen hat. Sie kann nicht geändert werden.</p>
          <label class="feld"><span>Bezieht sich auf</span><select id="klRmZiel">${ziele.map(([id, n]) => `<option value="${esc(id)}">${esc(n)}</option>`).join('')}</select></label>
          <label class="feld"><span>Rückmeldung</span><textarea id="klRmText" rows="5" maxlength="2000" placeholder="Was gelingt, was fehlt, was als Nächstes?"></textarea></label>
          <div class="kl-aktionen"><button type="button" class="knopf primaer" data-kl="senden">${symbolHtml('abgeben', 14)}In den Projektordner schreiben</button></div>
        </section>
        <section class="kl-karte"><h3>Bisherige Rückmeldungen</h3>${alt ? `<ol class="kl-rmliste">${alt}</ol>` : '<p class="kl-still">Noch keine.</p>'}</section>
      </div>`;
    }

    function bewertung(t: TeamStand): string {
      const p = t.projekt; const bw = a.bewertung(p);
      const sel = (zeile: string, wer: string) => { const v = bw.stufen[zeile]?.[wer] ?? 0; return `<select data-stufe="${esc(zeile)}" data-wer="${esc(wer)}" aria-label="Stufe">${STUFEN.map((s, i) => `<option value="${i}"${i === v ? ' selected' : ''}>${esc(s || '–')}</option>`).join('')}</select>`; };
      let gruppe = '';
      const zeilen = KOMPETENZEN.map(k => {
        const an = bw.zeilen.includes(k.id);
        const kopf = `${k.bereich} ${k.gruppe}`; const g = kopf !== gruppe ? (gruppe = kopf, `<tr class="kl-gruppe"><td colspan="${4 + p.team.length}">${esc(BEREICHE[k.bereich])} · ${esc(k.gruppe)}</td></tr>`) : '';
        const bl = belege(p, k.id).map(x => `<li class="${x.da ? 'da' : 'fehlt'}">${esc(x.text)}</li>`).join('');
        const personen = p.team.map(m => { const pb = belege(p, k.id, m.id); return `<td class="zahl">${sel(k.id, m.id)}${pb.length ? `<ul class="kl-belege klein">${pb.map(x => `<li class="${x.da ? 'da' : 'fehlt'}">${esc(x.text)}</li>`).join('')}</ul>` : ''}</td>`; }).join('');
        return `${g}<tr class="${an ? '' : 'aus'}" data-zeile="${esc(k.id)}">
          <td class="zahl"><input type="checkbox" data-an="${esc(k.id)}" ${an ? 'checked' : ''} aria-label="Zeile ${esc(kompetenzNr(k))} bewerten"></td>
          <td class="text"><b class="mono">${esc(kompetenzNr(k))}</b> ${esc(k.text)}${bl ? `<ul class="kl-belege">${bl}</ul>` : ''}</td>
          <td class="zahl">${sel(k.id, TEAM)}</td>${personen}
          <td class="kl-bem"><textarea rows="2" data-bem="${esc(k.id)}" aria-label="Bemerkung">${esc(bw.bemerkung[k.id] ?? '')}</textarea></td>
        </tr>`;
      }).join('');
      const gesamt = [[TEAM, 'Team'], ...p.team.map(m => [m.id, m.name || 'ohne Namen'])].map(([id, n]) => `<label class="feld"><span>${esc(n)}</span><textarea rows="2" data-gesamt="${esc(id)}">${esc(bw.gesamt[id] ?? '')}</textarea></label>`).join('');
      return `<p class="kl-zeile">Teilkompetenzen aus dem Bildungsplan NIT 2.2 und 2.3 mit Belegen aus dem Projekt. Du wählst die Zeilen und vergibst die Stufen. ProjektWerk rechnet keine Note. Das Raster bleibt an diesem PC, nicht im Ordner des Teams.</p>
        <div class="kl-aktionen oben"><button type="button" class="knopf" data-kl="csv">${symbolHtml('tabelle', 14)}Als CSV speichern …</button><button type="button" class="knopf" data-kl="pdf">${symbolHtml('pdf', 14)}Als PDF speichern …</button></div>
        <div class="kl-rahmen"><table class="tabelle kl-raster-tab">
          <thead><tr><th class="zahl" title="Zeile bewerten">An</th><th>Teilkompetenz und Belege</th><th class="zahl">Team</th>${p.team.map(m => `<th class="zahl">${esc(m.name || 'ohne Namen')}</th>`).join('')}<th>Bemerkung</th></tr></thead>
          <tbody>${zeilen}</tbody>
        </table></div>
        <section class="kl-karte"><h3>Bemerkung insgesamt</h3><div class="kl-gesamt">${gesamt}</div></section>`;
    }

    /* ───────── Bedienung ───────── */
    const team = () => auswahl !== null ? daten.teams[auswahl] : null;
    const ersetzen = (neu: TeamStand | null) => { if (neu && auswahl !== null) { daten = { ...daten, teams: daten.teams.map((x, i) => i === auswahl ? neu : x) }; zeichnen(); } };
    async function neuLaden(ordner = daten.ordner) {
      laedt = true; zeichnen();
      const id = team()?.projekt.id;
      try { daten = await a.laden(ordner); } catch (e) { a.meldung(`Einlesen hat nicht geklappt: ${e instanceof Error ? e.message : String(e)}`); }
      laedt = false;
      if (auswahl !== null) { const i = daten.teams.findIndex(x => x.projekt.id === id); auswahl = i >= 0 ? i : null; }
      zeichnen();
    }
    function bwAendern(fn: (b: Bewertung) => void) { const t = team(); if (!t) return; const b = a.bewertung(t.projekt); fn(b); a.bewertungMerken(b); }

    d.addEventListener('click', e => {
      const el = e.target as HTMLElement;
      const zeile = el.closest<HTMLElement>('tr[data-team]');
      if (zeile) { auswahl = Number(zeile.dataset.team); teil = 'ueberblick'; zeichnen(); d.querySelector<HTMLElement>('.teil.aktiv')?.focus(); return; }
      const tb = el.closest<HTMLElement>('[data-teil]'); if (tb) { teil = tb.dataset.teil as Teil; zeichnen(); d.querySelector<HTMLElement>('.teil.aktiv')?.focus(); return; }
      const pb = el.closest<HTMLElement>('[data-person]'); if (pb) { person = pb.dataset.person!; zeichnen(); return; }
      const b = el.closest<HTMLElement>('[data-kl]'); if (!b) return;
      const t = team();
      switch (b.dataset.kl) {
        case 'zu': schliessen(); break;
        case 'zurueck': auswahl = null; zeichnen(); break;
        case 'neu': void neuLaden(); break;
        case 'ordner': void a.ordnerWaehlen().then(o => { if (o) void neuLaden(o); }); break;
        case 'frei': if (t) void a.freigeben(t, b.dataset.id!, true).then(ersetzen); break;
        case 'zurueckn': if (t) void a.freigeben(t, b.dataset.id!, false).then(ersetzen); break;
        case 'senden': {
          const text = d.querySelector<HTMLTextAreaElement>('#klRmText')!.value.trim();
          if (!text) { a.meldung('Schreib zuerst eine Rückmeldung.'); d.querySelector<HTMLElement>('#klRmText')?.focus(); break; }
          if (t) void a.rueckmelden(t, d.querySelector<HTMLSelectElement>('#klRmZiel')!.value, text).then(ersetzen);
          break;
        }
        case 'csv': if (t) void a.exportCsv(t, a.bewertung(t.projekt)); break;
        case 'pdf': if (t) void a.exportPdf(t, a.bewertung(t.projekt)); break;
      }
    });
    d.addEventListener('keydown', e => {
      const zeile = (e.target as HTMLElement).closest<HTMLElement>('tr[data-team]');
      if (zeile && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); zeile.click(); }
    });
    d.addEventListener('change', e => {
      const el = e.target as HTMLInputElement;
      if (el.dataset.stufe) { const z = el.dataset.stufe, w = el.dataset.wer!; bwAendern(b => { const v = Number(el.value) as Stufe; (b.stufen[z] ??= {}); if (v) b.stufen[z][w] = v; else delete b.stufen[z][w]; }); }
      else if (el.dataset.an) { const z = el.dataset.an; bwAendern(b => { b.zeilen = el.checked ? [...new Set([...b.zeilen, z])] : b.zeilen.filter(x => x !== z); }); el.closest('tr')?.classList.toggle('aus', !el.checked); }
    });
    d.addEventListener('input', e => {
      const el = e.target as HTMLTextAreaElement;
      if (el.dataset.bem) { const z = el.dataset.bem; bwAendern(b => { if (el.value.trim()) b.bemerkung[z] = el.value; else delete b.bemerkung[z]; }); }
      else if (el.dataset.gesamt) { const w = el.dataset.gesamt; bwAendern(b => { if (el.value.trim()) b.gesamt[w] = el.value; else delete b.gesamt[w]; }); }
    });

    zeichnen();
    d.showModal();
    d.querySelector<HTMLElement>('tr[data-team]')?.focus();
  });
}
