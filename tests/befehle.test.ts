import { describe, it, expect } from 'vitest';
import { befehlsliste } from '../src/core/befehle';
import { schritt } from '../src/ui/optschritt';

/** Attrappe eines Knopfs */
const knopf = () => { const a: Record<string, string> = {}; return { a, setAttribute: (n: string, w: string) => { a[n] = w; } }; };

/** drei Befehle wie in ③ 3D-Konstruktion: Messen, Schnitt (Knopf bleibt nach dem Fixieren gedrückt), Fase */
function aufbau() {
  const z = { messen: false, schnitt: false, schnittFest: false, fase: false };
  const log: string[] = [];
  const L = befehlsliste();
  const km = knopf(), ks = knopf(), kf = knopf();
  L.anmelden({ name: 'messen', aktiv: () => z.messen, beenden: g => { z.messen = false; log.push('messen ' + g); }, knoepfe: () => [[km, z.messen]] });
  L.anmelden({ name: 'schnitt', aktiv: () => z.schnitt, beenden: () => { z.schnitt = false; log.push('schnitt'); }, knoepfe: () => [[ks, z.schnitt || z.schnittFest]] });
  L.anmelden({ name: 'fase', aktiv: () => z.fase, beenden: () => { z.fase = false; log.push('fase'); }, knoepfe: () => [[kf, z.fase], [null, true]] });
  return { z, log, L, km, ks, kf };
}

describe('Befehlsverwaltung', () => {
  it('ein startender Befehl beendet alle anderen, nicht sich selbst', () => {
    const { z, log, L } = aufbau();
    z.messen = true; z.schnitt = true;
    expect(L.aktiv()).toBe('messen');
    z.fase = true;
    expect(L.alleBeenden('fase')).toEqual(['messen', 'schnitt']);
    expect(log).toEqual(['messen wechsel', 'schnitt']);
    expect(L.aktiv()).toBe('fase'); expect(L.laeuft('fase')).toBe(true); expect(L.laeuft('messen')).toBe(false);
  });
  it('ohne Ausnahme beendet alleBeenden alles (Schrittwechsel, Teilwechsel, Dialog)', () => {
    const { z, L } = aufbau();
    z.messen = z.fase = true;
    L.alleBeenden();
    expect(L.aktiv()).toBeNull();
    expect(L.alleBeenden()).toEqual([]);
  });
  it('Esc bricht den laufenden Befehl ab; ohne Befehl meldet es false', () => {
    const { z, log, L } = aufbau();
    expect(L.abbrechen()).toBe(false);
    z.schnitt = true;
    expect(L.abbrechen()).toBe(true);
    expect(log).toEqual(['schnitt']); expect(L.aktiv()).toBeNull();
    z.messen = true; L.abbrechen(); expect(log[1]).toBe('messen esc');
  });
  it('Knöpfe folgen dem Zustand, nicht einem eigenen Merker', () => {
    const { z, L, km, ks, kf } = aufbau();
    z.messen = true; L.knoepfeAbgleichen();
    expect([km.a['aria-pressed'], ks.a['aria-pressed'], kf.a['aria-pressed']]).toEqual(['true', 'false', 'false']);
    // Fase startet: Messen endet, beide Knöpfe stimmen danach
    z.fase = true; L.alleBeenden('fase');
    expect([km.a['aria-pressed'], kf.a['aria-pressed']]).toEqual(['false', 'true']);
    // fixierter Schnitt: Knopf bleibt gedrückt, obwohl kein Befehl läuft
    z.fase = false; z.schnittFest = true; L.knoepfeAbgleichen();
    expect(ks.a['aria-pressed']).toBe('true'); expect(L.aktiv()).toBeNull();
  });
  it('Aufräumen, das selbst wieder alles beendet, läuft nicht doppelt', () => {
    const L = befehlsliste(); let n = 0, an = true, b = true;
    L.anmelden({ name: 'a', aktiv: () => an, beenden: () => { n++; L.alleBeenden(); an = false; } });
    L.anmelden({ name: 'b', aktiv: () => b, beenden: () => { b = false; } });
    L.alleBeenden();
    expect(n).toBe(1); expect(an).toBe(false); expect(b).toBe(false);
  });
  it('ein Fehler beim Aufräumen lässt die übrigen nicht weiterlaufen', () => {
    const L = befehlsliste(); let b = true;
    L.anmelden({ name: 'a', aktiv: () => true, beenden: () => { throw new Error('kaputt'); } });
    L.anmelden({ name: 'b', aktiv: () => b, beenden: () => { b = false; } });
    expect(() => L.alleBeenden()).toThrow('kaputt');
    expect(b).toBe(false);
  });
  it('erneutes Anmelden ersetzt den Eintrag (Reihenfolge bleibt)', () => {
    const L = befehlsliste(); let x = 0;
    L.anmelden({ name: 'a', aktiv: () => true, beenden: () => { x = 1; } });
    L.anmelden({ name: 'b', aktiv: () => true, beenden: () => {} });
    L.anmelden({ name: 'a', aktiv: () => true, beenden: () => { x = 2; } });
    expect(L.aktiv()).toBe('a'); L.abbrechen(); expect(x).toBe(2);
  });
});

describe('Schritte in der Optionsleiste', () => {
  it('Nummer und Wort bilden eine Einheit, der laufende Schritt ist markiert', () => {
    const h = schritt(1, 'Einspannen');
    expect(h).toContain('<span class="ostep">1</span><span class="owort">Einspannen</span>');
    expect(h).toContain('aria-current="step"');
  });
  it('erledigt mit id: Knopf zurück; kommend: grau, ohne Knopf', () => {
    expect(schritt(1, 'Einspannen', 'fertig', { id: 'lb3Fest' })).toMatch(/^<button class="oschritt fertig" id="lb3Fest" title="Zurück zu Schritt 1: Einspannen">/);
    const k = schritt(3, 'Rechnen', 'kommt');
    expect(k).toMatch(/^<span class="oschritt kommt"/); expect(k).not.toContain('aria-current');
  });
  it('Tooltip trägt die Erklärung, Text wird maskiert', () => {
    expect(schritt(2, 'Kraft', 'jetzt', { tipp: 'Fläche "anklicken" <b>' })).toContain('title="Fläche &quot;anklicken&quot; &lt;b&gt;"');
  });
});
