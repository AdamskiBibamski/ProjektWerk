/**
 * Oberfläche von ProjektWerk: Kopfzeile, Leiste mit den Schritten nach Phasen (Start, Sprints, Abschluss, Dokumentation), Kopf der Fläche mit der einen Hauptaktion,
 * Werkzeug- und Optionsleiste, rechte Leiste mit Reitern, Statuszeile, Startbild und Dialoge. Aufbau und Bedienregeln
 * nach dem gemeinsamen Bedienstandard der Werk-Familie (docs/Konzept.md Abschnitt 3). Etappe 1: ① Auftrag, ② Anforderungen, ③ Lösungsideen, Speichern als
 * Projektordner und Paket, Rückgängig, Projektcheck, Notfall-Sicherung. Etappe 2: Backlog, ④ Umsetzung mit Sprints,
 * Board und Tagebuch, ⑤ Prüfen mit Testplan, Review, Retro und Produktbewertung, Fotos. Etappe 3: Projektordner im
 * Team (einlesen, abgleichen, automatisch speichern, Rückfragen, Verlauf im Team). Etappe 4: ⑥ Dokumentation mit
 * Vorschau, PDF, Reflexion und Abgabe in den Tauschordner (mit Abgabe-Sperre).
 */
import { befehlsliste } from './core/befehle';
import { abgabeGesperrt, ampel, ampelText, befundeBuendeln, loesungFestlegbar, pdfGesperrt, pruefen, schrittZurPruefung, type Befund } from './core/check';
import { abgabeName, pdfName } from './core/doku';
import { meilensteinStand, PRUEFUNG_NAME, type MeilensteinPruefung } from './core/meilensteine';
import { befundeFiltern, lehrLesen, pinStand, sperreAktiv, wirksam, type LehrEinstellungen, type Wirksam } from './core/lehrkraft';
import { packen } from './core/paket';
import { einstellungenLesen, FARBSCHEMATA, type Einstellungen } from './core/einstellungen';
import { zuletztDazu, zuletztLesen, zuletztName, zuletztWeg, type ZuletztEintrag } from './core/zuletzt';
import { begriff } from './core/begriffe';
import { bilderImProjekt, nummer, ergebnis, besteVarianten, laufenderSprint, leeresProjekt, tageDazu, varianteVollstaendig, type Projekt, type Termin } from './core/modell';
import { phasenHeft, sprintHeft } from './core/heft';
import { abgleichen, dateienEinsetzen, dateiName, istProjektdatei, kennungUmbenennen, konfliktLoesen, ohneMeta, parse, schrittDerDatei, type Konflikt } from './core/abgleich';
import { ANHAENGE, dateienZuProjekt, ordnerName, schreibplan, type Dateien } from './core/ordner';
import { neuesProjekt, nameVorschlag, teamnameFehlt, unterzeile, NAME_MAX } from './core/projekt';
import { SCHRITTE, STUFEN, VORGEHEN, mitProdukt, mitSprints, phaseName, schrittIm, schrittInfo, schrittNachWechsel, schrittSichtbar, schrittZurZiffer, sichtbareSchritte, type Phase, type Schritt, type Stufe, type Vorgehen } from './core/schritte';
import { BREIT_AB, REITER_NAME, REITER_TITEL, merkLesen, reiterImSchritt, zustandBeimBetreten, zustandMerken, type LeistenMerk, type ReiterId } from './core/seitenleiste';
import { fingerabdruck as schluesselFp, LEHR_DATEI } from './core/schutz';
import { betroffen, fingerabdruck, nameZuKonto, verlaufAnhaengen, verlaufDatei, verlaufLesen, werArbeitet, zielDerDatei, type VerlaufEintrag } from './core/teamverlauf';
import { esc } from './core/text';
import { verlauf as neuerVerlauf } from './core/verlauf';
import { notfaelleLesen, notfallDazu, notfallPruefen, type Notfall } from './core/notfall';
import { METHODE, VORLAGEN, ausVorlage, leereVorlage, vorlageDateiname, vorlageLesen, vorlageText, type Vorlage } from './core/vorlagen';
import { bewertungCsv, bewertungDateiname, bewertungenLesen, bewertungSetzen, neueBewertung, type Bewertung } from './core/bewertung';
import { LEHRKRAFT, rueckmeldungId, teamStand, type TeamStand } from './core/klasse';
import { version } from '../package.json';
import { anmeldename, beiDateiVonAussen, isTauri, schulDatei, startDatei } from './platform';
import {
  bilderEnt, bilderVer, dateienEnt, dateienVer, EINSTIEG, lehrSchluesselAnlegen, lehrSchluesselLesen, lehrSchluesselOeffnen, mitLehrkraft, mitPasswort,
  eintragFuerEinstellungen, lehrEintraege, lehrFps, lehrGleich, lehrkraefteNeu, oeffentlicheLesen, passwortNeu, schutzAnlegen, schutzKopfLesen, SchutzFehler,
  type LehrOeffentlich, type LehrSchluesselDatei, type Schluessel, type SchutzKopf,
} from './core/schutz';
import { geschuetzt, type SchutzZustand } from './schutzlaufwerk';
import { alleFolien, folieSchalten, notizSetzen, vortragsFolien } from './core/praesentation';
import { handzettelDrucken, praesentationVorbereiten, praesentieren } from './ui/praesentation';
import { keinLehrSchluessel, lehrPasswortFragen, lehrText, lehrSchluesselNeuDialog, passwortFragen, schutzAendernDialog, schutzEinschaltenDialog } from './ui/schutz';
import { laufwerk, testModus, testOrdner, type Stand } from './laufwerk';
import * as speicher from './speicher';
import type { Ort } from './speicher';
import { anforderungEigenschaften, anforderungenSortieren, anforderungenZeichnen, anforderungNeu, zeileGewaehlt } from './ui/anforderungen';
import { auftragZeichnen, personHinzufuegen, terminHinzufuegen } from './ui/auftrag';
import { backlogNeu, inDenBacklog } from './ui/backlog';
import { alleBilder, alsGespeichert, anhangDaten, anhangGespeichert, bilderDazu, bilderSetzen, fotosWaehlen, kanteSetzen, neueBilder } from './ui/bilder';
import { dialog, dialogOffen, frage } from './ui/dialog';
import { DOKU_TEILE, dokuEigenschaften, dokuPdf, dokuZeichnen, planDazu } from './ui/doku';
import { Formular } from './ui/formular';
import { rundgang, type RundgangSchritt } from './ui/rundgang';
import { programmNamen } from './core/werkdateien';
import { werkdateiAn } from './ui/werkdateien';
import { klassenuebersicht, type KlassenDaten } from './ui/klasse';
import { konfliktFragen } from './ui/konflikt';
import { einstellungenDialog } from './ui/einstellungen';
import { lehrkraftBereich, lehrkraftOffen, pinAendern, pinFragen } from './ui/lehrkraft';
import { laufwerkTesten } from './ui/laufwerktest';
import type { Kontext } from './ui/kontext';
import { funktionNeu, kriterienAusWunsch, kriteriumNeu, linienZeichnen, loesungZeichnen, TEILE, varianteEigenschaften, varianteNeu } from './ui/loesung';
import { alleMenusSchliessen, menuAnmelden } from './ui/menue';
import { pdfWerkzeug } from './ui/pdf';
import { pruefenTeile, pruefenZeichnen, sprintendeTeile, sprintendeZeichnen, testEigenschaften, testEintragen } from './ui/pruefen';
import { aufbauFoto, frageZeichnen, planZeichnen, quelleNeu, zurMessreihe } from './ui/forschung';
import { forschungskreisEinsetzen } from './ui/forschungskreis';
import { mitLaden, mitLadenSofort } from './ui/laden';
import { symbol, symbolHtml, type SymbolName } from './ui/symbole';
import { fotoAnKarte, karteEigenschaften, karteNeu, PLANEN_TEILE, sprintName, planenZeichnen, sprintAbschliessenDialog, sprintStartenDialog, standupDialog, stundenabschlussDialog, umsetzungZeichnen } from './ui/umsetzung';
import { vorlageBearbeiten } from './ui/vorlageneditor';
import { lageAnwenden, vorlagenfensterZeichnen, type Lage } from './ui/vorlagenfenster';
import { werkzeugeImSchritt, type WerkzeugId } from './ui/werkzeuge';

const $ = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector(sel) as T;

/* ───────── Speicher am PC (Einstellungen, gemerkte Leiste, Notfall-Sicherung) ───────── */
const SPEICHER = { einstellungen: 'projektwerk-einstellungen-v1', leiste: 'projektwerk-seitenleiste-v1', notfall: 'projektwerk-notfall-v1', notfallAlt: 'projektwerk-notfall-alt-v1', lehrkraft: 'projektwerk-lehrkraft-v1', vorlagenfenster: 'projektwerk-vorlagenfenster-v1', bewertung: 'projektwerk-bewertung-v1', gelesen: 'projektwerk-gelesen-v1', klassenordner: 'projektwerk-klassenordner-v1', rundgang: 'projektwerk-rundgang-v1', lehrschluessel: 'projektwerk-lehrschluessel-v1', zuletzt: 'projektwerk-zuletzt-v1' };
const lsLesen = (k: string): string | null => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSchreiben = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* voller oder gesperrter Speicher: nur nicht merken */ } };
const lsLoeschen = (k: string) => { try { localStorage.removeItem(k); } catch { /* egal */ } };

/* ───────── Zustand ───────── */
interface Zustand {
  projekt: Projekt | null;
  /** wo gespeichert wird; null = noch nie gespeichert */
  ort: Ort | null;
  /** Stand der Dateien nach dem letzten Speichern oder Öffnen (für „nur Geändertes schreiben“) */
  alt: Dateien;
  geaendert: boolean;
  gespeichertUm: string;
  schritt: Schritt;
  leisteOffen: boolean;
  reiter: ReiterId | null;
  hilfe: boolean;
  merk: LeistenMerk;
  einstellungen: Einstellungen;
  /** Einstellungen der Lehrkraft an diesem PC und wirksam (mit der Datei der Schul-IT) */
  lehrPc: LehrEinstellungen;
  lehr: Wirksam;
  /** Vorlagenfenster: offen, eingeklappt */
  vf: { offen: boolean; zu: boolean; lage?: Lage | null };
  person: string;
  auswahl: string | null;
  /** gewählter Teil der Fläche je Schritt */
  teile: Record<Schritt, string>;
  /** Sprint, der in Durchführung und Sprint-Ende gezeigt wird; null = der laufende bzw. letzte */
  sprintAnsicht: string | null;
  variante: string | null;
  befunde: Befund[];
  /** im Projektcheck von Hand auf- oder zugeklappte Schritte */
  checkAuf: Partial<Record<Schritt, boolean>>;
  /* Projektordner im Team (Etappe 3) */
  /** Dateitexte (Projekt und Verlauf), wie dieser PC sie zuletzt auf dem Laufwerk gelesen oder geschrieben hat */
  platte: Dateien;
  /** Stempel dazu: ändert sich einer, wird die Datei neu gelesen */
  stand: Stand;
  verbunden: boolean;
  /** Dateien, die jemand anders anders geändert hat; Rückfrage steht aus */
  konflikte: Konflikt[];
  /** Schritte mit Änderungen anderer, die man noch nicht angesehen hat */
  neu: Set<Schritt>;
  /** eigene Änderungen, die noch nicht im Verlauf auf dem Laufwerk stehen */
  offen: VerlaufEintrag[];
  /** Verlauf aller PCs aus dem Ordner `verlauf/`, neueste zuerst */
  team: VerlaufEintrag[];
  speichert: boolean;
  /** zählt Änderungen; so merkt Speichern, ob während des Schreibens etwas dazukam */
  zaehler: number;
  gespeichertBei: number;
  /** Passwortschutz: geöffneter Projektschlüssel; null = Projekt ungeschützt */
  schutz: Schluessel | null;
  /** als Lehrkraft geöffnet (Passwort ändern ohne das alte) */
  schutzLehrkraft: boolean;
  /** ein anderer PC hat den Schutz eingeschaltet: Abgleich ruht, bis das Passwort eingegeben ist */
  schutzWartet: boolean;
  /** Text der Einstellungsdatei der Schul-IT (für den öffentlichen Schlüssel der Lehrkraft) */
  schulText: string | null;
}
function teileAnfang(): Record<Schritt, string> { return { auftrag: '', anforderungen: 'liste', loesung: 'funktionen', planen: 'sprint', umsetzung: 'board', sprintende: 'review', pruefen: 'testplan', doku: 'vorschau' }; }
const z: Zustand = {
  projekt: null, ort: null, alt: {}, geaendert: false, gespeichertUm: '',
  schritt: 'auftrag', leisteOffen: true, reiter: null, hilfe: false,
  merk: merkLesen(lsLesen(SPEICHER.leiste)), einstellungen: einstellungenLesen(lsLesen(SPEICHER.einstellungen)), person: '',
  lehrPc: lehrLesen(lsLesen(SPEICHER.lehrkraft)), lehr: wirksam(lehrLesen(lsLesen(SPEICHER.lehrkraft)), null),
  vf: (() => { try { const v = JSON.parse(lsLesen(SPEICHER.vorlagenfenster) || '{}'); return { offen: v.offen !== false, zu: v.zu === true, lage: v.lage && Number.isFinite(v.lage.x) && Number.isFinite(v.lage.y) ? { x: +v.lage.x, y: +v.lage.y } : null }; } catch { return { offen: true, zu: false }; } })(),
  auswahl: null, teile: teileAnfang(), sprintAnsicht: null, variante: null, befunde: [], checkAuf: {},
  platte: {}, stand: {}, verbunden: true, konflikte: [], neu: new Set(), offen: [], team: [], speichert: false, zaehler: 0, gespeichertBei: 0,
  schutz: null, schutzLehrkraft: false, schutzWartet: false, schulText: null,
};
/** Kennung dieses PCs (für den Dateinamen im Verlauf), einmal gewürfelt und gemerkt */
const PC_ID = (() => { let id = lsLesen('projektwerk-pc-v1'); if (!id) { id = Math.random().toString(36).slice(2, 8); lsSchreiben('projektwerk-pc-v1', id); } return id; })();
/** Laufwerk des offenen Projekts: ver- und entschlüsselt, wenn das Projekt geschützt ist */
const schutzZustand: SchutzZustand = {
  aktuell: () => z.schutz,
  kopfNeu(kopf) { if (z.schutz) z.schutz = { kopf, k: z.schutz.k }; meldung('Das Passwort des Projekts wurde auf einem anderen PC geändert. Es gilt ab jetzt.'); },
  entfernt() { z.schutz = null; z.schutzLehrkraft = false; meldung('Der Passwortschutz wurde auf einem anderen PC ausgeschaltet.'); kopfZeichnen(); },
  klar: new Set(),
};
const projektLw = () => geschuetzt(laufwerk(), schutzZustand);
/** Projektordner, in dem mehrere PCs zugleich arbeiten können (Windows-App, im Browser der Testordner) */
const ordnerModus = (): boolean => z.ort?.art === 'ordner' && (isTauri() || testModus());
const befehle = befehlsliste();
const verlauf = neuerVerlauf<Projekt>();
const vorgehen = () => z.projekt?.vorgehen ?? 'kombiniert';
const stufe = () => z.projekt?.stufe ?? 'einstieg';
const lehr = () => z.lehr.e;
/** Abgabe-Sperre für das offene Projekt: Vorlage, Lehrkraft oder Prüfungsmodus */
const abgabeSperreAn = () => sperreAktiv(z.projekt?.vorlage?.abgabeSperre, lehr());
const uhrzeit = (iso: string) => { const d = new Date(iso); return isNaN(+d) ? '' : `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

/* ───────── Meldung (kurz, unten mittig) ───────── */
let meldungTimer = 0;
function meldung(text: string) {
  const m = $('#meldung'); m.textContent = text; m.hidden = false;
  clearTimeout(meldungTimer); meldungTimer = window.setTimeout(() => { m.hidden = true; }, 4500);
}

/* ───────── Änderungen: eine Stelle für Rückgängig, Notfall-Sicherung und Neuzeichnen ───────── */
let zeichnenGeplant = 0; let fokusNach: string | null = null;

/** Alles neu zeichnen, nachdem der Fokus seinen Weg gefunden hat; das Feld mit dem Fokus bekommt ihn danach wieder */
function neuZeichnen(fokus?: string) {
  if (fokus) fokusNach = fokus;
  if (zeichnenGeplant) return;
  zeichnenGeplant = window.setTimeout(() => {
    zeichnenGeplant = 0;
    const a = document.activeElement as HTMLInputElement | null;
    const schluessel = fokusNach ?? a?.closest<HTMLElement>('[data-k]')?.dataset.k ?? null;
    const auswahl = fokusNach ? null : (a && 'selectionStart' in a && typeof a.selectionStart === 'number' ? [a.selectionStart, a.selectionEnd ?? a.selectionStart] : null);
    const neu = !!fokusNach; fokusNach = null;
    allesZeichnen();
    if (!schluessel) return;
    const el = document.querySelector<HTMLInputElement>(`[data-k="${CSS.escape(schluessel)}"]`);
    if (!el) return;
    el.focus({ preventScroll: !neu });
    if (neu) el.scrollIntoView({ block: 'nearest' });
    try { if (auswahl && el.setSelectionRange) el.setSelectionRange(auswahl[0], auswahl[1]); } catch { /* Feldart ohne Auswahl */ }
  }, 0);
}

function aendern(was: string, fn: (p: Projekt) => void, fokus?: string) {
  if (!z.projekt) return;
  const vorher = fingerabdruck(z.projekt);
  verlauf.merken(z.projekt, was);
  fn(z.projekt);
  geaendertMerken(was, vorher);
  neuZeichnen(fokus);
}

/** nach jeder Änderung: Verlaufseintrag (welche Einträge betroffen sind), Notfall-Sicherung, im Team automatisch speichern */
function geaendertMerken(was: string, vorher: Record<string, string>) {
  z.geaendert = true; z.zaehler++;
  const ziele = betroffen(vorher, fingerabdruck(z.projekt!));
  if (ziele.length) { z.offen.push({ zeit: jetzt(), wer: z.person, was, ziele }); if (z.offen.length > 500) z.offen.splice(0, z.offen.length - 500); }
  notfallPlanen(); autoPlanen();
}

function rueckgaengig() {
  if (!z.projekt) return;
  const vorher = fingerabdruck(z.projekt);
  const r = verlauf.rueckgaengig(z.projekt); if (!r) return;
  z.projekt = r.stand; geaendertMerken(`Rückgängig: ${r.was}`, vorher); neuZeichnen();
  meldung(`Rückgängig: ${r.was}`);
}
function wiederholen() {
  if (!z.projekt) return;
  const vorher = fingerabdruck(z.projekt);
  const r = verlauf.wiederholen(z.projekt); if (!r) return;
  z.projekt = r.stand; geaendertMerken(`Wiederholt: ${r.was}`, vorher); neuZeichnen();
  meldung(`Wiederholt: ${r.was}`);
}

const kontext: Kontext = {
  projekt: () => z.projekt!,
  aendern,
  auswahl: () => z.auswahl,
  waehlen(id) { z.auswahl = id; if (!dialogOffen()) leisteZeichnen(); optionenZeichnen(); },
  stufe,
  lern: () => lehr().modus === 'lernen' && stufe() === 'einstieg',
  pruefung: () => lehr().modus === 'pruefen',
  person: () => z.person,
  meldung,
  teil: () => z.teile[z.schritt],
  teilWaehlen(t) { if (z.teile[z.schritt] !== t) { z.teile[z.schritt] = t; neuZeichnen(); } },
  sprintAnsicht: () => z.sprintAnsicht,
  sprintAnsichtWaehlen(id) { z.sprintAnsicht = id; neuZeichnen(); },
  heute: () => heute(),
  springen(schritt, teil, auswahl) {
    if (teil) z.teile[schritt] = teil;
    if (schritt !== z.schritt) schrittWaehlen(schritt);
    if (auswahl !== undefined) z.auswahl = auswahl;
    neuZeichnen();
  },
  praesentation: () => void praesentation(),
  eigenschaftenZeigen() { z.leisteOffen = true; z.hilfe = false; z.reiter = 'auswahl'; leisteZeichnen(); },
  variante: () => z.variante,
  varianteWaehlen(id) { z.variante = id; neuZeichnen(); },
  gelesen: () => gelesen(),
  gelesenMerken(ids) { const g = gelesen(); for (const i of ids) g.add(i); lsSchreiben(SPEICHER.gelesen, JSON.stringify([...g].slice(-500))); neuZeichnen(); },
  dateiOeffnen: datei => void dateiOeffnen(datei),
  async dateiText(datei) {
    const d = anhangDaten(datei);
    if (!d) throw new Error(`Die Datei ${datei.replace(/^[0-9a-f]{8}-/, '')} fehlt im Projektordner.`);
    return new TextDecoder().decode(d);
  },
  verlaufZu: id => alleVerlauf().filter(e => e.ziele.includes(id)).map(e => ({ ...e, wer: e.wer === z.person ? 'du' : nameZuKonto(z.projekt, e.wer) })),
};

/** angehängte Werkdatei öffnen: im Projektordner mit dem Programm, das das System dafür kennt; sonst herunterladen */
async function dateiOeffnen(datei: string): Promise<void> {
  const d = anhangDaten(datei); const name = datei.replace(/^[0-9a-f]{8}-/, '');
  if (!d) { meldung(`Die Datei ${name} fehlt im Projektordner.`); return; }
  if (isTauri() && (z.ort?.art === 'ordner' || z.schutz)) {
    try {
      const { openPath } = await import('@tauri-apps/plugin-opener');
      if (z.schutz || z.ort?.art !== 'ordner') {
        // geschützt: im Projektordner liegt nur Verschlüsseltes, geöffnet wird eine Kopie im Temp-Ordner
        await openPath(await speicher.arbeitskopie(datei.slice(0, 8), name, d));
        meldung(`${name} ist als Kopie geöffnet. Änderungen speicherst du im Programm unter einem eigenen Namen und hängst die Datei neu an.`);
        return;
      }
      if (!anhangGespeichert(datei) && !(await speichern())) return;
      await openPath(speicher.verbinden(z.ort.pfad, ANHAENGE, datei));
      return;
    } catch (e) {
      meldung(`${name} ließ sich nicht öffnen. Ist das passende Programm (${programmNamen('oder')}) installiert? ${e instanceof Error ? e.message : String(e)}`);
      return;
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([d as BlobPart])); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  meldung(`${name} heruntergeladen. Öffne die Datei im passenden Programm.`);
}

/** eigener (noch nicht gespeicherter) und gemeinsamer Verlauf, neueste zuerst */
const alleVerlauf = (): VerlaufEintrag[] => [...z.offen].reverse().concat(z.team);

/* ───────── Notfall-Sicherung (Konzept 3.2): ungespeicherte Arbeit im Speicher des PCs ───────── */
let notfallTimer = 0;
function notfallPlanen() {
  clearTimeout(notfallTimer);
  notfallTimer = window.setTimeout(() => {
    if (z.geaendert && lehr().notfallSicherung) notfallSchreiben();
  }, 800);
}
function notfallSchreiben() {
  if (z.projekt) lsSchreiben(SPEICHER.notfall, JSON.stringify({ zeit: jetzt(), projekt: z.projekt, ort: z.ort, alt: z.alt }));
}
/**
 * Beim Start: Was vom letzten Mal übrig ist, kommt in die Ablage. Dort bleibt es, bis jemand es wiederherstellt oder
 * verwirft, auch wenn inzwischen an einem anderen Projekt gearbeitet und gespeichert wird (gemeinsam genutzte PCs).
 */
function notfallAblegen() {
  const n = notfallPruefen(lsLesen(SPEICHER.notfall)); if (!n) return;
  if (ablageSchreiben(notfallDazu(notfaelle(), n))) lsLoeschen(SPEICHER.notfall);
}
const notfaelle = (): Notfall[] => notfaelleLesen(lsLesen(SPEICHER.notfallAlt));
function ablageSchreiben(liste: Notfall[]): boolean {
  if (!liste.length) { lsLoeschen(SPEICHER.notfallAlt); return true; }
  // wird der Speicher zu voll, fallen die ältesten Sicherungen weg, nie die neueste
  for (let n = liste.length; n > 0; n--) {
    try { localStorage.setItem(SPEICHER.notfallAlt, JSON.stringify(liste.slice(0, n))); return true; } catch { /* mit einer weniger */ }
  }
  return false;
}

/* ───────── Einstellungen anwenden ───────── */
function einstellungenAnwenden() {
  const e = z.einstellungen;
  document.body.classList.remove(...FARBSCHEMATA.map(f => 'theme-' + f.id));
  if (e.farbschema !== 'dunkel') document.body.classList.add('theme-' + e.farbschema);
  document.body.classList.toggle('wenig-bewegung', e.wenigBewegung);
  document.documentElement.style.setProperty('--zoom', String(e.groesse / 100));
  lsSchreiben(SPEICHER.einstellungen, JSON.stringify(e));
  if (z.projekt && z.schritt === 'loesung' && z.teile.loesung === 'kasten') neuZeichnen();
}

/* ───────── Kopfzeile ───────── */
function kopfZeichnen() {
  const p = z.projekt;
  $('#projName').textContent = p ? p.name : 'Kein Projekt geöffnet';
  $('#projSub').textContent = p ? unterzeile(p) + (p.vorlage ? ` · Vorlage ${p.vorlage.name}` : '') : 'Lege über Datei ein neues Projekt an';
  $('#schutzChip').hidden = !p || (!z.schutz && !z.schutzWartet);
  $('#schutzChip').classList.toggle('wartet', z.schutzWartet);
  $('#schutzChip').title = z.schutzWartet ? 'Ein anderer PC hat das Projekt mit einem Passwort geschützt. Klicken und das Passwort eingeben, dann geht es weiter.'
    : z.schutzLehrkraft ? 'Geschützt, als Lehrkraft geöffnet. Klicken: Passwort neu setzen.' : 'Mit Passwort geschützt. Klicken: Passwort ändern oder Schutz ausschalten.';
  $('#schutzChip').innerHTML = `${symbolHtml('schloss', 13)}<span>${z.schutzWartet ? 'Passwort nötig' : 'geschützt'}</span>`;
  ($('#mSchutz') as HTMLButtonElement).disabled = !p;
  $('#mSchutz').lastChild!.textContent = z.schutz ? 'Passwortschutz ändern …' : 'Mit Passwort schützen …';
  $('#ungespeichert').hidden = !p || !z.geaendert || (ordnerModus() && z.verbunden);
  const kannSpeichern = !!p;
  ($('#kSpeichern') as HTMLButtonElement).disabled = !kannSpeichern;
  ($('#mSpeichern') as HTMLButtonElement).disabled = !kannSpeichern;
  ($('#mSpeichernUnter') as HTMLButtonElement).disabled = !kannSpeichern;
  ($('#mPdf') as HTMLButtonElement).disabled = !p;
  // grau mit Grund; ist die Abgabe nur gesperrt, erklärt ein Klick, was noch fehlt
  const abgabe = $<HTMLButtonElement>('#mAbgabe'); const grund = p ? abgabeGesperrt(p, z.befunde, abgabeSperreAn()) : 'Öffne zuerst ein Projekt.';
  abgabe.disabled = !p; abgabe.title = grund ?? 'Projekt mit Dokumentation als Paket in den Tauschordner abgeben';
  abgabe.setAttribute('aria-disabled', String(!!grund));
  ($('#mPraes') as HTMLButtonElement).disabled = !p;
  ($('#kRueck') as HTMLButtonElement).disabled = !p || !verlauf.kannRueck();
  ($('#kVor') as HTMLButtonElement).disabled = !p || !verlauf.kannVor();
  document.title = p ? `${z.geaendert ? '● ' : ''}${p.name} – ProjektWerk` : 'ProjektWerk';
}

/* ───────── Schrittleiste ───────── */
function schrittleisteAufbauen() {
  const nav = $('#schrittleiste');
  nav.innerHTML = '';
  let phase = ''; let gruppe: HTMLElement = nav;
  for (const s of SCHRITTE) {
    // Jede Phase ist ein eigener Kasten mit kleiner Überschrift (Start, Sprints, Abschluss); die Dokumentation ohne Überschrift
    if (s.phase !== phase) {
      phase = s.phase;
      gruppe = document.createElement('div');
      gruppe.className = 'phase'; gruppe.dataset.phase = s.phase;
      const kopf = document.createElement('div');
      kopf.className = 'phasekopf'; kopf.setAttribute('aria-hidden', 'true');
      gruppe.appendChild(kopf);
      nav.appendChild(gruppe);
    }
    const b = document.createElement('button');
    b.className = 'schritt'; b.dataset.schritt = s.id; b.title = `${s.titel} (Alt+${s.nr})`;
    b.innerHTML = `<span class="schrittnr" aria-hidden="true">${s.nr}</span>${symbolHtml(s.id as SymbolName, 20)}<span class="schrittname">${trennbar(s.name)}</span>`;
    b.setAttribute('aria-label', `${s.nr} ${s.name}`);
    b.onclick = () => schrittWaehlen(s.id, true);
    gruppe.appendChild(b);
  }
  nav.appendChild(document.createElement('hr'));
  const vorlage = document.createElement('button');
  vorlage.className = 'schritt'; vorlage.id = 'lVorlage';
  vorlage.innerHTML = `${symbolHtml('vorlage', 20)}<span class="schrittname">Vorlage</span>`;
  vorlage.onclick = () => { z.vf = { ...z.vf, offen: !z.vf.offen, zu: false }; vfMerken(); vfZeichnen(); };
  nav.appendChild(vorlage);
  const hilfe = document.createElement('button');
  hilfe.className = 'schritt'; hilfe.id = 'lHilfe'; hilfe.title = 'Hilfe zum Nachschlagen (F1)';
  hilfe.innerHTML = `${symbolHtml('hilfe', 20)}<span class="schrittname">Hilfe</span>`;
  hilfe.onclick = () => hilfeUmschalten();
  nav.appendChild(hilfe);
}

/** Kennungen gelesener Rückmeldungen der Lehrkraft (an diesem PC) */
function gelesen(): Set<string> { try { const a = JSON.parse(lsLesen(SPEICHER.gelesen) || '[]'); return new Set(Array.isArray(a) ? a.filter((x: unknown) => typeof x === 'string') : []); } catch { return new Set(); } }
const ungelesen = (): number => { const g = gelesen(); return z.projekt?.rueckmeldungen.filter(r => !g.has(r.id)).length ?? 0; };

/** Schrittnamen mit festen Trennstellen (weiches Trennzeichen): Die Windows-Webansicht trennt Deutsch nicht selbst
 * und bricht sonst mitten im Wort um („Anforderun|gen“). */
const TRENNUNG: Record<string, string> = { Anforderungen: 'Anfor\u00adde\u00adrungen', Lösungsideen: 'Lösungs\u00adideen', Dokumentation: 'Doku\u00admen\u00adtation', Umsetzung: 'Um\u00adsetzung', Versuchsplan: 'Versuchs\u00adplan', Durchführung: 'Durch\u00adführung', Auswerten: 'Aus\u00adwerten' };
const trennbar = (name: string) => esc(TRENNUNG[name] ?? name);

function schrittleisteZeichnen() {
  const rm = ungelesen();
  document.querySelectorAll<HTMLElement>('#schrittleiste [data-phase]').forEach(el => {
    const ph = el.dataset.phase as Phase; const name = phaseName(ph, vorgehen());
    const kopf = el.querySelector('.phasekopf'); if (kopf) kopf.textContent = name ?? '';
    el.classList.toggle('ohne-kopf', !name);
    el.hidden = !SCHRITTE.some(x => x.phase === ph && schrittSichtbar(x.id, vorgehen()));
  });
  document.querySelectorAll<HTMLButtonElement>('#schrittleiste [data-schritt]').forEach(b => {
    const id = b.dataset.schritt as Schritt;
    b.hidden = !schrittSichtbar(id, vorgehen());
    b.setAttribute('aria-current', id === z.schritt ? 'step' : 'false');
    b.setAttribute('aria-pressed', String(id === z.schritt));
    const neu = z.neu.has(id) && id !== z.schritt;
    const rueck = id === 'auftrag' && rm > 0;
    b.classList.toggle('neu', neu || rueck);
    const si = schrittIm(id, vorgehen());
    const nameEl = b.querySelector('.schrittname'); if (nameEl && nameEl.textContent !== si.name) nameEl.innerHTML = trennbar(si.name);
    const nrEl = b.querySelector('.schrittnr'); if (nrEl) nrEl.textContent = String(si.nr);
    b.setAttribute('aria-label', `${si.nr} ${si.name}`);
    b.title = `${si.titel} (Alt+${si.nr})${rueck ? ` · ${rm === 1 ? 'Neue Rückmeldung' : `${rm} neue Rückmeldungen`} eurer Lehrkraft` : neu ? ' · Neues von anderen im Team' : ''}`;
  });
  $('#lHilfe').setAttribute('aria-pressed', String(z.hilfe));
  const lv = $('#lVorlage') as HTMLButtonElement; const mitVorlage = !!z.projekt?.vorlage;
  lv.disabled = !mitVorlage; lv.setAttribute('aria-pressed', String(mitVorlage && z.vf.offen));
  lv.title = mitVorlage ? 'Vorlagenfenster: Auftrag, „Fertig, wenn …“ und Meilensteine' : 'Vorlagenfenster: nur bei Projekten aus einer Vorlage der Lehrkraft';
}

/* ───────── Vorlagenfenster (Konzept 5.8) ───────── */
const vfMerken = () => lsSchreiben(SPEICHER.vorlagenfenster, JSON.stringify(z.vf));
function vfZeichnen() {
  const el = $('#vorlagenfenster'); const p = z.projekt;
  // offen und aufgeklappt: rechts Platz auf der Fläche, damit das Fenster nichts verdeckt
  el.parentElement?.classList.toggle('vf-platz', !!p?.vorlage && z.vf.offen && !z.vf.zu && !z.vf.lage);
  if (!p?.vorlage || !z.vf.offen) { el.hidden = true; el.innerHTML = ''; lageAnwenden(el, null); schrittleisteZeichnen(); return; }
  vorlagenfensterZeichnen(el, p, heute(), z.vf.zu, lehr().modus !== 'pruefen', {
    einklappen: () => { z.vf.zu = !z.vf.zu; vfMerken(); vfZeichnen(); },
    schliessen: () => { z.vf.offen = false; vfMerken(); vfZeichnen(); },
    freigeben: id => void meilensteinFreigeben(id, true),
    zuruecknehmen: id => void meilensteinFreigeben(id, false),
    springen: id => {
      const t = z.projekt?.termine.find(x => x.id === id); if (!t) return;
      schrittWaehlen(t.art === 'abgabe' ? 'doku' : schrittZurPruefung(z.projekt!, t.pruefung));
    },
    verschieben: lage => { z.vf.lage = lage; vfMerken(); vfZeichnen(); },
  }, !!z.vf.lage);
  lageAnwenden(el, z.vf.lage ?? null);
  schrittleisteZeichnen();
}

/** Ist die Bedingung des Meilensteins noch nicht erfüllt, vor der Freigabe nachfragen; true = freigeben */
async function trotzdemFreigeben(p: Projekt, t: Termin): Promise<boolean> {
  if (meilensteinStand(p, t, heute()).erreicht !== false) return true;
  return frage('Noch nicht erreicht', `„${t.titel}“ ist noch nicht erreicht. Die Bedingung dafür ist: ${PRUEFUNG_NAME[t.pruefung as MeilensteinPruefung] ?? 'Abgabe'}. Trotzdem freigeben?`, 'Trotzdem freigeben');
}

/** Meilenstein freigeben oder die Freigabe zurücknehmen: nur mit der PIN der Lehrkraft */
async function meilensteinFreigeben(id: string, frei: boolean): Promise<void> {
  const t = z.projekt?.termine.find(x => x.id === id); if (!t) return;
  // Hier sitzen die Teams: Eine PIN lässt sich an dieser Stelle nicht neu festlegen, sonst gäbe sich das Team selbst frei
  if (!(await pinFragen(z.lehr, pin(), frei ? `Meilenstein „${t.titel}“ freigeben.` : `Freigabe von „${t.titel}“ zurücknehmen.`, null))) return;
  if (frei && !(await trotzdemFreigeben(z.projekt!, t))) return;
  aendern(frei ? `Meilenstein freigegeben: ${t.titel}` : `Freigabe zurückgenommen: ${t.titel}`, q => {
    const x = q.termine.find(y => y.id === id); if (!x) return;
    if (frei) x.freigegeben = { von: z.person || 'Lehrkraft', am: jetzt() }; else delete x.freigegeben;
  });
  meldung(frei ? `„${t.titel}“ ist freigegeben.` : 'Die Freigabe ist zurückgenommen.');
}

/** Schritt wählen; ein Klick auf den aktiven Schritt klappt die rechte Leiste auf und zu (wie MaßWerk) */
function schrittWaehlen(s: Schritt, perKlick = false) {
  if (perKlick && s === z.schritt) { leisteUmschalten(); return; }
  befehle.alleBeenden();
  if (s !== z.schritt) z.auswahl = null;
  z.schritt = s; z.hilfe = false; z.neu.delete(s);
  const r = reiterImSchritt(s, { hilfe: false });
  const st = zustandBeimBetreten(z.merk, s, r, { breit: window.innerWidth >= BREIT_AB });
  z.leisteOffen = st.offen; z.reiter = st.reiter;
  allesZeichnen();
  $('#arbeitsflaeche').scrollTop = 0;
}

/* ───────── Fläche: Kopf, Werkzeuge, Optionen, Inhalt ───────── */
const AKTIONEN: Partial<Record<WerkzeugId, () => void>> = {
  person: () => personHinzufuegen(kontext),
  termin: () => terminHinzufuegen(kontext),
  anforderung: () => anforderungNeu(kontext),
  sortieren: () => anforderungenSortieren(kontext),
  funktion: () => funktionNeu(kontext),
  variante: () => varianteNeu(kontext),
  kriterium: () => kriteriumNeu(kontext),
  wunsch: () => kriterienAusWunsch(kontext),
  backlog: () => { if (z.schritt === 'anforderungen') z.teile.anforderungen = 'liste'; inDenBacklog(kontext); },
  eintrag: () => { if (z.schritt === 'planen') z.teile.planen = 'backlog'; backlogNeu(kontext); },
  karte: () => karteNeu(kontext),
  versuch: () => karteNeu(kontext, '', 'nawi'),
  standup: () => void standupDialog(kontext),
  foto: () => {
    const id = z.auswahl && z.projekt?.karten.some(c => c.id === z.auswahl) ? z.auswahl : null;
    if (id) void fotoAnKarte(kontext, id); else void stundenabschlussDialog(kontext);
  },
  anhang: () => {
    const id = z.auswahl && z.projekt?.karten.some(c => c.id === z.auswahl) ? z.auswahl : null;
    if (!id) { meldung('Wähle zuerst ein Arbeitspaket, an das die Datei soll.'); return; }
    void werkdateiAn(kontext, `Arbeitspaket ${nummer(id)}`, q => q.karten.find(c => c.id === id)!);
  },
  test: () => testEintragen(kontext),
  quelle: () => quelleNeu(kontext),
  aufbau: () => void aufbauFoto(kontext),
  messreihe: () => zurMessreihe(kontext),
  review: () => kontext.springen('sprintende', 'review'),
  retro: () => kontext.springen('sprintende', 'retro'),
  kapitel: () => { kontext.teilWaehlen('vorschau'); kontext.eigenschaftenZeigen(); },
  deckblatt: () => kontext.teilWaehlen('ergaenzen'),
  plan: () => { z.teile.doku = 'ergaenzen'; void planDazu(kontext); },
  reflexion: () => kontext.springen('pruefen', 'reflexion'),
  pdf: () => void pdfSpeichern(),
  praesentation: () => void praesentation(),
};

function flaecheZeichnen() {
  const info = schrittIm(z.schritt, vorgehen()); const p = z.projekt;
  $('#schrittTitel').textContent = `${info.nr} ${info.name}`;

  // genau eine Petrol-Hauptaktion je Ansicht: ohne Projekt „Neues Projekt“ in der Fläche, sonst die des Schritts
  $('#kAbschluss').hidden = !p || z.schritt !== 'umsetzung';
  const haupt = $('#hauptaktion'); haupt.innerHTML = '';
  const teilP = z.teile.pruefen;
  const hauptaktion = z.schritt === 'pruefen' ? (teilP === 'praesentation' ? 'Präsentation vorbereiten …' : p?.vorgehen === 'forschen' || teilP === 'reflexion' ? null : info.hauptaktion)
    : z.schritt === 'sprintende' && p && !laufenderSprint(p) ? 'Nächsten Sprint planen'
    : info.hauptaktion ?? (p?.vorgehen === 'forschen' && z.schritt === 'anforderungen' && z.teile.anforderungen === 'backlog' ? 'Neuer Eintrag' : null);
  if (p && hauptaktion) {
    const b = document.createElement('button');
    b.className = 'knopf primaer'; b.textContent = hauptaktion;
    const backlogHier = (z.schritt === 'anforderungen' && z.teile.anforderungen === 'backlog' && p.vorgehen !== 'vdi') || (z.schritt === 'planen' && z.teile.planen === 'backlog');
    const gesperrt = (grund: string) => { b.title = grund; b.setAttribute('aria-disabled', 'true'); b.classList.add('gesperrt'); };
    if (backlogHier) { b.textContent = 'Neuer Eintrag'; b.title = `Neuer Eintrag im ${begriff('backlog', p.stufe)}`; b.onclick = () => backlogNeu(kontext); }
    else if (z.schritt === 'anforderungen') { b.title = 'Neue Anforderung (A)'; b.onclick = () => anforderungNeu(kontext); }
    else if (z.schritt === 'planen') {
      const l = laufenderSprint(p);
      if (l) gesperrt(`Es läuft noch ${sprintName(l)}. Schließt ihn unter Sprint-Ende ab, dann plant ihr den nächsten.`);
      else b.title = 'Ziel festlegen und Arbeitspakete aus dem Backlog holen';
      b.onclick = () => { if (l) meldung(`Es läuft noch ${sprintName(l)}. Schließt ihn unter Sprint-Ende ab.`); else void sprintStartenDialog(kontext); };
    }
    else if (z.schritt === 'umsetzung') { b.title = 'Neues Arbeitspaket (N)'; b.onclick = () => karteNeu(kontext); }
    else if (z.schritt === 'sprintende') {
      if (laufenderSprint(p)) { b.title = 'Sprint beenden: Unfertiges wandert in den nächsten Sprint, danach Vorführen und Rückblick'; b.onclick = () => void sprintAbschliessenDialog(kontext); }
      else { b.title = 'Zum Planen des nächsten Sprints'; b.onclick = () => kontext.springen('planen', 'sprint', null); }
    }
    else if (z.schritt === 'pruefen' && teilP === 'praesentation') { b.title = 'Folien wählen, Notizen schreiben, Vortrag starten (F5)'; b.onclick = () => void praesentation(); }
    else if (z.schritt === 'pruefen') { b.title = 'Zum nächsten Test ohne Ergebnis (T)'; b.onclick = () => testEintragen(kontext); }
    else if (z.schritt === 'loesung') {
      const ok = loesungFestlegbar(p);
      if (p.loesung.gewaehlt) b.textContent = 'Lösung ändern …';
      b.disabled = !ok.ok; b.title = ok.ok ? 'Variante festlegen und die Wahl begründen' : ok.grund;
      b.onclick = () => void loesungFestlegenDialog();
    } else if (z.schritt === 'doku') {
      // mit Vorlage der Lehrkraft geht es um die Abgabe, sonst um das PDF
      const grund = p.vorlage ? abgabeGesperrt(p, z.befunde, abgabeSperreAn()) : pdfGesperrt(p, z.befunde, abgabeSperreAn());
      b.textContent = p.vorlage ? (p.doku.abgegeben ? 'Erneut abgeben …' : 'Abgeben …') : 'PDF speichern …';
      b.title = grund ?? (p.vorlage ? 'Projekt mit Dokumentation als Paket in den Tauschordner abgeben' : 'Dokumentation als PDF speichern');
      if (grund) b.setAttribute('aria-disabled', 'true');
      b.classList.toggle('gesperrt', !!grund);
      b.onclick = () => void (p.vorlage ? abgeben() : pdfSpeichern());
    }
    haupt.appendChild(b);
  }

  const wz = $('#werkzeuge'); wz.innerHTML = '';
  for (const w of werkzeugeImSchritt(z.schritt, stufe(), vorgehen())) {
    const b = document.createElement('button');
    const fn = AKTIONEN[w.id];
    const gesperrt = (w.id === 'kriterium' || w.id === 'wunsch') && !!(p?.loesung.gewichteGesperrt || p?.loesung.kriterienGesperrt);
    b.className = 'symbolknopf'; b.disabled = !fn || !!w.spaeter || gesperrt;
    b.title = `${w.name}${w.taste ? ' (' + w.taste + ')' : ''}${w.spaeter ? `: kommt mit ${w.spaeter} des Projektplans` : gesperrt ? ': Kriterien kommen aus der Vorlage' : ''}`;
    b.setAttribute('aria-label', w.name);
    b.appendChild(symbol(w.symbol, 17));
    if (fn && !b.disabled) b.onclick = fn;
    wz.appendChild(b);
  }
  wz.hidden = !p;

  optionenZeichnen();

  const fl = $('#arbeitsflaeche');
  fl.classList.toggle('mit-blatt', !!p);
  if (!p) {
    fl.onchange = null; fl.onclick = null;
    fl.innerHTML = `<div class="leer"><p class="leer-titel">Noch kein Projekt geöffnet</p><p class="leer-text">Lege ein <span class="schluessel">neues Projekt</span> an oder öffne euer Team-Projekt über <span class="schluessel">Datei</span>.</p><button class="knopf primaer" id="leerNeu">${symbolHtml('plus')}Neues Projekt</button></div>`;
    $('#leerNeu').onclick = () => void neuesProjektDialog();
    return;
  }
  switch (z.schritt) {
    case 'auftrag': auftragZeichnen(fl, kontext); break;
    case 'anforderungen': if (p.vorgehen === 'forschen') frageZeichnen(fl, kontext); else anforderungenZeichnen(fl, kontext); break;
    case 'loesung': if (p.vorgehen === 'forschen') planZeichnen(fl, kontext); else loesungZeichnen(fl, kontext); break;
    case 'planen': planenZeichnen(fl, kontext); break;
    case 'umsetzung': umsetzungZeichnen(fl, kontext); break;
    case 'sprintende': sprintendeZeichnen(fl, kontext); break;
    case 'pruefen': pruefenZeichnen(fl, kontext); break;
    case 'doku': dokuZeichnen(fl, kontext); break;
  }
  if (p.vorgehen === 'forschen') forschungskreisEinsetzen(fl, kontext, z.schritt);
}

/** Optionsleiste: was jetzt geht, in einem Satz */
function optionenZeichnen() {
  const opt = $('#optionen'); const p = z.projekt;
  opt.hidden = !p; if (!p) return;
  let text = '';
  const forschen = p.vorgehen === 'forschen';
  if (forschen && z.schritt === 'anforderungen' && z.teile.anforderungen !== 'backlog') text = 'Erst die Frage, dann die Hypothese mit Begründung. Was ihr dafür lest, kommt unten zu den Quellen.';
  else if (forschen && z.schritt === 'loesung') text = 'Plant so genau, dass eine andere Gruppe euren Versuch nachmachen kann. Aus den Stufen entsteht die Messreihe.';
  else if (forschen && z.schritt === 'pruefen' && z.teile.pruefen === 'auswerten') text = 'Tragt jeden Messwert in die Tabelle ein. Kennwerte und Diagramm rechnet ProjektWerk mit.';
  else switch (z.schritt) {
    case 'auftrag': text = 'Tippt in ein Feld, um es zu ändern. Was ihr eintragt, zählt beim Verlassen des Feldes. Speichern mit Strg+S.'; break;
    case 'anforderungen': text = z.teile.anforderungen === 'backlog' && p.vorgehen !== 'vdi' ? 'Oben steht das Wichtigste: Mit den Pfeilen sortiert ihr. Das Board-Symbol legt einen Eintrag als Arbeitspaket aufs Board.' : z.auswahl ? 'Anforderung ausgewählt: Quelle, Verschieben und Löschen stehen rechts unter Eigenschaften.' : 'Neue Anforderung mit A. Eine Zeile anklicken zeigt rechts ihre Eigenschaften.'; break;
    case 'loesung': {
      const ok = loesungFestlegbar(p);
      text = z.teile.loesung === 'funktionen' ? 'Neue Funktion mit F. Die Reihenfolge ist auch die der Zeilen im morphologischen Kasten.'
        : z.teile.loesung === 'kasten' ? (z.variante ? 'Je Zeile mit dem Haken eine Idee für die gewählte Variante wählen. Esc beendet die Auswahl.' : 'Neue Variante mit V. Eine Variante anklicken, um ihre Ideen zu wählen.')
        : (p.loesung.gewaehlt ? 'Die Lösung ist festgelegt. Ihr könnt sie mit „Lösung ändern …“ neu festlegen.' : ok.ok ? 'Fertig bewertet? Dann legt oben eure Lösung fest.' : `Lösung festlegen geht, sobald gilt: ${ok.grund}`);
      break;
    }
    case 'planen': text = z.teile.planen === 'backlog' ? 'Oben steht das Wichtigste: Mit den Pfeilen sortiert ihr. Das Board-Symbol legt einen Eintrag als Arbeitspaket aufs Board.'
      : laufenderSprint(p) ? 'Ein Sprint läuft. Gearbeitet wird in der Durchführung, abgeschlossen unter Sprint-Ende.'
      : !p.sprints.length ? 'Euer erster Sprint: Mit „Sprint starten …“ legt ihr Ziel und Zeitraum fest und holt Arbeit aufs Board.'
      : 'Erst zurückschauen, dann neue Arbeit aussuchen. Mit „Sprint starten …“ legt ihr Ziel und Zeitraum fest.'; break;
    case 'sprintende': text = laufenderSprint(p) ? 'Ist die Zeit um, schließt ihr den Sprint oben ab. Danach haltet ihr Vorführen und Rückblick fest.'
      : 'Oben wählt ihr den Sprint. Was ihr ändern wollt, wird mit dem Board-Symbol ein Arbeitspaket.'; break;
    case 'umsetzung': text = z.teile.umsetzung === 'tagebuch' ? 'Das Tagebuch füllt sich mit Stand-up und Stundenabschluss. Es wird Teil eurer Dokumentation.'
      : z.auswahl ? 'Arbeitspaket ausgewählt: Details rechts unter Eigenschaften. Umschalt+Pfeile verschieben es, Esc hebt die Auswahl auf.'
      : 'Neues Arbeitspaket mit N. Karten ziehen (Finger: kurz halten) oder anwählen und mit Umschalt+Pfeilen verschieben.'; break;
    case 'pruefen': text = z.teile.pruefen === 'testplan' ? 'Neuer Test mit T. Eine Zeile anklicken zeigt rechts Datum, Belege und Messreihe.'
      : z.teile.pruefen === 'produkt' ? 'Bewertet das fertige Produkt. Optimierungsansätze können Arbeitspakete werden.'
      : z.teile.pruefen === 'praesentation' ? 'Die Folien entstehen aus eurem Projekt. Mit F5 startet ihr den Vortrag sofort.'
      : 'Jede und jeder schreibt die eigene Reflexion. Nur die Person selbst kann sie ändern.'; break;
    case 'doku': {
      const t = z.teile.doku;
      const grund = p.vorlage ? abgabeGesperrt(p, z.befunde, abgabeSperreAn()) : pdfGesperrt(p, z.befunde, abgabeSperreAn());
      text = t === 'ergaenzen' ? 'Was nicht schon in den Schritten steht: Deckblatt, Stückliste, Zeichnungen, Programmcode, Bedienungsanleitung.'
        : grund ? `Noch nicht fertig: ${grund}` : 'So sieht euer PDF aus. Welche Kapitel hineinkommen, wählt ihr rechts unter Eigenschaften.';
      break;
    }
  }
  const h = heftHinweis(p, z.schritt);
  opt.innerHTML = `<span class="ohinweis">${esc(text)}</span>${h ? `<span class="heftchip" title="${esc(h.titel)}">${symbolHtml('heft', 13)}<span>${esc(h.text)}</span></span>` : ''}`;
}

/** Verweis ins Arbeitsheft für diesen Schritt (Vorlage der Lehrkraft); im Prüfungsmodus keiner */
function heftHinweis(p: Projekt, schritt: Schritt): { text: string; titel: string } | null {
  if (lehr().modus === 'pruefen') return null;
  const h = p.vorlage?.heft; const titel = h?.titel || 'Arbeitsheft';
  if (schritt === 'umsetzung') { // genauer als der Schritt: die Seiten des Sprints bzw. der Phase, die gerade dran ist
    if (mitSprints(p.vorgehen)) {
      const s = p.sprints.find(x => x.id === kontext.sprintAnsicht()) ?? laufenderSprint(p); const seiten = s ? sprintHeft(p, s) : '';
      if (s && seiten) return z.teile.umsetzung === 'tagebuch' ? { text: `${titel}, ${sprintName(s)}: ${seiten}`, titel: `${sprintName(s)} im ${titel}: ${seiten}` } : null; // am Board steht der Hinweis neben dem Sprint
    } else {
      const { phase, heft } = phasenHeft(p, heute());
      if (heft) return { text: `${titel}, ${phase}: ${heft}`, titel: `Phase ${phase} im ${titel}: ${heft}` };
    }
  }
  const t = h?.schritte[schritt]; if (!h || !t) return null;
  return { text: `${h.titel || 'Arbeitsheft'}: ${t}`, titel: `Im ${h.titel || 'Arbeitsheft'} geht es hier weiter: ${t}` };
}

/* ───────── Rechte Leiste mit Reitern ───────── */
const REITER_SYMBOL: Record<ReiterId, SymbolName> = { auswahl: 'auswahl', verlauf: 'verlauf', check: 'check', hilfe: 'hilfe' };

function leisteZeichnen() {
  const leiste = $('#seitenleiste');
  leiste.classList.toggle('zu', !z.leisteOffen);
  const reiter = reiterImSchritt(z.schritt, { hilfe: z.hilfe });
  if (!z.reiter || !reiter.includes(z.reiter)) z.reiter = reiter[0];

  const bar = $('#reiterleiste'); bar.innerHTML = '';
  for (const r of reiter) {
    const b = document.createElement('button');
    b.className = 'reiter' + (r === z.reiter ? ' aktiv' : '');
    b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(r === z.reiter));
    b.tabIndex = r === z.reiter ? 0 : -1;
    b.title = REITER_TITEL[r]; b.dataset.reiter = r;
    const zahl = r === 'check' && z.befunde.length ? `<i class="zaehler ${ampel(z.befunde)}">${z.befunde.length}</i>` : '';
    b.innerHTML = `${symbolHtml(REITER_SYMBOL[r], 15)}<span>${esc(REITER_NAME[r])}</span>${zahl}`;
    b.onclick = () => reiterWaehlen(r);
    bar.appendChild(b);
  }
  const zu = document.createElement('button');
  zu.className = 'symbolknopf einklappen'; zu.title = 'Leiste einklappen'; zu.setAttribute('aria-label', 'Leiste einklappen');
  zu.appendChild(symbol('einklappen', 15)); zu.onclick = () => leisteUmschalten();
  bar.appendChild(zu);
  bar.onkeydown = e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = reiter.indexOf(z.reiter!), n = reiter[(i + (e.key === 'ArrowRight' ? 1 : reiter.length - 1)) % reiter.length];
    reiterWaehlen(n); bar.querySelector<HTMLElement>(`[data-reiter="${n}"]`)?.focus();
  };

  const inhalt = $('#seiteninhalt');
  inhalt.onchange = null; inhalt.onclick = null;
  reiterInhalt(z.reiter!, inhalt);

  const st = $('#streifen'); st.innerHTML = '';
  const auf = document.createElement('button');
  auf.className = 'symbolknopf'; auf.title = 'Leiste aufklappen'; auf.setAttribute('aria-label', 'Leiste aufklappen');
  auf.appendChild(symbol('ausklappen', 15)); auf.onclick = () => leisteUmschalten();
  st.appendChild(auf);
  for (const r of reiter) {
    const b = document.createElement('button');
    b.className = 'symbolknopf'; b.title = REITER_NAME[r]; b.setAttribute('aria-label', REITER_NAME[r]);
    b.appendChild(symbol(REITER_SYMBOL[r], 15));
    b.onclick = () => { z.leisteOffen = true; reiterWaehlen(r); };
    st.appendChild(b);
  }
}

function reiterInhalt(r: ReiterId, ziel: HTMLElement) {
  const p = z.projekt;
  switch (r) {
    case 'auswahl':
      if (!p) { ziel.innerHTML = '<div class="leer klein"><p class="leer-titel">Kein Projekt</p></div>'; return; }
      if (z.schritt === 'anforderungen' && z.auswahl && anforderungEigenschaften(ziel, kontext, z.auswahl)) return;
      if (z.schritt === 'loesung' && z.teile.loesung === 'kasten' && z.variante && varianteEigenschaften(ziel, kontext, z.variante)) return;
      if (z.schritt === 'umsetzung' && z.auswahl && karteEigenschaften(ziel, kontext, z.auswahl)) return;
      if (z.schritt === 'pruefen' && z.teile.pruefen === 'testplan' && z.auswahl && testEigenschaften(ziel, kontext, z.auswahl)) return;
      if (z.schritt === 'doku') { dokuEigenschaften(ziel, kontext); return; }
      projektEigenschaften(ziel, p);
      return;
    case 'verlauf': verlaufZeichnen(ziel); return;
    case 'check': checkZeichnen(ziel); return;
    case 'hilfe': ziel.innerHTML = hilfeInhalt(); return;
  }
}

/** Eigenschaften des Projekts, wenn nichts ausgewählt ist: Name, Stufe, Vorgehen */
function projektEigenschaften(ziel: HTMLElement, p: Projekt) {
  const f = new Formular();
  ziel.innerHTML = `<div class="eigenschaften">
    <p class="eig-kopf"><b>Projekt</b></p>
    <label class="feld"><span>Name</span>${f.inp('pe-name', p.name, v => {
      const r = neuesProjekt({ name: v, stufe: p.stufe, vorgehen: p.vorgehen });
      if (!r.ok) { meldung(r.fehler); neuZeichnen(); return; }
      if (r.projekt.name !== p.name) aendern('Projekt umbenannt', q => { q.name = r.projekt.name; });
    }, { max: NAME_MAX })}</label>
    <label class="feld"><span>Stufe</span>${f.sel('pe-stufe', p.stufe, STUFEN.map(s => [s.id, `${s.name} (${s.klassen})`] as const), v => aendern('Stufe geändert', q => { q.stufe = v as Stufe; }))}</label>
    <label class="feld"><span>Vorgehen</span>${f.sel('pe-vorgehen', p.vorgehen, VORGEHEN.map(v => [v.id, v.name] as const), v => {
      aendern('Vorgehen geändert', q => { q.vorgehen = v as Vorgehen; });
      z.schritt = schrittNachWechsel(z.schritt, v as Vorgehen);
    })}</label>
    <p class="erklaerung">Ein Wechsel von Stufe oder Vorgehen verliert keine Daten. Was im neuen Vorgehen nicht vorkommt, ist nur ausgeblendet.</p>
    <p class="leer-text klein">Wählt auf der Fläche eine Anforderung, Variante, ein Arbeitspaket oder einen Test aus, dann stehen hier die Eigenschaften.</p>
  </div>`;
  f.anbinden(ziel);
}

function verlaufZeichnen(ziel: HTMLElement) {
  const gesp = z.ort ? `Gespeichert in <b>${esc(speicher.ortName(z.ort))}</b>${z.gespeichertUm ? ` um ${esc(z.gespeichertUm)}` : ''}.` : 'Noch nicht gespeichert.';
  const knoepfe = `<p class="zeilenknoepfe"><button class="knopf" id="vRueck"${verlauf.kannRueck() ? '' : ' disabled'}>${symbolHtml('rueck', 15)}Rückgängig</button><button class="knopf" id="vVor"${verlauf.kannVor() ? '' : ' disabled'}>${symbolHtml('vor', 15)}Wiederholen</button></p>`;
  let liste: string;
  if (ordnerModus()) {
    // Verlauf im Team: wer hat wann was geändert, nach Tagen
    const e = alleVerlauf().slice(0, 120); let tag = ''; const zeilen: string[] = [];
    for (const x of e) {
      const d = new Date(x.zeit); const t = isNaN(+d) ? '' : d.toLocaleDateString('de-DE', { weekday: 'long', day: '2-digit', month: '2-digit' });
      if (t !== tag) { tag = t; zeilen.push(`<li class="tag">${esc(t)}</li>`); }
      const wer = x.wer === z.person ? 'du' : nameZuKonto(z.projekt, x.wer);
      zeilen.push(`<li><span class="mono">${uhrzeit(x.zeit)}</span><span><b>${esc(wer)}</b> ${esc(x.was)}</span></li>`);
    }
    liste = e.length ? `<p class="hkopf">Wer hat was geändert</p><ol class="verlaufsliste team">${zeilen.join('')}</ol>`
      : '<div class="leer klein"><p class="leer-titel">Noch keine Änderungen</p><p class="leer-text">Hier steht, wer im Team wann was geändert hat.</p></div>';
  } else {
    const e = verlauf.eintraege();
    liste = e.length ? `<p class="hkopf">In dieser Sitzung</p><ol class="verlaufsliste">${e.slice(0, 60).map(x => `<li><span class="mono">${uhrzeit(x.zeit)}</span><span>${esc(x.was)}</span></li>`).join('')}</ol>`
      : `<div class="leer klein"><p class="leer-titel">Noch keine Änderungen</p><p class="leer-text">Hier steht, was ihr geändert habt. Im Projektordner steht hier auch, wer im Team was geändert hat.</p></div>`;
  }
  ziel.innerHTML = `<div class="verlauf">
    <p class="leer-text">${gesp}${z.geaendert && !ordnerModus() ? ' Seitdem gibt es Änderungen.' : ''}</p>
    ${knoepfe}${liste}
  </div>`;
  ziel.querySelector<HTMLButtonElement>('#vRueck')!.onclick = rueckgaengig;
  ziel.querySelector<HTMLButtonElement>('#vVor')!.onclick = wiederholen;
}

function checkZeichnen(ziel: HTMLElement) {
  if (!z.projekt) { ziel.innerHTML = '<div class="leer klein"><p class="leer-titel">Kein Projekt</p><p class="leer-text">Der Projektcheck braucht ein Projekt.</p></div>'; return; }
  const b = z.befunde;
  if (!b.length) {
    ziel.innerHTML = '<div class="befund ok"><span class="befund-zeichen" aria-hidden="true">✓</span><div><p class="befund-titel">Alles erfüllt</p><p class="befund-text">Der Projektcheck findet nichts, was fehlt oder nicht passt.</p></div></div>';
    return;
  }
  // Fehler stehen immer oben und offen; die Hinweise liegen nach Schritt sortiert in Gruppen, der aktuelle Schritt ist aufgeklappt
  const fehler = b.filter(x => x.art === 'fehler'); const hinweise = b.filter(x => x.art !== 'fehler');
  const schritte = sichtbareSchritte(vorgehen()).map(s => s.id).filter(s => hinweise.some(x => x.schritt === s));
  const sortiert = [...fehler, ...schritte.flatMap(s => hinweise.filter(x => x.schritt === s))];
  const zeile = (x: Befund) => `<button class="befund ${x.art}" data-i="${sortiert.indexOf(x)}">
      <span class="befund-zeichen" aria-hidden="true">${x.art === 'fehler' ? '✕' : '!'}</span>
      <span><span class="befund-titel">${esc(x.titel)}</span><span class="befund-text">${esc(x.warum)}</span><span class="befund-ort">${schrittIm(x.schritt, vorgehen()).nr} ${esc(schrittIm(x.schritt, vorgehen()).name)}${x.teil ? ' · ' + esc(teilName(x.teil)) : ''}</span></span>
    </button>`;
  const offen = schritte.includes(z.schritt) ? z.schritt : fehler.length ? null : schritte[0];
  ziel.innerHTML = `${fehler.length ? `<div class="befunde">${fehler.map(zeile).join('')}</div>` : ''}${schritte.map(s => {
    const liste = hinweise.filter(x => x.schritt === s); const auf = z.checkAuf[s] ?? s === offen;
    return `<details class="befundgruppe" data-schrittgruppe="${s}"${auf ? ' open' : ''}><summary><span>${schrittIm(s, vorgehen()).nr} ${esc(schrittIm(s, vorgehen()).name)}</span><span class="zaehler gelb">${liste.length}</span></summary><div class="befunde">${liste.map(zeile).join('')}</div></details>`;
  }).join('')}`;
  ziel.querySelectorAll<HTMLDetailsElement>('[data-schrittgruppe]').forEach(g => { g.querySelector('summary')!.onclick = () => { z.checkAuf[g.dataset.schrittgruppe as Schritt] = !g.open; }; });
  ziel.onclick = e => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-i]'); if (!el) return;
    springen(sortiert[Number(el.dataset.i)]);
  };
}

function teilName(t: string): string {
  const p = z.projekt;
  const n: Record<string, string> = { liste: 'Anforderungsliste', backlog: p ? begriff('backlog', p.stufe) : 'Backlog', board: 'Board', tagebuch: 'Tagebuch', ...Object.fromEntries(DOKU_TEILE) };
  return n[t] ?? TEILE.find(x => x[0] === t)?.[1] ?? (p ? [...pruefenTeile(p), ...sprintendeTeile(p), ...PLANEN_TEILE(p)].find(x => x[0] === t)?.[1] : '') ?? t;
}

/** Klick auf einen Befund: Schritt, Teil und Stelle zeigen */
function springen(b: Befund) {
  const p = z.projekt;
  if (b.teil) z.teile[b.schritt] = b.teil;
  if (b.ziel?.startsWith('S-')) z.sprintAnsicht = b.ziel;
  const karte = b.ziel && p?.karten.find(c => c.id === b.ziel);
  if (karte && karte.sprint) z.sprintAnsicht = karte.sprint;
  if (b.schritt === 'umsetzung') z.teile.umsetzung = 'board';
  if (b.schritt !== z.schritt) schrittWaehlen(b.schritt); else allesZeichnen();
  if ((b.schritt === 'anforderungen' || karte || (b.schritt === 'pruefen' && b.teil === 'testplan')) && b.ziel) { z.auswahl = b.ziel; allesZeichnen(); }
  if (b.teil === 'kasten' && b.ziel?.startsWith('V-')) { z.variante = b.ziel; allesZeichnen(); }
  const fl = $('#arbeitsflaeche');
  const el = b.ziel ? fl.querySelector<HTMLElement>(`[data-ziel="${CSS.escape(b.ziel)}"]`) ?? fl.querySelector<HTMLElement>(`[data-k="sb-${CSS.escape(b.ziel)}"]`) : null;
  if (!el) return;
  el.scrollIntoView({ block: 'center' });
  const feld = el.matches('input,textarea,select,button') ? el : el.querySelector<HTMLElement>('input:not([readonly]),textarea:not([readonly]),select,button');
  feld?.focus({ preventScroll: true });
  el.classList.add('aufblitzen'); setTimeout(() => el.classList.remove('aufblitzen'), 1200);
}

function hilfeInhalt(): string {
  const schritte = SCHRITTE.filter(s => schrittSichtbar(s.id, vorgehen())).map(s => schrittIm(s.id, vorgehen()))
    .map(s => `<li><b>${s.nr} ${esc(s.name)}</b>: ${esc(s.titel.split(': ').slice(1).join(': '))}</li>`).join('');
  return `<div class="hilfe">
    <p class="hkopf">So ist ProjektWerk aufgebaut</p>
    <p>Die Leiste links führt euch durch das Projekt. Ein Klick auf den aktiven Schritt klappt diese Leiste auf und zu.</p>
    <ol class="hliste">${schritte}</ol>
    <p class="hkopf">Methoden</p>
    <p><b>Anforderungsliste:</b> Jede Anforderung ist eine Fest- (F) oder Wunschforderung (W), mit Wert und Prüfkriterium. Festforderungen müssen erfüllt sein, Wunschforderungen werden zu Bewertungskriterien.</p>
    <p><b>Morphologischer Kasten:</b> Zeilen sind die Funktionen, in jede Zeile kommen mehrere Ideen. Eine Variante nimmt aus jeder Zeile eine Idee.</p>
    <p><b>Board:</b> Jede Karte ist ein Arbeitspaket. Sie wandert von „Zu tun“ über „In Bearbeitung“ nach „Erledigt“. Ein Sprint ist ein Arbeitsabschnitt von etwa zwei Wochen mit einem Ziel.</p>
    <p><b>Testplan:</b> Jede Anforderung wird mit ihrem Prüfkriterium getestet. Ist-Wert und Beleg zeigen, dass sie erfüllt ist.</p>
    <p><b>Dokumentation:</b> Was ihr in den Schritten eintragt, ist schon eure Doku. Unter Dokumentation ergänzt ihr Deckblatt, Stückliste, Pläne und Bedienungsanleitung. Die Reflexion schreibt jede Person im Abschluss unter Prüfen. Die Vorschau zeigt genau das PDF.</p>
    <p><b>Bewertungsmatrix:</b> Kriterien mit Gewicht (zusammen 100 %), je Variante 0 bis 4 Punkte. Das Ergebnis zeigt, wie gut eine Variante insgesamt passt. Die Wahl begründet ihr.</p>
    <p class="hkopf">Tasten</p>
    <dl class="htasten">
      <dt><kbd>Alt</kbd> + <kbd>1</kbd> … <kbd>6</kbd></dt><dd>Schritt wählen</dd>
      <dt><kbd>Strg</kbd> + <kbd>S</kbd></dt><dd>speichern</dd>
      <dt><kbd>Strg</kbd> + <kbd>Umschalt</kbd> + <kbd>S</kbd></dt><dd>speichern unter: anderer Ort oder als Paket</dd>
      <dt><kbd>Strg</kbd> + <kbd>Z</kbd> / <kbd>Y</kbd></dt><dd>rückgängig / wiederholen</dd>
      <dt><kbd>Strg</kbd> + <kbd>O</kbd></dt><dd>Projekt öffnen</dd>
      <dt><kbd>Strg</kbd> + <kbd>N</kbd></dt><dd>neues Projekt</dd>
      <dt><kbd>A</kbd> · <kbd>F</kbd> · <kbd>V</kbd></dt><dd>neue Anforderung · Funktion · Variante (außerhalb von Feldern)</dd>
      <dt><kbd>N</kbd> · <kbd>T</kbd></dt><dd>neues Arbeitspaket · Test eintragen</dd>
      <dt><kbd>Umschalt</kbd> + <kbd>←</kbd> <kbd>→</kbd></dt><dd>Arbeitspaket in die Spalte daneben</dd>
      <dt><kbd>Umschalt</kbd> + <kbd>↑</kbd> <kbd>↓</kbd></dt><dd>Arbeitspaket in der Spalte nach oben oder unten</dd>
      <dt><kbd>Esc</kbd></dt><dd>bricht ab und schließt Menüs</dd>
      <dt><kbd>F1</kbd></dt><dd>Hilfe auf und zu</dd>
      <dt><kbd>F5</kbd></dt><dd>Präsentation vorbereiten und zeigen (mit <kbd>Umschalt</kbd> sofort starten); darin <kbd>→</kbd> <kbd>←</kbd> blättern, <kbd>N</kbd> Notizen, <kbd>B</kbd> schwarz, <kbd>Esc</kbd> beenden</dd>
    </dl>
  </div>`;
}

function reiterWaehlen(r: ReiterId) {
  z.reiter = r;
  if (r !== 'hilfe') { z.merk = zustandMerken(z.merk, z.schritt, { reiter: r }); lsSchreiben(SPEICHER.leiste, JSON.stringify(z.merk)); }
  leisteZeichnen();
}

function leisteUmschalten() {
  z.leisteOffen = !z.leisteOffen;
  z.merk = zustandMerken(z.merk, z.schritt, { offen: z.leisteOffen }); lsSchreiben(SPEICHER.leiste, JSON.stringify(z.merk));
  leisteZeichnen();
  if (z.schritt === 'loesung' && z.teile.loesung === 'kasten' && z.projekt) linienZeichnen($('#arbeitsflaeche'), z.projekt.loesung);
}

function hilfeUmschalten() {
  z.hilfe = !z.hilfe;
  if (z.hilfe) { z.leisteOffen = true; z.reiter = 'hilfe'; } else if (z.reiter === 'hilfe') z.reiter = null;
  schrittleisteZeichnen(); leisteZeichnen();
}

/* ───────── Statuszeile ───────── */
function statusZeichnen() {
  const p = z.projekt;
  const a = ampel(z.befunde);
  $('#stCheck').innerHTML = p
    ? `<span class="punkt ${a === 'rot' ? 'fehler' : a === 'gelb' ? 'hinweis' : 'ok'}" aria-hidden="true"></span>${esc(ampelText(z.befunde))}`
    : 'Kein Projekt';
  $('#stCheck').title = 'Öffnet den Projektcheck';
  const team = p && ordnerModus();
  const warten = z.offen.length || (z.geaendert ? 1 : 0);
  const ort = !p ? 'Kein Projektordner'
    : team && !z.verbunden ? `nicht verbunden${warten ? ` · ${warten} ${warten === 1 ? 'Änderung wartet' : 'Änderungen warten'}` : ''}`
    : team ? `${speicher.ortName(z.ort)} · ${z.speichert ? 'speichert …' : z.zaehler !== z.gespeichertBei ? 'gleich gespeichert' : 'gespeichert'}`
    : z.ort ? `${speicher.ortName(z.ort)}${z.geaendert ? ' · nicht gespeichert' : ''}` : 'Nur auf diesem PC, noch nicht gespeichert';
  $('#stOrt').innerHTML = `${symbolHtml(z.ort?.art === 'paket' ? 'paket' : 'ordner', 13)}<span>${esc(ort)}</span>`;
  $('#stOrt').classList.toggle('getrennt', !!team && !z.verbunden);
  $('#stOrt').title = team && !z.verbunden ? 'Das Laufwerk ist gerade nicht erreichbar. Du kannst weiterarbeiten: Deine Änderungen werden gespeichert, sobald es wieder da ist.'
    : z.ort && z.ort.art !== 'download' ? z.ort.pfad : '';
  const k = $<HTMLButtonElement>('#stKonflikt');
  k.hidden = !team || !z.konflikte.length;
  k.textContent = z.konflikte.length === 1 ? '1 Rückfrage' : `${z.konflikte.length} Rückfragen`;
  const wer = team ? werArbeitet(z.team, jetzt(), z.person).filter(x => x !== LEHRKRAFT).map(x => nameZuKonto(p, x)) : [];
  $('#stTeam').hidden = !wer.length;
  $('#stTeam').innerHTML = wer.length ? `${symbolHtml('team', 13)}<span>${esc(wer.length === 1 ? `${wer[0]} arbeitet mit` : `${wer.slice(0, -1).join(', ')} und ${wer[wer.length - 1]} arbeiten mit`)}</span>` : '';
  $('#stTeam').title = 'Hat in den letzten 10 Minuten im Projektordner etwas geändert';
  $('#stPerson').innerHTML = z.person ? `${symbolHtml('person', 13)}<span>${esc(z.person)}</span>` : '';
  $('#stPerson').title = z.person ? 'Windows-Anmeldename: steht bei deinen Änderungen' : '';
}

function allesZeichnen() {
  z.befunde = z.projekt ? befundeBuendeln(befundeFiltern(pruefen(z.projekt, heute()), [...lehr().pruefungenAus, ...(z.projekt.vorlage?.pruefungenAus ?? [])])) : [];
  if (z.projekt && z.sprintAnsicht && !z.projekt.sprints.some(s => s.id === z.sprintAnsicht)) z.sprintAnsicht = null;
  if (z.projekt && z.auswahl && z.schritt === 'umsetzung' && !z.projekt.karten.some(c => c.id === z.auswahl)) z.auswahl = null;
  if (z.projekt && z.variante && !z.projekt.loesung.varianten.some(v => v.id === z.variante)) z.variante = null;
  if (z.projekt && z.auswahl && z.schritt === 'anforderungen' && !z.projekt.anforderungen.some(a => a.id === z.auswahl)) z.auswahl = null;
  kopfZeichnen(); schrittleisteZeichnen(); flaecheZeichnen(); leisteZeichnen(); statusZeichnen(); vfZeichnen();
}

/* ───────── Projekt laden, speichern ───────── */

/** Projekt übernehmen (neu, geöffnet, wiederhergestellt) */
function projektSetzen(p: Projekt, ort: Ort | null, alt: Dateien, geaendert: boolean, platte: Dateien = {}, stand: Stand = {}, schutz: Schluessel | null = null, alsLehrkraft = false) {
  z.schutz = schutz; z.schutzLehrkraft = !!schutz && alsLehrkraft; z.schutzWartet = false; schutzZustand.klar.clear();
  z.projekt = p; z.ort = ort; z.alt = alt; z.geaendert = geaendert; z.gespeichertUm = '';
  z.platte = { ...platte }; z.stand = { ...stand }; z.team = verlaufLesen(platte); z.verbunden = true;
  z.konflikte = []; z.neu.clear(); z.offen = []; z.zaehler = geaendert ? 1 : 0; z.gespeichertBei = 0;
  z.auswahl = null; z.variante = null; z.teile = teileAnfang(); z.sprintAnsicht = null;
  verlauf.leeren();
  if (!geaendert) lsLoeschen(SPEICHER.notfall); else notfallPlanen();
  schrittWaehlen(schrittNachWechsel('auftrag', p.vorgehen));
}

/** Vor dem Verwerfen ungespeicherter Arbeit fragen (überall dieselbe Rückfrage); true = weiter */
async function ungespeichertOk(): Promise<boolean> {
  if (!z.projekt || !z.geaendert) return true;
  const w = await dialog({
    titel: 'Änderungen speichern?', abbruch: 'abbrechen', breite: 460,
    inhalt: `<p>„${esc(z.projekt.name)}“ hat Änderungen, die noch nicht gespeichert sind.</p>`,
    fokus: 'footer .primaer',
    knoepfe: [{ wert: 'abbrechen', text: 'Abbrechen' }, { wert: 'verwerfen', text: 'Nicht speichern', art: 'gefahr' }, { wert: 'speichern', text: 'Speichern', art: 'primaer' }],
  });
  if (w === 'speichern') return (await speichern()) && !z.konflikte.length;
  if (w === 'verwerfen') { clearTimeout(notfallTimer); lsLoeschen(SPEICHER.notfall); return true; }
  return false;
}

const jetzt = () => new Date().toISOString();

async function speichern(): Promise<boolean> {
  const p = z.projekt; if (!p) return false;
  if (ordnerModus()) return ordnerSpeichern(false);
  if (!z.ort || z.ort.art === 'download') {
    if (testModus()) return testordnerAnlegen();
    return isTauri() ? ordnerNeu() : paketHerunterladen();
  }
  try {
    const plan = schreibplan(p, z.alt, z.person, jetzt());
    if (z.ort.art === 'ordner') await projektLw().schreiben(z.ort.pfad, plan.schreiben, plan.loeschen, neueBilder());
    else { const v = await fuerPaket(plan.dateien, fotosImProjekt()); await speicher.paketSchreiben(z.ort.pfad, v.dateien, v.bilder); }
    const n = Object.keys(plan.schreiben).length + plan.loeschen.length;
    gespeichert(z.ort, plan.dateien, n ? `Gespeichert (${n} ${n === 1 ? 'Datei' : 'Dateien'} geändert).` : 'Gespeichert. Es war nichts zu ändern.');
    return true;
  } catch (e) {
    await speicherFehler(e);
    return false;
  }
}

/** Im Browser: Paket herunterladen, weil es keinen Zugriff auf Ordner gibt */
async function paketHerunterladen(): Promise<boolean> {
  const p = z.projekt; if (!p) return false;
  const plan = schreibplan(p, z.alt, z.person, jetzt());
  const name = z.ort?.art === 'download' ? z.ort.name : `${ordnerName(p.name)}.pwz`;
  const v = await fuerPaket(plan.dateien, fotosImProjekt());
  speicher.herunterladen(name, v.dateien, v.bilder);
  andererOrt();
  gespeichert({ art: 'download', name }, plan.dateien, 'Als Paket heruntergeladen. In der Windows-App speichert ProjektWerk in den Projektordner.');
  return true;
}

/** Projektordner neu anlegen: Ordner wählen, darin entsteht der Projektordner (erstes Speichern, „Speichern unter“) */
async function ordnerNeu(): Promise<boolean> {
  const p = z.projekt; if (!p) return false;
  try {
    const ordner = await speicher.neuenOrdnerWaehlen(p.name);
    if (!ordner) return false;
    return await ordnerAnlegen(ordner);
  } catch (e) { await speicherFehler(e); return false; }
}

/** In ein neues Paket speichern: Ziel wählen, ab dann ist das Paket der Speicherort */
async function paketNeu(): Promise<boolean> {
  const p = z.projekt; if (!p) return false;
  try {
    const ziel = await speicher.paketZielWaehlen(p.name); if (!ziel) return false;
    const plan = schreibplan(p, z.alt, z.person, jetzt());
    const v = await fuerPaket(plan.dateien, fotosImProjekt());
    await speicher.paketSchreiben(ziel, v.dateien, v.bilder);
    andererOrt();
    const ort: Ort = { art: 'paket', pfad: ziel };
    gespeichert(ort, plan.dateien, `Als Paket „${speicher.ortName(ort)}“ gespeichert. Ab jetzt speicherst du mit Strg+S in dieses Paket.`);
    return true;
  } catch (e) { await speicherFehler(e); return false; }
}

/** Neuer Speicherort: Was zum Team im bisherigen Projektordner gehört, gilt nicht mehr */
function andererOrt(): void {
  clearTimeout(autoTimer);
  z.platte = {}; z.stand = {}; z.konflikte = []; z.neu.clear(); z.offen = []; z.team = []; z.verbunden = true;
}

/** Datei › Speichern unter: neuer Projektordner oder Paket; danach ist das der Speicherort */
async function speichernUnter(): Promise<boolean> {
  if (!z.projekt) return false;
  if (z.schutzWartet) { await schutzNeuErfragen(); return false; }
  // im Browser gibt es nur den Download (und Testordner zum Ausprobieren)
  if (!isTauri() && !testModus()) return paketHerunterladen();
  const ausOrdner = z.ort?.art === 'ordner'; let art = '';
  const w = await dialog({
    titel: 'Speichern unter', abbruch: 'abbrechen', breite: 500, fokus: 'input:checked',
    inhalt: `<fieldset class="wahlgruppe"><legend>Als was?</legend>${radios('suArt', [
      { id: 'ordner', zeile1: 'Projektordner', zeile2: 'Für die Arbeit im Team, zum Beispiel im Tauschordner der Klasse. ProjektWerk speichert dort von selbst.' },
      { id: 'paket', zeile1: 'Paket (.pwz)', zeile2: 'Das ganze Projekt in einer Datei, zum Beispiel für den USB-Stick. Daran arbeitet immer nur eine Person.' },
    ], z.ort?.art === 'paket' ? 'paket' : 'ordner')}</fieldset>
      ${ausOrdner ? `<p class="leer-text klein">Danach arbeitest du in der neuen Fassung weiter. Der Projektordner „${esc(speicher.ortName(z.ort))}“ bleibt, wie er ist. Was du danach änderst, sieht dein Team dort nicht.</p>` : ''}`,
    knoepfe: [{ wert: 'abbrechen', text: 'Abbrechen' }, { wert: 'weiter', text: 'Ort wählen …', art: 'primaer' }],
    pruefen: (_w, d) => { art = d.querySelector<HTMLInputElement>('input[name="suArt"]:checked')?.value ?? ''; return !!art; },
  });
  if (w !== 'weiter') return false;
  // was noch auf das automatische Speichern wartet, gehört in den bisherigen Projektordner
  if (ausOrdner && z.zaehler !== z.gespeichertBei) await ordnerSpeichern(true);
  if (z.schutzWartet) return false;
  if (art === 'paket') return isTauri() ? paketNeu() : paketHerunterladen();
  return isTauri() ? ordnerNeu() : testordnerAnlegen();
}

/** Projektordner neu anlegen: alle Dateien und Fotos, dazu der Verlauf (bisheriger und der dieser Sitzung) */
function ordnerAnlegen(ordner: string): Promise<boolean> {
  return exklusiv(async () => {
    const p = z.projekt!;
    const plan = schreibplan(p, {}, z.person, jetzt());
    const bisher = Object.fromEntries(Object.entries(z.platte).filter(([d]) => !istProjektdatei(d)));
    const schreiben = { ...bisher, ...plan.schreiben }; const n = z.offen.length; const vd = verlaufDatei(heute(), z.person, PC_ID);
    if (n) schreiben[vd] = verlaufAnhaengen(bisher[vd], z.offen);
    await projektLw().schreiben(ordner, schreiben, [], fotosImProjekt());
    andererOrt();
    z.platte = schreiben; z.team = verlaufLesen(z.platte); z.gespeichertBei = z.zaehler;
    const ort: Ort = { art: 'ordner', pfad: ordner }; z.ort = ort;
    gespeichert(ort, plan.dateien, `Projektordner „${speicher.ortName(ort)}“ angelegt und gespeichert.${ordnerModus() ? ' Ab jetzt speichert ProjektWerk von selbst.' : ''}`);
    return true;
  });
}

/** Im Browser: Projekt in einen Testordner legen (zum Ausprobieren mit zwei Tabs) */
async function testordnerAnlegen(): Promise<boolean> {
  const basis = ordnerName(z.projekt!.name); let name = basis;
  for (let i = 2; testOrdner().includes(name); i++) name = `${basis}_${i}`;
  try { return await ordnerAnlegen(name); } catch (e) { await speicherFehler(e); return false; }
}

/* ───────── Projektordner im Team: einlesen, abgleichen, speichern (Konzept 1.3) ───────── */

/** Einlesen und Speichern laufen nie gleichzeitig, sonst könnte ein alter Lesestand ein frisches Schreiben überdecken */
let sperre: Promise<unknown> = Promise.resolve(); let beschaeftigt = 0;
function exklusiv<T>(fn: () => Promise<T>): Promise<T> {
  beschaeftigt++;
  const r = sperre.then(fn, fn).finally(() => { beschaeftigt--; });
  sperre = r.catch(() => undefined);
  return r;
}

/** Was hat sich im Ordner geändert? Nur Dateien mit neuem Stempel werden gelesen. Ergebnis: ob es Neues gibt */
async function einlesen(ordner: string): Promise<boolean> {
  const lw = projektLw();
  const st = await lw.stand(ordner);
  if (st['projekt.pw'] === undefined) throw new Error('Im Projektordner fehlt projekt.pw.');
  const texte = Object.keys(st).filter(x => !x.startsWith(ANHAENGE + '/') && st[x] !== z.stand[x]);
  const fotos = Object.keys(st).filter(x => x.startsWith(ANHAENGE + '/') && z.stand[x] === undefined);
  const weg = Object.keys(z.platte).filter(x => st[x] === undefined);
  const gelesen = texte.length ? await lw.texteLesen(ordner, texte) : {};
  const bilder = fotos.length ? await lw.bilderLesen(ordner, fotos.map(x => x.slice(ANHAENGE.length + 1))) : {};
  let neu = false;
  for (const x of weg) { delete z.platte[x]; delete z.stand[x]; neu = true; }
  // nicht lesbar (gerade umbenannt): Stempel nicht merken, beim nächsten Mal noch einmal
  for (const x of texte) { if (gelesen[x] === undefined) continue; if (z.platte[x] !== gelesen[x]) neu = true; z.platte[x] = gelesen[x]; z.stand[x] = st[x]; }
  for (const n of Object.keys(bilder)) { z.stand[`${ANHAENGE}/${n}`] = st[`${ANHAENGE}/${n}`]; neu = true; }
  bilderDazu(bilder);
  if (neu) z.team = verlaufLesen(z.platte);
  return neu;
}

/** Änderungen anderer übernehmen; Konflikte merken (gefragt wird beim Speichern mit Strg+S oder über die Statuszeile) */
function abgleichAnwenden(): void {
  const p = z.projekt; if (!p) return;
  const r = abgleichen(z.alt, p, z.platte);
  const bekannt = new Set(z.konflikte.map(k => k.datei));
  z.konflikte = r.konflikte;
  const neueKonflikte = r.konflikte.filter(k => !bekannt.has(k.datei));
  if (r.vonPlatte.length || r.umbenannt.length) {
    // Rückgängig soll die Änderungen anderer nicht zurücknehmen: auch die gemerkten Stände bekommen sie
    for (const [a, b] of r.umbenannt) verlauf.umschreiben(x => kennungUmbenennen(x, a, b));
    const ein = Object.fromEntries(r.vonPlatte.map(d => [d, ohneMeta(parse(r.basis[d])) ?? null]));
    if (r.vonPlatte.length) verlauf.umschreiben(x => ({ ...dateienEinsetzen(x, ein), id: x.id }));
    z.projekt = r.projekt;
    for (const [a, b] of r.umbenannt) {
      if (z.auswahl === a) z.auswahl = b;
      // auch die Beschreibung („Neues Arbeitspaket 2“) bekommt die neue Nummer
      for (const e of z.offen) if (e.ziele.includes(a)) { e.ziele = e.ziele.map(x => x === a ? b : x); e.was = e.was.replace(new RegExp(`(\\D)${nummer(a)}(?!\\d)`), `$1${nummer(b)}`); }
    }
    for (const d of r.vonPlatte) { const s = schrittDerDatei(d, mitSprints(vorgehen())); if (s && s !== z.schritt) z.neu.add(s); }
    if (r.umbenannt.length) meldung(r.umbenannt.map(([a, b]) => `${a} gab es schon auf einem anderen PC: deins heißt jetzt ${b}.`).join(' '));
  }
  z.alt = r.basis;
  if (neueKonflikte.length) {
    const k = neueKonflikte[0];
    meldung(`${nameZuKonto(z.projekt, k.wer)} hat ${dateiName(k.datei, z.projekt!)} auch geändert. Unten rechts auf „Rückfrage“ klicken.`);
  }
  if (r.vonPlatte.length || r.umbenannt.length) ruhigZeichnen(); else { statusZeichnen(); kopfZeichnen(); }
}

/**
 * Neu zeichnen, aber nicht, während jemand in einem Feld schreibt (Text getippt, noch nicht übernommen): dann erst,
 * wenn das Feld verlassen wird. Steht der Fokus nur in einem Feld, wird sofort gezeichnet und der Fokus bleibt.
 */
let ruhigWartet = false;
function ruhigZeichnen() {
  const a = document.activeElement as HTMLInputElement | HTMLTextAreaElement | null;
  const tippt = a && a.matches('input:not([type=checkbox]):not([type=radio]):not([type=button]), textarea') && a.closest('#arbeitsflaeche, #seiteninhalt') && a.value !== a.defaultValue;
  if (!tippt) { neuZeichnen(); return; }
  schrittleisteZeichnen(); statusZeichnen(); kopfZeichnen();
  if (ruhigWartet) return;
  ruhigWartet = true;
  a.addEventListener('focusout', () => { ruhigWartet = false; neuZeichnen(); }, { once: true });
}

/** Jede Minute (und wenn das Fenster den Fokus bekommt): Ordner einlesen, Neues übernehmen, Wartendes speichern */
async function pollen(): Promise<void> {
  if (!z.projekt || !ordnerModus() || beschaeftigt || dialogOffen() || z.schutzWartet) return;
  const ordner = (z.ort as { pfad: string }).pfad; const warWeg = !z.verbunden;
  await exklusiv(async () => {
    try {
      const neu = await einlesen(ordner);
      z.verbunden = true;
      if (neu) abgleichAnwenden();
      if (warWeg) meldung('Das Laufwerk ist wieder erreichbar.');
    } catch (e) { if (e instanceof SchutzFehler) schutzNeuBemerkt(); else z.verbunden = false; }
  });
  if (z.verbunden && z.zaehler !== z.gespeichertBei) await ordnerSpeichern(true);
  statusZeichnen(); kopfZeichnen();
}

/** Abstand des Einlesens; dazu liest jedes Speichern vorher ein und das Fenster beim Fokus */
const EINLESEN_MS = 60_000;

let autoTimer = 0;
/** Im Projektordner speichert ProjektWerk kurz nach jeder Änderung von selbst, damit die anderen sie sehen */
function autoPlanen() {
  if (!ordnerModus()) return;
  clearTimeout(autoTimer);
  autoTimer = window.setTimeout(() => { if (dialogOffen()) { autoPlanen(); return; } void ordnerSpeichern(true); }, 1500);
}

/**
 * Speichern im Projektordner: erst einlesen und abgleichen, dann bei Konflikten nachfragen (nicht beim automatischen
 * Speichern), dann nur geänderte Dateien schreiben und den Verlauf dieses PCs ergänzen. Dateien mit offener Rückfrage
 * werden nicht geschrieben: So wird nie stillschweigend überschrieben.
 */
function ordnerSpeichern(still: boolean): Promise<boolean> {
  return exklusiv(async () => {
    if (!z.projekt || !z.ort || z.ort.art !== 'ordner' || z.schutzWartet) return false;
    const ordner = z.ort.pfad; const zaehler = z.zaehler;
    z.speichert = true; if (!still) statusZeichnen();
    try {
      await einlesen(ordner);
      abgleichAnwenden();
      if (!still && z.konflikte.length) {
        let p = z.projekt!; let basis = z.alt; const offen = [...z.konflikte]; const bleiben: Konflikt[] = [];
        for (let i = 0; i < offen.length; i++) {
          const k = offen[i]; const name = nameZuKonto(p, k.wer);
          const a = await konfliktFragen(k, p, name, i + 1, offen.length);
          if (a === 'spaeter') { bleiben.push(k); continue; }
          ({ projekt: p, basis } = konfliktLoesen(p, basis, k, a));
          z.offen.push({ zeit: jetzt(), wer: z.person, was: `${a === 'mein' ? 'eigene Fassung behalten' : `Fassung von ${name} übernommen`}: ${dateiName(k.datei, p)}`, ziele: [zielDerDatei(k.datei)] });
        }
        // der Stand vor der Antwort bleibt erreichbar: Strg+Z holt die eigene Fassung zurück
        if (bleiben.length < offen.length) verlauf.merken(z.projekt!, 'Rückfrage zu zwei Fassungen beantwortet');
        z.projekt = p; z.alt = basis; z.konflikte = bleiben;
      }
      const p = z.projekt!;
      const ausgenommen = new Set(z.konflikte.map(k => k.datei));
      const plan = schreibplan(p, z.alt, z.person, jetzt());
      for (const d of ausgenommen) { delete plan.schreiben[d]; if (z.alt[d] === undefined) delete plan.dateien[d]; else plan.dateien[d] = z.alt[d]; }
      const loeschen = plan.loeschen.filter(d => !ausgenommen.has(d));
      const schreiben = { ...plan.schreiben }; const n = z.offen.length;
      const vd = verlaufDatei(heute(), z.person, PC_ID);
      if (n) schreiben[vd] = verlaufAnhaengen(z.platte[vd], z.offen.slice(0, n));
      // Unverschlüsseltes im geschützten Ordner (von einem PC, der vom Schutz noch nichts wusste) jetzt verschlüsseln
      for (const d of schutzZustand.klar) if (z.platte[d] !== undefined && schreiben[d] === undefined && !loeschen.includes(d)) schreiben[d] = z.platte[d];
      const bilder = neueBilder();
      if (Object.keys(schreiben).length || loeschen.length || Object.keys(bilder).length) await projektLw().schreiben(ordner, schreiben, loeschen, bilder);
      // Geschriebenes ist die neue Basis; die Stempel dazu holt das nächste Einlesen
      alsGespeichert();
      z.alt = plan.dateien;
      for (const [d, t] of Object.entries(schreiben)) { z.platte[d] = t; delete z.stand[d]; }
      for (const d of loeschen) { delete z.platte[d]; delete z.stand[d]; }
      z.offen.splice(0, n); z.team = verlaufLesen(z.platte);
      z.verbunden = true; z.gespeichertBei = zaehler; z.gespeichertUm = uhrzeit(jetzt());
      z.geaendert = z.zaehler !== zaehler || z.konflikte.length > 0;
      if (!z.geaendert) lsLoeschen(SPEICHER.notfall);
      if (!still) {
        const anzahl = Object.keys(plan.schreiben).length + loeschen.length;
        meldung((anzahl ? `Gespeichert (${anzahl} ${anzahl === 1 ? 'Datei' : 'Dateien'} geändert).` : 'Gespeichert. Es war nichts zu ändern.')
          + (z.konflikte.length ? ` ${z.konflikte.length === 1 ? 'Eine Rückfrage wartet' : `${z.konflikte.length} Rückfragen warten`}: Diese Dateien bleiben, wie sie auf dem Laufwerk sind.` : ''));
      }
      ruhigZeichnen();
      return true;
    } catch (e) {
      if (e instanceof SchutzFehler) { schutzNeuBemerkt(); return false; }
      z.verbunden = false;
      notfallSchreiben();
      if (!still) meldung(`Das Laufwerk ist nicht erreichbar (${e instanceof Error ? e.message : String(e)}). Deine Änderungen warten und werden gespeichert, sobald es wieder da ist.`);
      return false;
    } finally {
      z.speichert = false; statusZeichnen(); kopfZeichnen();
    }
  });
}

/* ───────── ⑥ PDF und Abgabe ───────── */
const nurName = (pfad: string) => pfad.split(/[\\/]/).pop() || pfad;
async function gesperrtZeigen(titel: string, grund: string): Promise<void> {
  const w = await dialog({
    titel, abbruch: 'ok', breite: 460,
    inhalt: `<p>${esc(grund)}</p><p>Was noch fehlt, zeigt der Projektcheck rechts.</p>`,
    knoepfe: [{ wert: 'ok', text: 'Schließen' }, { wert: 'check', text: 'Projektcheck zeigen', art: 'primaer' }],
  });
  if (w === 'check') { z.leisteOffen = true; z.hilfe = false; reiterWaehlen('check'); }
}

async function dokuFehler(titel: string, e: unknown): Promise<void> {
  await dialog({
    titel, abbruch: 'ok', breite: 460,
    inhalt: `<p>Das hat nicht geklappt.</p><p class="leer-text mono">${esc(e instanceof Error ? e.message : String(e))}</p>`,
    knoepfe: [{ wert: 'ok', text: 'Verstanden', art: 'primaer' }],
  });
}

/** Präsentation (BP 2.3 (11)): vorbereiten, dann im Vollbild zeigen oder als Handzettel drucken */
async function praesentation(sofort = false): Promise<void> {
  if (!z.projekt) return;
  let r: { was: 'starten' | 'drucken' | ''; ab: string } = { was: 'starten', ab: '' };
  if (!sofort) {
    (document.activeElement as HTMLElement | null)?.blur();
    r = await praesentationVorbereiten(z.projekt, {
      schalten: (id, an) => aendern(an ? 'Folie angeschaltet' : 'Folie ausgeschaltet', q => { const f = alleFolien(q).find(x => x.id === id); if (f) folieSchalten(q.doku.praesentation, f, an); }),
      notiz: (id, text) => aendern('Notiz zur Folie', q => notizSetzen(q.doku.praesentation, id, text)),
    });
  }
  const p = z.projekt; if (!p || !r.was) return;
  const folien = vortragsFolien(p);
  if (!folien.length) { meldung('Alle Folien sind ausgeschaltet. Schalte im Dialog „Präsentation“ welche an.'); return; }
  if (r.was === 'drucken') { handzettelDrucken(folien, p.doku.praesentation.notizen, p.name); return; }
  await praesentieren(folien, p.doku.praesentation.notizen, p.name, Math.max(0, folien.findIndex(f => f.id === r.ab)));
}

async function pdfSpeichern(): Promise<void> {
  const p = z.projekt; if (!p) return;
  const grund = pdfGesperrt(p, z.befunde, abgabeSperreAn());
  if (grund) return gesperrtZeigen('PDF noch gesperrt', grund);
  try {
    meldung('Das PDF wird erstellt …');
    const pdf = await dokuPdf(p);
    const ziel = await speicher.dateiSpeichernUnter(pdfName(p), pdf, { name: 'PDF', endung: 'pdf' }, z.ort?.art === 'ordner' ? z.ort.pfad : '');
    if (ziel) meldung(`PDF „${nurName(ziel)}“ gespeichert.`);
  } catch (e) { await dokuFehler('PDF speichern', e); }
}

/**
 * Abgabe (Konzept 5.6): das ganze Projekt als Paket mit `abgabe.json` und der Dokumentation als PDF, vorgeschlagen im
 * Ordner über dem Projektordner (dem Tauschordner der Klasse). Vorher wird gespeichert.
 */
async function abgeben(): Promise<void> {
  const p0 = z.projekt; if (!p0) return;
  const grund = abgabeGesperrt(p0, z.befunde, abgabeSperreAn());
  if (grund) return gesperrtZeigen('Abgeben geht noch nicht', grund);
  const hinweise = z.befunde.length;
  const w = await dialog({
    titel: p0.doku.abgegeben ? 'Erneut abgeben' : 'Abgeben', abbruch: 'nein', breite: 480,
    inhalt: `<p>Ihr gebt <b>${esc(p0.name)}</b> als Paket <span class="mono">${esc(abgabeName(p0))}</span> ab: das ganze Projekt mit Fotos und die Dokumentation als PDF.</p>
      ${hinweise ? `<p>Der Projektcheck hat noch ${hinweise} ${hinweise === 1 ? 'Hinweis' : 'Hinweise'}. Ihr könnt trotzdem abgeben.</p>` : ''}
      ${p0.doku.abgegeben ? `<p>Ihr habt schon abgegeben. Die neue Abgabe ersetzt die alte, wenn ihr denselben Namen wählt.</p>` : ''}
      <p>Wählt im nächsten Fenster den Abgabeordner eurer Lehrkraft.</p>`,
    knoepfe: [{ wert: 'nein', text: 'Abbrechen' }, { wert: 'ja', text: 'Weiter …', art: 'primaer' }],
  });
  if (w !== 'ja') return;
  if (z.ort && z.ort.art !== 'download' && z.geaendert && !(await speichern())) return;
  const p = z.projekt!;
  try {
    meldung('Die Abgabe wird vorbereitet …');
    const pdf = await dokuPdf(p);
    const zeit = jetzt(); const von = nameZuKonto(p, z.person);
    const q: Projekt = structuredClone(p); q.doku.abgegeben = { zeit, von, datei: abgabeName(p) };
    const f = z.befunde.filter(b => b.art === 'fehler').length;
    const info = {
      format: 'projektwerk-abgabe', version: 1, zeit, von, projekt: p.name, kennung: p.id,
      vorlage: p.vorlage?.id ?? null, team: p.team.map(m => ({ name: m.name, klasse: m.klasse })),
      projektcheck: { fehler: f, hinweise: z.befunde.length - f },
    };
    const v = await fuerPaket(schreibplan(q, {}, z.person, zeit).dateien, fotosImProjekt());
    const daten = packen(v.dateien, v.bilder, {
      'abgabe.json': new TextEncoder().encode(JSON.stringify(info, null, 2) + '\n'),
      'Dokumentation.pdf': pdf,
    });
    const ordner = z.ort && (z.ort.art === 'ordner' || z.ort.art === 'paket') ? speicher.elternVon(z.ort.pfad) : '';
    const ziel = await speicher.dateiSpeichernUnter(abgabeName(p), daten, { name: 'ProjektWerk-Abgabe', endung: 'pwz' }, ordner);
    if (!ziel) return;
    aendern('Abgegeben', x => { x.doku.abgegeben = { zeit, von, datei: nurName(ziel) }; });
    meldung(`Abgegeben als „${nurName(ziel)}“.`);
  } catch (e) { await dokuFehler('Abgeben', e); }
}

/* ───────── Passwortschutz (Projektdateien verschlüsselt, die Lehrkraft öffnet immer) ───────── */

interface Entsperrt { dateien: Dateien; bilder: Record<string, Uint8Array>; schutz: Schluessel | null; alsLehrkraft: boolean; klar: string[]; kaputt: string[] }
/** offener privater Schlüssel der Lehrkraft (solange der Lehrkraft-Bereich offen ist) */
let lehrPrivat: { privat: CryptoKey; fp: string } | null = null;

const elternOrdner = (p: string) => p.replace(/[\\/]+$/, '').replace(/[\\/][^\\/]*$/, '');
/** Wo die Schlüsseldatei der Lehrkraft liegen kann: Tauschordner, Ordner über dem Projekt und darüber */
function lehrOrdner(ort: Ort | null = z.ort): string[] {
  const o = [lehr().tauschordner];
  if (ort && ort.art !== 'download') { const e = ort.art === 'ordner' ? elternOrdner(ort.pfad) : elternOrdner(ort.pfad); o.push(e, elternOrdner(e)); }
  return o.filter(Boolean);
}
/** Schlüsseldateien der Lehrkraft, die dieser PC findet (zuerst die auf dem PC der Lehrkraft gemerkte) */
async function lehrDateien(ort: Ort | null = z.ort): Promise<LehrSchluesselDatei[]> {
  const r: LehrSchluesselDatei[] = [];
  const dazu = async (d: LehrSchluesselDatei | null) => { if (d && !r.some(x => x.fp === d.fp)) { if ((await schluesselFp(d.oeffentlich)) === d.fp) r.push(d); } };
  await dazu(lehrSchluesselLesen(lsLesen(SPEICHER.lehrschluessel)));
  for (const t of await speicher.lehrSchluesselTexte(lehrOrdner(ort))) await dazu(lehrSchluesselLesen(t.text));
  return r;
}
/** Liste `lehrkraftSchluessel` aus der Einstellungsdatei der Schul-IT (leer, wenn keine) */
async function lehrAusEinstellungen(): Promise<LehrOeffentlich[]> {
  try { return await oeffentlicheLesen((JSON.parse((z.schulText ?? '').replace(/^\ufeff/, '') || 'null') as Record<string, unknown> | null)?.lehrkraftSchluessel); }
  catch { return []; /* keine oder kaputte Einstellungsdatei */ }
}
/**
 * Für wen Projekte geschützt werden: die Liste aus der Einstellungsdatei der Schul-IT (alle Lehrkräfte, Notfall-Schlüssel),
 * sonst die Schlüsseldatei im Tauschordner. Nur die Liste der Schul-IT wird in bestehende Projekte übernommen.
 */
async function lehrListe(ort: Ort | null = z.ort): Promise<{ liste: LehrOeffentlich[]; quelle: 'einstellungen' | 'datei' } | null> {
  const e = await lehrAusEinstellungen();
  if (e.length) return { liste: e, quelle: 'einstellungen' };
  const d = (await lehrDateien(ort))[0];
  return d ? { liste: [{ jwk: d.oeffentlich, fp: d.fp, name: '' }], quelle: 'datei' } : null;
}

/** Privaten Schlüssel der Lehrkraft öffnen: PIN, dann Schlüssel-Passwort. `fps`: einer dieser Schlüssel wird gebraucht */
async function lehrPrivatHolen(fps?: readonly string[]): Promise<{ privat: CryptoKey; fp: string } | null> {
  const passt = (fp: string) => !fps || fps.includes(fp);
  if (lehrPrivat && passt(lehrPrivat.fp)) return lehrPrivat;
  if (!(await lehrkraftAusweisen('Geschützte Projekte öffnet die Lehrkraft mit PIN und Schlüssel-Passwort.'))) return null;
  const fp = fps?.join(', ');
  let d = (await lehrDateien()).find(x => passt(x.fp));
  if (!d) {
    const w = await dialog({
      titel: 'Schlüssel der Lehrkraft nicht gefunden', abbruch: 'nein', breite: 480,
      inhalt: `<p>${fp ? `Dieses Projekt ist mit ${fps!.length > 1 ? 'den Schlüsseln' : 'dem Schlüssel'} <span class="mono">${esc(fp)}</span> geschützt.` : ''} Die passende Datei <span class="mono">projektwerk-lehrkraft.json</span> liegt weder im Tauschordner noch neben dem Projekt.</p><p>Wähle die Datei, zum Beispiel deine Sicherung vom USB-Stick.</p>`,
      knoepfe: [{ wert: 'nein', text: 'Abbrechen' }, { wert: 'ja', text: 'Datei wählen …', art: 'primaer' }],
    });
    if (w !== 'ja') return null;
    const t = await speicher.lehrSchluesselWaehlen(); const g = lehrSchluesselLesen(t);
    if (!g || !passt(g.fp)) { meldung(!g ? 'Das ist keine Schlüsseldatei von ProjektWerk.' : `Das ist ein anderer Schlüssel (${g.fp}).`); return null; }
    d = g;
  }
  let fehler = '';
  for (;;) {
    const pw = await lehrPasswortFragen(d.fp, fehler); if (pw === null) return null;
    try {
      const r = { privat: await lehrSchluesselOeffnen(d, pw), fp: d.fp };
      // gemerkt nur, solange der Lehrkraft-Bereich offen ist (Klassenübersicht mit mehreren geschützten Projekten)
      if (lehrkraftOffen()) lehrPrivat = r;
      return r;
    }
    catch (e) { fehler = e instanceof Error ? e.message : String(e); }
  }
}

/** Kopf eines geschützten Projekts öffnen: Passwort des Teams oder als Lehrkraft; null = abgebrochen */
async function kopfOeffnen(kopf: SchutzKopf, name: string): Promise<{ s: Schluessel; lk: boolean } | null> {
  let fehler = '';
  for (;;) {
    const w = await passwortFragen(name, fehler, true); if (!w) return null;
    try {
      if (w.art === 'lehrkraft') {
        const p = await lehrPrivatHolen(lehrFps(kopf)); if (!p) { fehler = ''; continue; }
        return { s: await mitLehrkraft(kopf, p.privat, p.fp), lk: true };
      }
      return { s: await mitPasswort(kopf, w.passwort), lk: false };
    } catch (e) { fehler = e instanceof Error ? e.message : String(e); }
  }
}

/** Gelesenes Projekt entschlüsseln, wenn es geschützt ist; null = abgebrochen */
async function entsperren(dateien: Dateien, bilder: Record<string, Uint8Array>, ort: Ort): Promise<Entsperrt | null> {
  const kopf = schutzKopfLesen(dateien[EINSTIEG]);
  let o: { s: Schluessel; lk: boolean } | null = null;
  if (kopf) { o = await kopfOeffnen(kopf, speicher.ortName(ort)); if (!o) return null; }
  const s = o?.s ?? null;
  const t = await dateienEnt(dateien, s); const b = await bilderEnt(bilder, s);
  return { dateien: t.dateien, bilder: b.bilder, schutz: s, alsLehrkraft: !!o?.lk, klar: s ? t.klar : [], kaputt: [...t.kaputt, ...b.kaputt] };
}

/**
 * Die Schul-IT hat die Liste `lehrkraftSchluessel` geändert (neue Lehrkraft, Notfall-Schlüssel): den Projektschlüssel
 * für genau diese Liste neu einpacken. Nur `projekt.pw` ändert sich; Passwort und Dateien bleiben, wie sie sind.
 */
async function lehrAbgleichen(): Promise<void> {
  const s = z.schutz, ort = z.ort; if (!s || !ort || z.schutzWartet) return;
  const l = await lehrAusEinstellungen(); if (!l.length || lehrGleich(s.kopf, l)) return;
  try {
    const neu = await lehrkraefteNeu(s, l);
    if (z.schutz !== s || z.ort !== ort) return;
    if (ort.art === 'ordner') {
      await exklusiv(async () => {
        if (z.schutz !== s) return;
        z.schutz = neu;
        try { await projektLw().schreiben(ort.pfad, { [EINSTIEG]: z.platte[EINSTIEG] ?? '' }, [], {}); } catch (e) { z.schutz = s; throw e; }
      });
    } else { z.schutz = neu; z.geaendert = true; statusZeichnen(); }
    meldung(`Die Liste der Lehrkraft-Schlüssel hat sich geändert. Das Projekt ist jetzt für ${l.length === 1 ? 'einen Schlüssel' : `${l.length} Schlüssel`} geschützt.`);
  } catch { /* nächstes Öffnen versucht es wieder */ }
}

/** Für Paket, Download und Abgabe: verschlüsseln, wenn das Projekt geschützt ist */
async function fuerPaket(dateien: Dateien, bilder: Record<string, Uint8Array>): Promise<{ dateien: Dateien; bilder: Record<string, Uint8Array> }> {
  return z.schutz ? { dateien: await dateienVer(dateien, z.schutz), bilder: await bilderVer(bilder, z.schutz) } : { dateien, bilder };
}

/** Ein anderer PC hat den Schutz eingeschaltet: Abgleich anhalten, Passwort erfragen */
function schutzNeuBemerkt(): void {
  if (z.schutzWartet) return;
  z.schutzWartet = true; kopfZeichnen(); statusZeichnen();
  meldung('Ein anderer PC hat das Projekt mit einem Passwort geschützt. Gib es ein, dann geht der Abgleich weiter.');
  if (!dialogOffen()) void schutzNeuErfragen();
}
let schutzFragt = false;
async function schutzNeuErfragen(): Promise<void> {
  if (schutzFragt || !z.projekt || z.ort?.art !== 'ordner') return;
  schutzFragt = true;
  try {
    const ordner = z.ort.pfad;
    const kopf = schutzKopfLesen((await laufwerk().texteLesen(ordner, [EINSTIEG]))[EINSTIEG]);
    if (kopf && z.schutz?.kopf.kid === kopf.kid) { z.schutzWartet = false; return; }
    if (!kopf) { z.schutz = null; z.schutzLehrkraft = false; z.schutzWartet = false; return; }
    const o = await kopfOeffnen(kopf, z.projekt.name || speicher.ortName(z.ort)); if (!o) return;
    z.schutz = o.s; z.schutzLehrkraft = o.lk; z.schutzWartet = false; schutzZustand.klar.clear();
    meldung('Entsperrt. Der Abgleich im Team geht weiter.');
    void pollen(); void lehrAbgleichen();
  } catch (e) { meldung(`Das Projekt ließ sich nicht entsperren (${e instanceof Error ? e.message : String(e)}).`); }
  finally { schutzFragt = false; kopfZeichnen(); statusZeichnen(); }
}

/**
 * Schutz ein- oder ausschalten: Im Projektordner wird alles neu geschrieben (verschlüsselt oder im Klartext),
 * auch Fotos und Werkdateien. Pakete werden beim nächsten Speichern ganz neu geschrieben.
 */
async function schutzUmstellen(s: Schluessel | null, text: string): Promise<void> {
  if (z.ort?.art === 'ordner') {
    const ordner = z.ort.pfad;
    if (!(await ordnerSpeichern(true))) { meldung('Erst speichern klappte nicht. Am Schutz hat sich nichts geändert.'); return; }
    await exklusiv(async () => {
      const vorher = z.schutz; z.schutz = s;
      try { await projektLw().schreiben(ordner, { ...z.platte }, [], alleBilder(), true); }
      catch (e) { z.schutz = vorher; throw e; }
      z.stand = {}; schutzZustand.klar.clear();
    }).catch(async e => { await speicherFehler(e); throw e; });
  } else {
    z.schutz = s;
    if (z.ort) { z.geaendert = true; if (!(await speichern())) return; }
  }
  z.schutzLehrkraft = false;
  kopfZeichnen(); statusZeichnen(); meldung(text);
}

/** Menü Datei › Passwortschutz */
async function schutzMenue(): Promise<void> {
  if (!z.projekt) return;
  if (z.schutzWartet) return schutzNeuErfragen();
  try {
    if (!z.schutz) {
      const lk = await lehrListe(); if (!lk) { await keinLehrSchluessel(); return; }
      let fehler = '';
      for (;;) {
        const pw = await schutzEinschaltenDialog(lk.liste, fehler); if (pw === null) return;
        try { const s = await schutzAnlegen(pw, lk.liste, z.person, jetzt()); await schutzUmstellen(s, 'Das Projekt ist jetzt mit einem Passwort geschützt. Sagt es allen im Team.'); return; }
        catch (e) { if (e instanceof SchutzFehler) fehler = e.message; else return; }
      }
    }
    const lk = await lehrListe();
    let fehler = '';
    for (;;) {
      const w = await schutzAendernDialog(!z.schutzLehrkraft, lehrEintraege(z.schutz.kopf).map(l => ({ name: l.name ?? '', fp: l.fp })), fehler); if (!w) return;
      try {
        if (!z.schutzLehrkraft) await mitPasswort(z.schutz.kopf, w.alt);
        if (w.art === 'aus') { await schutzUmstellen(null, 'Der Passwortschutz ist aus. Die Dateien liegen wieder unverschlüsselt im Projektordner.'); return; }
        const s = await passwortNeu(z.schutz, w.neu, lk?.quelle === 'einstellungen' ? lk.liste : null, z.person, jetzt());
        if (z.ort?.art === 'ordner') {
          const ordner = z.ort.pfad;
          await exklusiv(async () => { const vorher = z.schutz; z.schutz = s; try { await projektLw().schreiben(ordner, { [EINSTIEG]: z.platte[EINSTIEG] ?? '' }, [], {}); } catch (e) { z.schutz = vorher; throw e; } });
        } else { z.schutz = s; if (z.ort) { z.geaendert = true; if (!(await speichern())) return; } }
        z.schutzLehrkraft = false; kopfZeichnen();
        meldung('Das neue Passwort gilt ab jetzt, auch auf den anderen PCs des Teams.');
        return;
      } catch (e) { if (e instanceof SchutzFehler) fehler = e.message; else { await speicherFehler(e); return; } }
    }
  } catch (e) { if (!(e instanceof SchutzFehler)) return; meldung(e.message); }
}

/** Lehrkraft-Bereich › Rechner › Geschützte Projekte: Schlüssel anlegen, laden, sichern */
async function lehrSchluesselVerwalten(): Promise<void> {
  const d = (await lehrDateien(null))[0] ?? null;
  const liste = await lehrAusEinstellungen();
  const w = await dialog({
    titel: 'Geschützte Projekte', abbruch: 'nein', breite: 520,
    inhalt: `<p>Teams können ihr Projekt mit einem Passwort schützen. Du öffnest jedes geschützte Projekt mit deinem Schlüssel und deinem Schlüssel-Passwort, auch wenn das Team sein Passwort vergessen hat.</p>
      ${d ? `<p class="sw-kopf">${symbolHtml('schloss', 17)}<span>Dein Schlüssel: <b class="mono">${esc(d.fp)}</b><br><small class="leer-text">angelegt ${esc(d.angelegt.slice(0, 10))}${lehrPrivat?.fp === d.fp ? ' · gerade offen' : ''}</small></span></p>`
        : '<p class="hinweisbox"><span>Noch kein Schlüssel. Ohne ihn können Teams ihr Projekt nicht schützen.</span></p>'}
      ${liste.length ? `<p class="leer-text klein">Die Einstellungsdatei der Schul-IT nennt ${liste.length === 1 ? 'diesen Schlüssel' : `${liste.length} Schlüssel`}: ${lehrText(liste)}. Alle Projekte werden für ${liste.length === 1 ? 'ihn' : 'alle davon'} geschützt.</p>` : ''}
      ${liste.length && d && !liste.some(l => l.fp === d.fp) ? `<p class="hinweisbox"><span>Achtung: Dein Schlüssel <span class="mono">${esc(d.fp)}</span> steht nicht in der Liste der Schul-IT. Neue Projekte kannst du damit nicht öffnen. Schick der Schul-IT deinen Eintrag (<b>Für die Schul-IT …</b>).</span></p>` : ''}
      <p class="leer-text klein">Die Datei liegt als <span class="mono">projektwerk-lehrkraft.json</span> im Tauschordner der Klasse${lehr().tauschordner ? ` (<span class="mono">${esc(lehr().tauschordner)}</span>)` : ''}. Teams brauchen Lesezugriff, aber keine Schreibrechte darauf. Lege eine Sicherung zum Beispiel auf einen USB-Stick.</p>`,
    knoepfe: [
      { wert: 'neu', text: d ? 'Neuen Schlüssel anlegen …' : 'Schlüssel anlegen …', art: d ? undefined : 'primaer' as const },
      { wert: 'laden', text: 'Datei laden …' },
      ...(d ? [{ wert: 'sichern', text: 'Sicherung speichern …' }, { wert: 'schulit', text: 'Für die Schul-IT …' }] : []),
      { wert: 'nein', text: 'Schließen', art: d ? 'primaer' as const : undefined },
    ],
  });
  try {
    if (w === 'neu') {
      const pw = await lehrSchluesselNeuDialog(d?.fp ?? ''); if (!pw) return;
      const r = await lehrSchluesselAnlegen(pw, jetzt());
      const text = JSON.stringify(r.datei, null, 2);
      lsSchreiben(SPEICHER.lehrschluessel, text);
      const pfad = await speicher.lehrSchluesselSchreiben(lehr().tauschordner, text);
      lehrPrivat = { privat: r.privat, fp: r.datei.fp };
      meldung(pfad ? `Schlüssel ${r.datei.fp} angelegt und gespeichert: ${pfad}` : `Schlüssel ${r.datei.fp} angelegt. Er ist nur auf diesem PC gespeichert.`);
    } else if (w === 'laden') {
      const g = lehrSchluesselLesen(await speicher.lehrSchluesselWaehlen()); if (!g) { meldung('Das ist keine Schlüsseldatei von ProjektWerk.'); return; }
      lsSchreiben(SPEICHER.lehrschluessel, JSON.stringify(g, null, 2));
      if (lehr().tauschordner && !(await speicher.lehrSchluesselTexte([lehr().tauschordner])).some(t => lehrSchluesselLesen(t.text)?.fp === g.fp)) await speicher.lehrSchluesselSchreiben(lehr().tauschordner, JSON.stringify(g, null, 2));
      meldung(`Schlüssel ${g.fp} geladen.`);
    } else if (w === 'sichern' && d) {
      const z1 = await speicher.dateiSpeichernUnter(LEHR_DATEI, new TextEncoder().encode(JSON.stringify(d, null, 2)), { name: 'Schlüssel der Lehrkraft', endung: 'json' });
      if (z1) meldung(`Sicherung gespeichert: ${z1}`);
    } else if (w === 'schulit' && d) await fuerSchulIt({ jwk: d.oeffentlich, fp: d.fp, name: '' }, liste);
  } catch (e) { meldung(`Das hat nicht geklappt (${e instanceof Error ? e.message : String(e)}).`); }
}

/**
 * Eintrag `lehrkraftSchluessel` für die Einstellungsdatei zum Kopieren: die bisherige Liste der Schul-IT und der eigene
 * Schlüssel mit Namen. Nur öffentliche Teile; die Schul-IT setzt ihn in `projektwerk-einstellungen.json` ein.
 */
async function fuerSchulIt(eigen: LehrOeffentlich, liste: readonly LehrOeffentlich[]): Promise<void> {
  const alt = liste.find(l => l.fp === eigen.fp);
  const text = (name: string) => {
    const neu = { ...eigen, name: name.trim().slice(0, 80) };
    const alle = alt ? liste.map(l => l.fp === eigen.fp ? neu : l) : [...liste, neu];
    return `"lehrkraftSchluessel": [\n${alle.map(l => '  ' + JSON.stringify(eintragFuerEinstellungen(l))).join(',\n')}\n]`;
  };
  const start = alt?.name ?? '';
  const p = dialog({
    titel: 'Eintrag für die Schul-IT', abbruch: 'zu', breite: 600, fokus: '#siName',
    inhalt: `<p>Die Schul-IT trägt diese Zeilen in die Einstellungsdatei <span class="mono">projektwerk-einstellungen.json</span> ein. Dann werden alle geschützten Projekte auch für deinen Schlüssel verschlüsselt, auch bestehende beim nächsten Öffnen.</p>
      <label class="feld"><span>Dein Name in der Liste</span><input id="siName" maxlength="80" value="${esc(start)}" placeholder="zum Beispiel Frau Berg"></label>
      <label class="feld"><span>Eintrag${liste.length ? ` (mit den ${liste.length} Schlüssel${liste.length === 1 ? '' : 'n'}, die schon drinstehen)` : ''}</span><textarea id="siText" rows="${Math.min(8, liste.length + (alt ? 2 : 3))}" readonly class="mono si-text" spellcheck="false"></textarea></label>
      <p class="leer-text klein">Nur der öffentliche Teil deines Schlüssels steht darin. Er öffnet nichts, er ist kein Geheimnis. Für einen Notfall-Schlüssel legt die Schul-IT einen eigenen Schlüssel an, verwahrt ihn versiegelt und nimmt ihn ebenfalls in die Liste.</p>`,
    knoepfe: [{ wert: 'zu', text: 'Schließen' }, { wert: 'kopieren', text: 'Kopieren', art: 'primaer' }],
    pruefen: (w, dl) => {
      if (w !== 'kopieren') return true;
      const t = dl.querySelector<HTMLTextAreaElement>('#siText')!;
      const fertig = () => meldung('Eintrag kopiert. Schick ihn der Schul-IT.');
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(t.value).then(fertig, () => { t.select(); meldung('Kopieren klappte nicht. Der Text ist markiert: Strg+C.'); });
      else { t.select(); document.execCommand('copy'); fertig(); }
      return false;
    },
  });
  const n = document.querySelector<HTMLInputElement>('#siName'), t = document.querySelector<HTMLTextAreaElement>('#siText');
  if (n && t) { t.value = text(n.value); n.addEventListener('input', () => { t.value = text(n.value); }); }
  await p;
}

/** Projektordner eines Teams für die Lehrkraft lesen: entschlüsselt, wenn geschützt */
const teamSchluessel = new Map<string, Schluessel>();
async function teamTexte(ordner: string): Promise<{ dateien: Dateien; s: Schluessel | null }> {
  const roh = await speicher.ordnerTexte(ordner);
  const kopf = schutzKopfLesen(roh[EINSTIEG]);
  if (!kopf) { teamSchluessel.delete(ordner); return { dateien: roh, s: null }; }
  let s = teamSchluessel.get(ordner);
  if (!s || s.kopf.kid !== kopf.kid) {
    const p = await lehrPrivatHolen(lehrFps(kopf));
    if (!p) throw new Error(`Mit Passwort geschützt (${lehrEintraege(kopf).map(l => l.name ? `${l.name} ${l.fp}` : `Schlüssel ${l.fp}`).join(', ')}). Öffne deinen Schlüssel, um es zu sehen.`);
    s = await mitLehrkraft(kopf, p.privat, p.fp); teamSchluessel.set(ordner, s);
  } else s = { kopf, k: s.k };
  return { dateien: (await dateienEnt(roh, s)).dateien, s };
}

/** Fotos, auf die das Projekt verweist (für Pakete; im Ordner bleiben auch alte Fotos liegen) */
function fotosImProjekt() {
  const alle = alleBilder(); const b: Record<string, Uint8Array> = {};
  if (z.projekt) for (const n of bilderImProjekt(z.projekt)) if (alle[n]) b[n] = alle[n];
  return b;
}

function gespeichert(ort: Ort, dateien: Dateien, text: string) {
  alsGespeichert();
  z.ort = ort; z.alt = dateien; z.geaendert = false; z.gespeichertUm = uhrzeit(jetzt());
  lsLoeschen(SPEICHER.notfall);
  zuletztMerken(ort);
  allesZeichnen(); meldung(text);
}

/* ───────── Zuletzt geöffnet (Datei-Menü und Startbild) ───────── */
let zuletzt = zuletztLesen(lsLesen(SPEICHER.zuletzt));
/** nicht im Prüfungsmodus und nur mit Zugriff auf Dateien (App oder Testordner im Browser) */
const zuletztAn = () => (isTauri() || testModus()) && lehr().modus !== 'pruefen';
function zuletztSetzen(l: ZuletztEintrag[]) { zuletzt = l; lsSchreiben(SPEICHER.zuletzt, JSON.stringify(l)); zuletztZeichnen(); }
function zuletztMerken(ort: Ort) { if (ort.art !== 'download') zuletztSetzen(zuletztDazu(zuletzt, ort)); }
const zuletztSymbol = (e: ZuletztEintrag, groesse: number) => symbolHtml(e.art === 'paket' ? 'paket' : 'ordner', groesse);

function zuletztZeichnen() {
  const g = $('#mZuletzt'); g.hidden = !zuletztAn();
  g.innerHTML = '<p class="mkopf">Zuletzt geöffnet</p>' + (zuletzt.length
    ? zuletzt.map((e, i) => `<button role="menuitem" data-zuletzt="${i}" title="${esc(e.pfad)}">${zuletztSymbol(e, 13)}<span class="mname">${esc(zuletztName(e).name)}</span></button>`).join('')
    : '<p class="mleer">Noch keine Dateien geöffnet</p>');
  g.querySelectorAll<HTMLButtonElement>('[data-zuletzt]').forEach(b => { b.onclick = () => void zuletztOeffnen(zuletzt[Number(b.dataset.zuletzt)]); });
}

/** Fehlt das Projekt, fällt es aus der Liste; ist nur das Laufwerk weg, bleibt es */
async function zuletztOeffnen(e: ZuletztEintrag): Promise<void> {
  if (!(await ungespeichertOk())) return;
  const { name } = zuletztName(e);
  const da = await mitLaden(`„${name}“ wird geöffnet …`, () => speicher.projektSuchen(e));
  if (da === 'fehlt') { zuletztSetzen(zuletztWeg(zuletzt, e)); meldung(`Die Datei wurde nicht gefunden: ${e.pfad}`); return; }
  if (da === 'laufwerk') { meldung(`Das Laufwerk ist gerade nicht erreichbar: ${e.pfad}`); return; }
  if (isTauri()) return oeffnenPfad(speicher.zuletztDatei(e), false);
  try { await testordnerLaden(e.pfad); } catch (f) { await oeffnenFehler(f); }
}

async function speicherFehler(e: unknown) {
  const grund = e instanceof Error ? e.message : String(e);
  await dialog({
    titel: 'Speichern hat nicht geklappt', abbruch: 'ok', breite: 460,
    inhalt: `<p>ProjektWerk konnte nicht speichern. Ist das Laufwerk erreichbar?</p><p class="leer-text mono">${esc(grund)}</p><p>Eure Arbeit ist nicht verloren: Sie liegt in der Notfall-Sicherung dieses PCs und wird beim nächsten Start angeboten.</p>`,
    knoepfe: [{ wert: 'ok', text: 'Verstanden', art: 'primaer' }],
  });
  notfallSchreiben();
}

async function oeffnen(): Promise<void> {
  if (!(await ungespeichertOk())) return;
  try {
    if (isTauri()) {
      const pfad = await speicher.oeffnenWaehlen(); if (!pfad) return;
      await oeffnenPfad(pfad, false);
    } else {
      if (testModus()) { await testordnerOeffnen(); return; }
      const r = await speicher.hochladen(); if (!r) return;
      const e = await entsperren(r.dateien, r.bilder, r.ort); if (!e) return;
      await mitLadenSofort('Projekt wird geöffnet …', () => geladen(e.dateien, r.ort, e.bilder, undefined, e));
    }
  } catch (e) { await oeffnenFehler(e); }
}

/** Datei öffnen (Dialog, Doppelklick, zweiter Start); fragt vorher nach ungespeicherter Arbeit, wenn nötig */
async function oeffnenPfad(pfad: string, fragen = true): Promise<void> {
  if (fragen && !(await ungespeichertOk())) return;
  if (/\.pwvorlage$/i.test(pfad)) {
    try { await vorlageDialog({ v: vorlageLesen(await speicher.textLesen(pfad)), quelle: nurName(pfad) }); } catch (e) { await oeffnenFehler(e); }
    return;
  }
  try {
    const name = pfad.split(/[\\/]/).filter(Boolean).slice(/projekt\.pw$/i.test(pfad) ? -2 : -1)[0] || 'Projekt';
    const r = await mitLaden(`„${name}“ wird geöffnet …`, () => speicher.dateiLesen(pfad), 'ProjektWerk liest alle Dateien und Fotos ein. Auf einem Netzlaufwerk kann das ein paar Sekunden dauern.');
    const e = await entsperren(r.dateien, r.bilder, r.ort); if (!e) return;
    await mitLadenSofort(`„${name}“ wird geöffnet …`, () => geladen(e.dateien, r.ort, e.bilder, r.stand, e));
  } catch (e) { await oeffnenFehler(e); }
}

/** Im Browser: Projekt aus einem Testordner öffnen */
async function testordnerOeffnen(): Promise<void> {
  const liste = testOrdner();
  if (!liste.length) { meldung('Im Testordner liegt noch kein Projekt. Lege eins an und speichere es mit Strg+S.'); return; }
  let wahl = '';
  const w = await dialog({
    titel: 'Projekt im Testordner öffnen', abbruch: 'abbrechen', breite: 460,
    inhalt: `<fieldset class="wahlgruppe"><legend>Projektordner</legend>${radios('toName', liste.map(n => ({ id: n, zeile1: n, zeile2: 'Testordner im Browser: wie ein Tauschordner, den alle Tabs sehen' })), liste[0])}</fieldset>`,
    knoepfe: [{ wert: 'abbrechen', text: 'Abbrechen' }, { wert: 'oeffnen', text: 'Öffnen', art: 'primaer' }],
    pruefen: (_w, d) => { wahl = d.querySelector<HTMLInputElement>('input[name="toName"]:checked')?.value || ''; return !!wahl; },
  });
  if (w !== 'oeffnen' || !wahl) return;
  await testordnerLaden(wahl);
}
async function testordnerLaden(wahl: string): Promise<void> {
  const r = await mitLaden(`„${wahl}“ wird geöffnet …`, () => speicher.ordnerLesen(wahl));
  const ort: Ort = { art: 'ordner', pfad: wahl };
  const e = await entsperren(r.dateien, r.bilder, ort); if (!e) return;
  await mitLadenSofort(`„${wahl}“ wird geöffnet …`, () => geladen(e.dateien, ort, e.bilder, r.stand, e));
}

function geladen(dateien: Dateien, ort: Ort, bilder: Record<string, Uint8Array>, stand?: Stand, schutz?: Entsperrt) {
  const projektDateien = Object.fromEntries(Object.entries(dateien).filter(([k]) => istProjektdatei(k)));
  const { projekt, warnungen } = dateienZuProjekt(projektDateien);
  // aus einem Paket kommen die Fotos neu in einen Ordner; aus einem Ordner liegen sie schon dort
  bilderSetzen(bilder, ort.art === 'ordner');
  const s = schutz?.schutz ?? null; const lk = !!schutz?.alsLehrkraft;
  if (ort.art === 'ordner') projektSetzen(projekt, ort, projektDateien, false, dateien, stand ?? {}, s, lk);
  else projektSetzen(projekt, ort, projektDateien, false, {}, {}, s, lk);
  zuletztMerken(ort);
  for (const d of schutz?.klar ?? []) schutzZustand.klar.add(d);
  if (schutz?.kaputt.length) warnungen.push(...schutz.kaputt.map(d => `${d}: beschädigt oder nicht zu diesem Projekt gehörig`));
  if (warnungen.length) void dialog({
    titel: 'Projekt geöffnet, mit Lücken', abbruch: 'ok', breite: 480,
    inhalt: `<p>Einige Dateien im Projektordner waren nicht lesbar und fehlen jetzt:</p><ul class="hliste">${warnungen.map(w => `<li>${esc(w)}</li>`).join('')}</ul><p>Beim nächsten Speichern werden sie nicht überschrieben.</p>`,
    knoepfe: [{ wert: 'ok', text: 'Verstanden', art: 'primaer' }],
  });
  else meldung(`„${projekt.name}“ geöffnet${s ? lk ? ', als Lehrkraft' : ', geschützt' : ''}.`);
  if (s) void lehrAbgleichen();
}

async function oeffnenFehler(e: unknown) {
  await dialog({
    titel: 'Öffnen hat nicht geklappt', abbruch: 'ok', breite: 460,
    inhalt: `<p>${esc(e instanceof Error ? e.message : String(e))}</p>`,
    knoepfe: [{ wert: 'ok', text: 'Verstanden', art: 'primaer' }],
  });
}

/* ───────── Dialoge ───────── */
const radios = (name: string, liste: readonly { id: string; zeile1: string; zeile2: string }[], gewaehlt: string) =>
  liste.map(e => `<label class="wahl"><input type="radio" name="${name}" value="${esc(e.id)}"${e.id === gewaehlt ? ' checked' : ''}><span><b>${esc(e.zeile1)}</b><small>${esc(e.zeile2)}</small></span></label>`).join('');
function heute(): string { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
/** nächster Montag (oder heute, wenn Montag) */
const naechsterMontag = () => { const h = heute(); const wt = new Date(h + 'T12:00:00').getDay(); return tageDazu(h, (8 - wt) % 7); };

async function neuesProjektDialog(): Promise<void> {
  if (!(await ungespeichertOk())) return;
  const inhalt = `
    <label class="feld"><span>Name des Projekts</span><input id="npName" type="text" maxlength="${NAME_MAX}" value="Neues Projekt" autocomplete="off"></label>
    <fieldset class="wahlgruppe"><legend>Stufe</legend>${radios('npStufe', STUFEN.map(s => ({ id: s.id, zeile1: s.name, zeile2: s.klassen })), 'einstieg')}</fieldset>
    <fieldset class="wahlgruppe"><legend>Vorgehen</legend>${radios('npVorgehen', VORGEHEN.map(v => ({ id: v.id, zeile1: v.name, zeile2: v.erklaerung })), lehr().vorgehen)}</fieldset>
    <p class="fehlertext" id="npFehler" role="alert" hidden></p>`;
  let ergebnis = null as Projekt | null;
  const w = await dialog({
    titel: 'Neues Projekt', inhalt, abbruch: 'abbrechen', breite: 480, fokus: '#npName',
    knoepfe: [{ wert: 'abbrechen', text: 'Abbrechen' }, { wert: 'anlegen', text: 'Anlegen', art: 'primaer' }],
    pruefen: (_w, d) => {
      const wert = (n: string) => (d.querySelector<HTMLInputElement>(`input[name="${n}"]:checked`)?.value) || '';
      const r = neuesProjekt({ name: d.querySelector<HTMLInputElement>('#npName')!.value, stufe: wert('npStufe'), vorgehen: wert('npVorgehen') });
      const f = d.querySelector<HTMLElement>('#npFehler')!;
      if (!r.ok) { f.textContent = r.fehler; f.hidden = false; d.querySelector<HTMLInputElement>('#npName')!.focus(); return false; }
      const p = leeresProjekt(r.projekt);
      p.termine = [{ id: 'T-01', titel: 'Projektbeginn', datum: heute(), art: 'beginn' }, { id: 'T-02', titel: 'Abgabe', datum: '', art: 'abgabe' }];
      ergebnis = p; return true;
    },
  });
  const neu = ergebnis;
  if (w !== 'anlegen' || !neu) return;
  bilderSetzen({}, true);
  projektSetzen(neu, null, {}, true);
  meldung(`Projekt „${neu.name}“ angelegt. Speichern mit Strg+S.`);
}

const cursorAnsEnde = (el: HTMLInputElement) => { el.focus(); el.setSelectionRange(el.value.length, el.value.length); };

/** Vorlagen zur Auswahl: eingebaut, im Tauschordner der Klasse und eine gerade geöffnete Datei */
interface VorlageEintrag { v: Vorlage; quelle: string }
async function vorlagenSammeln(extra: VorlageEintrag[] = []): Promise<VorlageEintrag[]> {
  const liste: VorlageEintrag[] = [...extra];
  for (const d of await speicher.vorlagenImOrdner(lehr().tauschordner)) {
    try { const q = nurName(d.pfad); if (!liste.some(x => x.quelle === q)) liste.push({ v: vorlageLesen(d.text), quelle: q }); } catch { /* keine gültige Vorlage */ }
  }
  return [...liste, ...VORLAGEN.map(v => ({ v, quelle: 'eingebaut' }))];
}
const vorlageZeile = (x: VorlageEintrag, i: number) => ({ id: String(i), zeile1: `${x.v.name}${x.v.klasse ? ' · ' + x.v.klasse : ''}`, zeile2: `${x.v.auftrag}${x.v.dauer ? ' ' + x.v.dauer + '.' : ''}${x.quelle === 'eingebaut' ? '' : ` (${x.quelle})`}` });

async function vorlageDialog(vorgabe?: VorlageEintrag): Promise<void> {
  if (!(await ungespeichertOk())) return;
  let extra: VorlageEintrag[] = vorgabe ? [vorgabe] : [];
  for (;;) {
    const liste = await vorlagenSammeln(extra);
    const v = liste[0].v;
    const inhalt = `
      <fieldset class="wahlgruppe vorlagenwahl"><legend>Vorlage</legend>${radios('vlId', liste.map(vorlageZeile), '0')}</fieldset>
      <label class="feld"><span>Name des Projekts</span><input id="vlName" type="text" maxlength="${NAME_MAX}" value="${esc(nameVorschlag(v.name))}" autocomplete="off"></label>
      <label class="feld"><span>Projektbeginn</span><input id="vlBeginn" type="date" value="${naechsterMontag()}"></label>
      <p class="leer-text klein">Aus dem Beginn ergeben sich Phasen, Meilensteine und Abgabe. Ihr könnt sie später ändern.</p>
      <p class="fehlertext" id="vlFehler" role="alert" hidden></p>`;
    let ergebnis = null as Projekt | null;
    const p = dialog({
      titel: 'Projektvorlage starten', inhalt, abbruch: 'abbrechen', breite: 540, fokus: '#vlName', klasse: 'vorlagestart',
      knoepfe: [{ wert: 'datei', text: 'Aus Datei …' }, { wert: 'abbrechen', text: 'Abbrechen' }, { wert: 'starten', text: 'Starten', art: 'primaer' }],
      pruefen: (w, d) => {
        if (w !== 'starten') return true;
        const f = d.querySelector<HTMLElement>('#vlFehler')!;
        const x = liste[Number(d.querySelector<HTMLInputElement>('input[name="vlId"]:checked')?.value || 0)];
        const r = neuesProjekt({ name: d.querySelector<HTMLInputElement>('#vlName')!.value, stufe: x.v.stufe, vorgehen: x.v.vorgehen });
        const beginn = d.querySelector<HTMLInputElement>('#vlBeginn')!.value;
        if (teamnameFehlt(d.querySelector<HTMLInputElement>('#vlName')!.value, x.v.name)) {
          f.textContent = 'Schreibt hinter „Team“ noch euren Teamnamen, damit die Lehrkraft eure Projekte unterscheiden kann.'; f.hidden = false;
          cursorAnsEnde(d.querySelector<HTMLInputElement>('#vlName')!); return false;
        }
        if (!r.ok) { f.textContent = r.fehler; f.hidden = false; return false; }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(beginn)) { f.textContent = 'Wähle den Projektbeginn.'; f.hidden = false; return false; }
        ergebnis = ausVorlage(x.v, r.projekt.name, beginn); return true;
      },
    });
    // Name folgt der gewählten Vorlage, solange niemand ihn geändert hat
    const d = document.querySelector<HTMLDialogElement>('dialog.vorlagestart')!;
    const name = d.querySelector<HTMLInputElement>('#vlName')!; let selbst = false;
    cursorAnsEnde(name);
    name.addEventListener('input', () => { selbst = true; });
    d.querySelectorAll<HTMLInputElement>('input[name="vlId"]').forEach(r => r.addEventListener('change', () => { if (!selbst) name.value = nameVorschlag(liste[Number(r.value)].v.name); }));
    const w = await p;
    if (w === 'datei') {
      try {
        const datei = await speicher.vorlageWaehlen(); if (!datei) continue;
        extra = [{ v: vorlageLesen(datei.text), quelle: nurName(datei.pfad) }, ...extra.filter(x => x.quelle !== nurName(datei.pfad))];
      } catch (e) { await oeffnenFehler(e); }
      continue;
    }
    const neu = ergebnis;
    if (w !== 'starten' || !neu) return;
    bilderSetzen({}, true);
    // auf Schul-Laptops, Beamern und bei großer Schrift zugeklappt, damit Tabellen und Board den Platz haben
    z.vf = { offen: true, zu: innerWidth / (z.einstellungen.groesse / 100) < 1500 }; vfMerken();
    projektSetzen(neu, null, {}, true);
    meldung(`„${neu.name}“ aus der Vorlage angelegt. Speichern mit Strg+S.`);
    return;
  }
}

/** Vorlagen-Editor (Lehrkraft-Bereich › Vorlagen): Vorlage wählen, bearbeiten, als .pwvorlage speichern */
async function vorlagenEditor(): Promise<void> {
  let extra: VorlageEintrag[] = [];
  let start: Vorlage | null = null;
  while (!start) {
    const liste = await vorlagenSammeln(extra);
    let wahl = '';
    const w = await dialog({
      titel: 'Welche Vorlage bearbeiten?', abbruch: 'abbrechen', breite: 540,
      inhalt: `<fieldset class="wahlgruppe vorlagenwahl"><legend>Ausgangspunkt</legend>${radios('veId', [...liste.map(vorlageZeile), { id: 'leer', zeile1: 'Leere Vorlage', zeile2: 'Alles selbst eintragen.' }], '0')}</fieldset>
        <p class="leer-text klein">Eingebaute Vorlagen bleiben unverändert: Du speicherst eine Kopie als eigene Datei${lehr().tauschordner ? ', am besten im Tauschordner der Klasse' : ''}.</p>`,
      knoepfe: [{ wert: 'datei', text: 'Aus Datei …' }, { wert: 'abbrechen', text: 'Abbrechen' }, { wert: 'weiter', text: 'Bearbeiten …', art: 'primaer' }],
      pruefen: (_w, d) => { wahl = d.querySelector<HTMLInputElement>('input[name="veId"]:checked')?.value || '0'; return true; },
    });
    if (w === 'abbrechen') return;
    if (w === 'datei') {
      try { const datei = await speicher.vorlageWaehlen(); if (datei) extra = [{ v: vorlageLesen(datei.text), quelle: nurName(datei.pfad) }]; } catch (e) { await oeffnenFehler(e); }
      continue;
    }
    const x = wahl === 'leer' ? null : liste[Number(wahl)];
    start = x ? (x.quelle === 'eingebaut' ? { ...structuredClone(x.v), id: `${x.v.id}-eigen`, name: `${x.v.name} (eigene)` } : x.v) : leereVorlage();
  }
  const v = await vorlageBearbeiten(start);
  if (!v) return;
  try {
    const ziel = await speicher.vorlageSpeichern(vorlageDateiname(v), vorlageText(v), lehr().tauschordner);
    if (ziel) meldung(`Vorlage „${v.name}“ gespeichert${isTauri() ? '' : ' (heruntergeladen)'}. Teams starten sie über Datei › Projektvorlage starten.`);
  } catch (e) { await speicherFehler(e); }
}

async function loesungFestlegenDialog(): Promise<void> {
  const p = z.projekt; if (!p) return;
  const ok = loesungFestlegbar(p); if (!ok.ok) { meldung(ok.grund); return; }
  const l = p.loesung;
  const kandidaten = l.varianten.filter(v => varianteVollstaendig(l, v) && ergebnis(l, v.id) !== null);
  const beste = besteVarianten(l);
  const vor = l.gewaehlt && kandidaten.some(v => v.id === l.gewaehlt) ? l.gewaehlt : beste[0] ?? kandidaten[0].id;
  const pflicht = !!p.vorlage?.skizzePflicht;
  const inhalt = `
    <fieldset class="wahlgruppe"><legend>Variante</legend>${radios('lfV', kandidaten.map(v => ({ id: v.id, zeile1: v.name, zeile2: `Ergebnis ${String(ergebnis(l, v.id)).replace('.', ',')} %${beste.includes(v.id) ? ' · die meisten Punkte' : ''}` })), vor)}</fieldset>
    <label class="feld"><span>Begründung (Pflicht)</span><textarea id="lfBegr" rows="4" placeholder="Warum diese Variante? Zum Beispiel: die meisten Punkte, und die Zahnräder können wir selbst lasern.">${esc(l.begruendung)}</textarea></label>
    <p class="leer-text klein">Ihr dürft auch eine Variante mit weniger Punkten wählen, wenn ihr es begründet.</p>
    <div class="feld"><span>Ideenskizze${pflicht ? ' (Pflicht)' : ''}</span><div class="lf-skizze"><span id="lfSkizzen" class="leer-text klein"></span><button type="button" class="knopf" id="lfSkizze">${symbolHtml('skizze', 15)}Foto der Skizze …</button></div></div>
    <p class="fehlertext" id="lfFehler" role="alert" hidden></p>`;
  let wahl = ''; let begr = '';
  const skizzen = [...(l.skizzen ?? [])];
  const w0 = dialog({
    titel: 'Lösung festlegen', inhalt, abbruch: 'abbrechen', breite: 480, fokus: '#lfBegr', klasse: 'lf-dialog',
    knoepfe: [{ wert: 'abbrechen', text: 'Abbrechen' }, { wert: 'fest', text: 'Festlegen', art: 'primaer' }],
    pruefen: (_w, d) => {
      wahl = d.querySelector<HTMLInputElement>('input[name="lfV"]:checked')?.value || '';
      begr = d.querySelector<HTMLTextAreaElement>('#lfBegr')!.value.trim();
      const f = d.querySelector<HTMLElement>('#lfFehler')!;
      if (begr.length < 10) { f.textContent = 'Schreibt in ein, zwei Sätzen, warum ihr diese Variante wählt.'; f.hidden = false; d.querySelector<HTMLElement>('#lfBegr')!.focus(); return false; }
      if (pflicht && !skizzen.length) { f.textContent = 'Fügt ein Foto eurer Ideenskizze ein, zum Beispiel aus dem Arbeitsheft.'; f.hidden = false; d.querySelector<HTMLElement>('#lfSkizze')!.focus(); return false; }
      return true;
    },
  });
  const zahl = () => { const e = document.querySelector<HTMLElement>('dialog.lf-dialog #lfSkizzen'); if (e) e.textContent = skizzen.length ? `${skizzen.length} ${skizzen.length === 1 ? 'Skizze' : 'Skizzen'} eingefügt` : 'noch keine'; };
  zahl();
  document.querySelector<HTMLButtonElement>('dialog.lf-dialog #lfSkizze')?.addEventListener('click', () => void fotosWaehlen(true).then(n => { skizzen.push(...n); zahl(); }));
  const w = await w0;
  if (w !== 'fest' || !wahl) return;
  const name = l.varianten.find(v => v.id === wahl)?.name ?? wahl;
  aendern(`Lösung festgelegt: ${name}`, q => { q.loesung.gewaehlt = wahl; q.loesung.begruendung = begr; if (skizzen.length) q.loesung.skizzen = skizzen.slice(0, 12); });
  meldung(`${name} ist eure Lösung.${p.vorlage ? ' Zeigt sie eurer Lehrkraft zur Freigabe.' : ''}`);
}

async function startbild(): Promise<void> {
  const reste = notfaelle();
  const wann = (n: Notfall) => { const d = new Date(n.zeit); return isNaN(+d) ? '' : `, zuletzt am ${d.toLocaleDateString('de-DE')} um ${uhrzeit(n.zeit)}`; };
  const inhalt = `
    <div class="start-marke"><b>Projekt<span>Werk</span></b><small>Projekte planen, umsetzen und dokumentieren</small></div>
    ${reste.map((n, i) => `<div class="notfall"><p><b>Nicht gespeicherte Arbeit gefunden:</b> „${esc(n.projekt.name)}“${wann(n)}.</p><button class="knopf still" data-notfall-weg="${i}">Verwerfen</button><button class="knopf" data-notfall="${i}">${symbolHtml('rueck', 15)}Wiederherstellen</button></div>`).join('')}
    <p class="start-frage">Woran arbeitet ihr heute?</p>
    <div class="kacheln">
      <button class="kachel" id="sbOeffnen">${symbolHtml('oeffnen', 20)}<b>Team-Projekt öffnen</b><small>${isTauri() ? 'projekt.pw im Tauschordner eurer Klasse oder ein Paket' : 'ein Paket (.pwz)'}</small></button>
      <button class="kachel" id="sbVorlage">${symbolHtml('vorlage', 20)}<b>Projektvorlage starten</b><small>Thema und Rahmen von der Lehrkraft</small></button>
      <button class="kachel breit${lsLesen(SPEICHER.rundgang) ? '' : ' neu'}" id="sbRundgang">${symbolHtml('rundgang', 20)}<b>Methode kennenlernen${lsLesen(SPEICHER.rundgang) ? '' : ' <span class="chip">Neu hier?</span>'}</b><small>Rundgang mit Übungsprojekt Papierturm: alle Schritte in zehn Minuten</small></button>
    </div>
    ${zuletztAn() ? `<section class="start-zuletzt" aria-label="Zuletzt geöffnet"><p class="mkopf">Zuletzt geöffnet</p>${zuletzt.length
      ? zuletzt.map((e, i) => { const n = zuletztName(e); return `<button type="button" data-zuletzt="${i}" title="${esc(e.pfad)}">${zuletztSymbol(e, 15)}<b>${esc(n.name)}</b><small>${esc(n.ordner)}</small></button>`; }).join('')
      : '<p class="mleer">Noch keine Dateien geöffnet</p>'}</section>` : ''}`;
  let aktion = '';
  const p = dialog({
    titel: 'Willkommen', inhalt, abbruch: 'zu', breite: 560, klasse: 'startbild',
    knoepfe: [{ wert: 'zu', text: 'Schließen' }, { wert: 'neu', text: 'Neues Projekt', art: 'primaer' }],
  });
  const d = document.querySelector<HTMLDialogElement>('dialog.startbild')!;
  const schliessen = (a: string) => { aktion = a; d.querySelector<HTMLButtonElement>('footer button')!.click(); };
  d.querySelector<HTMLButtonElement>('#sbOeffnen')!.onclick = () => schliessen('oeffnen');
  d.querySelector<HTMLButtonElement>('#sbVorlage')!.onclick = () => schliessen('vorlage');
  d.querySelector<HTMLButtonElement>('#sbRundgang')!.onclick = () => schliessen('rundgang');
  let welcher = -1;
  d.querySelectorAll<HTMLButtonElement>('[data-zuletzt]').forEach(b => { b.onclick = () => { welcher = Number(b.dataset.zuletzt); schliessen('zuletzt'); }; });
  d.querySelectorAll<HTMLButtonElement>('[data-notfall]').forEach(b => { b.onclick = () => { welcher = Number(b.dataset.notfall); schliessen('notfall'); }; });
  d.querySelectorAll<HTMLButtonElement>('[data-notfall-weg]').forEach(b => { b.onclick = () => { welcher = Number(b.dataset.notfallWeg); schliessen('notfallWeg'); }; });
  const w = await p;
  if (aktion === 'oeffnen') await oeffnen();
  else if (aktion === 'zuletzt') await zuletztOeffnen(zuletzt[welcher]);
  else if (aktion === 'vorlage') await vorlageDialog();
  else if (aktion === 'rundgang') await rundgangStarten();
  else if (aktion === 'notfallWeg') {
    const n = reste[welcher];
    if (await frage('Sicherung verwerfen?', `Die nicht gespeicherte Arbeit an „${n.projekt.name}“ ist danach weg.`, 'Verwerfen', true)) ablageSchreiben(reste.filter(x => x !== n));
    await startbild();
  } else if (aktion === 'notfall') {
    const n = reste[welcher];
    if (!(await ungespeichertOk())) return;
    bilderSetzen({}, true); projektSetzen(n.projekt, n.ort, n.alt || {}, true);
    notfallSchreiben(); ablageSchreiben(reste.filter(x => x !== n)); // erst neu sichern, dann aus der Ablage nehmen
    meldung(`„${n.projekt.name}“ wiederhergestellt. Speichert jetzt mit Strg+S.`);
  }
  else if (w === 'neu') await neuesProjektDialog();
}

/* ───────── Mitmach-Rundgang mit dem Einstiegsprojekt ───────── */

/** Einstiegsprojekt „Papierturm“ anlegen und durch die sechs Schritte führen */
async function rundgangStarten(): Promise<void> {
  if (!(await ungespeichertOk())) return;
  const p = ausVorlage(METHODE, 'Papierturm Übung', heute());
  bilderSetzen({}, true);
  z.vf = { offen: false, zu: false }; vfMerken();
  projektSetzen(p, null, {}, true);
  lsSchreiben(SPEICHER.rundgang, 'gesehen');
  const pr = () => z.projekt!;
  const start = { anf: p.anforderungen.length, tl: p.loesung.teilloesungen.length };
  const gehe = (s: Schritt, teil?: string) => () => { z.auswahl = null; kontext.springen(s, teil, null); };
  const schritte: RundgangSchritt[] = [
    { titel: 'Willkommen zum Rundgang', text: 'Ihr baut einen <b>Papierturm</b>: so hoch wie möglich, oben liegt ein Tennisball. Dabei lernst du die Schritte eines Projekts kennen. An einigen Stellen machst du selbst etwas. Du kannst den Rundgang jederzeit beenden und später über <b>Menü → Rundgang</b> wieder starten.' },
    { titel: 'Die Schritte', ziel: '#schrittleiste', text: 'Links stehen die Schritte von der Idee bis zur Doku, geordnet nach Phasen: <b>Start</b>, <b>Umsetzung</b>, <b>Abschluss</b> und die Dokumentation. Arbeitet ihr in Sprints, kommen <b>Planen</b> und <b>Sprint-Ende</b> dazu. Ein Klick wechselt den Schritt, mit der Tastatur geht es mit <kbd>Alt</kbd> und der Ziffer.' },
    { titel: '1 Auftrag', ziel: '[data-k="team-ich"] || #arbeitsflaeche', vorher: gehe('auftrag'), text: 'Hier stehen Thema, Ziel, Team und Termine. Die Lehrkraft hat den Auftrag schon eingetragen.', aufgabe: 'Trag deinen Namen ins Team ein.', erledigt: () => pr().team.some(m => m.name.trim() !== '') },
    { titel: '2 Anforderungen', ziel: '#hauptaktion', vorher: gehe('anforderungen', 'liste'), text: 'Was muss der Turm können? <b>Festforderungen</b> (F) müssen erfüllt sein, <b>Wunschforderungen</b> (W) sollen möglichst gut erfüllt sein. Zu jeder gehört ein Prüfkriterium: Wie testet ihr das?', aufgabe: 'Lege eine eigene Anforderung an, zum Beispiel „In 30 Minuten gebaut“.', erledigt: () => pr().anforderungen.length > start.anf },
    { titel: '3 Lösungsideen', ziel: '[data-k^="tl-neu-"] || #arbeitsflaeche', vorher: gehe('loesung', 'kasten'), text: 'Im <b>morphologischen Kasten</b> sammelt ihr zu jeder Funktion mehrere Ideen. Danach stellt ihr Varianten zusammen, bewertet sie und legt eine Lösung fest.', aufgabe: 'Schreib eine eigene Idee in eine Zeile, zum Beispiel „Dreiecke aus gefaltetem Papier“.', erledigt: () => pr().loesung.teilloesungen.filter(t => t.text.trim()).length > start.tl },
    { titel: '4 Durchführung', ziel: '[data-k="k-neu"] || #arbeitsflaeche', vorher: gehe('umsetzung', 'board'), text: 'Auf dem <b>Board</b> stehen eure Arbeitspakete: Zu tun, In Bearbeitung, Erledigt. Wer etwas anfängt, zieht die Karte weiter. Oben führt der Streifen durch die Stunde: Am Ende schreibt jede und jeder einen <b>Stundenabschluss</b>.', aufgabe: 'Lege ein Arbeitspaket an, zum Beispiel „Röhren rollen“.', erledigt: () => pr().karten.length > 0 },
    { titel: '5 Prüfen', ziel: 'td.ergebnis || #arbeitsflaeche', vorher: gehe('pruefen', 'testplan'), text: 'Im Abschluss prüft ihr im <b>Testplan</b> jede Anforderung: Was kam heraus, ist sie erfüllt? Fotos und Messwerte sind die Belege. Hier bereitet ihr auch die Präsentation vor und schreibt eure Reflexion.', aufgabe: 'Trag bei einer Anforderung ein Ergebnis ein.', erledigt: () => pr().tests.some(t => t.ergebnis !== '') },
    { titel: '6 Dokumentation', ziel: '.teilreiter || #arbeitsflaeche', vorher: gehe('doku', 'vorschau'), text: 'Aus allem, was ihr eingetragen habt, entsteht die <b>Doku</b> von selbst. Ihr ergänzt nur noch Deckblatt und Fotos und speichert sie als PDF.' },
    { titel: 'Projektcheck', ziel: '#stCheck', text: 'Unten links zeigt die Ampel, ob noch etwas fehlt. Ein Klick öffnet rechts den <b>Projektcheck</b> mit Hinweisen, die dich direkt an die richtige Stelle bringen.' },
    { titel: 'Speichern', ziel: '#kSpeichern', text: 'Mit <kbd>Strg</kbd>+<kbd>S</kbd> speicherst du. Für euer echtes Projekt startet ihr über <b>Datei → Projektvorlage starten</b> die Vorlage eurer Lehrkraft. Viel Erfolg!' },
  ];
  rundgang(schritte, bisZumEnde => meldung(bisZumEnde ? 'Rundgang geschafft. Das Übungsprojekt bleibt offen, du kannst weiter ausprobieren.' : 'Rundgang beendet. Du startest ihn wieder über Menü → Rundgang.'));
}

async function ueberDialog(): Promise<void> {
  const inhalt = `
    <p><b>ProjektWerk ${esc(version)}</b>. Schülerprojekte nach VDI 2222 und Scrum planen, umsetzen und dokumentieren. Teil der Werk-Familie mit ${programmNamen('und')}: deren Dateien hängt ihr an Arbeitspakete und Tests.</p>
    <p>Freie Software unter der GNU General Public License, Version 3 oder später. Läuft offline, ohne Konto und ohne Cloud.</p>
    <p class="hkopf">Verwendete Bibliotheken</p>
    <div id="biblListe" class="bibl"><p class="leer-text">Wird geladen …</p></div>`;
  const p = dialog({ titel: 'Über ProjektWerk', inhalt, abbruch: 'zu', breite: 560, knoepfe: [{ wert: 'zu', text: 'Schließen', art: 'primaer' }] });
  void import('./ui/bibliotheken').then(m => m.bibliothekenZeigen($('#biblListe'))).catch(() => { $('#biblListe').innerHTML = '<p class="leer-text">Die Liste ließ sich nicht laden.</p>'; });
  await p;
}

/* ───────── Lehrkraft (Etappe 5) ───────── */
/** Einstellungen der Lehrkraft wirken lassen: Fotos, Modus in der Kopfzeile, Projektcheck */
function lehrAnwenden() {
  const e = lehr();
  kanteSetzen(e.fotosMax);
  const chip = $('#modusChip'); const pruef = e.modus === 'pruefen';
  chip.innerHTML = pruef ? `${symbolHtml('schloss', 12)}Prüfungsmodus` : 'Lernmodus';
  chip.classList.toggle('pruefung', pruef);
  chip.title = pruef ? 'Prüfungsmodus: keine Beispiele, die Abgabe-Sperre gilt. Den Modus stellt die Lehrkraft ein (Menü › Lehrkraft-Bereich).'
    : 'Lernmodus: Hilfen und Beispiele sind sichtbar. Den Modus stellt die Lehrkraft ein (Menü › Lehrkraft-Bereich).';
  zuletztZeichnen();
  if (!e.notfallSicherung) { lsLoeschen(SPEICHER.notfall); lsLoeschen(SPEICHER.notfallAlt); }
  allesZeichnen();
}
function lehrPcMerken(pc: LehrEinstellungen) {
  z.lehrPc = pc; lsSchreiben(SPEICHER.lehrkraft, JSON.stringify(pc));
  void schulDatei().then(t => { z.schulText = t; z.lehr = wirksam(pc, t); lehrAnwenden(); });
}
/** Geltende PIN; den Hash der Standard-PIN setzt der Bau ein (Umgebungsvariable, nicht im Repository) */
const pin = () => pinStand(z.lehr, z.lehrPc, import.meta.env.VITE_STANDARD_PIN_HASH);
/** PIN fragen (ohne Standard-PIN beim ersten Mal festlegen); `zweck` erklärt, wofür */
const lehrkraftAusweisen = (zweck: string) => pinFragen(z.lehr, pin(), zweck, hash => lehrPcMerken({ ...z.lehrPc, pinHash: hash }));

/** Menü › Lehrkraft-Bereich: alles für die Lehrkraft hinter der PIN; beim Schließen ist wieder gesperrt */
async function lehrkraftBereichOeffnen(): Promise<void> {
  if (!(await lehrkraftAusweisen('Der Lehrkraft-Bereich ist durch eine PIN geschützt.'))) return;
  await lehrkraftBereich({
    stand: () => ({ w: z.lehr, pin: pin() }),
    setzen: teil => lehrPcMerken({ ...z.lehrPc, ...teil }),
    pinAendern: () => pinAendern(hash => { lehrPcMerken({ ...z.lehrPc, pinHash: hash }); meldung('Die neue PIN gilt ab jetzt.'); }),
    ordnerWaehlen: async () => { const o = await speicher.ordnerWaehlen('Tauschordner der Klasse wählen'); if (o) await ordnerMerkenMelden(o); return o; },
    schluessel: lehrSchluesselVerwalten,
    gemerkt: gemerkteOrdnerDialog,
    laufwerk: () => laufwerkTesten(PC_ID, z.person),
    vorlagen: vorlagenEditor,
    klasse: klassenuebersichtOeffnen,
  });
  lehrPrivat = null;
}

/* ───────── Klassenübersicht und Bewertungsraster (Lehrkraft, Konzept 5.9) ───────── */

const bewertungen = (): Record<string, Bewertung> => bewertungenLesen(lsLesen(SPEICHER.bewertung));

/** Alle Projektordner im Ordner der Klasse lesen (ohne Fotos) */
async function klasseLaden(ordner: string): Promise<KlassenDaten> {
  const liste = await speicher.projekteIn(ordner);
  const teams: TeamStand[] = []; const fehler: KlassenDaten['fehler'] = [];
  for (const o of liste) {
    try { teams.push(teamStand(o, (await teamTexte(o)).dateien, heute(), lehr().pruefungenAus)); }
    catch (e) { fehler.push({ ordner: o, grund: e instanceof Error ? e.message : String(e) }); }
  }
  teams.sort((a, b) => (a.projekt.name || a.ordner).localeCompare(b.projekt.name || b.ordner, 'de'));
  return { ordner, teams, fehler };
}

/**
 * In den Projektordner eines Teams schreiben (Freigabe, Rückmeldung): frisch einlesen, ändern, nur Geändertes
 * schreiben, nie etwas löschen; dazu ein Eintrag im Verlauf unter „Lehrkraft“. Das Team sieht es beim nächsten Einlesen.
 */
async function teamSchreiben(ordner: string, was: string, fn: (p: Projekt) => void): Promise<TeamStand | null> {
  try {
    const { dateien, s } = await teamTexte(ordner);
    const alt = Object.fromEntries(Object.entries(dateien).filter(([k]) => istProjektdatei(k)));
    const p = dateienZuProjekt(alt).projekt;
    const vorher = fingerabdruck(p);
    fn(p);
    const plan = schreibplan(p, alt, LEHRKRAFT, jetzt());
    const schreiben = { ...plan.schreiben };
    if (Object.keys(schreiben).length) {
      const vd = verlaufDatei(heute(), LEHRKRAFT, PC_ID);
      schreiben[vd] = verlaufAnhaengen(dateien[vd], [{ zeit: jetzt(), wer: LEHRKRAFT, was, ziele: betroffen(vorher, fingerabdruck(p)) }]);
      const lw = s ? geschuetzt(laufwerk(), { aktuell: () => s, kopfNeu() { /* nur für dieses Schreiben */ }, entfernt() { /* dito */ }, klar: new Set() }) : laufwerk();
      await lw.schreiben(ordner, schreiben, [], {});
    }
    return teamStand(ordner, { ...dateien, ...schreiben }, heute(), lehr().pruefungenAus);
  } catch (e) {
    await dialog({ titel: 'Schreiben hat nicht geklappt', abbruch: 'ok', breite: 460, inhalt: `<p>Der Projektordner des Teams ist nicht erreichbar oder nicht beschreibbar.</p><p class="mono klein">${esc(e instanceof Error ? e.message : String(e))}</p>`, knoepfe: [{ wert: 'ok', text: 'Verstanden', art: 'primaer' }] });
    return null;
  }
}

/** Im Dialog gewählten Ordner für den nächsten Start merken; ist er zu weit gefasst, sagen, warum nicht */
async function ordnerMerkenMelden(o: string): Promise<void> {
  const grund = await speicher.ordnerMerken(o);
  if (grund) meldung(`${nurName(o) || o}: wird nicht gemerkt. ${grund} Nach einem Neustart wählst du ihn neu.`);
}

/** Lehrkraft-Bereich › Rechner › Gemerkte Ordner: ansehen und vergessen */
async function gemerkteOrdnerDialog(): Promise<void> {
  for (;;) {
    const liste = await speicher.gemerkteOrdner();
    let weg = -1;
    const offen = dialog({
      titel: 'Gemerkte Ordner', abbruch: 'zu', breite: 560, klasse: 'go',
      inhalt: `<p>Ordner, die du im Dialog gewählt hast (Ordner der Klasse, Tauschordner), darf ProjektWerk auch nach einem Neustart lesen und schreiben. Gemerkt werden höchstens 10, ganze Laufwerke, der Benutzerordner und Systemordner nie.</p>
        ${liste.length ? `<ul class="go-liste">${liste.map((o, i) => `<li><span class="mono">${esc(o)}</span><button type="button" class="knopf klein still" data-go="${i}">Vergessen</button></li>`).join('')}</ul>`
          : '<p class="leer-text">Keine Ordner gemerkt.</p>'}
        <p class="leer-text klein">Vergessene Ordner bleiben bis zum Neustart freigegeben. Der Tauschordner aus der Einstellungsdatei der Schul-IT ist immer freigegeben und steht hier nicht.</p>`,
      knoepfe: [...(liste.length ? [{ wert: 'alle', text: 'Alle vergessen', art: 'gefahr' as const }] : []), { wert: 'zu', text: 'Schließen', art: 'primaer' }],
    });
    const d = document.querySelector<HTMLDialogElement>('dialog.go')!;
    d.addEventListener('click', e => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-go]'); if (b) { weg = Number(b.dataset.go); d.querySelector<HTMLButtonElement>('footer [data-wert="zu"]')!.click(); } });
    const w = await offen;
    if (w === 'alle') { await speicher.ordnerVergessen(); meldung('Alle gemerkten Ordner sind vergessen. Ab dem nächsten Start wählst du sie neu.'); continue; }
    if (weg >= 0) { const o = liste[weg]; if (o) { await speicher.ordnerVergessen(o); meldung(`${nurName(o) || o} ist vergessen.`); } continue; }
    return;
  }
}

/** Ordner der Klasse im Dialog wählen und merken (der Dialog gibt ihn frei, auch nach einem Neustart) */
async function klassenordnerWaehlen(start: string): Promise<string | null> {
  const o = await speicher.ordnerWaehlen('Ordner der Klasse wählen (darin die Projektordner der Teams)', start);
  if (o) { lsSchreiben(SPEICHER.klassenordner, o); await ordnerMerkenMelden(o); }
  return o;
}

async function klassenuebersichtOeffnen(): Promise<void> {
  // zuletzt gewählter Ordner der Klasse, sonst der Tauschordner; ist keiner da oder lesbar, einmal im Dialog wählen
  let ordner = (isTauri() && lsLesen(SPEICHER.klassenordner)) || lehr().tauschordner;
  let start: KlassenDaten | null = null;
  if (ordner || !isTauri()) {
    meldung('Die Projektordner werden gelesen …');
    try { start = await klasseLaden(ordner); } catch { start = null; }
  }
  if (!start) {
    const neu = await klassenordnerWaehlen(ordner); if (!neu) return;
    ordner = neu;
    try { start = await klasseLaden(ordner); } catch (e) { meldung(`Der Ordner ist nicht lesbar: ${e instanceof Error ? e.message : String(e)}`); return; }
  }
  await klassenuebersicht(start, {
    laden: klasseLaden,
    ordnerWaehlen: async () => { if (!isTauri()) return null; const o = await klassenordnerWaehlen(ordner); if (o) ordner = o; return o; },
    freigeben: async (t, id, frei) => {
      const x = t.projekt.termine.find(y => y.id === id); if (!x) return null;
      if (!frei && !(await frage('Freigabe zurücknehmen?', `„${x.titel}“ von ${t.projekt.name} gilt dann wieder als nicht freigegeben.`, 'Zurücknehmen'))) return null;
      if (frei && !(await trotzdemFreigeben(t.projekt, x))) return null;
      const neu = await teamSchreiben(t.ordner, frei ? `Meilenstein freigegeben: ${x.titel}` : `Freigabe zurückgenommen: ${x.titel}`, p => {
        const y = p.termine.find(q => q.id === id); if (!y) return;
        if (frei) y.freigegeben = { von: z.person || LEHRKRAFT, am: jetzt() }; else delete y.freigegeben;
      });
      if (neu) meldung(frei ? `„${x.titel}“ ist für ${t.projekt.name} freigegeben.` : 'Die Freigabe ist zurückgenommen.');
      return neu;
    },
    rueckmelden: async (t, ziel, text) => {
      const zeit = jetzt();
      const neu = await teamSchreiben(t.ordner, 'Rückmeldung der Lehrkraft', p => { p.rueckmeldungen.push({ id: rueckmeldungId(zeit), zeit, von: z.person || LEHRKRAFT, ziel, text }); });
      if (neu) meldung(`Die Rückmeldung liegt im Projektordner von ${t.projekt.name}.`);
      return neu;
    },
    bewertung: p => { const b = bewertungen()[p.id] ?? neueBewertung(p); b.name = p.name; return b; },
    bewertungMerken: b => { const alle = bewertungen(); alle[b.projekt] = { ...b, geaendertAm: jetzt() }; lsSchreiben(SPEICHER.bewertung, JSON.stringify(alle)); },
    exportCsv: async (t, b) => {
      const ziel = await speicher.dateiSpeichernUnter(bewertungDateiname(t.projekt, 'csv'), new TextEncoder().encode(bewertungCsv(t.projekt, b)), { name: 'CSV-Tabelle', endung: 'csv' }, lehr().tauschordner);
      if (ziel) meldung(`„${nurName(ziel)}“ gespeichert.`);
    },
    exportPdf: async (t, b) => {
      try {
        meldung('Das PDF wird erstellt …');
        const w = await pdfWerkzeug();
        const pdf = w.pdf(bewertungSetzen(t.projekt, b, w.messen, heute()), {}, { titel: `Bewertungsraster: ${t.projekt.name}`, autor: z.person || LEHRKRAFT });
        const ziel = await speicher.dateiSpeichernUnter(bewertungDateiname(t.projekt, 'pdf'), pdf, { name: 'PDF', endung: 'pdf' }, lehr().tauschordner);
        if (ziel) meldung(`„${nurName(ziel)}“ gespeichert.`);
      } catch (e) { meldung(`Das PDF ließ sich nicht erstellen: ${e instanceof Error ? e.message : String(e)}`); }
    },
    meldung,
  });
}

/* ───────── Menüs ───────── */
function menusAufbauen() {
  document.querySelectorAll<HTMLElement>('[data-symbol]').forEach(el => {
    el.replaceWith(symbol(el.dataset.symbol as SymbolName, Number(el.dataset.groesse || 15)));
  });
  menuAnmelden($('#kDatei'), $('#mDatei'));
  menuAnmelden($('#kMenue'), $('#mMenue'));
  $('#mNeu').onclick = () => void neuesProjektDialog();
  $('#mOeffnen').onclick = () => void oeffnen();
  $('#mVorlage').onclick = () => void vorlageDialog();
  $('#mSpeichern').onclick = () => void speichern();
  $('#mSpeichernUnter').onclick = () => void speichernUnter();
  $('#mPdf').onclick = () => void pdfSpeichern();
  $('#mAbgabe').onclick = () => void abgeben();
  $('#mPraes').onclick = () => void praesentation();
  $('#mSchutz').onclick = () => void schutzMenue();
  $('#schutzChip').onclick = () => void (z.schutzWartet ? schutzNeuErfragen() : schutzMenue());
  $('#kSpeichern').onclick = () => void speichern();
  $('#kRueck').onclick = rueckgaengig;
  $('#kVor').onclick = wiederholen;
  $('#mHilfe').onclick = () => hilfeUmschalten();
  $('#mRundgang').onclick = () => void rundgangStarten();
  $('#mUeber').onclick = () => void ueberDialog();
  $('#mEinstellungen').onclick = () => void einstellungenDialog(z.einstellungen, teil => { z.einstellungen = { ...z.einstellungen, ...teil }; einstellungenAnwenden(); });
  $('#mLehrkraft').onclick = () => void lehrkraftBereichOeffnen();
  $('#kAbschluss').onclick = () => { if (z.projekt) void stundenabschlussDialog(kontext); };
  $('#stKonflikt').onclick = () => void ordnerSpeichern(false);
  $('#stCheck').onclick = () => { z.leisteOffen = true; z.hilfe = false; reiterWaehlen('check'); };
}

/* ───────── Tasten ───────── */
const inTextfeld = (e: KeyboardEvent) => {
  const t = e.target as HTMLElement;
  return t.matches('textarea, select, input:not([type=radio]):not([type=checkbox]):not([type=button])') || t.isContentEditable;
};

function tastenAnmelden() {
  document.addEventListener('keydown', e => {
    if (dialogOffen()) return; // Dialoge regeln ihre Tasten selbst
    const strg = (e.ctrlKey || e.metaKey) && !e.altKey; const taste = e.key.toLowerCase();
    if (e.key === 'Escape') {
      if (alleMenusSchliessen(true)) return;
      if (befehle.abbrechen()) { flaecheZeichnen(); return; }
      if (z.variante) { z.variante = null; neuZeichnen(); return; }
      if (z.auswahl) { z.auswahl = null; (document.activeElement as HTMLElement | null)?.blur(); allesZeichnen(); }
      return;
    }
    if (e.key === 'F1') { e.preventDefault(); hilfeUmschalten(); return; }
    if (e.key === 'F5' && z.projekt) { e.preventDefault(); void praesentation(e.shiftKey); return; }
    if (e.altKey && !e.ctrlKey && /^[1-8]$/.test(e.key)) {
      const s = schrittZurZiffer(Number(e.key), vorgehen());
      if (s) { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur(); setTimeout(() => schrittWaehlen(s), 0); }
      return;
    }
    if (strg && taste === 'n') { e.preventDefault(); void neuesProjektDialog(); return; }
    if (strg && taste === 'o') { e.preventDefault(); void oeffnen(); return; }
    if (strg && taste === 's') {
      e.preventDefault();
      // Feld erst verlassen, damit seine Änderung mitgespeichert wird
      (document.activeElement as HTMLElement | null)?.blur();
      setTimeout(() => void (e.shiftKey ? speichernUnter() : speichern()), 0); return;
    }
    // Rückgängig: im Textfeld zuerst das Feld selbst (wie überall), sonst das Projekt
    if (strg && (taste === 'z' || taste === 'y') && !inTextfeld(e)) {
      e.preventDefault();
      if (taste === 'y' || e.shiftKey) wiederholen(); else rueckgaengig();
      return;
    }
    if (!z.projekt || e.ctrlKey || e.altKey || e.metaKey || inTextfeld(e)) return;
    const werkzeug = werkzeugeImSchritt(z.schritt, stufe(), vorgehen()).find(w => w.taste?.toLowerCase() === taste && !w.spaeter);
    const fn = werkzeug && AKTIONEN[werkzeug.id];
    if (fn) { e.preventDefault(); fn(); }
  });
}

/* ───────── Fenster schließen ───────── */
async function schliessenAnmelden() {
  window.addEventListener('beforeunload', e => { if (z.geaendert && !isTauri()) { e.preventDefault(); } });
  window.addEventListener('resize', () => { lageAnwenden($('#vorlagenfenster'), z.vf.lage ?? null); if (z.projekt && z.schritt === 'loesung' && z.teile.loesung === 'kasten') linienZeichnen($('#arbeitsflaeche'), z.projekt.loesung); });
  if (!isTauri()) return;
  try {
    const { getCurrentWindow } = await import('@tauri-apps/api/window');
    const fenster = getCurrentWindow();
    await fenster.onCloseRequested(async e => {
      if (!z.geaendert) return;
      e.preventDefault();
      if (await ungespeichertOk()) await fenster.destroy();
    });
  } catch { /* ohne Fensterereignisse bleibt die Notfall-Sicherung */ }
}

/* ───────── Start ───────── */
export async function appStarten(): Promise<void> {
  notfallAblegen();
  menusAufbauen();
  schrittleisteAufbauen();
  einstellungenAnwenden();
  tastenAnmelden();
  schrittWaehlen('auftrag');
  void schliessenAnmelden();
  const fl = $('#arbeitsflaeche');
  fl.addEventListener('focusin', e => {
    if (!z.projekt) return;
    if ((z.schritt === 'anforderungen' && z.teile.anforderungen !== 'backlog') || (z.schritt === 'pruefen' && z.teile.pruefen === 'testplan')) zeileGewaehlt(fl, kontext, e.target as HTMLElement);
  });
  fl.addEventListener('click', e => {
    if (z.projekt && z.schritt === 'pruefen' && z.teile.pruefen === 'testplan' && !(e.target as HTMLElement).closest('button,input,select,textarea')) zeileGewaehlt(fl, kontext, e.target as HTMLElement);
  });

  z.person = await anmeldename();
  z.schulText = await schulDatei();
  z.lehr = wirksam(z.lehrPc, z.schulText); lehrAnwenden();
  statusZeichnen();
  window.setInterval(() => void pollen(), EINLESEN_MS);
  window.addEventListener('focus', () => void pollen());

  void beiDateiVonAussen(pfad => void oeffnenPfad(pfad));
  const datei = await startDatei();
  if (datei) await oeffnenPfad(datei, false); else await startbild();
}
