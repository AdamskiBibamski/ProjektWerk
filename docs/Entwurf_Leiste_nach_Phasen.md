# Entwurf: Linke Leiste nach Projektphasen

Stand: umgesetzt in 0.14.0 mit den empfohlenen Antworten (acht Einträge mit Phasenköpfen, Backlog unter Planen, Testplan, Präsentation und Reflexion im Abschluss, Stundentakt in der Durchführung). Die Ausgangslage beschreibt den Stand bis 0.13.9.

## Ausgangslage

Die Leiste zeigt heute sechs Schritte nach VDI 2222: ① Auftrag, ② Anforderungen, ③ Lösungsideen, ④ Umsetzung, ⑤ Prüfen, ⑥ Dokumentation. Der Scrum-Ablauf ist darin verteilt:

- Der **Backlog** ist ein Reiter in ② Anforderungen.
- Die **Sprintplanung** und das **Board** liegen in ④, **Stand-up** und **Stundenabschluss** sind Knöpfe im Tagebuch und unten in der Statusleiste.
- **Review** und **Retro** liegen in ⑤ Prüfen, zusammen mit Testplan und Produktbewertung.
- Die **Reflexion** liegt in ⑥ Dokumentation, die **Präsentation** nur im Menü und auf F5.

Wer im Sprint arbeitet, springt also zwischen ②, ④ und ⑤ hin und her. Die Phasen des Unterrichts sind in der Leiste nicht zu sehen.

## Vorschlag: vier Phasen mit acht Einträgen

Die Leiste bekommt vier Gruppen mit einer kleinen Überschrift. Sie bleibt eine Spalte mit Symbol und kurzem Namen. Acht Einträge passen auch bei 1024 × 640 noch untereinander.

```
PROJEKTSTART
  1  Auftrag          Steckbrief, Machbarkeit, Team und Rollen, Teamvertrag, Termine
  2  Anforderungen    Anforderungsliste (Fest- und Wunschforderungen)
  3  Lösungsideen     Funktionen, morphologischer Kasten, Bewertung, Lösung festlegen
SPRINTS                 (Kopf: „Sprint 3 · Tag 4 von 10“)
  4  Planen           Backlog pflegen und schätzen, Sprintziel, Pakete wählen, Sprint starten
  5  Durchführung     Stundentakt: Stundenbeginn (Stand-up) → Board → Stundenabschluss; Tagebuch
  6  Sprint-Ende      Review (Vorführen), Retro (Rückblick), Sprint abschließen
PROJEKTABSCHLUSS
  7  Abschluss        Testplan (Abnahme gegen die Anforderungen), Produktbewertung,
                      Präsentation, Reflexion
DOKUMENTATION
  8  Dokumentation    Ergänzen, Vorschau, PDF speichern und abgeben
```

### Durchführung mit Stundentakt

Oben in „Durchführung“ steht ein Streifen mit drei Feldern, der durch die Stunde führt:

```
[ 1 Stundenbeginn: Stand-up ✓ ]  →  [ 2 Arbeiten am Board ]  →  [ 3 Stundenabschluss: 2 von 3 ]
```

- Zu Stundenbeginn ist der Stand-up die Hauptaktion. Ist er für heute eingetragen, bekommt das Feld einen Haken.
- Während der Stunde ist das Board die Fläche wie bisher.
- Gegen Ende zeigt das dritte Feld, wer seinen Stundenabschluss schon geschrieben hat. Der Knopf unten in der Statusleiste bleibt als Abkürzung.
- Das Tagebuch bleibt ein Reiter neben dem Board.

### Die Leiste führt durch den Sprint

- Läuft kein Sprint, ist „Planen“ markiert.
- Während eines Sprints ist „Durchführung“ markiert.
- Ist das Sprintende erreicht, bekommt „Sprint-Ende“ einen Punkt.
- Nach dem Abschluss eines Sprints geht es wieder zu „Planen“. Der Kreislauf ist so in der Leiste sichtbar.

## Je Vorgehen

| Vorgehen | Projektstart | Mittlere Gruppe | Projektabschluss | Dokumentation |
|---|---|---|---|---|
| VDI 2222 mit Scrum | Auftrag, Anforderungen, Lösungsideen | **Sprints:** Planen, Durchführung, Sprint-Ende | Abschluss | Dokumentation |
| Nur Scrum | Auftrag, Anforderungen | **Sprints:** Planen, Durchführung, Sprint-Ende | Abschluss | Dokumentation |
| Nur VDI 2222 | Auftrag, Anforderungen, Lösungsideen | **Umsetzung:** nur Durchführung (Arbeitspakete, Tagebuch) | Abschluss | Dokumentation |
| Forschungsvorhaben | Auftrag, Frage, Versuchsplan | **Durchführung:** Board und Tagebuch, ohne Sprints | Auswerten (mit Präsentation, Reflexion) | Bericht |

## Offene Fragen

1. **Form der Leiste:** acht Einträge mit Gruppenüberschriften (empfohlen) oder nur vier Phasen-Einträge, unter denen Reiter liegen? Bei der zweiten Form hätten Lösungsideen zwei Reiterebenen übereinander, deshalb empfehle ich die erste.
2. **Backlog:** unter „Planen“ in den Sprints (empfohlen, dort wird er jedes Mal gepflegt) oder unter „Anforderungen“ im Projektstart (dort entsteht er zuerst)?
3. **Testplan:** im Projektabschluss (empfohlen, als Abnahme gegen die Anforderungen) oder schon im Sprint-Ende, weil Teams auch zwischendurch testen, etwa bei der ersten Probefahrt? „Test eintragen“ bliebe in jedem Fall auch an der Karte erreichbar.
4. **Reflexion:** im Projektabschluss (empfohlen) oder weiter in der Dokumentation?

## Was die Umstellung berührt

- Schrittmodell (`src/core/schritte.ts`), Leiste, Tastenkürzel Alt+1 bis Alt+8, Hauptaktionen je Eintrag.
- Projektcheck, Meilensteine und Heftverweise der Vorlagen verweisen heute auf Schritt 1 bis 6. Alte Vorlagen und Projekte müssen weiter laufen, die Verweise werden beim Lesen umgerechnet.
- Rundgang „Methode kennenlernen“ und alle Texte, die „Schritt 4“ oder „⑤“ nennen.
- Dokumente: Kurzanleitung, Handreichung, Funktionen, beide Schüleranleitungen, README.

Das ist ein größerer Umbau. Ich würde ihn in zwei Teilen machen: zuerst Leiste und Schrittmodell mit allen Verweisen, danach den Stundentakt in der Durchführung.
