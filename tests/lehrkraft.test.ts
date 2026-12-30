import { describe, it, expect } from 'vitest';
import { belege, bewertungCsv, bewertungenLesen, bewertungSetzen, KOMPETENZEN, neueBewertung } from '../src/core/bewertung';
import { pruefen, type Befund } from '../src/core/check';
import { aktivitaet, LEHRKRAFT, meilensteinSpalten, teamStand } from '../src/core/klasse';
import { befundeFiltern, LEHR_STANDARD, lehrLesen, pinGueltig, pinHash, pinStand, sperreAktiv, wirksam } from '../src/core/lehrkraft';
import { aktuellePhase, meilensteine, pruefungErfuellt } from '../src/core/meilensteine';
import { leereKarte } from '../src/core/modell';
import { dateienZuProjekt, schreibplan } from '../src/core/ordner';
import { ausVorlage, SOLARFAHRZEUG, VORLAGEN, vorlageLesen, vorlageText, WINDKRAFTANLAGE } from '../src/core/vorlagen';

const befund = (id: string): Befund => ({ id, art: 'hinweis', titel: id, warum: '', schritt: 'auftrag' });

describe('Einstellungen der Lehrkraft', () => {
  it('liest Gemerktes, Kaputtes ergibt den Standard', () => {
    expect(lehrLesen(null)).toEqual(LEHR_STANDARD);
    expect(lehrLesen('{kaputt')).toEqual(LEHR_STANDARD);
    expect(lehrLesen(JSON.stringify({ modus: 'pruefen', abgabeSperre: true })).modus).toBe('pruefen');
  });
  it('Datei der Schul-IT gilt vor dem PC; mit „festgelegt“ nur die Datei', () => {
    const pc = { ...LEHR_STANDARD, modus: 'pruefen' as const, vorgehen: 'scrum' as const };
    const a = wirksam(pc, JSON.stringify({ tauschordner: 'T:\\8a' }));
    expect(a.e.modus).toBe('pruefen'); expect(a.e.tauschordner).toBe('T:\\8a'); expect(a.ausDatei.has('tauschordner')).toBe(true);
    const b = wirksam(pc, '\ufeff' + JSON.stringify({ festgelegt: true, abgabeSperre: true }));
    expect(b.festgelegt).toBe(true); expect(b.e.modus).toBe('lernen'); expect(b.e.abgabeSperre).toBe(true);
    expect(wirksam(pc, null).datei).toBe(false);
  });
  it('Prüfungsmodus schaltet die Abgabe-Sperre immer ein', () => {
    expect(sperreAktiv(false, LEHR_STANDARD)).toBe(false);
    expect(sperreAktiv(true, LEHR_STANDARD)).toBe(true);
    expect(sperreAktiv(false, { ...LEHR_STANDARD, modus: 'pruefen' })).toBe(true);
  });
  it('abgeschaltete Prüfgruppen filtern Befunde nach Präfix', () => {
    const b = [befund('sb-thema'), befund('sb-machbar'), befund('team-rolle'), befund('ms-frei-T-02')];
    expect(befundeFiltern(b, ['machbar', 'freigabe']).map(x => x.id)).toEqual(['sb-thema', 'team-rolle']);
  });
  it('PIN: 4–8 Ziffern, Hash ist stabil und hex', async () => {
    expect(pinGueltig('123')).toBe(false); expect(pinGueltig('4711')).toBe(true); expect(pinGueltig('12a4')).toBe(false);
    const h = await pinHash('4711');
    expect(h).toMatch(/^[0-9a-f]{64}$/); expect(await pinHash('4711')).toBe(h); expect(await pinHash('4712')).not.toBe(h);
  });
});

describe('Geltende PIN', () => {
  // erfundene PINs, nur für den Test
  const pinAus = async (o: { datei?: string; eigen?: string; standard?: unknown }) => {
    const pc = { ...LEHR_STANDARD, pinHash: o.eigen ?? '' };
    return pinStand(wirksam(pc, o.datei ?? null), pc, o.standard);
  };
  it('Reihenfolge: Schul-IT, eigene PIN, Standard-PIN', async () => {
    const [it, eigen, standard] = await Promise.all(['8101', '8202', '8303'].map(pinHash));
    const datei = JSON.stringify({ pinHash: it });
    expect(await pinAus({ datei, eigen, standard })).toEqual({ hash: it, quelle: 'schulit' });
    expect(await pinAus({ eigen, standard })).toEqual({ hash: eigen, quelle: 'eigen' });
    expect(await pinAus({ standard })).toEqual({ hash: standard, quelle: 'standard' });
    expect(await pinAus({ standard: ` ${standard.toUpperCase()}\n` })).toEqual({ hash: standard, quelle: 'standard' });
    // eine Datei ohne PIN ändert an der Reihenfolge nichts
    expect(await pinAus({ datei: '{"modus":"pruefen"}', standard })).toEqual({ hash: standard, quelle: 'standard' });
  });
  it('ohne oder mit unbrauchbarem Hash beim Bauen gibt es keine Standard-PIN', async () => {
    for (const standard of [undefined, '', '8303', 'xyz']) expect(await pinAus({ standard })).toEqual({ hash: '', quelle: 'keine' });
  });
});

describe('Vorlagen', () => {
  it('Text hin und zurück ergibt dieselbe Vorlage', () => {
    for (const v of VORLAGEN) expect(vorlageLesen(vorlageText(v))).toEqual(v);
  });
  it('fremde oder kaputte Dateien werden abgelehnt', () => {
    expect(() => vorlageLesen('{}')).toThrow();
    expect(() => vorlageLesen('kein json')).toThrow();
  });
  it('Projekt aus Vorlage: Meilensteine mit Bedingung und Freigabe, Fertig-wenn', () => {
    const p = ausVorlage(SOLARFAHRZEUG, 'Team Blau', '2027-01-11');
    const ms = p.termine.filter(t => t.art === 'meilenstein');
    expect(ms.some(t => t.freigabe)).toBe(true);
    expect(ms.every(t => t.pruefung)).toBe(true);
    expect(p.vorlage?.fertigWenn?.length).toBeGreaterThan(0);
  });
});

describe('Meilensteine', () => {
  it('Freigabe macht fertig, nicht die Bedingung allein; überfällig nach dem Datum', () => {
    const p = ausVorlage(SOLARFAHRZEUG, 'Team Blau', '2027-01-11');
    const t = p.termine.find(x => x.freigabe)!;
    const vorher = meilensteine(p, t.datum).find(m => m.termin.id === t.id)!;
    expect(vorher.wartetAufFreigabe).toBe(true); expect(vorher.fertig).toBe(false);
    const spaeter = meilensteine(p, '2099-01-01').find(m => m.termin.id === t.id)!;
    expect(spaeter.ueberfaellig).toBe(true);
    t.freigegeben = { von: 'Lehrkraft', am: '2027-01-20T10:00:00Z' };
    expect(meilensteine(p, '2099-01-01').find(m => m.termin.id === t.id)!.fertig).toBe(true);
  });
  it('Bedingungen aus dem Projektstand', () => {
    const p = ausVorlage(SOLARFAHRZEUG, 'Team Blau', '2027-01-11');
    expect(pruefungErfuellt(p, 'umsetzung')).toBe(false);
    p.karten.push({ ...leereKarte('K-001', 'Rad bauen'), spalte: 'erledigt' });
    expect(pruefungErfuellt(p, 'umsetzung')).toBe(true);
    expect(pruefungErfuellt(p, 'sprint-1')).toBe(false);
  });
  it('Phase nach Datum', () => {
    const p = ausVorlage(SOLARFAHRZEUG, 'Team Blau', '2027-01-11');
    expect(aktuellePhase(p, '2027-01-11')).toBe(SOLARFAHRZEUG.phasen[0].name);
    expect(aktuellePhase(p, '2027-01-10')).toBe('');
    expect(aktuellePhase(p, '2099-01-01')).toBe(SOLARFAHRZEUG.phasen[SOLARFAHRZEUG.phasen.length - 1].name);
  });
});

describe('Klassenübersicht', () => {
  it('Aktivität nur grob', () => {
    expect(aktivitaet('2027-01-20T09:13:00Z', '2027-01-20')).toBe('heute');
    expect(aktivitaet('2027-01-15', '2027-01-20')).toBe('woche');
    expect(aktivitaet('2027-01-02', '2027-01-20')).toBe('aelter');
    expect(aktivitaet('', '2027-01-20')).toBe('');
  });
  it('Stand eines Teams aus seinen Dateien; die Lehrkraft zählt nicht als Aktivität', () => {
    const p = ausVorlage(SOLARFAHRZEUG, 'Team Blau', '2027-01-11');
    p.team = [{ id: 'P-01', name: 'Lena', klasse: '8a', konto: 'lena', rolle: 'scrumMaster', aufgabe: '', staerken: '' }];
    p.tagebuch = [{ id: 'TB-P-01-2027-01-12', person: 'P-01', datum: '2027-01-12', eintraege: [{ zeit: '2027-01-12T10:00:00Z', art: 'abschluss', gestern: '', heute: '', hindernis: '', text: 'Rad gebaut', foto: '' }] }];
    const d = schreibplan(p, {}, 'lena', '2027-01-12T10:00:00Z').dateien;
    const s = teamStand('T:\\8a\\Blau', d, '2027-01-20');
    expect(s.aktiv).toBe('aelter'); expect(s.personen[0].tage).toBe(1); expect(s.meilensteine.length).toBeGreaterThan(0);
    // Lehrkraft schreibt heute eine Freigabe: Team bleibt „älter“
    const q = dateienZuProjekt(d).projekt; q.termine.find(t => t.freigabe)!.freigegeben = { von: LEHRKRAFT, am: '2027-01-20T08:00:00Z' };
    const d2 = { ...d, ...schreibplan(q, d, LEHRKRAFT, '2027-01-20T08:00:00Z').schreiben, 'verlauf/2027-01-20_Lehrkraft_ab12cd.json': '{}' };
    expect(teamStand('x', d2, '2027-01-20').aktiv).toBe('aelter');
    expect(meilensteinSpalten([s])).toEqual(s.meilensteine.map(m => m.termin.titel));
  });
});

describe('Bewertungsraster', () => {
  it('25 Teilkompetenzen (2.1 bis 2.3), Belege für jede Zeile', () => {
    expect(KOMPETENZEN.length).toBe(25);
    const p = ausVorlage(SOLARFAHRZEUG, 'Team Blau', '2027-01-11');
    for (const k of KOMPETENZEN) expect(belege(p, k.id).length).toBeGreaterThan(0);
  });
  it('Gemerktes lesen, Unbekanntes fällt weg; CSV mit BOM und Semikolon; keine Note', () => {
    const p = ausVorlage(SOLARFAHRZEUG, 'Team Blau', '2027-01-11');
    p.team = [{ id: 'P-01', name: 'Lena; B.', klasse: '', konto: '', rolle: 'mitglied', aufgabe: '', staerken: '' }];
    const b = { ...neueBewertung(p), stufen: { '2.2-1': { team: 3 as const, 'P-01': 2 as const } }, bemerkung: { '2.2-1': 'gut "so"' } };
    const g = bewertungenLesen(JSON.stringify({ [p.id]: { ...b, stufen: { ...b.stufen, 'x-9': { team: 4 } } } }));
    expect(g[p.id].stufen).toEqual(b.stufen);
    const csv = bewertungCsv(p, b);
    expect(csv.startsWith('\ufeffNr.;')).toBe(true);
    expect(csv).toContain('"Lena; B."'); expect(csv).toContain('überwiegend;teilweise;"gut ""so"""');
    expect(csv.split('\r\n').length).toBe(KOMPETENZEN.length + 3);
    const seiten = bewertungSetzen(p, b, t => t.length * 1.8, '2027-01-20');
    expect(seiten.length).toBeGreaterThan(0);
  });
});
