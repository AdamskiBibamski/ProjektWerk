# Vorschlag: Vorgehen „Forschungsvorhaben“ in ProjektWerk

*Entwurf zur Abstimmung, Stand 08.12.2026. Noch nichts gebaut.*

*Nachtrag: Umgesetzt in 0.13, mit einer Abweichung vom Entwurf: Die Durchführung läuft ohne Sprints, Stand-up, Vorführen und Rückblick. Die Leiste ist inzwischen nach Phasen gegliedert: **Start** (1 Auftrag, 2 Frage, 3 Versuchsplan), **Forschen** (4 Durchführung), **Abschluss** (5 Auswerten mit den Teilen Auswerten, Präsentation, Reflexion), für sich 6 Bericht. Der Backlog liegt als Reiter unter Frage. Die Tabelle unten zeigt den Stand des Entwurfs.*

## Ausgangslage

- Bildungsplan 3.2.1 (4): „eigene Forschungsvorhaben planen (zum Beispiel Forschungskreis) und durchführen“; in der Planung
  „NIT 8 bis 11“ ist das in Klasse 10 das **eigene Forschungsvorhaben** (Klimabox, Kresse und Temperatur), eingeführt und
  vertieft werden dazu 3.2.1 (1)–(8): Streuung und Messunsicherheit, Gütekriterien, Frage und Hypothese, Dokumentieren,
  Median, Mittel, Quartile, Histogramm, Boxplot, Streudiagramm, Hypothese an Daten bewerten.
- Bisher kann ProjektWerk Forschen nur als **Versuch an einem Arbeitspaket**. Ein Projekt, das nur forscht, hat dann leere
  Schritte ② Anforderungen und ③ Lösungsideen, und die Doku sieht aus wie eine Produktdoku.

## Idee in einem Satz

Ein viertes Vorgehen **„Forschungsvorhaben“** neben „VDI 2222 mit Scrum“, „Nur VDI 2222“ und „Nur Scrum“. Die Schrittleiste
behält sechs Plätze, aber die Schritte ②, ③ und ⑤ zeigen den **Forschungskreis** statt der Produktentwicklung. Board, Sprints,
Tagebuch, Team, Termine, Meilensteine, Vorlagen, Klassenübersicht und Bewertungsraster bleiben, wie sie sind.

## Die sechs Schritte

| Nr. | Produktprojekt (heute) | Forschungsvorhaben (neu) | Was dort entsteht |
|---|---|---|---|
| ① | Auftrag | **Auftrag** | Steckbrief: Thema, **Beobachtung oder Anlass**, Ziel; Team, Termine, Machbarkeit (wie heute) |
| ② | Anforderungen | **Frage** | Forschungsfrage, **Hypothese mit Begründung** („Wir vermuten …, weil …“), Vorwissen mit **Quellen** |
| ③ | Lösungsideen | **Versuchsplan** | Variablen (verändern, messen, gleich halten), **Messplan** (Stufen, Wiederholungen, wie oft, womit), Aufbau als Skizze oder Foto, Material, Sicherheit, **Vorversuch** |
| ④ | Umsetzung | **Durchführung** | Board, Sprints, Stand-up, Tagebuch wie heute; Arbeitspakete wie „Box aufbauen“, „Messen Woche 1“ |
| ⑤ | Prüfen | **Auswerten** | Messreihe mit Diagramm, **Kennwerte je Stufe** (Mittelwert, Median, Spannweite, ggf. Boxplot), **Hypothese bewerten** (gestützt, nicht gestützt, unklar), **Fehlerbetrachtung** (zufällig, systematisch), **Gütekriterien**; dazu Vorführen und Rückblick |
| ⑥ | Dokumentation | **Forschungsbericht** | PDF in der Gliederung eines Forschungsberichts (siehe unten) |

### Datenmodell

Neu im Projekt ein Block `forschung` (nur im Vorgehen „Forschungsvorhaben“ gefüllt; alte Dateien bleiben gültig):

- `frage`, `hypothese`, `begruendung`, `quellen[]` (Titel, Fundstelle, wie verlässlich)
- `art`: naturwissenschaftlich (verstehen) oder technisch (gestalten), wie beim Versuch
- `variablen`: verändern, messen (mit Einheit und Messgerät), gleich halten (Liste)
- `messplan`: Stufen der veränderten Größe, Wiederholungen je Stufe, Dauer und Takt
- `aufbau` (Fotos/Skizzen), `material[]`, `sicherheit`, `vorversuch`
- `messreihe` (die vorhandene, mit mehreren Datenreihen, eine je Wiederholung oder je Stufe)
- `auswertung`, `urteil`, `fehler` (zufällig, systematisch), `guete` (Objektivität, Reliabilität, Validität: je ein Satz)
- `fazit` und `ausblick`

Die bestehenden **Versuche an Arbeitspaketen** bleiben zusätzlich möglich, zum Beispiel für einen Vorversuch.

### Statistik (neu, rein, testbar)

Aus der Messreihe je Stufe: Anzahl, Mittelwert, Median, kleinster und größter Wert, Quartile. Darstellung im Diagramm:
Mittelwert mit Spannweite je Stufe, in Profi optional als Boxplot. Ab Fortgeschritten, weil Mittelwert und Median in Klasse 8 erst
eingeführt werden.

### Forschungsbericht (Kapitel ⑥)

1. Deckblatt, Team
2. **Einleitung**: Beobachtung, Frage, Hypothese mit Begründung, Vorwissen mit Quellen
3. **Material und Methode**: Variablen, Aufbau (Fotos), Messplan, Sicherheit
4. **Ergebnisse**: Messwerttabelle, Diagramm, Kennwerte
5. **Diskussion**: Hypothese bewertet, Fehlerbetrachtung, Gütekriterien
6. **Fazit und Ausblick**
7. Arbeitsfluss (wie heute: wer hat was wann gemacht), Tagebuch, Reflexion, Quellen

### Projektcheck und Meilensteine

- Hinweise wie heute in Du-Form, zum Beispiel: „Die Hypothese hat keine Begründung“, „Ihr wiederholt jede Stufe nur einmal“,
  „Es fehlt, was ihr gleich haltet“, „Die Messreihe hat weniger Stufen als der Messplan“.
- Neue Meilenstein-Prüfungen: `frage` (Frage und begründete Hypothese), `plan` (Versuchsplan vollständig), `gemessen`
  (Messreihe so groß wie geplant), `ausgewertet` (Urteil und Fehlerbetrachtung).
- Bewertungsraster: Zeile 2.1 bekommt Belege aus Frage, Plan, Messung und Auswertung.

## Beispiel: Vorlage „Kresse und Temperatur“ (Klasse 10, Klimabox)

| | |
|---|---|
| Stufe, Vorgehen | Fortgeschritten, Forschungsvorhaben mit Sprints |
| Frage | Wie hängt das Wachstum von Kresse von der Temperatur in der Box ab? |
| Verändern | Temperatur in der Klimabox, zum Beispiel 15, 20, 25, 30 °C (Wert: Lehrkraft) |
| Messen | Höhe der Keimlinge in mm nach 3, 5 und 7 Tagen, je Schale 10 Keimlinge, Median |
| Gleich halten | Saatgut, Anzahl Samen, Substrat, Wassermenge, Licht (Dauer und Abstand), Schalengröße |
| Wiederholungen | 3 Schalen je Temperatur |
| Querbezug | Biologie: Enzyme und Temperatur, Keimung |
| Meilensteine | Frage und Hypothese · Versuchsplan (Freigabe) · Vorversuch · Messung abgeschlossen · Auswertung · Bericht |

Mein Vorschlag ist, dazu ein **ausgefülltes Musterprojekt** mitzuliefern (Werte deutlich als Beispielwerte markiert), damit
Schülerinnen und Schüler sehen, wie ein guter Forschungsbericht aussieht.

## Umfang und Reihenfolge

1. Modell, Lesen und Schreiben, Vorgehen und Schrittnamen (Tests)
2. Schritte ② Frage und ③ Versuchsplan
3. Statistik und Schritt ⑤ Auswerten
4. Forschungsbericht als PDF, Projektcheck, Meilensteine, Bewertungsraster
5. Vorlage „Kresse und Temperatur“, Musterprojekt, Doku für Lehrkräfte und Arbeitshefte

Das ist etwa so groß wie Etappe „Versuche“ und „Arbeitsfluss“ zusammen. Version danach: 0.13.0.
