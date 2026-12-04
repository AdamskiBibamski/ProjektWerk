/**
 * Rückgängig und Wiederholen je Projekt (Konzept 5.10). Jede Änderung legt vorher eine Momentaufnahme an; ein Projekt
 * ist klein (Text), daher genügt eine Kopie als JSON-Text. Rein, damit testbar.
 */
export interface Schritt { was: string; zeit: string; vorher: string }

export interface Verlauf<T> {
  /** vor einer Änderung aufrufen: merkt den jetzigen Stand mit Beschreibung */
  merken(jetzt: T, was: string, zeit?: string): void;
  rueckgaengig(jetzt: T): { stand: T; was: string } | null;
  wiederholen(jetzt: T): { stand: T; was: string } | null;
  kannRueck(): boolean;
  kannVor(): boolean;
  /** Beschreibungen der Änderungen, neueste zuerst (für den Reiter „Verlauf“) */
  eintraege(): { was: string; zeit: string }[];
  leeren(): void;
  /** alle gemerkten Stände anpassen (Änderungen anderer im Team kommen dazu, damit Rückgängig sie nicht zurücknimmt) */
  umschreiben(fn: (stand: T) => T): void;
}

export function verlauf<T>(max = 200): Verlauf<T> {
  let rueck: Schritt[] = []; let vor: Schritt[] = [];
  const kopie = (x: T) => JSON.stringify(x);
  return {
    merken(jetzt, was, zeit = new Date().toISOString()) {
      rueck.push({ was, zeit, vorher: kopie(jetzt) });
      if (rueck.length > max) rueck = rueck.slice(rueck.length - max);
      vor = [];
    },
    rueckgaengig(jetzt) {
      const s = rueck.pop(); if (!s) return null;
      vor.push({ was: s.was, zeit: s.zeit, vorher: kopie(jetzt) });
      return { stand: JSON.parse(s.vorher) as T, was: s.was };
    },
    wiederholen(jetzt) {
      const s = vor.pop(); if (!s) return null;
      rueck.push({ was: s.was, zeit: s.zeit, vorher: kopie(jetzt) });
      return { stand: JSON.parse(s.vorher) as T, was: s.was };
    },
    kannRueck: () => rueck.length > 0,
    kannVor: () => vor.length > 0,
    eintraege: () => rueck.map(s => ({ was: s.was, zeit: s.zeit })).reverse(),
    leeren() { rueck = []; vor = []; },
    umschreiben(fn) {
      const neu = (x: Schritt) => ({ ...x, vorher: kopie(fn(JSON.parse(x.vorher) as T)) });
      rueck = rueck.map(neu); vor = vor.map(neu);
    },
  };
}
