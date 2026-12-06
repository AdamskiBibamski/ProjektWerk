import { describe, it, expect } from 'vitest';
import { anzeigeSpalte, besteVarianten, bilderImProjekt, datumLesbar, ergebnis, gewichtSumme, laufenderSprint, leereKarte, leererEintrag, leererSprint, leeresProjekt, naechsteId, phasen, spalten, sprintFortschritt, tageDazu, tagebuchVon, termineSortiert, testZu, varianteVollstaendig, type Projekt } from '../src/core/modell';
import { dateienZuProjekt, metaLesen, ordnerName, projektZuInhalten, schreibplan, stabil, EINSTIEG } from '../src/core/ordner';
import { entpacken, entpackenAlles, packen } from '../src/core/paket';
import { verlauf } from '../src/core/verlauf';
import { ampel, ampelText, loesungFestlegbar, pruefen } from '../src/core/check';
import { ausVorlage } from '../src/core/vorlagen';

const neu = (): Projekt => leeresProjekt({ name: 'Solarboot', stufe: 'einstieg', vorgehen: 'kombiniert' }, 'abc');

describe('Kennungen und Termine', () => {
  it('nächste Kennung zählt über die höchste vorhandene', () => {
    expect(naechsteId('A', [])).toBe('A-001');
    expect(naechsteId('A', [{ id: 'A-002' }, { id: 'A-009' }, { id: 'K-050' }])).toBe('A-010');
    expect(naechsteId('F', [{ id: 'F-01' }], 2)).toBe('F-02');
  });
  it('Datum rechnen ohne Zeitzonenfehler, auch über Monats- und Jahresgrenzen', () => {
    expect(tageDazu('2026-12-28', 7)).toBe('2027-01-04');
    expect(tageDazu('2027-03-27', 2)).toBe('2027-03-29'); // Zeitumstellung
    expect(datumLesbar('2027-01-04')).toBe('Mo 04.01.2027');
    expect(datumLesbar('')).toBe('offen');
  });
  it('Termine nach Datum, offene ans Ende', () => {
    const t = termineSortiert([{ id: '1', titel: 'a', datum: '', art: 'abgabe' }, { id: '2', titel: 'b', datum: '2027-02-01', art: 'meilenstein' }, { id: '3', titel: 'c', datum: '2027-01-01', art: 'beginn' }]);
    expect(t.map(x => x.id)).toEqual(['3', '2', '1']);
  });
});

describe('Bewertung', () => {
  const p = neu(); const l = p.loesung;
  l.funktionen = [{ id: 'F-01', text: 'Energie wandeln' }, { id: 'F-02', text: 'Fahrzeug tragen' }];
  l.teilloesungen = [{ id: 'T1', funktion: 'F-01', text: 'Solarzelle' }, { id: 'T2', funktion: 'F-02', text: 'Holz' }, { id: 'T3', funktion: 'F-02', text: 'Pappe' }];
  l.varianten = [{ id: 'V1', name: 'Variante 1', wahl: { 'F-01': 'T1', 'F-02': 'T2' } }, { id: 'V2', name: 'Variante 2', wahl: { 'F-01': 'T1', 'F-02': 'T3' } }, { id: 'V3', name: 'Variante 3', wahl: { 'F-01': 'T1', 'F-02': 'T1' } }];
  l.kriterien = [{ id: 'K1', text: 'schnell', gewicht: 60 }, { id: 'K2', text: 'leicht', gewicht: 40 }];
  l.punkte = { V1: { K1: 4, K2: 2 }, V2: { K1: 2, K2: 4 } };
  it('Ergebnis in Prozent der Höchstpunktzahl', () => {
    expect(gewichtSumme(l)).toBe(100);
    expect(ergebnis(l, 'V1')).toBe(80); // (60·4 + 40·2) / 400
    expect(ergebnis(l, 'V2')).toBe(70);
    expect(ergebnis(l, 'V3')).toBeNull();
    expect(besteVarianten(l)).toEqual(['V1']);
  });
  it('Variante ist nur mit passender Teillösung je Funktion vollständig', () => {
    expect(varianteVollstaendig(l, l.varianten[0])).toBe(true);
    expect(varianteVollstaendig(l, l.varianten[2])).toBe(false); // T1 gehört nicht zu F-02
  });
});

describe('Projektordner', () => {
  const p = ausVorlage('solarfahrzeug', 'Solarfahrzeug Team Blau', '2027-01-11');
  p.team = [{ id: 'P1', name: 'Lena', klasse: '8b', konto: 'lena.m', rolle: 'scrumMaster', aufgabe: '', staerken: 'Elektrik' }];

  it('eine Datei je Anforderung, Lösung in drei Dateien', () => {
    const d = projektZuInhalten(p);
    expect(Object.keys(d)).toContain(EINSTIEG);
    expect(Object.keys(d).filter(k => k.startsWith('anforderungen/'))).toHaveLength(6);
    expect(Object.keys(d)).toEqual(expect.arrayContaining(['loesung/funktionen.json', 'loesung/morph.json', 'loesung/bewertung.json']));
  });
  it('Hin und zurück ergibt dasselbe Projekt', () => {
    const { dateien } = schreibplan(p, {}, 'lena.m', '2027-01-11T08:00:00Z');
    const { projekt, warnungen } = dateienZuProjekt(dateien);
    expect(warnungen).toEqual([]);
    expect(stabil(projekt)).toBe(stabil(p));
  });
  it('Speichern schreibt nur Geändertes, zählt die Fassung hoch und löscht Entferntes', () => {
    const erst = schreibplan(p, {}, 'lena.m', 't1');
    expect(Object.keys(erst.schreiben).length).toBe(Object.keys(erst.dateien).length);
    const q: Projekt = JSON.parse(JSON.stringify(p));
    q.anforderungen[2].wert = '5';
    q.anforderungen.splice(5, 1);
    const zweit = schreibplan(q, erst.dateien, 'tim.k', 't2');
    expect(Object.keys(zweit.schreiben)).toEqual(['anforderungen/A-003.json']);
    expect(zweit.loeschen).toEqual(['anforderungen/A-006.json']);
    expect(metaLesen(zweit.schreiben['anforderungen/A-003.json'])).toEqual({ fassung: 2, geaendertVon: 'tim.k', geaendertAm: 't2' });
    expect(metaLesen(zweit.dateien['anforderungen/A-001.json'])!.geaendertVon).toBe('lena.m');
    const dritt = schreibplan(q, zweit.dateien, 'tim.k', 't3');
    expect(dritt.schreiben).toEqual({});
  });
  it('Reihenfolge der Anforderungen bleibt erhalten', () => {
    const q: Projekt = JSON.parse(JSON.stringify(p));
    q.anforderungen.reverse();
    const { dateien } = schreibplan(q, {}, 'x', 't');
    expect(dateienZuProjekt(dateien).projekt.anforderungen.map(a => a.id)).toEqual(q.anforderungen.map(a => a.id));
  });
  it('kaputte Dateien fallen weg und werden gemeldet; ohne projekt.pw gibt es eine klare Meldung', () => {
    const { dateien } = schreibplan(p, {}, 'x', 't');
    const r = dateienZuProjekt({ ...dateien, 'anforderungen/A-002.json': '{kaputt', 'anforderungen/A-099.json': '{"text":"ohne id"}' });
    expect(r.projekt.anforderungen).toHaveLength(5);
    expect(r.warnungen).toHaveLength(2);
    expect(() => dateienZuProjekt({})).toThrow(/kein ProjektWerk-Projekt/);
    expect(() => dateienZuProjekt({ [EINSTIEG]: JSON.stringify({ format: 'projektwerk', dateiformat: 99 }) })).toThrow(/neueren/);
  });
  it('Unsinnige Werte werden ersetzt', () => {
    const r = dateienZuProjekt({ [EINSTIEG]: JSON.stringify({ format: 'projektwerk', stufe: 'quatsch', team: [{ id: 'P1', rolle: 'chef' }], termine: [{ id: 'T', datum: 'morgen' }] }) });
    expect(r.projekt.stufe).toBe('einstieg');
    expect(r.projekt.team[0].rolle).toBe('mitglied');
    expect(r.projekt.termine[0].datum).toBe('');
  });
  it('Ordnername ohne verbotene Zeichen', () => {
    expect(ordnerName('Solar: Team "Blau"')).toBe('Solar_Team_Blau');
    expect(ordnerName('   ')).toBe('Projekt');
  });
});

describe('Paket .pwz', () => {
  it('packen und entpacken', () => {
    const { dateien } = schreibplan(ausVorlage('solarfahrzeug', 'X', '2027-01-11'), {}, 'x', 't');
    expect(entpacken(packen(dateien))).toEqual(dateien);
  });
  it('fremde Dateien und Pfade mit .. werden ignoriert, Unsinn gibt eine klare Meldung', () => {
    expect(() => entpacken(new Uint8Array([1, 2, 3]))).toThrow(/kein ProjektWerk-Paket/);
    expect(() => entpacken(packen({ 'a.json': '{}' }))).toThrow(/projekt.pw/);
    const d = entpacken(packen({ [EINSTIEG]: '{}', '../boese.json': '{}', 'bild.exe': 'x' }));
    expect(Object.keys(d)).toEqual([EINSTIEG]);
  });
});

describe('Rückgängig', () => {
  it('rückgängig und wiederholen, neue Änderung löscht Wiederholen', () => {
    const v = verlauf<{ n: number }>();
    let s = { n: 1 };
    v.merken(s, 'eins'); s = { n: 2 };
    v.merken(s, 'zwei'); s = { n: 3 };
    let r = v.rueckgaengig(s)!; s = r.stand;
    expect(s.n).toBe(2); expect(r.was).toBe('zwei');
    r = v.wiederholen(s)!; s = r.stand; expect(s.n).toBe(3);
    s = v.rueckgaengig(s)!.stand;
    v.merken(s, 'drei'); expect(v.kannVor()).toBe(false);
    expect(v.eintraege().map(e => e.was)).toEqual(['drei', 'eins']);
  });
  it('höchstens max Schritte', () => {
    const v = verlauf<number>(3);
    for (let i = 0; i < 5; i++) v.merken(i, String(i));
    expect(v.eintraege()).toHaveLength(3);
  });
});

describe('Projektcheck', () => {
  it('leeres Projekt: nur Hinweise, Ampel gelb', () => {
    const b = pruefen(neu());
    expect(b.length).toBeGreaterThan(3);
    expect(b.every(x => x.art === 'hinweis')).toBe(true);
    expect(ampel(b)).toBe('gelb');
  });
  it('Anforderung ohne Prüfkriterium und offener Wert', () => {
    const p = ausVorlage('solarfahrzeug', 'X', '2027-01-11');
    const b = pruefen(p);
    expect(b.find(x => x.id === 'anf-pruef-A-001')?.titel).toBe('Anforderung 1 hat kein Prüfkriterium.');
    expect(b.some(x => x.id === 'anf-wert-A-003')).toBe(true);
  });
  it('Gewichte ungleich 100 % sind ein Fehler; Ampel rot', () => {
    const p = ausVorlage('solarfahrzeug', 'X', '2027-01-11');
    p.loesung.varianten = [{ id: 'V1', name: 'Variante 1', wahl: {} }];
    p.loesung.kriterien[0].gewicht = 30;
    const b = pruefen(p);
    expect(b.find(x => x.id === 'bew-gewicht')?.titel).toMatch(/90 % statt 100 %/);
    expect(ampel(b)).toBe('rot');
    expect(ampelText(b)).toMatch(/^Projektcheck: 1 Fehler, \d+ Hinweise$/);
  });
  it('Scrum-Rolle nur, wenn mit Scrum gearbeitet wird; Lösungsideen nicht im reinen Scrum', () => {
    const p = neu(); p.team = [{ id: 'P1', name: 'A', klasse: '', konto: '', rolle: 'mitglied', aufgabe: '', staerken: '' }];
    expect(pruefen(p).some(x => x.id === 'team-sm')).toBe(true);
    p.vorgehen = 'vdi'; expect(pruefen(p).some(x => x.id === 'team-sm')).toBe(false);
    p.vorgehen = 'scrum'; expect(pruefen(p).some(x => x.schritt === 'loesung')).toBe(false);
  });
  it('Lösung festlegen erst mit bewerteter vollständiger Variante', () => {
    const p = ausVorlage('solarfahrzeug', 'X', '2027-01-11');
    expect(loesungFestlegbar(p).ok).toBe(false);
    p.loesung.varianten = [{ id: 'V1', name: 'Variante 1', wahl: { 'F-01': 'TL-001', 'F-02': 'TL-002', 'F-03': 'TL-003', 'F-04': 'TL-004' } }];
    expect(loesungFestlegbar(p)).toEqual({ ok: false, grund: expect.stringMatching(/Bewertet/) });
    p.loesung.punkte = { V1: { 'K-01': 3, 'K-02': 2, 'K-03': 4 } };
    expect(loesungFestlegbar(p).ok).toBe(true);
    p.loesung.gewaehlt = 'V1';
    expect(pruefen(p).find(x => x.id === 'loe-begr')?.art).toBe('fehler');
  });
});

describe('Vorlage Solarfahrzeug', () => {
  it('Termine aus dem Beginn, Abgabe nach acht Wochen', () => {
    const p = ausVorlage('solarfahrzeug', 'X', '2027-01-11');
    expect(p.stufe).toBe('einstieg');
    expect(p.termine.find(t => t.art === 'abgabe')!.datum).toBe('2027-03-08');
    expect(p.termine.find(t => t.titel === 'Phase Konzipieren')!.datum).toBe('2027-01-18');
    expect(p.anforderungen.every(a => a.gesperrt)).toBe(true);
    expect(gewichtSumme(p.loesung)).toBe(100);
  });
});

describe('Etappe 2: Backlog, Sprints, Board, Tagebuch, Tests', () => {
  const voll = (): Projekt => {
    const p = ausVorlage('windkraftanlage', 'Wind Team Rot', '2027-01-11');
    p.team = [{ id: 'P-01', name: 'Ali', klasse: '11', konto: '', rolle: 'scrumMaster', aufgabe: '', staerken: '' }];
    p.backlog = [{ id: 'B-001', text: 'Rotor mit drei Blättern bauen', anforderungen: ['A-001'], groesse: 'M' }];
    p.sprints = [{ ...leererSprint('S-1'), ziel: 'Rotor dreht sich', beginn: '2027-02-01', ende: '2027-02-14', status: 'laeuft', gut: [{ id: 'N-1', text: 'Gute Absprachen' }], vertrag: ['ja'] }];
    p.karten = [{ ...leereKarte('K-001', 'Rotorblätter lasern'), spalte: 'inArbeit', sprint: 'S-1', verantwortlich: ['P-01'], backlog: 'B-001', haken: [{ text: 'Zeichnung', ok: true }], fotos: ['abcdef0123456789.jpg'], seit: '2027-02-01' }];
    const tb = tagebuchVon(p, 'P-01', '2027-02-02');
    tb.eintraege.push({ ...leererEintrag('standup', '2027-02-02T08:00:00Z'), heute: 'Blätter lasern' });
    const t = testZu(p, 'A-001'); t.ist = '180 mm'; t.ergebnis = 'erfuellt'; t.messreihe = { x: 'Abstand in m', reihen: ['Leistung in W'], werte: [['1', '0,8'], ['2', '0,3']] };
    p.produkt.punkte.funktion = 3; p.produkt.ideen = [{ id: 'I-1', text: 'Leichtere Nabe' }];
    return p;
  };
  it('alles übersteht Speichern und Öffnen', () => {
    const p = voll();
    const { dateien } = schreibplan(p, {}, 'x', 't');
    expect(Object.keys(dateien)).toEqual(expect.arrayContaining(['backlog/B-001.json', 'karten/K-001.json', 'sprints/S-1.json', 'tagebuch/2027-02-02_P-01.json', 'tests/T-A-001.json', 'pruefen/produkt.json']));
    const r = dateienZuProjekt(dateien);
    expect(r.warnungen).toEqual([]);
    expect(stabil(r.projekt)).toBe(stabil(p));
  });
  it('Spalten je Stufe: Einstieg ohne „Prüfen“', () => {
    expect(spalten('einstieg').map(s => s.id)).toEqual(['zuTun', 'inArbeit', 'erledigt']);
    expect(spalten('profi')).toHaveLength(4);
    expect(anzeigeSpalte({ ...leereKarte('K-1'), spalte: 'pruefen' }, 'einstieg')).toBe('inArbeit');
  });
  it('Fortschritt und laufender Sprint', () => {
    const p = voll();
    expect(laufenderSprint(p)?.id).toBe('S-1');
    expect(sprintFortschritt(p, 'S-1')).toEqual({ erledigt: 0, alle: 1 });
    expect(bilderImProjekt(p)).toEqual(new Set(['abcdef0123456789.jpg']));
  });
  it('Phasen aus der Vorlage, VDI-Phasen ohne Vorlage, keine im reinen Scrum', () => {
    expect(phasen(voll())[2]).toBe('Entwerfen, Bauen, Messen');
    expect(phasen(neu())).toEqual(['Planen', 'Konzipieren', 'Entwerfen', 'Ausarbeiten']);
    const s = neu(); s.vorgehen = 'scrum'; expect(phasen(s)).toEqual([]);
  });
  it('Projektcheck: Sprint vorbei, Festforderung nicht erfüllt, zu viel in Arbeit', () => {
    const p = voll();
    expect(pruefen(p, '2027-02-20').some(b => b.id === 'sp-ende-S-1')).toBe(true);
    expect(pruefen(p, '2027-02-20').some(b => b.id === 'ka-alt-K-001')).toBe(true);
    expect(pruefen(p, '2027-02-05').some(b => b.id === 'ka-alt-K-001')).toBe(false);
    testZu(p, 'A-004').ergebnis = 'nicht';
    expect(pruefen(p).find(b => b.id === 'test-f-A-004')?.art).toBe('fehler');
    expect(pruefen(p).some(b => b.id === 'test-beleg-A-004')).toBe(true);
    p.karten.push({ ...leereKarte('K-002', 'a'), spalte: 'inArbeit', verantwortlich: ['P-01'] }, { ...leereKarte('K-003', 'b'), spalte: 'pruefen', verantwortlich: ['P-01'] });
    expect(pruefen(p).some(b => b.id === 'ka-viel-P-01')).toBe(true);
    p.sprints[0].status = 'fertig';
    const b = pruefen(p);
    expect(b.some(x => x.id === 'sp-review-S-1')).toBe(true);
    expect(b.some(x => x.id === 'sp-retro-S-1')).toBe(false);
  });
  it('Vorlage Windkraftanlage: Profi, Kriterien fest, Gewichte frei', () => {
    const p = ausVorlage('windkraftanlage', 'W', '2027-01-11');
    expect(p.stufe).toBe('profi');
    expect(p.loesung.kriterienGesperrt).toBe(true);
    expect(p.loesung.gewichteGesperrt).toBeFalsy();
    expect(p.termine.find(t => t.art === 'abgabe')!.datum).toBe('2027-03-22');
  });
  it('Paket mit Fotos', () => {
    const p = voll();
    const { dateien } = schreibplan(p, {}, 'x', 't');
    const bild = new Uint8Array([255, 216, 255, 1, 2, 3]);
    const r = entpackenAlles(packen(dateien, { 'abcdef0123456789.jpg': bild, 'boese.exe': bild }));
    expect(Object.keys(r.bilder)).toEqual(['abcdef0123456789.jpg']);
    expect(Array.from(r.bilder['abcdef0123456789.jpg'])).toEqual(Array.from(bild));
  });
});
