# ProjektWerk: Handreichung für Lehrkräfte

*Stand: 22.12.2026, Version 0.14*

ProjektWerk begleitet Schülerprojekte im NIT-Unterricht der Klassen 8 bis 11 nach **VDI 2222**, nach **Scrum** oder in beiden Vorgehen kombiniert. Die Teams planen, bauen, testen und dokumentieren in einer Datei, die alle im Team gemeinsam bearbeiten. Sie als Lehrkraft sehen in der **Klassenübersicht**, wo jedes Team steht, geben Meilensteine frei, schreiben Rückmeldungen und füllen ein **Bewertungsraster** mit Belegen aus dem Projekt.

ProjektWerk läuft offline, braucht kein Konto und speichert nichts in der Cloud. Alles liegt im Tauschordner Ihrer Schule.

Bezug zum Bildungsplan: [`Bildungsplan_NIT.md`](Bildungsplan_NIT.md). Alle Funktionen: [`Funktionen.md`](Funktionen.md). Für die Schülerinnen und Schüler: [`Anleitung_Schueler_Projekt.md`](Anleitung_Schueler_Projekt.md), [`Anleitung_Schueler_Forschungsvorhaben.md`](Anleitung_Schueler_Forschungsvorhaben.md) und die [`Kurzanleitung_Schueler.md`](Kurzanleitung_Schueler.md).

## 1. Vor dem ersten Projekt

1. **Tauschordner der Klasse festlegen**, zum Beispiel `T:\NIT\8a`. Jedes Team legt darin seinen Projektordner an. Die Schul-IT kann den Ordner in der Einstellungsdatei vorgeben (siehe [`Schul-IT.md`](Schul-IT.md)), sonst tragen Sie ihn unter **Menü → Lehrkraft-Bereich … → Rechner** ein.
2. **PIN setzen.** Alles für die Lehrkraft liegt unter **Menü → Lehrkraft-Bereich …** hinter einer PIN. Je nach Fassung der App gilt am Anfang eine Standard-PIN, die Sie beim Herausgeber erfragen; legen Sie dann im Lehrkraft-Bereich mit **PIN ändern …** eine eigene mit 4–8 Ziffern fest. Gibt es keine Standard-PIN, legen Sie Ihre PIN beim ersten Öffnen fest. Sie gilt für diesen PC. **Für die PCs der Teams:** Lassen Sie die Schul-IT Ihre PIN als `pinHash` in die Einstellungsdatei eintragen (siehe [`Schul-IT.md`](Schul-IT.md)). Solange auf einem PC gar keine PIN gilt (auch keine Standard-PIN), kann dort jeder, auch ein Team, als Erstes eine festlegen. Schließen Sie den Lehrkraft-Bereich, bevor Sie den PC an ein Team übergeben: Damit ist er wieder gesperrt.
3. **Laufwerk testen.** **Menü → Lehrkraft-Bereich … → Rechner → Laufwerk testen …** prüft, ob Lesen und Schreiben im Tauschordner klappt und ob sich zwei PCs sehen. Machen Sie das einmal je Raum.
4. **Vorlage wählen oder anlegen** (Abschnitt 3).
5. **Schlüssel für geschützte Projekte anlegen** (Abschnitt 7), wenn Teams ihr Projekt mit einem Passwort schützen sollen.

## 2. Einstieg: „Methode kennenlernen“ (2 Doppelstunden)

Für die erste Begegnung mit der Methode gibt es das Übungsprojekt **Papierturm**: aus 10 Blatt Papier und 1 m Klebeband einen Turm bauen, der möglichst hoch ist und einen Tennisball trägt.

- **Startbild → Methode kennenlernen** (oder **Menü → Rundgang**) legt das Übungsprojekt an und startet einen **Mitmach-Rundgang** durch alle Schritte der Leiste. An fünf Stellen machen die Schülerinnen und Schüler selbst etwas: Namen eintragen, eine Anforderung anlegen, eine Idee in den morphologischen Kasten schreiben, ein Arbeitspaket anlegen, ein Testergebnis eintragen. Der Rundgang sieht selbst, wann es geschafft ist. Er dauert etwa zehn Minuten.
- Danach arbeiten die Teams mit der Vorlage **Papierturm (Methode kennenlernen)** weiter (Datei → Projektvorlage starten). Sie ist auf „nur VDI 2222“ und die Stufe Einstieg eingestellt, hat vier Anforderungen, drei Funktionen mit je einer Beispiel-Idee und zwei Meilensteine.

**Vorschlag für den Ablauf:**

| | Doppelstunde 1 | Doppelstunde 2 |
|---|---|---|
| Einstieg | Rundgang einzeln oder zu zweit (10 Min.) | Kurz: Was steht im Projektcheck noch offen? |
| Arbeit | Team, Anforderungen ergänzen, Ideen sammeln, Varianten bewerten, Lösung festlegen | Bauen nach Arbeitspaketen, Turm testen (Höhe messen, Ball 10 s), Ergebnisse eintragen |
| Abschluss | Stundenabschluss je Person | Doku-Vorschau gemeinsam ansehen, Reflexion je Person |

## 3. Projektvorlagen

Mit einer Vorlage geben Sie Thema und Rahmen vor; die Teams starten daraus ihr Projekt.

**Eingebaut** sind zwölf Vorlagen:

| Vorlage | für | Stufe, Vorgehen | Dauer |
|---|---|---|---|
| Papierturm: ein Sprint (Heft NIT 8.0) | Klasse 8 | Einstieg, VDI 2222 mit Scrum | 1 Doppelstunde |
| Der Kran (Heft NIT 8A) | Klasse 8 | Einstieg, nur VDI 2222 | 8 Wochen |
| Das Solarfahrzeug (Heft NIT 8B) | Klasse 8 | Einstieg, VDI 2222 mit Scrum | 15 Wochen |
| Solarfahrzeug (ohne Heft, Werte zum Ergänzen) | Klasse 8 | Einstieg, VDI 2222 mit Scrum | 8 Wochen |
| mBot im Labyrinth | Klasse 9 | Fortgeschritten, VDI 2222 mit Scrum | 8 Doppelstunden (4 Wochen) |
| Dämmerungsschalter (Heft 9A) | Klasse 9 | Fortgeschritten, VDI 2222 mit Scrum | 10 Wochen |
| mBot-Mission (Heft 9B) | Klasse 9 | Fortgeschritten, VDI 2222 mit Scrum | 19 Wochen |
| Klimabox (Heft 10A) | Klasse 10 | Fortgeschritten, VDI 2222 mit Scrum | 22 Wochen |
| Kresse und Temperatur | Klasse 10 | Fortgeschritten, Forschungsvorhaben | 6 Wochen |
| Windkraftanlage (Heft 11A) | Klasse 11 | Profi, VDI 2222 mit Scrum | 15 Wochen |
| Energiemonitor (Heft 11B) | Klasse 11 | Profi, VDI 2222 mit Scrum | 9 Wochen |
| Papierturm (Methode kennenlernen) | ab Klasse 8 | Einstieg, nur VDI 2222 | 2 Doppelstunden |

Die Wochen sind Vorschläge; im Vorlagen-Editor passen Sie sie an.

**Eigene Vorlagen:** **Menü → Lehrkraft-Bereich … → Vorlagen → Vorlagen-Editor öffnen …** Eine Vorlage enthält:

- Thema, Auftrag, Klasse, **Stufe** (Einstieg, Fortgeschritten, Profi), **Vorgehen**, Sprintlänge
- „Fertig, wenn …“: so sehen die Teams, woran ihr Projekt gemessen wird
- Phasen mit Wochen und Heftseiten; Meilensteine mit **Bedingung** (zum Beispiel „Anforderungsliste vollständig“, „Sprint 2 abgeschlossen“) und optional **Freigabe durch Sie**
- vorgegebene Anforderungen, auf Wunsch gesperrt
- Funktionen mit Beispiel-Ideen, Bewertungskriterien mit oder ohne Gewichte
- Pflichtkapitel der Doku, Abgabe-Sperre, abgeschaltete Prüfungen
- Abschnitt **Versuche**: Forschungsfragen (BP 2.1) mit Art (naturwissenschaftlich oder technisch) und Heftseite. Jedes Team findet sie zuerst im Backlog (unter **Planen**); beim Start eines Sprints holt es sie als Arbeitspakete mit Versuch aufs Board (bei „nur VDI 2222“ liegen sie gleich auf dem Board). Solarfahrzeug und Windkraftanlage bringen je einen naturwissenschaftlichen und einen technischen Versuch mit.
- Abschnitt **Arbeitspakete**: gewöhnliche Aufgaben, mit denen jedes Team startet, mit Phase und Heftseite. Sie liegen im Backlog (bei „nur VDI 2222“ auf dem Board). Beim Start eines Sprints sind die Arbeitspakete seiner Phase schon angekreuzt. Heißt eine Phase „Sprint 2: …“, gehört sie zu Sprint 2, sonst entscheidet der Terminplan. Was Sie schon als Versuch vorgeben, tragen Sie hier nicht noch einmal ein.
- **Ideenskizze ist Pflicht** (Abschnitt Lösungsideen): Die Teams legen ihre Lösung erst fest, wenn ein Foto ihrer Skizze dabei ist.
- Abschnitt **Arbeitsheft**: Titel Ihres Hefts und je sichtbarem Schritt die passenden Seiten (mit Sprints auch für **Planen** und **Sprint-Ende**), dazu bei Phasen, Meilensteinen, Versuchen und Arbeitspaketen die Spalte **im Heft**. Die Teams sehen die Verweise oben im Schritt, im Vorlagenfenster, am Sprint und am Arbeitspaket; im Prüfungsmodus sind sie ausgeblendet.

Speichern Sie Vorlagen als `.pwvorlage` in den Tauschordner der Klasse oder in dessen Unterordner `vorlagen`. ProjektWerk bietet sie dann beim Start eines Projekts an. Ein Doppelklick auf eine `.pwvorlage` startet ebenfalls ein Projekt daraus.

Im Projekt zeigt das **Vorlagenfenster** (links „Vorlage“) den Auftrag, „Fertig, wenn …“ und die Meilensteine mit Häkchen aus dem Projektstand. Auf Schul-Laptops (unter 1500 px Breite), Beamern und bei großer Schrift startet es zugeklappt in der Werkzeugzeile. Die Teams können es am Kopf an eine freie Stelle ziehen; die Lage merkt sich der Rechner.

## 4. Stufen und Vorgehen

| Stufe | gedacht für | Unterschiede |
|---|---|---|
| Einstieg | Klasse 8 | Board mit 3 Spalten, Schätzung klein/mittel/groß, Burndown, Scrum-Begriffe zweisprachig („Sprint (Arbeitsabschnitt)“), Beispiele im Lernmodus |
| Fortgeschritten | Klasse 9–10 | Board mit 4 Spalten, Story Points, Fortschrittsbalken |
| Profi | Klasse 11 | User Stories, Definition of Done, Messreihen mit Diagramm |

**Arbeitsfluss sichtbar (ab 0.12):** Die App merkt sich jeden Spaltenwechsel eines Arbeitspakets mit Datum. Das Board zeigt dazu den Burndown des Sprints. In der Doku fasst das Kapitel „Umsetzung“ auf etwa zwei Seiten zusammen, wer was wann und wie viel erledigt hat: eine Tabelle je Person mit Anteil, eine Zeitleiste aller Arbeitspakete und den Burndown je Sprint. Gemeinsame Arbeitspakete zählen für jede Person anteilig. Im Bewertungsraster steht bei 2.3 (Verantwortung) die Zahl der erledigten Punkte je Person. Bei Projekten aus älteren Versionen ist nur der letzte Spaltenwechsel bekannt.

Das Vorgehen (**VDI 2222 mit Scrum**, **nur VDI 2222**, **nur Scrum**) blendet Schritte und Kapitel ein und aus. Ein Wechsel verliert keine Daten.

Die Leiste links gliedert die Schritte nach Phasen. Die Nummern zählen nur die sichtbaren Schritte, `Alt`+Ziffer wählt den entsprechenden Schritt. In Arbeitsaufträgen nennen Sie die Schritte daher am besten beim Namen.

| Phase | VDI 2222 mit Scrum | nur Scrum | nur VDI 2222 |
|---|---|---|---|
| Start | Auftrag, Anforderungen, Lösungsideen | Auftrag, Anforderungen | Auftrag, Anforderungen, Lösungsideen |
| Sprints (ohne Sprints: Umsetzung) | Planen, Durchführung, Sprint-Ende | Planen, Durchführung, Sprint-Ende | Durchführung |
| Abschluss | Prüfen (Testplan, Produktbewertung, Präsentation, Reflexion) | Prüfen | Prüfen |
| für sich | Dokumentation (Vorschau, Ergänzen) | Dokumentation | Dokumentation |

Die **Durchführung** zeigt oben den Stundentakt: Stundenbeginn mit Stand-up, Arbeit am Board, Stundenabschluss mit dem Stand „x von n geschrieben“. Ohne Sprints entfällt das Stand-up. Vorführen (Review) und Rückblick (Retro) halten die Teams unter **Sprint-Ende** fest.

## 5. Während des Projekts

### Klassenübersicht

**Menü → Lehrkraft-Bereich … → Klasse → Klassenübersicht öffnen …** liest alle Projektordner im Ordner der Klasse (und eine Ebene darunter) und zeigt eine Tabelle **Team × Meilenstein**: Phase, Sprint, Arbeitspakete, Stand des Projektchecks, letzte Aktivität (nur grob: heute, diese Woche, älter). Der zuletzt gewählte Ordner bleibt gemerkt.

Ein Klick auf ein Team öffnet das Detail:

- **Überblick:** Steckbrief, Meilensteine mit **Freigeben** und Zurücknehmen, Belege je Person (Tage mit Tagebuch, erledigte Arbeitspakete, Reflexion), Projektcheck
- **Tagebuch je Person:** alle Stand-ups und Stundenabschlüsse
- **Rückmeldung:** an das ganze Team oder zu einem Meilenstein, einer Anforderung oder einem Arbeitspaket. Das Team sieht sie unter **Auftrag** mit einem Punkt, bis es sie als gelesen markiert.
- **Bewertungsraster** (Abschnitt 6)

Die Klassenübersicht schreibt nur bei Freigabe und Rückmeldung in den Ordner eines Teams und löscht nie etwas. Ihre Besuche zählen nicht als Aktivität des Teams.

### Freigaben am PC des Teams

Meilensteine mit Freigabe können Sie auch direkt im Vorlagenfenster des Teams freigeben: **Freigeben …** und Ihre PIN. Das geht nur, wenn auf diesem PC schon eine PIN gilt (Abschnitt 1); festlegen lässt sie sich an dieser Stelle nicht. Ist die Bedingung noch nicht erfüllt, fragt ProjektWerk nach.

In der Klassenübersicht steht bei solchen Freigaben **„am PC von …“**. Kommt Ihnen eine davon unbekannt vor, nehmen Sie sie dort zurück.

### Projektcheck

Der Projektcheck prüft laufend, ob etwas fehlt oder nicht zur Methode passt (zum Beispiel Anforderung ohne Prüfkriterium, Bauen vor der Freigabe der Lösung, zu viele Karten in Bearbeitung, überfälliger Meilenstein). Unter **Lehrkraft-Bereich … → Unterricht** schalten Sie einzelne der 17 Prüfgruppen ab, wenn sie für Ihr Projekt nicht passen.

### Lern- und Prüfungsmodus

- **Lernmodus:** Hilfen und Beispiele sind sichtbar (bei der Stufe Einstieg).
- **Prüfungsmodus:** keine Beispiele und keine Heftverweise, und PDF und Abgabe gibt es erst ohne Fehler im Projektcheck.

Der Modus steht als Chip oben rechts in der Kopfzeile.

### Dateien aus MaßWerk, RoboWerk, SimWerk und SteckWerk

Die Teams hängen Dateien aus der Werk-Familie an Arbeitspakete und Tests. ProjektWerk kopiert sie in den Projektordner (`anhaenge/`), sodass sie im Team und in der Abgabe enthalten sind. Aus MaßWerk-Projekten übernimmt ProjektWerk auf Wunsch die Teile in die Stückliste der Doku; gleiche Teile stehen dort in einer Zeile. Kommt eine neue Fassung der Datei, zeigt eine Vorschau die geänderten Anzahlen, bevor das Team sie übernimmt. Die Doku listet alle angehängten Dateien im Kapitel „Zeichnungen und Pläne“ auf.

### Versuche (BP 2.1)

Ein Versuch ist ein Arbeitspaket mit Forschungsteil: Forschungsfrage, Hypothese (naturwissenschaftlich) oder „Was heißt am besten?“ (technisch), Planung der Größen, Messreihe mit beliebig vielen Datenreihen und Auswertung. Naturwissenschaftliche Versuche enden mit „Hypothese gestützt, nicht gestützt oder unklar“, technische mit einer Entscheidung für das Produkt. Die Doku hat dafür das Kapitel **„Versuche“**, die Präsentation eine Folie je Versuch. Im Bewertungsraster steht die Zeile **2.1 / 3.2.1 (4)** mit Belegen. Der Projektcheck meldet einen erledigten Versuch ohne Auswertung als Fehler; über die Prüfung „Versuche“ lässt er sich abschalten.

### Skizzen, Rechnungen, Werkstoffwahl aus dem Heft

Was im Arbeitsheft auf Papier entsteht, kommt als Foto ins Projekt: **Ideenskizzen** an die Ideen im morphologischen Kasten und an die festgelegte Lösung, **Rechnungen** an das Arbeitspaket (Abschnitt „Rechnungen und Skizzen“). In der Stückliste steht ab Stufe Fortgeschritten unter jedem Teil **„Warum dieses Material?“**. Die PDF-Doku zeigt die Skizzen im Kapitel „Lösungsfindung“, die Rechnungen im Kapitel **„Berechnungen“** und die Begründungen in der Tabelle „Werkstoffwahl“; das Bewertungsraster führt sie als Belege zu 2.2 (4), (5) und (7). Sicherheit (2.2 (10)) bildet ProjektWerk bewusst nicht ab, sie läuft über Ihre Gefährdungsbeurteilungen.

## 6. Bewertung

Das **Bewertungsraster** im Detail eines Teams enthält eine Zeile zu **2.1** (Forschung gestalten, Wortlaut aus 3.2.1 (4)) und die Teilkompetenzen nach BP NIT **2.2 (1)–(13)** (Produkte entwickeln) und **2.3 (1)–(11)** (Projekte organisieren). Zu jeder Zeile zeigt ProjektWerk **Belege aus dem Projekt**, fürs Team und, wo es passt, je Person, zum Beispiel „9 Anforderungen, davon 6 aus der Vorlage“ oder „Tagebuch an 7 Tagen“. Was die Vorlage mitgebracht hat, zählt nicht als Beleg für das Team.

- Sie vergeben **Stufen** für Team und Person: in Ansätzen, teilweise, überwiegend, vollständig. Dazu kommen Bemerkungen je Zeile und insgesamt.
- **ProjektWerk rechnet keine Note.** Die Gewichtung bleibt Ihre pädagogische Entscheidung.
- Das Raster bleibt **an Ihrem PC**, nicht im Ordner des Teams.
- Export als **CSV** (öffnet in Excel) und **PDF**.

## 7. Geschützte Projekte

Teams können ihr Projekt mit einem Passwort schützen (**Datei → Mit Passwort schützen …**). Dann ist alles im Projektordner verschlüsselt, auch Fotos und Dateien aus der Werk-Familie. **Sie öffnen jedes geschützte Projekt trotzdem**, mit Ihrem Schlüssel.

**Einrichten (einmal):**

1. **Menü → Lehrkraft-Bereich … → Rechner → Geschützte Projekte … → Schlüssel anlegen.**
2. Ein **Schlüssel-Passwort** mit mindestens 10 Zeichen festlegen. Es ist etwas anderes als die PIN.
3. Der Schlüssel liegt danach als `projektwerk-lehrkraft.json` im Tauschordner der Klasse. Der öffentliche Teil ist lesbar, der private Teil ist mit dem Schlüssel-Passwort verschlüsselt.
4. **Sicherung speichern …** und die Datei zum Beispiel auf einen USB-Stick legen. **Ohne Datei und Schlüssel-Passwort öffnet niemand mehr geschützte Projekte, auch Sie nicht.**

Ohne diesen Schlüssel können Teams ihr Projekt nicht schützen. Für mehrere Klassen reicht ein Schlüssel: Legen Sie dieselbe Datei in jeden Tauschordner (**Datei laden …**) oder lassen Sie die Schul-IT den öffentlichen Schlüssel in die Einstellungsdatei schreiben.

**Mehrere Lehrkräfte, Notfall-Schlüssel:** Unterrichten mehrere Kolleginnen und Kollegen NIT, legt jede und jeder einen eigenen Schlüssel an und schickt der Schul-IT den Eintrag: **Geschützte Projekte … → Für die Schul-IT …**, Namen eintragen, **Kopieren**. Die Schul-IT führt alle Schlüssel als Liste in der Einstellungsdatei, auf Wunsch mit einem versiegelt verwahrten Notfall-Schlüssel. Jedes geschützte Projekt öffnet dann jede Lehrkraft aus der Liste mit ihrem eigenen Schlüssel-Passwort. Bestehende Projekte übernehmen eine neue Liste, sobald ein Team sie öffnet. Fehlt Ihr Schlüssel in der Liste, warnt der Dialog **Geschützte Projekte …**.

**Im Unterricht:**

- Am PC eines Teams: Projekt öffnen → **Als Lehrkraft öffnen …** → PIN → Schlüssel-Passwort. Danach können Sie ein neues Passwort setzen, ohne das alte zu kennen.
- In der **Klassenübersicht** fragt ProjektWerk einmal nach dem Schlüssel-Passwort und zeigt dann auch geschützte Teams. Freigaben und Rückmeldungen werden verschlüsselt geschrieben.
- Schließen Sie den Lehrkraft-Bereich, ist auch der Schlüssel wieder zu.

**Was der Schutz nicht leistet:** Er schützt vor Lesen und unbemerktem Ändern, nicht vor Löschen; dafür sorgen die Rechte im Tauschordner. Die Notfall-Sicherung am PC, das PDF in der Abgabe und geöffnete Werkdateien (Kopie im Temp-Ordner) sind nicht verschlüsselt.

## 8. Präsentation

Für die Abschlusspräsentation (BP 2.3 (11)) machen die Teams aus ihrem Projekt Folien: **Datei → Präsentation …**, `F5` oder im Abschluss unter **Prüfen → Präsentation**.

- Die Folien entstehen aus dem Projekt: Auftrag, Team, Anforderungen, Ideen und Bewertung, Lösung, Umsetzung, Fotos, Tests, Produktbewertung, Verbesserungen und Reflexion. Was leer ist, bleibt aus.
- Die Teams schalten Folien an und aus, schreiben Notizen und drucken Handzettel zum Üben.
- Im Vortrag sind die Folien immer hell und groß, auch wenn ProjektWerk dunkel eingestellt ist. Mit `B` wird das Bild schwarz, mit `Esc` endet die Präsentation.
- Eine grobe Redezeit steht im Dialog (etwa eine Minute je Folie).

## 9. Abgabe

Die Teams geben über **Datei → Abgeben …** ab: ein Paket (`.pwz`) mit dem ganzen Projekt, eine `abgabe.json` mit Zeitpunkt und dem PDF der Doku, im Ordner, den Sie nennen. Ist die Abgabe-Sperre an (in der Vorlage, in Ihren Einstellungen oder im Prüfungsmodus), geht das erst ohne Fehler im Projektcheck. Ein `.pwz` öffnen Sie per Doppelklick in ProjektWerk.

## 10. Barrierefreiheit und Beamer

- **Menü → Einstellungen …:** Farbschema (Dunkel, Hell, **Hoher Kontrast** für den Beamer, **Farbenblind**), Größe der Oberfläche von 80 bis 150 % und Bewegung reduzieren. Alle Farbschemata erfüllen WCAG 2.2 AA (Messung: [`Kontrast.md`](Kontrast.md)). Zustände wie „erfüllt“ oder „überfällig“ stehen immer auch als Text oder Symbol da.
- **Menü → Größe:** 90 % bis 150 %.
- **Bewegung reduzieren** schaltet Übergänge ab.
- Alles ist mit der Tastatur bedienbar; die Oberfläche ist für 1024 × 640 Pixel ausgelegt.

## 11. Datenschutz

- Keine Cloud, kein Konto, keine Übertragung ins Internet. Gespeichert wird nur im Projektordner im Tauschordner und in den Programmeinstellungen am PC.
- Im Projekt stehen Namen der Teammitglieder, Anmeldenamen (für „wer hat was geändert“), Tagebucheinträge und Fotos vom Bau.
- Die Aktivität zeigt ProjektWerk bewusst nur grob (heute, diese Woche, älter), keine Uhrzeiten und keine Dauer.
- Bewertungen bleiben am PC der Lehrkraft.
- Nach dem Schuljahr löschen Sie die Projektordner im Tauschordner; ProjektWerk hält keine weiteren Kopien.

## 12. Häufige Fragen

| Frage | Antwort |
|---|---|
| Ein Team sieht die Änderungen der anderen nicht. | Alle müssen **denselben Projektordner** öffnen, nicht eine Kopie oder ein Paket. Unten rechts steht, wo gespeichert wird. |
| Zwei haben gleichzeitig dasselbe Feld geändert. | ProjektWerk zeigt beide Fassungen ganz und fragt nach, welche gilt. Mit **Meine Fassung kopieren** geht der eigene Text nicht verloren, `Strg`+`Z` holt ihn zurück. Alles andere wird Feld für Feld zusammengeführt. |
| Das Laufwerk war weg. | Die Teams arbeiten weiter; die Änderungen werden geschrieben, sobald das Laufwerk wieder da ist. Zur Sicherheit gibt es die Notfall-Sicherung am PC. |
| Nach einem Absturz arbeitet zuerst jemand anderes am PC. | Die nicht gespeicherte Arbeit bleibt erhalten. Das Startbild bietet sie an, bis sie wiederhergestellt oder verworfen wird (bis zu fünf Projekte). |
| Ich habe die PIN vergessen. | Die Schul-IT setzt über die Einstellungsdatei einen neuen `pinHash` (siehe [`Schul-IT.md`](Schul-IT.md)). |
| Ich möchte ein Team-Projekt mitnehmen. | **Datei → Speichern unter … → Paket (.pwz)**. Das Paket enthält alle Einträge, Fotos und angehängten Dateien. Danach arbeiten Sie im Paket weiter; öffnen Sie das Projekt im Projektordner neu, wenn Sie dort weitermachen möchten. |
| Ein Team hat sein Passwort vergessen. | Projekt am PC des Teams öffnen → **Als Lehrkraft öffnen …** → Klick auf „geschützt“ → neues Passwort setzen. |
| Ich habe mein Schlüssel-Passwort vergessen. | Dann lassen sich die geschützten Projekte nicht mehr öffnen. Legen Sie einen neuen Schlüssel an; Teams schützen ihr Projekt danach neu (Schutz aus und wieder ein). |
| Kann ich die Klassenübersicht ohne Tauschordner nutzen? | Ja. Sie wählen den Ordner der Klasse einmal im Dialog; er bleibt gemerkt. |
