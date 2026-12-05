# ProjektWerk: Handreichung für Lehrkräfte

*Stand: 5.12.2026, Version 0.7*

ProjektWerk begleitet Schülerprojekte im NIT-Unterricht der Klassen 8 bis 11 nach **VDI 2222**, nach **Scrum** oder in beiden Vorgehen kombiniert. Die Teams planen, bauen, testen und dokumentieren in einer Datei, die alle im Team gemeinsam bearbeiten. Sie als Lehrkraft sehen in der **Klassenübersicht**, wo jedes Team steht, geben Meilensteine frei, schreiben Rückmeldungen und füllen ein **Bewertungsraster** mit Belegen aus dem Projekt.

ProjektWerk läuft offline, braucht kein Konto und speichert nichts in der Cloud. Alles liegt im Tauschordner Ihrer Schule.

Bezug zum Bildungsplan: [`Bildungsplan_NIT.md`](Bildungsplan_NIT.md). Alle Funktionen: [`Funktionen.md`](Funktionen.md). Für die Schülerinnen und Schüler: [`Kurzanleitung_Schueler.md`](Kurzanleitung_Schueler.md).

## 1. Vor dem ersten Projekt

1. **Tauschordner der Klasse festlegen**, zum Beispiel `T:\NIT\8a`. Jedes Team legt darin seinen Projektordner an. Die Schul-IT kann den Ordner in der Einstellungsdatei vorgeben (siehe [`Schul-IT.md`](Schul-IT.md)), sonst tragen Sie ihn unter **Menü → Einstellungen für die Lehrkraft …** ein.
2. **PIN setzen.** Beim ersten Aufruf einer Lehrkraft-Funktion legen Sie eine PIN mit 4–8 Ziffern fest. Danach bleibt der Zugang 15 Minuten offen. **Menü → Lehrkraft-Zugang sperren** schließt ihn sofort, zum Beispiel bevor Sie den PC an ein Team übergeben.
3. **Laufwerk testen.** **Menü → Laufwerk testen …** prüft, ob Lesen und Schreiben im Tauschordner klappt und ob sich zwei PCs sehen. Machen Sie das einmal je Raum.
4. **Vorlage wählen oder anlegen** (Abschnitt 3).

## 2. Einstieg: „Methode kennenlernen“ (2 Doppelstunden)

Für die erste Begegnung mit der Methode gibt es das Übungsprojekt **Papierturm**: aus 10 Blatt Papier und 1 m Klebeband einen Turm bauen, der möglichst hoch ist und einen Tennisball trägt.

- **Startbild → Methode kennenlernen** (oder **Menü → Rundgang**) legt das Übungsprojekt an und startet einen **Mitmach-Rundgang** durch alle sechs Schritte. An fünf Stellen machen die Schülerinnen und Schüler selbst etwas: Namen eintragen, eine Anforderung anlegen, eine Idee in den morphologischen Kasten schreiben, ein Arbeitspaket anlegen, ein Testergebnis eintragen. Der Rundgang sieht selbst, wann es geschafft ist. Er dauert etwa zehn Minuten.
- Danach arbeiten die Teams mit der Vorlage **Methode kennenlernen: Papierturm** weiter (Datei → Projektvorlage starten). Sie ist auf „nur VDI 2222“ und die Stufe Einstieg eingestellt, hat vier Anforderungen, drei Funktionen mit je einer Beispiel-Idee und zwei Meilensteine.

**Vorschlag für den Ablauf:**

| | Doppelstunde 1 | Doppelstunde 2 |
|---|---|---|
| Einstieg | Rundgang einzeln oder zu zweit (10 Min.) | Kurz: Was steht im Projektcheck noch offen? |
| Arbeit | Team, Anforderungen ergänzen, Ideen sammeln, Varianten bewerten, Lösung festlegen | Bauen nach Arbeitspaketen, Turm testen (Höhe messen, Ball 10 s), Ergebnisse eintragen |
| Abschluss | Stundenabschluss je Person | Doku-Vorschau gemeinsam ansehen, Reflexion je Person |

## 3. Projektvorlagen

Mit einer Vorlage geben Sie Thema und Rahmen vor; die Teams starten daraus ihr Projekt.

**Eingebaut:** Solarfahrzeug (Klasse 8, Einstieg, 8 Wochen), Windkraftanlage (Klasse 11, Profi, 10 Wochen) und das Übungsprojekt Papierturm.

**Eigene Vorlagen:** **Menü → Vorlagen-Editor …** Eine Vorlage enthält:

- Thema, Auftrag, Klasse, **Stufe** (Einstieg, Fortgeschritten, Profi), **Vorgehen**, Sprintlänge
- „Fertig, wenn …“: so sehen die Teams, woran ihr Projekt gemessen wird
- Phasen mit Wochen; Meilensteine mit **Bedingung** (zum Beispiel „Anforderungsliste vollständig“, „Sprint 2 abgeschlossen“) und optional **Freigabe durch Sie**
- vorgegebene Anforderungen, auf Wunsch gesperrt
- Funktionen mit Beispiel-Ideen, Bewertungskriterien mit oder ohne Gewichte
- Pflichtkapitel der Doku, Abgabe-Sperre, abgeschaltete Prüfungen

Speichern Sie Vorlagen als `.pwvorlage` in den Tauschordner der Klasse oder in dessen Unterordner `vorlagen`. ProjektWerk bietet sie dann beim Start eines Projekts an. Ein Doppelklick auf eine `.pwvorlage` startet ebenfalls ein Projekt daraus.

Im Projekt zeigt das **Vorlagenfenster** (links „Vorlage“) den Auftrag, „Fertig, wenn …“ und die Meilensteine mit Häkchen aus dem Projektstand. Auf schmalen Bildschirmen (1024 px) startet es zugeklappt.

## 4. Stufen und Vorgehen

| Stufe | gedacht für | Unterschiede |
|---|---|---|
| Einstieg | Klasse 8 | Board mit 3 Spalten, Scrum-Begriffe zweisprachig („Sprint (Arbeitsabschnitt)“), Beispiele im Lernmodus |
| Fortgeschritten | Klasse 9–10 | Board mit 4 Spalten, Schätzung, Fortschrittsbalken |
| Profi | Klasse 11 | User Stories, Definition of Done, Messreihen mit Diagramm |

Das Vorgehen (**VDI 2222 mit Scrum**, **nur VDI 2222**, **nur Scrum**) blendet Schritte und Kapitel ein und aus. Ein Wechsel verliert keine Daten.

## 5. Während des Projekts

### Klassenübersicht

**Menü → Klassenübersicht …** liest alle Projektordner im Ordner der Klasse (und eine Ebene darunter) und zeigt eine Tabelle **Team × Meilenstein**: Phase, Sprint, Arbeitspakete, Stand des Projektchecks, letzte Aktivität (nur grob: heute, diese Woche, älter). Der zuletzt gewählte Ordner bleibt gemerkt.

Ein Klick auf ein Team öffnet das Detail:

- **Überblick:** Steckbrief, Meilensteine mit **Freigeben** und Zurücknehmen, Belege je Person (Tage mit Tagebuch, erledigte Arbeitspakete, Reflexion), Projektcheck
- **Tagebuch je Person:** alle Stand-ups und Stundenabschlüsse
- **Rückmeldung:** an das ganze Team oder zu einem Meilenstein, einer Anforderung oder einem Arbeitspaket. Das Team sieht sie in ① mit einem Punkt, bis es sie als gelesen markiert.
- **Bewertungsraster** (Abschnitt 6)

Die Klassenübersicht schreibt nur bei Freigabe und Rückmeldung in den Ordner eines Teams und löscht nie etwas. Ihre Besuche zählen nicht als Aktivität des Teams.

### Freigaben am PC des Teams

Meilensteine mit Freigabe können Sie auch direkt im Vorlagenfenster des Teams freigeben: **Freigeben …** und Ihre PIN.

### Projektcheck

Der Projektcheck prüft laufend, ob etwas fehlt oder nicht zur Methode passt (zum Beispiel Festforderung ohne Prüfkriterium, Bauen vor der Freigabe der Lösung, zu viele Karten in Bearbeitung, überfälliger Meilenstein). Unter **Einstellungen für die Lehrkraft** schalten Sie einzelne der 15 Prüfgruppen ab, wenn sie für Ihr Projekt nicht passen.

### Lern- und Prüfungsmodus

- **Lernmodus:** Hilfen und Beispiele sind sichtbar (bei der Stufe Einstieg).
- **Prüfungsmodus:** keine Beispiele, und PDF und Abgabe gibt es erst ohne Fehler im Projektcheck.

Der Modus steht als Chip oben rechts in der Kopfzeile.

### Dateien aus Maßwerk, RoboWerk und SimWerk

Die Teams hängen Dateien aus der Werk-Familie an Arbeitspakete und Tests. ProjektWerk kopiert sie in den Projektordner (`anhaenge/`), sodass sie im Team und in der Abgabe enthalten sind. Aus Maßwerk-Projekten übernimmt ProjektWerk auf Wunsch die Teile in die Stückliste der Doku. Die Doku listet alle angehängten Dateien im Kapitel „Zeichnungen und Pläne“ auf.

## 6. Bewertung

Das **Bewertungsraster** im Detail eines Teams enthält die Teilkompetenzen nach BP NIT **2.2 (1)–(13)** (Produkte entwickeln) und **2.3 (1)–(11)** (Projekte organisieren). Zu jeder Zeile zeigt ProjektWerk **Belege aus dem Projekt**, fürs Team und, wo es passt, je Person, zum Beispiel „5 Anforderungen mit Prüfkriterium“ oder „Tagebuch an 7 Tagen“.

- Sie vergeben **Stufen** für Team und Person: in Ansätzen, teilweise, überwiegend, vollständig. Dazu kommen Bemerkungen je Zeile und insgesamt.
- **ProjektWerk rechnet keine Note.** Die Gewichtung bleibt Ihre pädagogische Entscheidung.
- Das Raster bleibt **an Ihrem PC**, nicht im Ordner des Teams.
- Export als **CSV** (öffnet in Excel) und **PDF**.

## 7. Abgabe

Die Teams geben über **Datei → Abgeben …** ab: ein Paket (`.pwz`) mit dem ganzen Projekt, eine `abgabe.json` mit Zeitpunkt und dem PDF der Doku, im Ordner, den Sie nennen. Ist die Abgabe-Sperre an (in der Vorlage, in Ihren Einstellungen oder im Prüfungsmodus), geht das erst ohne Fehler im Projektcheck. Ein `.pwz` öffnen Sie per Doppelklick in ProjektWerk.

## 8. Barrierefreiheit und Beamer

- **Menü → Farbschema:** Dunkel, Hell, **Hoher Kontrast (Beamer)** und **Farbenblind (Okabe-Ito)**. Alle Farbschemata erfüllen WCAG 2.2 AA (Messung: [`Kontrast.md`](Kontrast.md)). Zustände wie „erfüllt“ oder „überfällig“ stehen immer auch als Text oder Symbol da.
- **Menü → Größe:** 90 % bis 150 %.
- **Bewegung reduzieren** schaltet Übergänge ab.
- Alles ist mit der Tastatur bedienbar; die Oberfläche ist für 1024 × 640 Pixel ausgelegt.

## 9. Datenschutz

- Keine Cloud, kein Konto, keine Übertragung ins Internet. Gespeichert wird nur im Projektordner im Tauschordner und in den Programmeinstellungen am PC.
- Im Projekt stehen Namen der Teammitglieder, Anmeldenamen (für „wer hat was geändert“), Tagebucheinträge und Fotos vom Bau.
- Die Aktivität zeigt ProjektWerk bewusst nur grob (heute, diese Woche, älter), keine Uhrzeiten und keine Dauer.
- Bewertungen bleiben am PC der Lehrkraft.
- Nach dem Schuljahr löschen Sie die Projektordner im Tauschordner; ProjektWerk hält keine weiteren Kopien.

## 10. Häufige Fragen

| Frage | Antwort |
|---|---|
| Ein Team sieht die Änderungen der anderen nicht. | Alle müssen **denselben Projektordner** öffnen, nicht eine Kopie oder ein Paket. Unten rechts steht, wo gespeichert wird. |
| Zwei haben gleichzeitig dasselbe Feld geändert. | ProjektWerk fragt nach, welche Fassung gilt. Alles andere wird Feld für Feld zusammengeführt. |
| Das Laufwerk war weg. | Die Teams arbeiten weiter; die Änderungen werden geschrieben, sobald das Laufwerk wieder da ist. Zur Sicherheit gibt es die Notfall-Sicherung am PC. |
| Ich habe die PIN vergessen. | Die Schul-IT setzt über die Einstellungsdatei einen neuen `pinHash` (siehe [`Schul-IT.md`](Schul-IT.md)). |
| Ich möchte ein Team-Projekt mitnehmen. | **Datei → Als Paket speichern (.pwz) …** Das Paket enthält alle Einträge, Fotos und angehängten Dateien. |
| Kann ich die Klassenübersicht ohne Tauschordner nutzen? | Ja. Sie wählen den Ordner der Klasse einmal im Dialog; er bleibt gemerkt. |
