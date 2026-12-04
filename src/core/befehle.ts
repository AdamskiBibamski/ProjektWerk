/**
 * Befehlsverwaltung, übernommen aus Maßwerk (src/core/befehle.ts, Bedienkonzept „Befehlsablauf“):
 * Jeder Befehl meldet sich hier mit seinem Zustand,
 * seiner Aufräumfunktion und seinen Werkzeugknöpfen an. Daraus folgt an einer Stelle:
 * - Wer einen Befehl startet, beendet alle anderen vollständig (Zustand, Vorschau, Mauszeiger, Optionsleiste).
 * - Esc bricht den laufenden Befehl ab.
 * - Schrittwechsel, Teilwechsel und Dialoge beenden alles.
 * - Werkzeugknöpfe zeigen immer den Befehl, der wirklich läuft (aria-pressed), weil sie aus dem Zustand abgeleitet werden
 *   und nicht von Hand mitgeführt.
 * Der Zustand selbst bleibt bei den Befehlen (keine zweite Buchführung, die auseinanderlaufen könnte).
 */

/** Was ein Werkzeugknopf können muss (HTMLElement oder Testattrappe) */
export interface Knopf { setAttribute(name: string, wert: string): void }

/** Warum ein Befehl endet (Abschluss räumt der Befehl selbst auf) */
export type Grund = 'esc' | 'wechsel';

export interface BefehlEintrag {
  /** Name des Befehls, z. B. „messen“ */
  name: string;
  /** läuft der Befehl gerade? */
  aktiv(): boolean;
  /** Befehl vollständig beenden: mit Esc (`esc`) oder weil ein anderer Befehl, Schritt, Teil oder Dialog kommt (`wechsel`) */
  beenden(grund: Grund): void;
  /** Werkzeugknöpfe des Befehls mit ihrem Zustand „gedrückt“ (aus dem Zustand berechnet, z. B. `[[knopf, laeuft]]`) */
  knoepfe?(): Array<[Knopf | null | undefined, boolean]>;
}

export interface Befehlsliste {
  anmelden(e: BefehlEintrag): void;
  /** Name des laufenden Befehls (der zuerst angemeldete, falls mehrere) oder null */
  aktiv(): string | null;
  laeuft(name: string): boolean;
  /** alle laufenden Befehle beenden, außer `ausser` (der gleich startet); Ergebnis: Namen der beendeten */
  alleBeenden(ausser?: string | null): string[];
  /** Esc: laufenden Befehl abbrechen; false, wenn keiner lief */
  abbrechen(): boolean;
  /** aria-pressed aller angemeldeten Knöpfe aus dem Zustand setzen */
  knoepfeAbgleichen(): void;
}

export function befehlsliste(): Befehlsliste {
  const liste: BefehlEintrag[] = [];
  /** beim Beenden kann ein Befehl selbst wieder alleBeenden auslösen: nicht doppelt beenden */
  const imBeenden = new Set<string>();
  const beende = (e: BefehlEintrag, grund: Grund) => {
    if (imBeenden.has(e.name)) return false;
    imBeenden.add(e.name);
    try { e.beenden(grund); } finally { imBeenden.delete(e.name); }
    return true;
  };
  const self: Befehlsliste = {
    anmelden(e) {
      const i = liste.findIndex(x => x.name === e.name);
      if (i >= 0) liste[i] = e; else liste.push(e);
    },
    aktiv() { const e = liste.find(x => x.aktiv()); return e ? e.name : null; },
    laeuft(name) { const e = liste.find(x => x.name === name); return !!e && e.aktiv(); },
    alleBeenden(ausser = null) {
      const weg: string[] = [];
      let fehler: unknown = null;
      for (const e of liste) {
        if (e.name === ausser || !e.aktiv()) continue;
        // ein Fehler beim Aufräumen darf die übrigen Befehle nicht weiterlaufen lassen
        try { if (beende(e, 'wechsel')) weg.push(e.name); } catch (x) { fehler = fehler || x; }
      }
      self.knoepfeAbgleichen();
      if (fehler) throw fehler;
      return weg;
    },
    abbrechen() {
      const e = liste.find(x => x.aktiv()); if (!e) return false;
      beende(e, 'esc'); self.knoepfeAbgleichen(); return true;
    },
    knoepfeAbgleichen() {
      for (const e of liste) for (const [k, gedrueckt] of e.knoepfe ? e.knoepfe() : []) if (k) k.setAttribute('aria-pressed', String(gedrueckt));
    },
  };
  return self;
}
