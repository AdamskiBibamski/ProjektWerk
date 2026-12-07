import { describe, expect, it } from 'vitest';
import { aufgabenListe, aufgabeUmschalten } from '../src/core/modell';

describe('Aufgaben im Team', () => {
  it('liest alte Einzelaufgabe und Listen mit Komma oder Semikolon', () => {
    expect(aufgabenListe('Zeitwächter')).toEqual(['Zeitwächter']);
    expect(aufgabenListe(' Protokoll; Fotos,  protokoll ,')).toEqual(['Protokoll', 'Fotos']);
    expect(aufgabenListe('')).toEqual([]);
  });
  it('schaltet Aufgaben dazu und weg, ohne Groß/klein doppelt', () => {
    let a = aufgabeUmschalten('', 'Zeitwächter');
    a = aufgabeUmschalten(a, 'Protokoll');
    expect(a).toBe('Zeitwächter, Protokoll');
    expect(aufgabeUmschalten(a, 'zeitwächter')).toBe('Protokoll');
    expect(aufgabeUmschalten(a, 'Löten, protokoll')).toBe('Zeitwächter, Protokoll, Löten');
    expect(aufgabeUmschalten(a, '  ')).toBe(a);
  });
});
