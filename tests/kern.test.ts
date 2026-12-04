import { describe, it, expect } from 'vitest';
import { SCHRITTE, schrittNachWechsel, schrittSichtbar, schrittZurZiffer, sichtbareSchritte } from '../src/core/schritte';
import { begriff, begriffTipp } from '../src/core/begriffe';
import { neuesProjekt, unterzeile } from '../src/core/projekt';
import { merkLesen, reiterImSchritt, zustandBeimBetreten, zustandMerken } from '../src/core/seitenleiste';
import { einstellungenLesen, STANDARD } from '../src/core/einstellungen';
import { esc } from '../src/core/text';

describe('Schritte', () => {
  it('sechs Schritte mit festen Nummern 1–6', () => {
    expect(SCHRITTE.map(s => s.nr)).toEqual([1, 2, 3, 4, 5, 6]);
  });
  it('genau eine Hauptaktion je Schritt oder keine', () => {
    for (const s of SCHRITTE) expect(s.hauptaktion === null || s.hauptaktion.length > 0).toBe(true);
  });
  it('nur Scrum blendet Lösungsideen aus, die Nummern bleiben', () => {
    expect(schrittSichtbar('loesung', 'scrum')).toBe(false);
    expect(schrittSichtbar('loesung', 'kombiniert')).toBe(true);
    expect(sichtbareSchritte('scrum').map(s => s.nr)).toEqual([1, 2, 4, 5, 6]);
  });
  it('Alt+Ziffer findet nur sichtbare Schritte', () => {
    expect(schrittZurZiffer(3, 'vdi')).toBe('loesung');
    expect(schrittZurZiffer(3, 'scrum')).toBeNull();
    expect(schrittZurZiffer(7, 'vdi')).toBeNull();
  });
  it('ausgeblendeter Schritt weicht auf den davor aus', () => {
    expect(schrittNachWechsel('loesung', 'scrum')).toBe('anforderungen');
    expect(schrittNachWechsel('pruefen', 'scrum')).toBe('pruefen');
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
    expect(einstellungenLesen('{"farbschema":"lila","groesse":7}')).toEqual(STANDARD);
  });
});

describe('Maskieren', () => {
  it('maskiert HTML', () => { expect(esc(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;'); });
});
