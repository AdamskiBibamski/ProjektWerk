import { describe, it, expect } from 'vitest';
import { SCHRITTE, phaseName, schrittIm, schrittNachWechsel, schrittSichtbar, schrittZurZiffer, sichtbareSchritte } from '../src/core/schritte';
import { begriff, begriffTipp } from '../src/core/begriffe';
import { neuesProjekt, unterzeile } from '../src/core/projekt';
import { merkLesen, reiterImSchritt, zustandBeimBetreten, zustandMerken } from '../src/core/seitenleiste';
import { einstellungenLesen, STANDARD } from '../src/core/einstellungen';
import { esc } from '../src/core/text';

describe('Schritte', () => {
  it('acht Schritte in vier Phasen', () => {
    expect(SCHRITTE.map(s => s.id)).toEqual(['auftrag', 'anforderungen', 'loesung', 'planen', 'umsetzung', 'sprintende', 'pruefen', 'doku']);
    expect(SCHRITTE.map(s => s.phase)).toEqual(['start', 'start', 'start', 'mitte', 'mitte', 'mitte', 'abschluss', 'abschluss']);
    expect(phaseName('mitte', 'kombiniert')).toBe('Sprints');
    expect(phaseName('mitte', 'vdi')).toBe('Umsetzung');
    expect(phaseName('abschluss', 'kombiniert')).toBe('Abschluss');
  });
  it('genau eine Hauptaktion je Schritt oder keine', () => {
    for (const s of SCHRITTE) expect(s.hauptaktion === null || s.hauptaktion.length > 0).toBe(true);
  });
  it('Planen und Sprint-Ende nur mit Sprints, Lösungsideen nicht im reinen Scrum; die Nummern zählen die sichtbaren', () => {
    expect(schrittSichtbar('loesung', 'scrum')).toBe(false);
    expect(schrittSichtbar('loesung', 'kombiniert')).toBe(true);
    expect(schrittSichtbar('planen', 'vdi')).toBe(false);
    expect(schrittSichtbar('sprintende', 'forschen')).toBe(false);
    expect(sichtbareSchritte('kombiniert').map(s => s.nr)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(sichtbareSchritte('scrum').map(s => s.id)).toEqual(['auftrag', 'anforderungen', 'planen', 'umsetzung', 'sprintende', 'pruefen', 'doku']);
    expect(sichtbareSchritte('vdi').map(s => s.nr)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(schrittIm('pruefen', 'vdi').nr).toBe(5);
    expect(schrittIm('pruefen', 'forschen').name).toBe('Auswerten');
    expect(schrittIm('umsetzung', 'kombiniert').name).toBe('Durchführung');
  });
  it('Alt+Ziffer findet den n-ten sichtbaren Schritt', () => {
    expect(schrittZurZiffer(3, 'vdi')).toBe('loesung');
    expect(schrittZurZiffer(3, 'scrum')).toBe('planen');
    expect(schrittZurZiffer(4, 'vdi')).toBe('umsetzung');
    expect(schrittZurZiffer(7, 'vdi')).toBeNull();
    expect(schrittZurZiffer(8, 'kombiniert')).toBe('doku');
  });
  it('ausgeblendeter Schritt weicht auf den davor aus', () => {
    expect(schrittNachWechsel('loesung', 'scrum')).toBe('anforderungen');
    expect(schrittNachWechsel('pruefen', 'scrum')).toBe('pruefen');
    expect(schrittNachWechsel('sprintende', 'vdi')).toBe('umsetzung');
    expect(schrittNachWechsel('planen', 'vdi')).toBe('loesung');
  });
});

describe('Begriffe', () => {
  it('Einstieg zweisprachig, sonst englisch mit Tooltip', () => {
    expect(begriff('retro', 'einstieg')).toBe('Retro (Rückblick)');
    expect(begriff('retro', 'profi')).toBe('Retro');
    expect(begriffTipp('retro', 'profi')).toBe('Rückblick');
    expect(begriffTipp('retro', 'einstieg')).toBe('');
  });
});

describe('Neues Projekt', () => {
  it('bereinigt den Namen', () => {
    const r = neuesProjekt({ name: '  Solar  fahrzeug ', stufe: 'einstieg', vorgehen: 'kombiniert' });
    expect(r).toEqual({ ok: true, projekt: { name: 'Solar fahrzeug', stufe: 'einstieg', vorgehen: 'kombiniert' } });
  });
  it('sagt, was fehlt', () => {
    const leer = neuesProjekt({ name: ' ', stufe: 'einstieg', vorgehen: 'kombiniert' });
    expect(leer.ok).toBe(false);
    expect(neuesProjekt({ name: 'a/b', stufe: 'einstieg', vorgehen: 'vdi' }).ok).toBe(false);
    expect(neuesProjekt({ name: 'x'.repeat(61), stufe: 'einstieg', vorgehen: 'vdi' }).ok).toBe(false);
    expect(neuesProjekt({ name: 'x', stufe: 'klasse12', vorgehen: 'vdi' }).ok).toBe(false);
  });
  it('Unterzeile nennt Stufe und Vorgehen', () => {
    expect(unterzeile({ name: 'x', stufe: 'profi', vorgehen: 'scrum' })).toBe('Stufe Profi · Scrum');
  });
});

describe('Rechte Leiste', () => {
  it('ohne Wunsch: breit offen, schmal zu, erster Reiter', () => {
    const r = reiterImSchritt('auftrag', { hilfe: false });
    expect(zustandBeimBetreten({}, 'auftrag', r, { breit: true })).toEqual({ offen: true, reiter: 'auswahl' });
    expect(zustandBeimBetreten({}, 'auftrag', r, { breit: false }).offen).toBe(false);
  });
  it('merkt je Schritt, aber nie die Hilfe', () => {
    let m = zustandMerken({}, 'pruefen', { offen: false, reiter: 'check' });
    m = zustandMerken(m, 'pruefen', { reiter: 'hilfe' });
    expect(m.pruefen).toEqual({ offen: false, reiter: 'check' });
    const r = reiterImSchritt('pruefen', { hilfe: true });
    expect(r[r.length - 1]).toBe('hilfe');
    expect(zustandBeimBetreten(m, 'pruefen', r, { breit: true })).toEqual({ offen: false, reiter: 'check' });
  });
  it('liest nur Brauchbares', () => {
    expect(merkLesen('{"auftrag":{"offen":true,"reiter":"quatsch"},"x":1}')).toEqual({ auftrag: { offen: true } });
    expect(merkLesen('kaputt')).toEqual({});
  });
});

describe('Einstellungen', () => {
  it('Standard bei Kaputtem, gültige Werte bleiben', () => {
    expect(einstellungenLesen('kaputt')).toEqual(STANDARD);
    expect(einstellungenLesen('{"farbschema":"hell","groesse":125,"wenigBewegung":true}')).toEqual({ farbschema: 'hell', groesse: 125, wenigBewegung: true });
    expect(einstellungenLesen('{"farbschema":"lila","groesse":"groß"}')).toEqual(STANDARD);
  });
  it('eine Größe, die es nicht gibt, fällt auf die nächstliegende', () => {
    const g = (n: number) => einstellungenLesen(JSON.stringify({ groesse: n })).groesse;
    expect([80, 85, 95, 120, 140, 200, 7].map(g)).toEqual([80, 80, 90, 125, 150, 150, 80]);
  });
});

describe('Maskieren', () => {
  it('maskiert HTML', () => { expect(esc(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;'); });
});

describe('Orte nach Phasen', () => {
  it('Backlog unter Planen nur mit Sprints, Meilensteine springen an die passende Stelle', async () => {
    const { backlogSchritt, schrittZurPruefung } = await import('../src/core/check');
    const { schrittDerDatei } = await import('../src/core/abgleich');
    const { leeresProjekt } = await import('../src/core/modell');
    const p = leeresProjekt({ name: 'x', stufe: 'einstieg', vorgehen: 'kombiniert' });
    expect(backlogSchritt(p)).toBe('planen');
    expect(schrittZurPruefung(p, 'sprint-2')).toBe('sprintende');
    expect(schrittZurPruefung(p, 'reflexion')).toBe('pruefen');
    expect(schrittZurPruefung(p, undefined)).toBe('auftrag');
    expect(backlogSchritt({ ...p, vorgehen: 'forschen' })).toBe('anforderungen');
    expect(schrittDerDatei('backlog/B-01.json', true)).toBe('planen');
    expect(schrittDerDatei('backlog/B-01.json', false)).toBe('anforderungen');
    expect(schrittDerDatei('reflexion/P-01.md')).toBe('pruefen');
  });
});

describe('Namensvorschlag aus Vorlagen', () => {
  it('geht immer durch die Namensprüfung', async () => {
    const { nameVorschlag, neuesProjekt } = await import('../src/core/projekt');
    const { VORLAGEN: EINGEBAUTE_VORLAGEN } = await import('../src/core/vorlagen');
    expect(nameVorschlag('Methode kennenlernen: Papierturm')).toBe('Methode kennenlernen – Papierturm Team ');
    for (const v of EINGEBAUTE_VORLAGEN) expect(neuesProjekt({ name: nameVorschlag(v.name) + 'Blau', stufe: v.stufe, vorgehen: v.vorgehen }).ok).toBe(true);
  });
});
