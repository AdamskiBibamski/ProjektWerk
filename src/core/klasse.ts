/**
 * Klassenübersicht (Konzept 5.9): Stand je Team aus seinem Projektordner, nur lesend. Phase, Sprint, Meilensteine,
 * Projektcheck, letzte Aktivität. Zeit nur grob („heute“, „diese Woche“, „älter“), keine Minuten (Konzept 1.4).
 * Rein, damit testbar.
 */
import { ampel, befundeBuendeln, pruefen, type Ampel, type Befund } from './check';
import { befundeFiltern } from './lehrkraft';
import { aktuellePhase, meilensteine, type MeilensteinStand } from './meilensteine';
import { datumLesbar, laufenderSprint, tageDazu, type Projekt } from './modell';
import { dateienZuProjekt, metaLesen, type Dateien } from './ordner';
import { VERLAUF } from './teamverlauf';

/** Name, unter dem die Lehrkraft in Projektordnern von Teams schreibt (Freigabe, Rückmeldung); zählt nicht als Aktivität des Teams */
export const LEHRKRAFT = 'Lehrkraft';

export type Aktivitaet = 'heute' | 'woche' | 'aelter' | '';
export const AKTIVITAET_TEXT: Record<Aktivitaet, string> = { heute: 'heute', woche: 'diese Woche', aelter: 'älter', '': 'noch nie' };

export interface PersonStand {
  id: string; name: string; rolle: string;
  /** Tage mit Einträgen im Tagebuch, Einträge insgesamt */
  tage: number; eintraege: number;
  /** erledigte Arbeitspakete, für die die Person verantwortlich ist (Beleg, keine Wertung) */
  erledigt: number;
  aktiv: Aktivitaet;
  reflexion: boolean;
}

export interface TeamStand {
  ordner: string;
  projekt: Projekt;
  befunde: Befund[];
  ampel: Ampel;
  phase: string;
  sprint: string;
  meilensteine: MeilensteinStand[];
  aktiv: Aktivitaet;
  personen: PersonStand[];
  /** Arbeitspakete je Spalte */
  karten: { zuTun: number; inArbeit: number; erledigt: number };
}

/** „heute“, „diese Woche“ (letzte 7 Tage) oder „älter“ für ein Datum JJJJ-MM-TT… */
export function aktivitaet(iso: string, heute: string): Aktivitaet {
  const tag = iso.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tag)) return '';
  if (tag >= heute) return 'heute';
  return tag > tageDazu(heute, -7) ? 'woche' : 'aelter';
}
const juenger = (a: Aktivitaet, b: Aktivitaet): Aktivitaet => { const r: Aktivitaet[] = ['heute', 'woche', 'aelter', '']; return r.indexOf(a) <= r.indexOf(b) ? a : b; };

/** Stand eines Teams aus den Dateien seines Projektordners. `aus`: abgeschaltete Prüfungen der Lehrkraft */
export function teamStand(ordner: string, d: Dateien, heute: string, aus: readonly string[] = []): TeamStand {
  const p = dateienZuProjekt(d).projekt;
  const befunde = befundeBuendeln(befundeFiltern(pruefen(p, heute), [...aus, ...(p.vorlage?.pruefungenAus ?? [])]));
  let aktiv: Aktivitaet = '';
  const kontoAktiv = new Map<string, Aktivitaet>();
  for (const [pfad, text] of Object.entries(d)) {
    if (pfad.startsWith(VERLAUF + '/')) {
      // verlauf/2026-12-07_lena_ab12cd.json: Tag und Konto stehen im Namen
      const m = /^[^/]+\/(\d{4}-\d{2}-\d{2})_([^_]+)_/.exec(pfad);
      if (m && m[2].toLowerCase() !== LEHRKRAFT.toLowerCase()) { const a = aktivitaet(m[1], heute); kontoAktiv.set(m[2].toLowerCase(), juenger(kontoAktiv.get(m[2].toLowerCase()) ?? '', a)); aktiv = juenger(aktiv, a); }
      continue;
    }
    const meta = metaLesen(text);
    if (meta?.geaendertAm && meta.geaendertVon !== LEHRKRAFT && !pfad.startsWith('rueckmeldung/')) aktiv = juenger(aktiv, aktivitaet(meta.geaendertAm, heute));
  }
  const sp = laufenderSprint(p);
  const beginn = p.termine.find(t => t.art === 'beginn')?.datum ?? '';
  const phase = aktuellePhase(p, heute) || (beginn > heute ? `beginnt ${datumLesbar(beginn)}` : '');
  const fertigeSprints = p.sprints.filter(s => s.status === 'fertig').length;
  const personen: PersonStand[] = p.team.map(m => {
    const tb = p.tagebuch.filter(t => t.person === m.id && t.eintraege.length);
    let a: Aktivitaet = m.konto ? kontoAktiv.get(m.konto.toLowerCase().replace(/[^A-Za-z0-9_-]+/g, '_')) ?? '' : '';
    for (const t of tb) a = juenger(a, aktivitaet(t.datum, heute));
    const r = p.reflexionen.find(x => x.person === m.id);
    return {
      id: m.id, name: m.name || 'ohne Namen', rolle: m.rolle, tage: tb.length, eintraege: tb.reduce((n, t) => n + t.eintraege.length, 0),
      erledigt: p.karten.filter(k => k.spalte === 'erledigt' && k.verantwortlich.includes(m.id)).length, aktiv: a,
      reflexion: !!(r?.produkt.trim() && r.prozess.trim()),
    };
  });
  return {
    ordner, projekt: p, befunde, ampel: ampel(befunde), phase,
    sprint: sp ? `Sprint ${sp.id.replace(/^S-/, '')} läuft` : fertigeSprints ? `${fertigeSprints} ${fertigeSprints === 1 ? 'Sprint' : 'Sprints'} fertig` : '',
    meilensteine: meilensteine(p, heute), aktiv, personen,
    karten: { zuTun: p.karten.filter(k => k.spalte === 'zuTun').length, inArbeit: p.karten.filter(k => k.spalte === 'inArbeit' || k.spalte === 'pruefen').length, erledigt: p.karten.filter(k => k.spalte === 'erledigt').length },
  };
}

/** Meilensteine aller Teams als Spalten: gleiche Titel zusammen, in der Reihenfolge des Datums */
export function meilensteinSpalten(teams: readonly TeamStand[]): string[] {
  const titel = new Map<string, string>();
  for (const t of teams) for (const m of t.meilensteine) { const k = m.termin.titel; const d = m.termin.datum || '9999'; if (!titel.has(k) || d < titel.get(k)!) titel.set(k, d); }
  return [...titel.entries()].sort((a, b) => a[1].localeCompare(b[1])).map(x => x[0]);
}

/** Kennung für eine neue Rückmeldung (ohne Zusammenstöße zwischen zwei PCs) */
export const rueckmeldungId = (zeit: string): string => `R-${zeit.replace(/\D/g, '').slice(0, 14)}-${Math.random().toString(36).slice(2, 6)}`;
