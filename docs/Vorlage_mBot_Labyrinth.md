# Vorlage „mBot im Labyrinth“ (Klasse 9)

*Eingebaute Vorlage in ProjektWerk, zum Weitergeben auch als Datei `vorlagen/mBot_im_Labyrinth.pwvorlage`.
Grundlage: RoboWerk, `lernverlauf/7_labyrinth.md` (NwT Klasse 9 „Gesteuert und geregelt am mBot“, Abschnitt Labyrinth, 8 DS,
Ersatz einer Klassenarbeit) und die Aufgaben Labyrinth 1 bis 4.*

## Rahmen

| | |
|---|---|
| Stufe | Fortgeschritten (Klasse 9–10) |
| Vorgehen | VDI 2222 mit Scrum, Sprintlänge frei (Ende schlägt ProjektWerk am nächsten Meilenstein vor) |
| Dauer | 8 Doppelstunden, 2 DS pro Woche, also 4 Wochen |
| Teams | 2 Personen pro mBot |
| Abgabe-Sperre | an |

## Phasen und Meilensteine

Die Tage zählen ab Projektbeginn (DS 1 = Tag 0, DS 2 = Tag 3, DS 3 = Tag 7 …). Fällt eine Doppelstunde anders, verschiebt ihr die
Termine unter Auftrag.

| Phase | Wochen | Doppelstunden |
|---|---|---|
| Planen und Konzipieren | 1 | DS 1–2 |
| Entwerfen und Ausarbeiten | 2 | DS 3–6 |
| Dokumentieren und Prüfungsfahrt | 1 | DS 7–8 |

| Tag | Meilenstein | Häkchen, wenn … | Verweis |
|---|---|---|---|
| 3 | Strategie festgelegt, Backlog angelegt | Lösung festgelegt und begründet | Labyrinth DS 1: Ablaufplan |
| 9 | Sprint 1: Drehen und Umschauen | Sprint 1 abgeschlossen | RoboWerk: Labyrinth 1 und 2 |
| 16 | Sprint 2: Entscheiden und Ziel erkennen | Sprint 2 abgeschlossen | RoboWerk: Labyrinth 3 und 4 |
| 18 | Sprint 3: Erprobt und nachjustiert | Sprint 3 abgeschlossen | DS 6: Fehlerprotokoll |
| 21 | Dokumentation abgabefertig | Reflexion von allen geschrieben | DS 7 |
| 24 | Prüfungsfahrt | alle Festforderungen getestet | DS 8: Regeln und Bewertungsraster |
| 24 | **Abgabe** der Dokumentation | | |

## Anforderungen (alle gesperrt)

Aus den Regeln der Prüfungsfahrt und dem Bewertungsraster. Werte sind eingetragen, es bleibt nichts offen.

| Nr. | F/W | Anforderung | Wert | Prüfkriterium |
|---|---|---|---|---|
| 1 | F | Findet ohne feste Zugfolge durch ein unbekanntes Labyrinth (Raster 30 × 30 cm, alle Wände hängen zusammen) | | Fahrt im anders angeordneten Prüfungslabyrinth |
| 2 | F | Erkennt das Ziel (schwarzes Band), hält an, LEDs grün, Ton | | Fahrt bis ins Ziel |
| 3 | F | Erkennt eine Sackgasse und dreht um | | Fahrt in eine Sackgasse |
| 4 | F | Hält Kurs geregelt mit dem Gyroskop, nicht nur über die Zeit gesteuert | | Programm zeigen, Kursabweichung über eine Zelle messen |
| 5 | F | Dreht reproduzierbar, Abweichung höchstens | 5 ° | Zehnmal um 90° drehen, Winkel messen |
| 6 | F | Erreicht das Ziel, ohne eine Wand zu verschieben, in höchstens | 3 min | Zwei Versuche, der bessere zählt |
| 7 | W | Möglichst schnell im Ziel | s | Stoppuhr |
| 8 | W | Programm übersichtlich in Funktionen, einstellbare Werte benannt oben | | Programm ansehen |

## Lösungsideen

Gesamtfunktion: *Selbstständig vom Start durch ein unbekanntes Labyrinth zum Ziel fahren.*

| Funktion | Idee aus dem Kurs (weitere findet das Team) |
|---|---|
| Ziel erkennen | Linienfolger erkennt das schwarze Band |
| Zur Seite schauen | `schaueNach(grad)`: drehen, warten, messen, zurückdrehen |
| Richtung wählen | Rechte-Hand-Regel |
| Genau drehen | `dreheUm(grad)` mit dem Gyroskop |
| Eine Zelle weiterfahren | über die `zellZeit` gesteuert |

Naheliegende zweite Ideen für den morphologischen Kasten: Linke-Hand-Regel, Zelle mit Kursregelung (P-Regler), Drehen über die
Zeit. Die Kriterien sind vorgegeben (Zuverlässigkeit, Schnelligkeit, übersichtliches Programm), die Gewichte legt das Team fest.

## Versuche (im Backlog, mit „Sprint starten“ je ein Arbeitspaket auf dem Board)

| Versuch | Forschungsfrage | Verweis |
|---|---|---|
| zellZeit bestimmen | Bei welcher zellZeit fährt unser Roboter genau eine Zelle (30 cm) weit? | DS 2: Messprotokoll |
| Umschauen prüfen | Wie zuverlässig meldet er die Abstände rechts, vorne, links an fünf typischen Stellen? | DS 3: Messprotokoll |
| freiAbstand wählen | Ab welchem Abstand gilt eine Richtung sicher als frei? | DS 4 |

## Dokumentation

Pflichtkapitel: Anforderungsliste, Lösungsfindung, Umsetzung in Sprints, Versuche, Zeichnungen und Pläne, Programmcode, Testplan,
Reflexion. Die fünf Teile aus DS 7 stehen als „Fertig, wenn …“ im Vorlagenfenster:

1. Strategie: Was tut der Roboter in jeder Zelle, in welcher Reihenfolge, und warum? → *Lösungsfindung*
2. Regelkreis der Kursregelung, alle Glieder beschriftet → Foto der Zeichnung unter *Zeichnungen und Pläne*
3. Mindestens zwei Messreihen mit Diagramm → *Versuche*; Messreihen aus früheren Abschnitten (Kennlinie, Drift, kp) als
   weiteren Versuch nachtragen
4. Begründung für `kp`, `freiAbstand`, `zellZeit` → Auswertung der Versuche
5. Was noch nicht funktioniert → *Reflexion*

Die Prüfungsfahrt tragt ihr im Testplan zu den Festforderungen ein. Das Bewertungsraster aus DS 8 (Funktion 40, Regelung 20,
Dokumentation 30, Arbeitsprozess 10) bleibt bei der Lehrkraft; ProjektWerk bewertet nicht.
