# ProjektWerk: Konzept, Featureset und Projektplan

*Entwurf vom 04.12.2026, Entscheidungen der Nutzerin eingearbeitet am selben Tag (Abschnitt 9). Vorbild für Steuerung und Bedienung ist Maßwerk 0.26 (`docs/Bedienkonzept.md`, `docs/Schul-IT.md`, `docs/Konzept_Aufgabenmodus.md`), Gestaltung nach dem Designsystem „Ruhiger Messplatz“ der Werk-Familie.*

**Grundlage im Unterricht:** Bildungsplan NIT (Gymnasium BW, Anhörungsfassung 21.10.2026), Bereiche 2.2 „Produkte entwickeln“ und 2.3 „Projekte organisieren“. Zuordnung jeder Funktion zu den Teilkompetenzen: [`Bildungsplan_NIT.md`](Bildungsplan_NIT.md).

**In einem Satz:** ProjektWerk führt Schülerteams durch ein Technikprojekt, nach VDI 2221 oder nach Scrum oder beides zusammen. Es dokumentiert dabei, wer was wann gemacht hat, und macht am Ende aus dieser Arbeit die Projektdokumentation. Alles läuft offline, ohne Konto und ohne Cloud.

---

## 1. Meine Gedanken vorweg

### 1.1 Worum es eigentlich geht

Ein Projektwerkzeug für die Schule scheitert selten an fehlenden Funktionen. Es scheitert an drei Dingen:

1. **Die Doku entsteht erst am Ende.** Sie wird dann aus dem Gedächtnis nachgeschrieben und ist nicht ehrlich. ProjektWerk muss die Doku **nebenbei** entstehen lassen: Was im Board, im Tagebuch und in der Bewertungsmatrix steht, *ist* schon die Doku.
2. **Die Methode bleibt ein Plakat.** VDI 2221 und Scrum werden erklärt, aber nicht gelebt. ProjektWerk muss die Methode **in die Bedienung legen**. Die Leiste links *ist* das Vorgehensmodell, ein Sprint *ist* ein Zeitraum mit Ziel, eine Anforderung *ist* das, was am Ende geprüft wird.
3. **Die Lehrkraft sieht zu wenig und zu spät.** Sie braucht ohne Dateisuche einen Überblick: Welches Team hängt, wer trägt bei, welche Phase ist erreicht.

Daraus folgt der Grundsatz, der in Maßwerk „Die Bemaßung ist das Lernziel“ heißt:

> **Das methodische Vorgehen ist das Lernziel.** Jede Funktion dient dem Verstehen von „Was soll es können, wie lösen wir es, hat es geklappt?“, nicht der Verwaltung.

### 1.2 VDI 2221 und Scrum sind kein Gegensatz

Die beiden Modelle beantworten verschiedene Fragen:

| | VDI 2221 | Scrum |
|---|---|---|
| Frage | **Was** tun wir in welcher Reihenfolge, damit ein gutes technisches Produkt entsteht? | **Wie** organisiert sich das Team in kurzen Takten? |
| Stärke im Unterricht | Anforderungsliste, Lösungssuche (morphologischer Kasten), begründete Auswahl (Bewertungsmatrix) | Selbstorganisation, sichtbarer Fortschritt, Reflexion (Retro), kurze Rückmeldeschleifen |
| Schwäche im Unterricht | wird leicht zum Wasserfall, Teams „planen“ wochenlang ohne Ergebnis | ohne Fachmethode fehlt die ingenieurmäßige Lösungsfindung, „wir bauen einfach los“ |

**Empfehlung:** Ein Modell mit drei Einstellungen.

- **VDI 2221:** Phasen als Leitplanke, ohne Sprints.
- **Scrum:** Backlog, Sprints, Board, Review, Retro, ohne VDI-Methoden.
- **Kombiniert (Standard):** Die VDI-Phasen geben die großen Meilensteine vor, **innerhalb** jeder Phase arbeitet das Team in Sprints. Das Bindeglied ist die **Anforderung**: Sie steht in der Anforderungsliste (VDI), sie erzeugt Einträge im Backlog (Scrum), sie ist Teil der Definition of Done, und in ⑤ wird gegen sie getestet.

Für Scrum in der Schule gibt es mit **eduScrum** schon eine erprobte Anpassung (Lehrkraft als Product Owner, Team-Board, Definition of Fun). Daran orientiert sich ProjektWerk bei Rollen und Begriffen, nicht am Scrum Guide für Firmen. Grundidee von eduScrum: **Die Lehrkraft bestimmt das Was** (Ziele, Anforderungen, Abnahmekriterien), **das Team bestimmt das Wie**. Übernommen werden außerdem die Teambildung nach Stärken (5.9) und die offene Sprintlänge (4.1). *Die Angaben zu eduScrum stammen aus dem Gedächtnis; vor der Festlegung der Begriffe mit dem aktuellen eduScrum-Guide abgleichen.*

**Zur Norm (entschieden):** Grundlage ist **„Systematisches Entwickeln und Konstruieren nach VDI 2222“**, so wie es im Unterricht gelehrt wird, mit den vier Phasen **Planen → Konzipieren → Entwerfen → Ausarbeiten**. Die Oberfläche nennt durchgehend „VDI 2222“. Nach meinem Stand ist VDI 2222 Blatt 1 seit 2019 in der neuen VDI 2221 aufgegangen. Das erwähnt die Hilfe in einem Satz für die Oberstufe, die Bedienung ändert es nicht.

### 1.3 Die schwierigste Frage: Teamarbeit ohne Server

Maßwerk ist ein Programm für eine Person an einem PC. ProjektWerk ist ein Programm für **ein Team an drei bis fünf PCs**, offline, ohne Konto. Das ist die eigentliche Architekturentscheidung, alles andere ist Fleißarbeit.

| Variante | Wie | Für | Gegen |
|---|---|---|---|
| A · Eine Datei je Team auf dem Tauschlaufwerk | `.pwz` wie Maßwerks `.mwz` | einfach, bekannt | zwei PCs speichern gleichzeitig → einer verliert seine Arbeit |
| **B · Projektordner auf dem Tauschlaufwerk (Empfehlung)** | ein Ordner je Team, **eine kleine Datei je Ding** (Karte, Anforderung, Tagebucheintrag, Foto) | Tagebuch kann nie kollidieren (jede Person schreibt nur eigene Dateien); Karten kollidieren selten und werden erkannt; Lehrkraft liest alle Ordner | Laufwerk muss erreichbar sein; braucht eine saubere Erkennung von Konflikten |
| C · Lehrkraft-Laptop als Server im Schulnetz | ProjektWerk startet einen kleinen Server | echtes Mehrbenutzer-Arbeiten live | Firewall, Schul-IT, Ausfall des Laptops legt die Klasse lahm; widerspricht „ohne Hürden“ |
| D · Ein Team-PC, die anderen zeigen nur an | eine Person „führt Protokoll“ | kein Konflikt | die anderen tragen nicht selbst bei, Einzelleistung unsichtbar |

**Entschieden: B** (04.12.2026), mit diesen Regeln:

- Jede Datei trägt eine Fassungsnummer und den Windows-Anmeldenamen der letzten Änderung. Beim Speichern prüft ProjektWerk, ob die Datei inzwischen jemand anders geändert hat. Wenn ja, fragt es mit `frage()` nach („Lena hat diese Karte vor 2 Minuten geändert. Ihre Fassung übernehmen oder deine behalten?“) und überschreibt nie stillschweigend.
- Der Ordner wird alle paar Sekunden neu eingelesen. Änderungen anderer erscheinen ruhig, ohne Animation, mit einem Punkt am betroffenen Reiter (Maßwerk-Regel „Auswählen springt nicht“).
- **Ohne Laufwerk geht nichts verloren:** ProjektWerk arbeitet dann lokal weiter, zeigt in der Statuszeile „nicht verbunden · 3 Änderungen warten“ in Bernstein und gleicht später ab.
- Für Abgabe, USB-Stick und Lernplattform gibt es zusätzlich die gepackte Einzeldatei **`.pwz`** (ZIP des Ordners, `fflate` wie in Maßwerk).

Das ist bewusst schlicht. Echte gleichzeitige Bearbeitung (wie Google Docs) bräuchte einen Server oder CRDT-Bibliotheken; für Schülerteams, die meist an *verschiedenen* Karten arbeiten, ist das zu viel Technik für wenig Gewinn. **Was ich auf einem Schul-PC noch nicht weiß:** ob Tauri mit `\\server\…`-Freigaben und der Rechteregel zuverlässig arbeitet. Das steht in Maßwerk ebenfalls als offen (`Schul-IT.md`, Abschnitt Lernstand). Diese Messung kommt auf Wunsch der Nutzerin später, spätestens vor Etappe 3. Bis dahin ist das Datenformat so gebaut, dass es in einem lokalen Ordner genauso funktioniert wie auf der Freigabe. Scheitert die Messung, betrifft das nur die Abgleich-Schicht, nicht das Format.

### 1.4 Bewertung und Datenschutz

Sobald ein Werkzeug sichtbar macht, wer wie viel beiträgt, wird es zur Bewertungsgrundlage. Das ist gewollt, braucht aber klare Grenzen:

- **Sichtbar statt gemessen.** ProjektWerk zeigt Beiträge (Tagebuch, erledigte Karten, Fotos), aber **keine Punktzahl je Person**. Zahlen wie „12 Karten erledigt“ verleiten zu falschen Schlüssen (eine schwere Karte gegen zehn leichte). Die Bewertung macht die Lehrkraft mit einem Bewertungsraster, ProjektWerk liefert die Belege.
- **Keine versteckte Überwachung.** Schüler sehen immer, was die Lehrkraft sieht (gleiche Daten, andere Ansicht). Keine Zeitstempel auf die Minute in der Lehrkraft-Ansicht, nur „heute / diese Woche“.
- **Daten von Minderjährigen:** Namen, Fotos (Prototypen, keine Gesichter, Hinweis beim Einfügen), Selbstauskünfte in der Retro. Alles bleibt im Schulnetz. Löschen am Schuljahresende muss mit einem Klick gehen (Lehrkraft-Ansicht › „Projekte archivieren oder löschen“).
- Wie Maßwerk: keine Netzwerkzugriffe außer auf den Projektordner, keine Telemetrie, keine Konten.

### 1.5 Was ich bewusst weglasse

- **Gantt-Diagramme mit Abhängigkeiten.** In der Schule zu schwer, und sie widersprechen Scrum. Stattdessen eine einfache **Zeitleiste** mit Phasen, Sprints und Terminen.
- **Story Points und Velocity in Zahlen.** Für Klasse 8–10 reicht eine grobe Schätzung (klein / mittel / groß, oder Unterrichtsstunden).
- **Chat.** Die Teams sitzen nebeneinander. Kommentare an Karten reichen.
- **Eigener Zeichen- oder CAD-Teil.** Dafür gibt es Maßwerk. ProjektWerk **verknüpft** `.mwz`-Dateien und liest daraus Stückliste und Vorschaubild.

---

## 2. Zielgruppe und Einsatz

- **Schülerinnen und Schüler der Klassen 8–11** im Profilfach NIT (Gymnasium BW), wie im Bildungsplan. Klasse 12/13 bleiben außen vor, bis der eigene Bildungsplan dafür erscheint (Entscheidung der Nutzerin 04.12.2026). Teams aus 2–5 Personen, Projekte über **4–12 Wochen**.
- **Lehrkraft:** gibt Thema, Rahmen und Termine vor (Projektvorlage), ist im kombinierten Modell und in Scrum der **Product Owner** (eduScrum), sieht die Klassenübersicht, bewertet.
- **Schul-IT:** verteilt das Programm und eine Einstellungsdatei, legt den Tauschordner fest.
- **Umgebung:** Windows-Schul-PCs ohne Admin-Rechte, Netzlaufwerk, Beamer. Offline.

---

## 3. Bedienung: übernommen aus Maßwerk

Die folgenden Regeln gelten unverändert, weil sie sich in Maßwerk im Unterricht bewährt haben. Abschnittsnummern verweisen auf `masswerk/docs/Bedienkonzept.md`.

### 3.1 Aufbau des Fensters

```
┌───────────────────────────────────────────────────────────────────────────────────┐
│ ■ ProjektWerk │ Datei ▾  Speichern   Solarboot · Team Blau       ● verbunden   ··· │ Kopfzeile 46 px
│               │          Sprint 2 von 4 · Phase Entwerfen        Lernmodus ▾        │
├──────┬────────────────────────────────────────────────────────────┬───────────────┤
│ ①    │ Kopf der Fläche: Sprint ▾  Filter  Ansicht      [ Sprint abschließen ] │ Reiter │ Leiste 40 px
│Auftrag├────────────────────────────────────────────────────────────┤ Karte │
│ ②  ✓ │ Werkzeugleiste: Neue Karte · Anforderung · Foto · Stand-up  │ Verlauf│
│Anford.│ Optionsleiste: „Karte 7 · Verschieben ① Spalte ② Ablegen ×“ │ Projekt-│
│ ③  ✓ ├────────────────────────────────────────────────────────────┤ check │
│Lösung │                                                            │        │
│ ④  ● │     Arbeitsfläche (Board, Liste, Matrix … je Schritt)       │        │
│Umsetz.│                                                            │        │
│ ⑤    │                                                            │        │
│Prüfen │                                                            │        │
│ ⑥    │                                                            │        │
│ Doku │                                                            │        │
│──────│                                                            │        │
│Vorlage│                                                           │        │
│ Hilfe├────────────────────────────────────────────────────────────┴────────┤
│      │ Statuszeile: 2 Hinweise im Projektcheck · zuletzt abgeglichen 10:42 · Lena, Tim online │
└──────┴───────────────────────────────────────────────────────────────────────────┘
```

| Ort | Wofür, und nur dafür (Maßwerk-Grundsatz „Jede Information hat genau einen Ort“) |
|---|---|
| **Kopfzeile** | Logo, Datei ▾, Speichern, Projektname mit Unterzeile (Team, Sprint, Phase), „nicht gespeichert“ bzw. „nicht verbunden“ ruhig in Bernstein, Lern-/Prüfungsmodus, Menü ··· (Farbschema, Beamer, Lehrkraft) |
| **Schrittleiste links** | Wo sind wir im Projekt (①–⑥). Haken zeigen den Stand. Klick auf den aktiven Schritt klappt die rechte Leiste auf und zu. Darunter **Vorlage** (die Projektaufgabe der Lehrkraft) und **Hilfe** |
| **Kopf der Fläche** | Auswahl (z. B. Sprint), Filter, Ansicht, rechts die **eine Petrol-Hauptaktion** des Schritts |
| **Werkzeugleiste** | welche Werkzeuge es in diesem Schritt gibt; Symbol, Name im Tooltip mit Taste |
| **Optionsleiste** | was ich gerade tue: laufender Befehl mit nummerierten Schritten, oder die Aktionen der Auswahl |
| **Arbeitsfläche** | das Arbeitsobjekt des Schritts (Liste, Kasten, Matrix, Board, Testplan, Doku-Vorschau) |
| **Rechte Leiste mit Reitern** | Eigenschaften der Auswahl, Verlauf, Projektcheck; einklappbar auf 48 px; bei neuer Auswahl nur ein Punkt am Reiter, kein Springen |
| **Statuszeile** | Ampel als Kurzform, Abgleich mit dem Projektordner, wer aus dem Team gerade arbeitet |

### 3.2 Übernommene Regeln

| Regel aus Maßwerk | In ProjektWerk |
|---|---|
| **Befehlsverwaltung** (`befehle.ts`): ein Befehl läuft, Start eines anderen beendet ihn vollständig, Esc bricht immer ab | Karte verschieben, Anforderung verknüpfen, Bewertung eintragen, Foto zuschneiden |
| Nach Abschluss zurück zu **Auswählen**, das Neue ist gewählt, Meldung mit **Rückgängig** | neue Karte, neue Anforderung, Tagebucheintrag |
| Mehrere nacheinander nur mit **Umschalt** | mehrere Karten anlegen, mehrere Anforderungen |
| **Wert zuerst**: Fokus im Feld, Enter übernimmt, Esc bricht ab | Titel einer Karte, Gewichtung, Punkte in der Bewertungsmatrix |
| **Eine Petrol-Hauptaktion** je Ansicht, Grün ist keine Knopffarbe | siehe Tabelle in 4 |
| **`frage()`** statt `confirm()`, gefährliche Aktion nie vorausgewählt, Enter speichert | Karte löschen, Sprint abbrechen, fremde Änderung überschreiben |
| **Startdialog** (eine Spalte 560 px): Frage, zwei Kacheln, eine Hauptaktion, „Zuletzt geöffnet“, Notfall-Sicherung oben in Bernstein | Kacheln „Team-Projekt öffnen“ und „Projektvorlage starten“, Hauptaktion „Neues Projekt“ |
| **Projektcheck** wie der Prüfbericht: Ampel, Befunde in Schülersprache mit „Warum?“, Klick springt hin | siehe 5.7 |
| **Lern- und Prüfungsmodus**, PIN, Einstellungsdatei der Schul-IT, `festgelegt` | Lernmodus: Hilfen, Methodenerklärungen, Beispiele. Prüfungsmodus (z. B. bewertete Projektphase): keine Beispiele, Abgabe-Sperre |
| **Aufgabenfenster** schwebend, einklappbar, Ziel-Kasten, „Fertig, wenn …“ | Projektvorlage der Lehrkraft mit Meilensteinen (siehe 5.8) |
| **Haken an den Schritten**, Nummern bleiben fest, auch wenn Schritte ausgeblendet sind | Scrum-Modus blendet ③ aus, die Nummern bleiben |
| **Tastatur**: Menüs mit Pfeiltasten, alles per Tab erreichbar, Kürzel im Tooltip und in der Hilfe | Board ohne Maus bedienbar: Karte wählen, Strg+Pfeil verschiebt in die Nachbarspalte |
| **Single-Instance**, Dateizuordnung, Doppelklick öffnet im laufenden Fenster | `.pwz`, Projektordner über `projekt.pw` |
| **Notfall-Sicherung** im lokalen Speicher | gilt auch, wenn das Laufwerk weg ist |
| Rechte der App eng gefasst (`capabilities/default.json`) | Lesen und Schreiben nur im gewählten Projektordner, im Tauschordner aus der Einstellungsdatei und im App-Datenordner |

---

## 4. Die sechs Schritte

> **Seit 0.14.0 nach Phasen geordnet** (Entwurf und Begründung: [Entwurf_Leiste_nach_Phasen.md](Entwurf_Leiste_nach_Phasen.md)). Die Leiste hat bis zu acht Schritte in drei Phasen: **Start** (Auftrag, Anforderungen, Lösungsideen) · **Sprints** (Planen, Durchführung, Sprint-Ende) · **Abschluss** (Prüfen: Testplan, Produktbewertung, Präsentation, Reflexion; Dokumentation: Vorschau, Ergänzen; seit 0.17.1 im selben Kasten). Planen und Sprint-Ende gibt es nur mit Sprints; ohne Sprints heißt die mittlere Phase „Umsetzung“ bzw. „Forschen“. Der Backlog liegt unter Planen, Review und Retro unter Sprint-Ende, die Reflexion unter Prüfen. Die Durchführung zeigt oben den Stundentakt (Stundenbeginn → Arbeiten → Stundenabschluss). Die Nummern zählen jetzt die sichtbaren Schritte (`Alt+1…8`); die internen Schritt-Ids bleiben für Vorlagen und Heftverweise gleich. Die Tabelle unten beschreibt den ursprünglichen Plan mit sechs Schritten.

Die Leiste links ist das Vorgehensmodell. Die Nummern bleiben in allen Modi gleich (bis 0.13).

| Schritt | Phase nach VDI 2222 | Scrum | Arbeitsfläche | Werkzeuge | Hauptaktion (Petrol) |
|---|---|---|---|---|---|
| **① Auftrag** | Planen/Klären | Produktvision | Projektsteckbrief: Thema, Problem, Ziel, Team, Rollen, Termine | Rolle vergeben, Termin | – (in Vorlagen: „Auftrag annehmen“) |
| **② Anforderungen** | Klären: Anforderungsliste | Product Backlog | Anforderungsliste (Fest-/Wunschforderung, Wert, Prüfkriterium); im kombinierten Modell daneben das Backlog | Neue Anforderung, In Backlog übernehmen, Sortieren | „Neue Anforderung“ |
| **③ Lösungsideen** | Konzipieren: Funktionen, Lösungsprinzipien, Auswahl | (nicht im reinen Scrum) | drei Reiter auf der Fläche: Funktionen · Morphologischer Kasten · Bewertung | Funktion, Teillösung, Kombination, Bewertung | „Lösung festlegen“ |
| **④ Umsetzung** | Entwerfen, Ausarbeiten | Sprints, Board, Stand-up | Board (Zu tun · In Bearbeitung · Prüfen · Erledigt), darüber das Sprintziel | Neues Arbeitspaket, Stand-up, Foto, Maßwerk-Datei | „Sprint starten“ bzw. „Sprint abschließen“ |
| **⑤ Prüfen** | Prüfen gegen die Anforderungsliste | Sprint Review, Retrospektive | Testplan: jede Anforderung mit Ergebnis; Review-Notizen; Retro-Tafel | Test eintragen, Foto/Messwert, Retro-Karte | „Test eintragen“ |
| **⑥ Dokumentation** | Ausarbeiten: Produktdokumentation | Inkrement | Vorschau der Doku-Seiten, Kapitel an/aus, Reflexion | Kapitel, Deckblatt, Reflexion | „PDF speichern“ bzw. in Vorlagen „Abgeben …“ |

**Kombiniertes Modell:** Die Phasen erscheinen als Bänder in der Zeitleiste. Ein Sprint gehört zu einer Phase. Der Übergang von Konzipieren zu Entwerfen ist ein **Meilenstein**, den die Lehrkraft freigeben kann (Einstellung je Vorlage). So wird verhindert, dass ein Team ohne begründete Lösungswahl losbaut.

### 4.1 Stufen und Projektdauer

Klasse 8 und Klasse 11 brauchen nicht dieselbe Oberfläche. Wie RoboWerk (Einstieg / Fortgeschritten / Profi) bringt jede Vorlage ihre **Stufe** mit; ohne Vorlage wählt das Team sie im Startdialog.

| | **Einstieg** (Kl. 8) | **Fortgeschritten** (Kl. 9–10) | **Profi** (Kl. 11) |
|---|---|---|---|
| Vorgehen | **kombiniert mit Scrum-Grundzügen**: VDI-2222-Phasen, darin Sprints mit Ziel, Board, Stand-up, Vorführen und Rückblick | kombiniert | kombiniert oder Scrum, frei wählbar |
| ② Anforderungen | Liste mit F/W, Wert, Prüfkriterium; Hauptmerkmale als Vorschlag | + Backlog | + User Stories, Definition of Done |
| ③ Lösungsideen | Funktionsliste, morphologischer Kasten, Bewertung mit vorgegebenen Gewichten | Gewichte selbst festlegen | + paarweiser Vergleich, Funktionsstruktur |
| ④ Umsetzung | Sprint mit **einem Ziel-Satz**, Board mit drei Spalten (Zu tun · In Bearbeitung · Erledigt, wie im Glossar des Bildungsplans), Stand-up mit drei Fragen, Stundenabschluss; Backlog als einfache Aufgabenliste, Reihenfolge legt die Lehrkraft mit fest | vier Spalten (+ Prüfen), Backlog selbst ordnen | + Schätzung, Fortschrittsbalken |
| ⑤ Prüfen | Testplan, Review als „Vorführen“ vor der Lehrkraft, Retro mit drei Fragen | Review mit neuen Backlog-Einträgen | + Messreihen als Beleg |
| Texte | Klasse-8-Sprache, Beispiele immer sichtbar; Scrum-Begriffe mit deutschem Wort daneben (s. u.) | Beispiele aufklappbar | Fachbegriffe, Beispiele nur in der Hilfe |

**Scrum ab Klasse 8 (Entscheidung der Nutzerin 04.12.2026):** Hart spricht nichts dagegen. eduScrum ist in der Sekundarstufe I entstanden und wird dort eingesetzt. Was in Klasse 8 schwierig ist, ist nicht Scrum selbst, sondern Schätzen, Priorisieren eines großen Backlogs und Selbstorganisation ohne Rahmen. Deshalb gilt in der Stufe Einstieg:

- **Drin:** Sprint mit Ziel, Board, Stand-up (drei Fragen, eine Minute), Vorführen am Sprintende, Rückblick (Retro), feste Rollen im Team.
- **Nicht drin:** Story Points, User Stories, Definition of Done als eigene Liste (die Prüfkriterien der Anforderungen übernehmen das).
- **Schätzen grob** (Nachtrag 07.12.2026): klein / mittel / groß; die App rechnet mit 1, 3, 5 Punkten für den Burndown. Story Points (1, 2, 3, 5, 8, 13) ab Fortgeschritten.
- **Lehrkraft als Product Owner** sortiert das Backlog mit oder gibt es in der Vorlage fertig vor.
- **Begriffe zweisprachig:** Sprint (Arbeitsabschnitt), Backlog (Aufgabenliste), Stand-up (Kurzbesprechung), Review (Vorführen), Retro (Rückblick), Scrum Master (Teamleitung). Das englische Wort steht, weil es in Oberstufe und Beruf so heißt; das deutsche daneben, damit es verständlich ist. Ab Stufe Fortgeschritten nur noch im Tooltip.

Ausgeblendetes ist **ausgeblendet, nicht ausgegraut** (Maßwerk-Regel für begrenzte Werkzeuge). Ein Wechsel der Stufe verliert keine Daten.

**Sprintlänge aus der Projektdauer:** Bei 4–12 Wochen und meist einer Doppelstunde pro Woche schlägt ProjektWerk Sprints von **2 Wochen** vor (bei 4 Wochen: 2 Sprints, bei 12 Wochen: 6). Die Phasen bekommen beim Anlegen einen Vorschlag für ihre Länge (etwa 15 % Planen, 25 % Konzipieren, 45 % Entwerfen und Bauen, 15 % Ausarbeiten und Präsentieren). Das sind meine Annahmen; die Vorlage überschreibt sie.

**Sprintlänge offen (nach eduScrum, Entscheidung der Nutzerin 04.12.2026):** In eduScrum ist ein Sprint oft eine ganze Unterrichtseinheit von mehreren Wochen. ProjektWerk bietet deshalb drei Einstellungen: **feste Länge** (Vorschlag 2 Wochen), **ein Sprint je Phase** (in Klasse 8 die einfachste Form) und **frei** (Ende legt das Team mit der Lehrkraft fest). Unabhängig davon bleiben Stand-up und Board **jede Stunde**: Der kurze Takt kommt aus der Kurzbesprechung, nicht aus der Sprintlänge.

---

## 5. Featureset

Priorität: **P1** = für die erste Unterrichtsversion nötig, **P2** = bald danach, **P3** = später oder nur bei Bedarf.

### 5.1 Projekt und Team (①)

| Funktion | Prio |
|---|---|
| Projektsteckbrief: Titel, Thema, Problemstellung, Ziel in einem Satz, **für wen** (Nutzergruppe), Zeitraum, Bild | P1 |
| „Ist das machbar?“: Realisierbarkeit abschätzen (Zeit, Material, Können), BP 2.2 (1) | P1 |
| Stärken je Person im Team-Steckbrief, als Hilfe beim Verteilen der Arbeitspakete, BP 2.3 (6) | P2 |
| Team aus 2–5 Personen; Name und Klasse frei eingetragen, dazu der Windows-Anmeldename (automatisch, wie bei Maßwerks Abgabe) | P1 |
| Rollen: Scrum Master, Teammitglied, Product Owner (= Lehrkraft); zusätzlich frei: Zeitwächter, Materialwart, Protokoll | P1 |
| Teamvertrag (eduScrum „Definition of Fun“): 3–5 Regeln, die das Team selbst formuliert; im Rückblick wird ihre Einhaltung abgefragt, BP 2.3 (7) | P1 |
| Termine: Projektbeginn, Meilensteine, Abgabe; aus der Vorlage übernommen, sperrbar | P1 |
| Zeitleiste: Phasen, Sprints, Termine, heute | P2 |

### 5.2 Anforderungen und Backlog (②)

| Funktion | Prio |
|---|---|
| Anforderungsliste nach VDI: Nr., Anforderung, **F**est- oder **W**unschforderung, Wert mit Einheit, Prüfkriterium („Wie prüfen wir das?“), Quelle, Änderungsvermerk | P1 |
| Gliederung nach Hauptmerkmalen (Geometrie, Kräfte, Energie, Stoff, Sicherheit, Kosten, Termine …) als Hilfe im Lernmodus | P2 |
| Backlog: Einträge als „Als … möchte ich …, damit …“ **oder** einfache Aufgabe; Reihenfolge per Ziehen und Tastatur | P1 |
| Verknüpfung Anforderung ↔ Backlog-Einträge ↔ Karten ↔ Tests (in beide Richtungen sichtbar) | P1 |
| Definition of Done für das Team, als Häkchenliste an jeder Karte | P2 |
| Schätzung: klein / mittel / groß oder Unterrichtsstunden | P2 |

### 5.3 Lösungsideen (③, VDI)

| Funktion | Prio |
|---|---|
| Funktionsliste: Gesamtfunktion und Teilfunktionen als einfache Liste (Verb + Substantiv: „Energie speichern“) | P1 |
| Funktionsstruktur als Kästchen mit Stoff-, Energie- und Signalfluss | P3 |
| **Morphologischer Kasten**: Teilfunktionen als Zeilen, Teillösungen als Spalten, Skizze oder Foto je Teillösung, Kombinationen als Linienzug in eigener Farbe | P1 |
| **Bewertungsmatrix** (gewichtete Punktbewertung / Nutzwertanalyse): Kriterien mit Gewicht (Summe 100 %), Punkte 0–4, Ergebnis je Variante, begründete Wahl als Pflichtfeld | P1 |
| Kriterien aus den Wunschforderungen übernehmen; Festforderungen als Ausschluss („erfüllt nicht → fällt raus“) | P2 |
| Paarweiser Vergleich zur Bestimmung der Gewichte | P3 |

### 5.4 Umsetzung: Sprints und Board (④)

| Funktion | Prio |
|---|---|
| Sprint mit Ziel, Zeitraum (in Doppelstunden oder Daten), Phase | P1 |
| Board mit vier Spalten, **Arbeitspakete** (Begriff des Bildungsplans, im Code `Karte`) mit Titel, Verantwortlichen, Anforderung, Schätzung, Häkchenliste, Kommentaren, Anhängen | P1 |
| Grenze „in Arbeit je Person“ (Standard 2) als Hinweis, nicht als Sperre | P2 |
| **Stand-up in einer Minute** (Stundenbeginn): drei Fragen, je Person ein Eintrag, landet im Projekttagebuch | P1 |
| **Stundenabschluss** (Stundenende): „Was habe ich heute gemacht?“, optional Foto; ein Klick aus der Statuszeile | P1 |
| Burndown oder einfacher: „Sprintziel: 4 von 7 Karten fertig“ als Balken | P2 |
| Fotos (Prototyp, Skizze, Aufbau) mit Zuschneiden und Drehen; lokal verkleinert, damit der Ordner klein bleibt | P1 |
| Maßwerk-Dateien (`.mwz`) verknüpfen: Vorschaubild, Stückliste, Öffnen in Maßwerk | P2 |
| RoboWerk-, SimWerk-Dateien verknüpfen (nur Öffnen, Name, Datum) | P3 |
| Material- und Kostenliste (Stückliste des Projekts), aus Maßwerk übernehmbar | P2 |

### 5.5 Prüfen, Review, Retro (⑤)

| Funktion | Prio |
|---|---|
| Produktbewertung mit den Kriterien Funktionalität, Materialeffizienz, Reparierbarkeit, ökologischer Fußabdruck (BP 2.2 (13)); daraus Optimierungsansätze als neue Arbeitspakete (2.2 (12)) | P1 |
| Sicherheit: bei Arbeitspaketen mit Maschinen Risiken und Schutzmaßnahmen eintragen (BP 2.2 (10)) | P2 |
| Testplan aus der Anforderungsliste: je Anforderung Soll, Ist, erfüllt / teilweise / nicht, Beleg (Foto, Messwert) | P1 |
| Sprint Review: was wurde gezeigt, Rückmeldung des Product Owners, neue Backlog-Einträge daraus | P1 |
| Retrospektive: Tafel mit drei Spalten (gut · schlecht · ändern wir), Maßnahmen werden Karten im nächsten Sprint | P1 |
| Stimmungsbarometer je Person (anonym im Team) | P3 |

### 5.6 Dokumentation (⑥)

| Funktion | Prio |
|---|---|
| **Projektdokumentation als PDF** (jsPDF, wie Maßwerk): Deckblatt, Steckbrief, Anforderungsliste, Funktionen, morphologischer Kasten, Bewertung, Sprints mit Board-Stand, Tagebuch, Testplan, Stückliste, Fotos, Reflexion | P1 |
| Kapitel an/aus, Reihenfolge fest nach Vorgehensmodell; Vorschau Seite für Seite | P1 |
| Reflexion je Person, getrennt nach **Produkt** und **Prozess** (BP 2.3 (10)), nur vom Autor änderbar | P1 |
| Kapitel nach BP 2.2 (11): normorientierte Zeichnungen, Stückliste, Schaltpläne, Datenblätter, Programmcode, **Bedienungsanleitung** | P1 |
| Abgabe in den Tauschordner (`Team_Projekt.pwz` mit Block `abgabe`), wie Maßwerk | P1 |
| Export als Markdown/HTML für die Lernplattform | P3 |
| Präsentationsansicht für die Abschlusspräsentation am Beamer (BP 2.3 (11)) | P1 (Etappe 7) |

### 5.7 Projektcheck (rechte Leiste, Ampel in der Statuszeile)

Das Gegenstück zu Maßwerks Prüfbericht: Befunde in Schülersprache, mit „Warum?“, Klick springt zur Stelle. Fehler rot, Hinweise bernstein, erfüllt grün **mit Zeichen** (✕ ! ✓), nie nur Farbe.

Beispiele:

| Befund | Art | Warum? |
|---|---|---|
| „Anforderung 4 hat kein Prüfkriterium.“ | Hinweis | Ohne Prüfkriterium könnt ihr am Ende nicht zeigen, dass euer Produkt sie erfüllt. |
| „In der Bewertungsmatrix ergeben die Gewichte 90 % statt 100 %.“ | Fehler | Sonst zählen manche Kriterien mehr, als ihr wollt. |
| „Festforderung 2 ist im Test nicht erfüllt.“ | Fehler | Eine Festforderung muss erfüllt sein, sonst ist das Produkt nicht fertig. |
| „Der Sprint hat kein Ziel.“ | Hinweis | Ein Ziel hilft euch, am Ende zu sagen, ob der Sprint geklappt hat. |
| „Tim hat seit drei Stunden keinen Eintrag im Tagebuch.“ | Hinweis, nur im Team sichtbar | Das Tagebuch zeigt später, was jede und jeder beigetragen hat. |
| „Karte 9 liegt seit zwei Wochen in ‚In Arbeit‘.“ | Hinweis | Vielleicht ist sie zu groß. Teilt sie in kleinere Karten. |

Die Lehrkraft kann einzelne Prüfungen abschalten und eine **Abgabe-Sperre** setzen (wie Maßwerks Export-Sperre): PDF und Abgabe erst, wenn keine roten Befunde mehr da sind.

### 5.8 Projektvorlagen der Lehrkraft (wie Maßwerks Aufgabenmodus)

| Funktion | Prio |
|---|---|
| Vorlage erstellen: Thema, Auftragstext, Termine, Vorgehensmodell, vorgegebene Anforderungen (sperrbar), Pflichtkapitel der Doku, Bewertungsraster | P1 |
| Schwebendes **Vorlagenfenster** wie Maßwerks Aufgabenfenster: Ziel-Kasten, „Fertig, wenn …“, Meilensteine mit Häkchen aus dem Projektcheck | P1 |
| Meilensteine freigeben (z. B. „Konzept abgenommen“) mit PIN am Schüler-PC oder in der Klassenübersicht | P2 |
| Vorlagen als Datei verteilen (`.pwvorlage`) und als Themenpaket | P2 |
| Mitgelieferte Vorlagen: **Solarfahrzeug (Kl. 8)** und **Windkraftanlage (Kl. 11)**, Entwurf in Abschnitt 5.11 | P1 |
| Weitere Vorlagen nach dem Pilot | P3 |
| Einstiegsprojekt „Methode kennenlernen“: kleines Projekt in 2 Doppelstunden mit Mitmach-Rundgang | P2 |

### 5.9 Lehrkraft-Ansicht (Klassenübersicht)

Eigener Modus hinter der PIN (wie in Maßwerk „Zwei Modi“, hier: **Team** und **Klasse**).

| Funktion | Prio |
|---|---|
| Liest alle Projektordner im Tauschordner der Klasse, **nur lesend** | P1 |
| **Teambildung nach Stärken** (nach eduScrum; BP 2.3 (6) und Hinweis „gleichberechtigtes Arbeiten in Teams“): Lehrkraft legt Teamleitungen fest, diese wählen nacheinander Mitglieder nach Stärken (Konstruieren, Elektrik, Programmieren, Fertigen, Dokumentieren, Präsentieren …); ProjektWerk zeigt dabei, welche Stärken im Team noch fehlen. Ergebnis: Teams mit Projektordnern sind angelegt. Alternativ Teams von Hand oder per Zufall | P2 |
| Tabelle Team × Meilenstein: Phase, Sprint, Ampel des Projektchecks, letzte Aktivität (heute / diese Woche / älter) | P1 |
| Detail eines Teams: alle Schritte nur lesend, Tagebuch je Person | P1 |
| Rückmeldung an ein Team (Kommentar an Karte oder Anforderung, erscheint beim Team mit Punkt am Reiter) | P2 |
| Bewertungsraster je Team und Person, vorbereitet mit den Teilkompetenzen BP 2.2 und 2.3 und den Belegen dazu (`Bildungsplan_NIT.md` Abschnitt 5); Export als CSV und PDF | P2 |
| Meilensteine freigeben | P2 |
| Am Schuljahresende archivieren (`.pwz`) oder löschen | P2 |

### 5.10 Allgemein

| Funktion | Prio |
|---|---|
| Farbschemata Dunkel, Hell, Hoher Kontrast (Beamer), Farbenblind (Okabe-Ito); Beamer-Vergrößerung getrennt | P1 (Farbenblind P2) |
| Schriftgröße der Oberfläche einstellbar | P1 |
| Rückgängig/Wiederholen je Projekt | P1 |
| Hilfe mit Methodenkarten (Anforderungsliste, morphologischer Kasten, Bewertungsmatrix, Sprint, Retro), Tastenkürzeln, Begriffen | P1 |
| Mitmach-Rundgang beim ersten Start | P2 |
| Einstellungsdatei `projektwerk-einstellungen.json` (gleiche Suchorte und Schlüsselart wie Maßwerk) | P1 |
| Über ProjektWerk und verwendete Bibliotheken (Lizenzliste, erzeugt per Skript) | P1 |

### 5.11 Die ersten zwei Vorlagen

Beide Vorlagen sind **Entwürfe zum Anpassen**. Werte stehen als „…“ da, weil sie von Material, Bausatz und Raum abhängen; die Lehrkraft trägt sie im Vorlagen-Editor ein. Erfunden ist darin nichts außer dem Aufbau.

#### Solarfahrzeug · Klasse 8 · Stufe Einstieg · 6–8 Wochen

| | |
|---|---|
| Auftrag | Baut ein Fahrzeug, das nur mit Sonnenenergie (Solarzelle) eine Strecke geradeaus fährt. |
| Vorgehen | kombiniert mit Scrum-Grundzügen: VDI-2222-Phasen, darin Sprints von 2 Wochen mit Ziel, Board, Stand-up, Vorführen und Rückblick |
| Phasen | Planen (1 Woche) · Konzipieren (2 Wochen) · Entwerfen und Bauen (3–4 Wochen) · Ausarbeiten und Wettfahrt (1 Woche) |
| Vorgegebene Anforderungen (gesperrt) | F: fährt nur mit der ausgegebenen Solarzelle und dem ausgegebenen Motor · F: Abmessungen höchstens … × … mm · F: fährt … m geradeaus · W: möglichst schnell · W: möglichst leicht · W: Materialkosten höchstens … € |
| Funktionen (vorgeschlagen) | Energie wandeln · Energie übertragen (Getriebe) · Fahrzeug tragen · Fahrzeug lenken/geradeaus halten |
| Morphologischer Kasten | vier Zeilen vorgegeben, je Zeile eine Beispiel-Teillösung sichtbar (z. B. Riemen, Zahnräder, Direktantrieb), weitere findet das Team |
| Bewertung | Kriterien und Gewichte vorgegeben (aus den Wunschforderungen), das Team vergibt nur Punkte und begründet |
| Meilensteine | Anforderungsliste fertig · Lösung festgelegt (Freigabe durch die Lehrkraft) · erste Probefahrt · Wettfahrt · Doku abgegeben |
| Pflichtkapitel der Doku | Anforderungsliste, morphologischer Kasten, Bewertung, Fotos vom Bau, Testplan mit Ergebnis der Wettfahrt, Bedienungsanleitung, Reflexion je Person |
| Vorgeschlagene Tests | Kennlinie der Solarzelle (BP 3.2.3 (3)), Motor im Leerlauf und im Stillstand (3.2.2 (8)), Getriebe: Übersetzung und Drehmoment (3.2.2 (7)) |
| Werk-Familie | Fahrgestell und Zahnräder in Maßwerk zeichnen und lasern; `.mwz` an Karten hängen |

#### Windkraftanlage · Klasse 11 · Stufe Profi · 8–12 Wochen

Der Bildungsplan verortet das Funktionsmodell einer Windenergieanlage in **Klasse 11** (BP 3.3.5 (6), dazu Kennlinien (4), Wirkungsgrad und Betzsches Gesetz (5)). Für Klasse 8–10 enthält der Bereich Energie in der Anhörungsfassung keine inhaltsbezogenen Kompetenzen. **Entschieden: Klasse 11** wie im Bildungsplan.

> Erster Entwurf. Seit dem 25.12.2026 folgt die Vorlage dem Heft 11A (Schulwindkanal, vier Sprints); es gilt `src/core/vorlagenHefte.ts`.


| | |
|---|---|
| Auftrag | Entwickelt eine kleine Windkraftanlage, die bei einem Gebläse im Klassenzimmer möglichst viel elektrische Leistung abgibt. |
| Vorgehen | kombiniert: VDI-2222-Phasen, darin Sprints von 2 Wochen mit Review und Retro |
| Phasen | Planen (1 Woche) · Konzipieren (2–3 Wochen) · Entwerfen, Bauen, Messen (4–6 Wochen, 2–3 Sprints) · Ausarbeiten und Präsentieren (1–2 Wochen) |
| Vorgegebene Anforderungen | F: Rotordurchmesser höchstens … mm · F: Gebläse im Abstand … m · F: Generator aus dem Bestand · F: steht sicher, Rotor gegen Berühren geschützt · W: Leistung bei … möglichst hoch (gemessen mit Last …) · W: läuft bei wenig Wind an · W: leise |
| Funktionen (vorgeschlagen) | Windenergie aufnehmen (Rotor) · Drehzahl anpassen · Energie wandeln (Generator) · Anlage tragen · Anlage zum Wind ausrichten |
| Bewertung | Kriterien vorgegeben, Gewichte legt das Team selbst fest und begründet |
| Meilensteine | Anforderungsliste und Backlog · Konzept abgenommen (Freigabe) · Sprint 1: Rotor drehbar · Sprint 2: Leistung gemessen · Sprint 3: verbessert · Präsentation · Doku |
| Prüfen | Messreihe als Beleg: Leistung über Windgeschwindigkeit bzw. Abstand, Vergleich zweier Rotorvarianten; in Klasse 11 zusätzlich Kennlinie Drehmoment–Drehzahl, P = 2·π·n·M und P = U·I, Wirkungsgrad im Vergleich zum Betz-Wert |
| Pflichtkapitel der Doku | alle Kapitel; zusätzlich Messreihe und Vergleich mit der Vorhersage |
| Werk-Familie | Rotorblätter mit dem Windrad-Generator in Maßwerk entwerfen, im Windkanal vergleichen, Belastungsprobe für Mast und Nabe; Ergebnisse als Anhang an Karten und Tests |

---

## 6. Datenmodell und Dateien

### 6.1 Projektordner

```
\\server\tausch\9b\projektwerk\
└── Solarboot_Team-Blau\
    ├── projekt.pw                 Steckbrief, Team, Rollen, Modell, Termine, Fassung
    ├── anforderungen\A-001.json   je Anforderung eine Datei
    ├── backlog\B-001.json
    ├── karten\K-001.json          Karte mit Spalte, Sprint, Verknüpfungen, Kommentaren
    ├── sprints\S-1.json
    ├── loesung\funktionen.json, morph.json, bewertung.json
    ├── tests\T-001.json
    ├── tagebuch\2026-12-07_lena.json   je Person und Tag: nur diese Person schreibt
    ├── reflexion\lena.json
    ├── anhaenge\<hash>.jpg, <hash>.mwz
    └── verlauf\<zeit>_<konto>.json     Protokoll jeder Änderung (für Verlauf und Rückgängig)
```

- Jede JSON-Datei hat `fassung`, `geaendertVon`, `geaendertAm`. Schreiben erfolgt über eine temporäre Datei und Umbenennen, damit ein Abbruch nie eine halbe Datei hinterlässt.
- Kennungen sind kurz und lesbar (`K-014`), damit man im Gespräch „Karte 14“ sagen kann. Bei gleichzeitigem Anlegen auf zwei PCs bekommt die Kennung einen Zusatz aus dem Konto, die Anzeige bleibt kurz.
- `projekt.pw` ist die Datei, die man per Doppelklick öffnet (Dateizuordnung im Installer).

### 6.2 Dateiendungen

| Endung | Inhalt | Zuordnung |
|---|---|---|
| `projekt.pw` | Einstieg in einen Projektordner | ja |
| `.pwz` | gepacktes Projekt (Abgabe, Archiv, USB), auch mit Block `abgabe` | ja |
| `.pwvorlage` | Projektvorlage der Lehrkraft | ja |
| `.pwpaket` | Themenpaket mit mehreren Vorlagen | nein |

### 6.3 Einstellungsdatei der Schul-IT

Gleiche Suchorte wie Maßwerk (neben der EXE, dann `C:\Users\Public\ProjektWerk\`). Erste Schlüssel:

```json
{
  "modus": "lernen",
  "pinHash": "…",
  "festgelegt": false,
  "tauschordner": "\\\\server\\tausch",
  "vorgehen": "kombiniert",
  "abgabeSperre": true,
  "fotosMaxKantenlaenge": 1600,
  "notfallSicherung": true
}
```

---

## 7. Technik

Gleiche Grundlage wie Maßwerk, damit Wissen, Skripte und Build-Abläufe wiederverwendet werden können.

| Bereich | Wahl | Grund |
|---|---|---|
| Hülle | **Tauri 2** (WebView2), NSIS pro Benutzer, MSI, portable EXE | wie Maßwerk, keine Admin-Rechte |
| Oberfläche | TypeScript + Vite, **ohne Framework**, Kern in `src/core/` (testbar, ohne DOM), Oberfläche in `src/ui/` | wie Maßwerk; ein Board und Listen brauchen kein React |
| Tests | Vitest, Kern zuerst | wie Maßwerk |
| Dateien | `@tauri-apps/plugin-fs`, `plugin-dialog`, `plugin-single-instance`; Rechte eng in `capabilities/default.json` | wie Maßwerk |
| Beobachten des Ordners | Einlesen in festen Abständen (z. B. 5 s); Dateiwächter auf Netzlaufwerken ist unzuverlässig | robust auf SMB-Freigaben |
| PDF | jsPDF, Schriften IBM Plex lokal | wie Maßwerk |
| ZIP | fflate | wie Maßwerk |
| Bilder | im WebView verkleinern (Canvas), JPEG | keine native Bibliothek nötig |
| Symbole | Lucide als Inline-SVG, lokal | Designsystem (Maßwerk hat hier noch eigene SVGs) |
| Gemeinsame Teile | `frage()`, `esc()`, Befehlsverwaltung, Seitenleiste mit Reitern, Schwebefenster, Einstellungen, Startdialog | aus Maßwerk übernehmen, langfristig ein gemeinsames Paket der Werk-Familie |
| Rust-Seite | nur Startdatei, Single-Instance, Windows-Anmeldename, sicheres Schreiben (temp + rename) | so wenig nativer Code wie möglich |

**Gemeinsames Paket der Werk-Familie:** Maßwerk, RoboWerk und ProjektWerk bauen inzwischen dieselben Bausteine jeweils neu (Kopfzeile, `frage()`, Startdialog, Seitenleiste, Einstellungsdatei, Lehrkraft-PIN, Farbschemata). Ich würde für ProjektWerk die Teile zunächst aus Maßwerk **kopieren und angleichen** und erst danach entscheiden, ob ein gemeinsames Paket (`werk-grundlagen`) die Pflege lohnt. Ein gemeinsames Paket zu früh bremst beide Projekte.

---

## 8. Projektplan

Jede Etappe endet wie in Maßwerk mit einer lauffähigen Windows-EXE (GitHub-Lauf von Hand) und einem kurzen Test. Aufwände sind grob als S / M / L angegeben, nicht in Wochen, weil sie von deiner verfügbaren Zeit abhängen.

### Etappe 0 · Grundgerüst (S)

- [x] Projekt mit Tauri 2, TypeScript, Vite, Vitest; Designsystem-Variablen, Schriften lokal, Lucide
- [x] Kopfzeile, Schrittleiste ①–⑥, rechte Leiste mit Reitern, Statuszeile (leer), `frage()`, Startdialog
- [x] Windows-Build über GitHub Actions (von Hand), Dateizuordnung, Single-Instance

### Etappe 1 · Ein Team, ein PC, VDI-Grundlage (M)

- [x] Datenmodell im Kern mit Tests (Projekt, Anforderung, Karte, Sprint, Tagebuch), Speichern als Projektordner und als `.pwz`
- [x] ① Auftrag: Steckbrief, Team, Rollen, Termine
- [x] ② Anforderungsliste
- [x] ③ Funktionsliste, morphologischer Kasten, Bewertungsmatrix
- [x] Projektcheck mit den ersten Befunden
- [x] Stufe Einstieg (4.1), Vorlage **Solarfahrzeug** als feste Datei (Editor kommt in Etappe 5)
- [x] Rückgängig, Notfall-Sicherung
- **Test:** Klasse 8 macht Planen und Konzipieren des Solarfahrzeugs an je einem PC pro Team (steht noch aus)
- Stand Etappe 1: Karten, Sprints und Tagebuch stehen schon im Dateiformat, ihre Oberfläche kommt mit Etappe 2. Die Notfall-Sicherung liegt im lokalen Speicher der App. Werte mit „…“ in der Vorlage trägt das Team mit der Lehrkraft ein, bis es den Vorlagen-Editor gibt (Etappe 5).

### Etappe 2 · Scrum und Umsetzung (M)

- [x] Backlog, Verknüpfung mit Anforderungen
- [x] ④ Sprints, Board mit Maus und Tastatur, Stand-up, Stundenabschluss, Fotos
- [x] ⑤ Testplan, Review, Retro
- [x] Einstellung Vorgehensmodell: VDI / Scrum / kombiniert; Stufen Fortgeschritten und Profi
- [x] Vorlage **Windkraftanlage**
- **Test:** ein Sprint der Windkraftanlage in Klasse 11 (im Browser durchgespielt; im Unterricht steht er aus)
- Stand Etappe 2: Die Notfall-Sicherung enthält keine Fotos, nur die Verweise darauf; Fotos sind erst nach dem Speichern sicher. Datei anhängen (zum Beispiel aus Maßwerk) kommt mit Etappe 6. Die Phasen der Windkraft-Vorlage sind ein Vorschlag, bis die Lehrkraft sie im Vorlagen-Editor anpasst (Etappe 5).

### Etappe 3 · Team an mehreren PCs (L, das größte Risiko)

- [x] **Werkzeug für die Messung:** Menü › „Laufwerk testen …“ schreibt, überschreibt, liest und listet Testdateien im gewählten Ordner, misst die Zeiten und schaut 30 s lang alle 5 s, ob andere PCs mittesten; Ergebnis als Text zum Kopieren für die Schul-IT
- [ ] **Messung auf einem Schul-PC** (zurückgestellt, 1.3): mit diesem Werkzeug auf zwei PCs gleichzeitig im Tauschordner, dazu einmal das Netzkabel ziehen
- [x] Projektordner auf dem Tauschlaufwerk: Einlesen jede Minute, vor jedem Speichern und beim Fokus des Fensters (nur Dateien mit neuem Stempel; bis 0.13.1 alle 5 s, das ließ die Dialoge von Windows ruckeln), Fassungen, Abgleich mit drei Ständen (Basis, meiner, Laufwerk) Feld für Feld und Eintrag für Eintrag; nur wenn beide dasselbe Feld verschieden geändert haben, gibt es eine Rückfrage („Zwei Fassungen“), nie stillschweigendes Überschreiben; „Später“ lässt die Datei auf dem Laufwerk unverändert
- [x] Gleichzeitig angelegte Einträge mit derselben Nummer: der eigene bekommt die nächste freie Nummer, Verweise wandern mit; Tagebücher werden immer vereinigt
- [x] Änderungen anderer erscheinen ruhig (nicht während man in einem Feld schreibt), mit einem Punkt am betroffenen Schritt; Rückgängig nimmt sie nicht zurück
- [x] Arbeiten ohne Laufwerk und späterer Abgleich: Statuszeile „nicht verbunden · 3 Änderungen warten“ in Bernstein, gespeichert wird, sobald das Laufwerk wieder da ist
- [x] Wer arbeitet gerade (aus den letzten Änderungen im Verlauf, kein Dienst): „Lena und Tim arbeiten mit“ in der Statuszeile
- [x] Verlauf im Team (Ordner `verlauf/`, je Tag, Konto und PC eine Datei, daher ohne Konflikte) im Reiter „Verlauf“ und je Arbeitspaket in den Eigenschaften
- [x] **Neu entschieden:** Im Projektordner speichert ProjektWerk 1,5 s nach jeder Änderung von selbst, sonst sähen die anderen sie nicht; Strg+S speichert sofort und stellt offene Rückfragen
- [x] Zum Ausprobieren ohne Netzlaufwerk: im Browser `?testordner&konto=lena` und in einem zweiten Tab `&konto=tim` (zwei „PCs“ an einem Testordner)
- **Test:** ein Team mit vier PCs über zwei Doppelstunden; danach Protokoll aller Konflikte

### Etappe 4 · Dokumentation und Abgabe (M)

- [x] ⑥ PDF der Projektdokumentation mit allen Kapiteln (Deckblatt, Inhalt mit Seitenzahlen, Kapitel nach Vorgehen, Fußzeile „Seite n von N“), offline mit jsPDF und eingebettetem IBM Plex; die Vorschau zeigt Seite für Seite genau das PDF (ein Seitensatz für beide)
- [x] Kapitel an und aus (rechts unter Eigenschaften), Pflichtkapitel aus der Vorlage; leere Pflichtkapitel stehen mit „fehlt noch“ in der Doku und als Hinweis im Projektcheck
- [x] Ergänzen nach BP 2.2 (11): Deckblatt (Untertitel, Schule, Lehrkraft, Foto), Stückliste mit Kosten und Summe, Zeichnungen, Schaltpläne und Datenblätter als Foto, Programmcode (ab Fortgeschritten), Bedienungsanleitung
- [x] Reflexion je Person, getrennt nach Produkt und Prozess; ändern kann sie nur die Person am eigenen Anmeldenamen (ohne Anmeldenamen im Team: jede und jeder); Hinweis im Projektcheck, sobald Tests Ergebnisse haben oder die Abgabe in zwei Wochen ist
- [x] Abgabe als Paket `Klasse_Projekt.pwz` mit `abgabe.json` (Zeit, wer, Team, Stand des Projektchecks) und `Dokumentation.pdf`, vorgeschlagen im Ordner über dem Projektordner (Tauschordner); vorher wird gespeichert, danach steht „Abgegeben am …“ in ⑥
- [x] Abgabe-Sperre der Vorlage: PDF und Abgabe erst ohne Fehler im Projektcheck; Abgabe außerdem erst, wenn kein Pflichtkapitel leer ist. Die Hauptaktion sagt, warum, und führt zum Projektcheck
- **Test:** erste echte Projektdokumentation einer Gruppe

### Etappe 5 · Lehrkraft (M)

- [x] Einstellungsdatei `projektwerk-einstellungen.json` der Schul-IT (neben der exe, im Ressourcenordner oder in `%PUBLIC%\ProjektWerk`), gilt vor den Einstellungen am PC, mit `festgelegt` allein; PIN (SHA-256, 4–8 Ziffern, danach 15 Minuten offen); Lern- und Prüfungsmodus (Prüfungsmodus: keine Beispiele, Abgabe-Sperre immer); Prüfungen des Projektchecks einzeln abschaltbar; Fotogröße, Notfall-Sicherung
- [x] Vorlagen-Editor und Vorlagen als `.pwvorlage` im Tauschordner; Vorlagenfenster mit Ziel-Kasten, „Fertig, wenn …“ und Meilensteinen mit Häkchen aus dem Projektstand (Bedingungen wie „Anforderungsliste vollständig“, „Sprint 2 abgeschlossen“); Freigabe durch die Lehrkraft mit PIN; Projektcheck meldet fehlende Freigaben, Bauen vor der Freigabe der Lösung und überfällige Meilensteine
- [x] Klassenübersicht (nur lesen): Team × Meilenstein, Phase, Sprint, Arbeitspakete, Projektcheck, letzte Aktivität grob; Detail mit Überblick, Tagebuch je Person, Rückmeldung an das Team (eigene Datei je Rückmeldung in `rueckmeldung/`, das Team sieht sie in ① mit Punkt, bis es sie gelesen hat); geschrieben wird nur bei Freigabe und Rückmeldung, nie gelöscht; der zuletzt im Dialog gewählte Ordner der Klasse bleibt gemerkt und freigegeben (auch nach einem Neustart); die Lehrkraft zählt nicht als Aktivität des Teams
- [x] Bewertungsraster je Team und Person mit BP 2.2 (1)–(13) und 2.3 (1)–(11) und Belegen aus dem Projekt; Stufen vergibt die Lehrkraft, keine Note; bleibt am PC der Lehrkraft; Export als CSV (Excel-tauglich) und PDF
- **Test:** eine ganze Projektphase mit Klassenübersicht am Lehrkraft-PC

### Etappe 6 · Werk-Familie und Feinschliff (M)

- [x] Verknüpfung mit Maßwerk, RoboWerk, SimWerk: Dateien (`.mwz`, `.mwteil`, `.mwfw`, `.rml`, `.rcode`, `.py`, `.simwerk`, bis 8 MB) an Arbeitspaketen und Tests, als Kopie in `anhaenge/` (Name mit Prüfsumme, im Team und in Paket und Abgabe), Öffnen mit dem zuständigen Programm (Tauri-Plugin `opener`, nur für diese Endungen in `anhaenge/`), im Browser Herunterladen; aus Maßwerk die Teile (Name, Anzahl aus der Laser-Anordnung, Werkstoff, Dicke, Fertigung, Maß) als „Vorschau“ und auf Wunsch in die Stückliste der Doku (ohne Doppelte je Datei); Liste der Dateien im Kapitel „Zeichnungen und Pläne“. Ein Vorschaubild gibt es nicht, weil `.mwz` keines enthält
- [x] Einstiegsprojekt „Methode kennenlernen: Papierturm“ (2 Doppelstunden, nur VDI 2222, Einstieg) und Mitmach-Rundgang in 10 Schritten mit 5 Aufgaben, die der Rundgang am Projekt erkennt; im Startbild hervorgehoben, bis er einmal gestartet wurde, und im Menü
- [ ] Vorlagen nach dem Pilot überarbeiten (wartet auf den Pilot)
- [x] Farbschema „Farbenblind (Okabe-Ito)“; Audit bei 1024 × 640 in Dunkel, Hoher Kontrast und Farbenblind (kein Überlauf; Vorlagenfenster startet dort zugeklappt); Kontrastmessung `npm run kontrast` → [`Kontrast.md`](Kontrast.md), alle Paare WCAG 2.2 AA
- [x] [Kurzanleitung für Schüler](Kurzanleitung_Schueler.md), [Handreichung für Lehrkräfte](Handreichung_Lehrkraefte.md), [Hinweise für die Schul-IT](Schul-IT.md) mit Beispiel der Einstellungsdatei

### Etappe 7 · Präsentation und Passwortschutz (M)

- [x] Präsentationsansicht (BP 2.3 (11)): Folien aus dem Projekt (Titel, Auftrag, Team, Anforderungen, Ideen, Bewertung, Lösung, Umsetzung, Fotos, Tests, Produktbewertung, Verbesserungen, Reflexion, Danke); leere Folien aus, bis das Team sie anschaltet; Notizen je Folie in `doku/doku.json`; Vollbild hell für den Beamer, Tasten wie in üblichen Präsentationsprogrammen, Bild schwarz, Uhr; Handzettel mit Notizen über den Druckdialog (auch als PDF)
- [x] Passwortschutz für Projekte: das Team schützt den Projektordner mit einem Passwort, die Lehrkraft öffnet immer (Schlüssel der Lehrkraft, `projektwerk-lehrkraft.json` im Tauschordner oder `lehrkraftSchluessel` in der Einstellungsdatei); AES-GCM je Datei mit dem Pfad als Zusatzdaten, Projektschlüssel mit PBKDF2 (600 000 Runden) für das Passwort und mit ECDH P-256 für die Lehrkraft eingepackt; Passwort ändern packt nur neu ein; Abgleich im Team erkennt Ein- und Ausschalten und neue Passwörter; Klassenübersicht liest und schreibt geschützte Projekte
- [x] Mehrere Lehrkraft-Schlüssel: `lehrkraftSchluessel` in der Einstellungsdatei als Liste mit Namen (alle Lehrkräfte, Notfall-Schlüssel); Projektschlüssel für jeden eingepackt (erster Eintrag in `lehrkraft`, lesbar auch für 0.8, weitere in `weitere`); geänderte Liste wird beim Öffnen übernommen (nur `projekt.pw`); „Für die Schul-IT …“ kopiert den Eintrag
- [x] Gemerkte Ordner statt Plugin `persisted-scope`: nur Ordner der Klasse und Tauschordner aus dem Dialog, höchstens 10, keine Laufwerke, Benutzer- oder Systemordner (Prüfung in Rust, nur bereits im Dialog freigegebene Pfade), sichtbar und löschbar in den Einstellungen für die Lehrkraft; alte Freigaben des Plugins werden gelöscht
- **Grenzen (bewusst):** Notfall-Sicherung im Browser-Speicher, `Dokumentation.pdf` und `abgabe.json` in der Abgabe und Arbeitskopien von Werkdateien im Temp-Ordner bleiben unverschlüsselt; das Passwort schützt vor Lesen und unbemerktem Ändern, nicht vor Löschen; wer im Ordner der Klasse schreiben darf, könnte eine falsche Schlüsseldatei ablegen (deshalb: Schreibrechte dort nur für die Lehrkraft, oder `lehrkraftSchluessel` in der Einstellungsdatei); wer aus der Liste entfernt wird, kennt den Projektschlüssel bestehender Projekte weiter, bis das Team den Schutz neu einschaltet

### Etappe 8 · Arbeitsheft und App (S)

- [x] Heftverweise in der Vorlage: Titel des Hefts, Seiten je Schritt (`heft.schritte`) und je Meilenstein (`heft` am Termin); Anzeige als Hinweis oben im Schritt und im Vorlagenfenster, im Prüfungsmodus ausgeblendet
- [x] Ideenskizze (BP 2.2 (4)): Foto je Teillösung (`foto`), Skizzen der gewählten Lösung (`skizzen` in `loesung/bewertung.json`), Feld im Dialog „Lösung festlegen“; Pflicht per Vorlage (`skizzePflicht`, Prüfung `loe-skizze`); im PDF unter „Lösungsfindung“, Folie „Unsere Ideenskizze“
- [x] Rechnungen am Arbeitspaket (BP 2.2 (5)): `rechnungen` in der Karte, eigener Abschnitt und Zähler auf der Karte, Kapitel „Berechnungen“ in der Doku
- [x] Werkstoffwahl (BP 2.2 (7)): „Warum dieses Material?“ je Stücklisten-Teil (`warum`, ab Fortgeschritten), Tabelle „Werkstoffwahl“ im PDF
- [x] Belege im Bewertungsraster für 2.2 (4), (5) und (7)
- **Bewusst nicht:** Sicherheit am Arbeitspaket (2.2 (10)); das deckt die Schule über Gefährdungsbeurteilungen ab
- Alle neuen Felder sind optional und werden nur geschrieben, wenn sie gefüllt sind; Projekte und Vorlagen aus 0.8 bleiben unverändert lesbar

### Etappe 9 · Versuche und Messreihen (S)

- [x] Versuch am Arbeitspaket (BP 2.1, 3.2.1 (4)): `versuch` in der Karte mit Art (`nawi` verstehen, `technik` gestalten), Frage, Vermutung, Kriterium, Größen (verändern, messen, gleich), Messreihe, Auswertung, Urteil bzw. Entscheidung, Heftverweis; Werkzeug „Neuer Versuch“, Marke auf der Karte; statt eigener Projektart, weil Forschung in NwT meist mitten in der Entwicklung steht
- [x] Messreihe mit einer bis sechs Datenreihen (`core/messreihe.ts`): Datei mit einer Reihe im alten Format `{x, y, werte}`, ab zwei Reihen `{x, reihen, werte}`; Diagramm in App, PDF und Präsentation mit Legende, Farbe und Form der Marke je Reihe
- [x] Projektcheck `vs-` (abschaltbar als „Versuche“), Doku-Kapitel „Versuche“, Folie je Versuch, Bewertungsraster-Zeile 2.1 mit Belegen
- [x] Vorlagen: Abschnitt „Versuche“ im Editor; Solarfahrzeug und Windkraftanlage mit je einem naturwissenschaftlichen und einem technischen Versuch
- **Grenze:** Eine reine Forschungseinheit ohne Produkt geht als Projekt, das fast nur aus Versuchen besteht; Schritte ② und ③ bleiben dann leer. Seit 0.13.0 gibt es dafür das eigene Vorgehen „Forschungsvorhaben“ (Etappe 10)
- [x] Arbeitsfluss (0.12.0): Schätzung im Einstieg klein/mittel/groß (1/3/5 Punkte), ab Fortgeschritten Story Points; Verlauf je Arbeitspaket (`verlauf`: Tag, Spalte, wer), Momentaufnahme beim Sprint-Abschluss (`abschluss`); Burndown im Board; Doku-Kapitel „Umsetzung“ kompakt mit Kennzahlen, „Wer hat was gemacht?“, Zeitleiste, Burndown je Sprint und Sprints in kurz (`core/arbeitsfluss.ts`, `core/dokuFluss.ts`); Bewertungsraster 2.3: Punkte je Person. Alte Dateien: `groesse` S/M/L wird zu 1/3/5; ohne Verlauf gilt das Datum `seit`
- [x] Belege im Testplan als Liste (`Test.belege`: Text und/oder Foto je Eintrag); alte Dateien: Textfeld `beleg` und `fotos` werden je ein Beleg, beim Schreiben steht das alte Format zusätzlich in der Datei; Doku: Belege je Anforderung unter der Testtabelle, Fotos der Belege nicht mehr doppelt unter „Fotos vom Bau“
- [x] Aufgaben im Team als Mehrfachauswahl (Zeitwächter, Materialwart, Protokoll, Fotos, Präsentation, eigene); in der Datei weiter ein Text mit Komma, alte Projekte lesen sich unverändert (0.11.1)
- [x] Vorlagenfenster am Kopf verschiebbar (Maus, Stift, Finger; `Alt`+Pfeile), Lage je Rechner gemerkt und beim Verkleinern eingepasst, Knopf „Zurück an den Rand“ (0.11.0)
- **Offen:** Die Zeile 2.1 im Bewertungsraster nutzt den Wortlaut aus 3.2.1 (4); die Teilkompetenzen von 2.1 sind noch nicht eingetragen

### Etappe 10 · Forschungsvorhaben (0.13.0)

- [x] Vorgehen „Forschungsvorhaben“ (BP 3.2.1 (1)–(8)): ① Auftrag · ② Frage · ③ Versuchsplan · ④ Durchführung mit Board (seit 0.13.8 ohne Sprints) · ⑤ Auswerten · ⑥ Forschungsbericht; Daten im Ordner `forschung/` (`frage.json`, `plan.json`, `messreihe.json`, `auswertung.json`), eine Frage je Projekt
- [x] Auswerten: Kennwerte je Stufe (n, Mittelwert, Median, Minimum, Maximum, ab Profi Quartile und Boxplot), Diagramm mit Mittelwert und Spannweite, Urteil zur Hypothese, Fehlerbetrachtung, Gütekriterien, Fazit
- [x] Projektcheck `fo-`, Meilenstein-Bedingungen (Frage, Versuchsplan, gemessen, ausgewertet), Kapitel des Forschungsberichts, Folien, Bewertungsraster 2.1
- [x] Vorlage „Kresse und Temperatur“ (Klasse 10, 6 Wochen) und Musterprojekt mit gekennzeichneten Beispielwerten (`npm run muster`); Vorlagen-Editor mit Abschnitt „Forschungsvorhaben“
- [x] Board: Karten mit Zeigerereignissen ziehen (Maus, Stift, Finger); Vorlage „mBot im Labyrinth“ (Klasse 9)
- [x] Forschungskreis als Grafik über ② bis ⑥ mit Stand, Tipp und Sprung, einklappbar; Teilreiter mit ruhigerem Hover (0.13.1)
- [x] 0.13.2: Ordner `forschung/` in den Dateirechten der Windows-App (vorher „forbidden path“ beim Öffnen von Projektordnern), Test für die Rechte; Einlesen jede Minute und Pause während der Dialoge von Windows
- [x] 0.13.3: Sprints nach Start oder Abschluss bearbeiten („Bearbeiten …“ mit kurzer Warnung), zuletzt abgeschlossenen Sprint wieder öffnen
- [x] 0.13.4: Sprints löschen (Arbeitspakete bleiben), Abschluss bei jedem abgeschlossenen Sprint zurücknehmen, solange keiner läuft
- [x] 0.13.5: Beim Bearbeiten eines laufenden Sprints Einträge aus dem Backlog dazuholen
- [x] 0.13.6: Versuche der Vorlagen warten im Backlog; „Sprint 1 starten“ zentral im Board mit Backlog-Vorschau, leere Spalten erst mit Arbeitspaketen; Sprintleiste nutzt die Breite; Ladebildschirm beim Öffnen
- [x] 0.13.7: Einlesen und Umbenennen auf dem Netzlaufwerk im Hintergrund, damit das Tippen nicht stockt
- [x] 0.13.8: Forschungsvorhaben ohne Sprints (Board und Tagebuch, der Forschungskreis gibt den Takt); Forschungskreis größer, Haken sichtbar
- [x] 0.13.9: Zeitleiste im PDF übersichtlicher (Sprint-Bänder, Datumsmarken, Kürzel), PDF-Durchsicht (Quellen-Tabelle, Backlog ohne leere Spalte, Zeitleiste bei heute außerhalb)
- [x] 0.14.0: Leiste nach Phasen (Start, Sprints mit Planen, Durchführung und Sprint-Ende, Abschluss, Dokumentation), Stundentakt in der Durchführung, Präsentation und Reflexion unter Prüfen
- [x] 0.14.1: Leiste mit Phasen als Kästen, feste Breite ohne Rollbalken, Namen in einer Zeile, gewählter Schritt mit Petrol-Kante statt fett; Namensvorschlag aus Vorlagen ohne Doppelpunkt (Papierturm)

- [x] Nach 0.14.1 (25.12.2026, Auftrag aus den Heften, P1, P3, P4): Stückliste aus Maßwerk fasst gleiche Teile zusammen, Hüllmaß auch bei freien Umrissen, neue Fassungen aktualisieren nach Vorschau nur die Anzahl (`datei` am Stücklisten-Teil merkt die Herkunft); Urteil „gestützt / nicht gestützt / unklar“ (Kennungen unverändert); SteckWerk-Dateien (`.swz`) an Arbeitspaketen und Tests
- [x] Nach 0.14.1 (25.12.2026, P2): CSV einlesen (`core/csv.ts`, `ui/csv.ts`) an Messreihe (Versuch, Test) und Stückliste mit Spaltenwahl und Vorschau; Wiederholungen aus Maßwerk nebeneinander, Kipplast in N → g mit 9,81 N/kg; nicht im Forschungsvorhaben, dort entsteht die Tabelle aus dem Versuchsplan
- [x] Nach 0.14.1 (25.12.2026, P6, P7): Vorlagen bringen Arbeitspakete mit (`arbeitspakete` mit Titel, Phase, Heftseite), Versuche können einer Phase zugeordnet werden; „Sprint starten“ kreuzt an, was zur Phase gehört. Heftseiten je Phase (`phasen[].heft`), am Sprint, am Arbeitspaket und im Backlog (`core/heft.ts`), im Prüfungsmodus ausgeblendet. Kran und Solarfahrzeug aus den Heften 8A und 8B liegen damit in `vorlagen/`
- [x] Nach 0.14.1 (25.12.2026, P9, P11, P12): Vorlagen „Klimabox“ (10A) und „Energiemonitor“ (11B) neu, „Windkraftanlage“ an Heft 11A angepasst (Schulwindkanal, vier Sprints, „Blattwinkel“ statt „Anstellwinkel“); `core/vorlagenHefte.ts`. Im Backlog stehen je Phase erst die Arbeitspakete, dann die Versuche. Wochen je Sprint, Funktionen, Bewertungskriterien und Pflichtkapitel sind Vorschläge
- [x] Nach 0.14.1 (25.12.2026, P8): Papierturm (Heft 8.0), Kran (8A, 3-mm-Sperrholz) und Solarfahrzeug (8B) eingebaut (`core/vorlagenKlasse8.ts`), aus den `.pwvorlage`-Dateien in `vorlagen/`; das allgemeine Solarfahrzeug bleibt daneben
- [x] Nach 0.14.1 (25.12.2026, P5): Histogramm als Diagrammart der Messreihe (`core/histogramm.ts`), Klassen [von, bis) mit einstellbarer Breite, Reihen nebeneinander, Mittelwert und Median ohne Quartile; in App, PDF und Präsentation. Dateifelder `diagramm` und `klassenbreite` nur, wenn gewählt
- [x] Nach 0.14.1 (25.12.2026, P10): „Kresse und Temperatur“ mit 20, 25, 30 °C statt ab 15 °C (die Klimabox kann nur heizen), als Klassenversuch „ein Team, eine Temperatur“; Musterprojekt mit neun Werten aus drei Teams, die verschiedenen Boxen stehen als systematischer Fehler darin
- [x] 0.15.0: P1 bis P12 aus den Heften und die Funde aus der Prüfung aus Nutzersicht (Notfall-Sicherungen früherer Sitzungen, „Speichern“ im Dialog, Schutz vor Esc, Freigabe am Team-PC ohne neue PIN, gebündelte Hinweise, Vorgaben der Vorlage zählen im Raster nicht als Beleg, mehr Platz auf kleinen Bildschirmen)
- [x] Nach 0.15.0 (26.12.2026, P14): gekaufte Standardteile aus Maßwerk (`norm.kauf`) heißen „Kaufteil“ statt „3D-Druck“; gekauft und gedruckt bleiben zwei Zeilen; Standardteile (`norm`) zeigen die Kennung statt der Dicke
- [x] Nach 0.15.0 (26.12.2026, P13): „Klimabox“ 22 statt 12 Wochen, „Windkraftanlage“ 15 statt 10, Meilensteine passend; schon begonnene Projekte behalten ihre Termine
- [x] Nach 0.15.0 (26.12.2026, P15, P16): Vorlagen „Dämmerungsschalter“ (Heft 9A) und „mBot-Mission“ (9B). Vorschläge ohne Vorgabe im Auftrag: Meilensteine der Mission (Sprintenden), Pflichtkapitel, Auftragstext
- [x] 0.16.0 (26.12.2026): P13 bis P16, die Reste nach 0.15.0: Vorlagen für die Hefte 9A und 9B, richtige Wochenzahlen, Kaufteile und Kennungen aus Maßwerk
- [x] 0.16.1 (26.12.2026): „Dämmerungsschalter“ ohne das Arbeitspaket „Zehn Fotowiderstände messen und auswerten“, der gleichnamige Versuch deckt es ab
- [x] 0.16.2 (30.12.2026): Rückfrage bei ungespeicherten Änderungen in der gemeinsamen Reihenfolge der Werk-Familie: Abbrechen, Nicht speichern, Speichern (vorausgewählt)
- [x] 0.17.0 (30.12.2026): Bedienung nach dem gemeinsamen Standard der Werk-Familie. Ein Fenster „Lehrkraft-Bereich“ (Unterricht, Vorlagen, Klasse, Rechner) statt fünf Menüeinträgen, beim Schließen gesperrt statt nach 15 Minuten; Fenster „Einstellungen“ statt Schaltern im Menü, Größe ab 80 %; „Zuletzt geöffnet“ und „Speichern unter …“ (Ordner oder Paket, danach neuer Speicherort) statt „Als Paket speichern“; Rückgängig und Stundenabschluss im Kopf der Fläche; „Startbild zeigen“ entfällt; Standard-PIN wahlweise beim Bauen (`VITE_STANDARD_PIN_HASH`), nie im Repository; MaßWerk statt Maßwerk, alte Bezugsquellen in der Stückliste werden weiter erkannt. Behoben: Dialoge, Präsentation und Rundgang passten bei einer Größe ungleich 100 % nicht ins Fenster
- [x] 0.17.1 (01.01.2027): Schaltflächen gleich groß: Aufgaben im Team stehen in einem Raster, so hoch wie die Felder daneben; alle Schritte der Leiste sind gleich hoch. Die Dokumentation steht in der Leiste unter „Abschluss“ statt ohne Überschrift für sich.

### Version 1.0

- [ ] Pilot mit 1–2 Lerngruppen über ein ganzes Projekt, Rückmeldungen eingearbeitet
- [ ] Code-Signatur (gleiche Entscheidung wie in Maßwerk)

**Reihenfolge begründet:** Etappe 1 ist ohne alles andere im Unterricht nutzbar (ein PC je Team reicht für die Konzeptphase). Die Mehrbenutzer-Frage (Etappe 3) kommt erst, wenn klar ist, welche Daten wirklich gebraucht werden, die Messung dazu kommt direkt davor. Das Datenformat (6.1) ist von Anfang an für den geteilten Ordner gebaut.

---

## 9. Entscheidungen

Entschieden von der Nutzerin am 04.12.2026: Nr. 1 Projektordner · Nr. 3 VDI 2222 · Nr. 7 Klasse 8–11 wie im Bildungsplan, Projekte 4–12 Wochen · erste Vorlagen Solarfahrzeug (Kl. 8) und Windkraftanlage (Kl. 11) · Messung am Schul-PC später. Die übrigen Punkte gelten mit der Empfehlung, bis die Nutzerin anders entscheidet.

| # | Frage | Entscheidung bzw. Empfehlung | Alternativen |
|---|---|---|---|
| 1 | Teamarbeit an mehreren PCs | **entschieden:** Projektordner mit einer Datei je Ding (1.3, B) | eine Datei je Team · Lehrkraft-Laptop als Server · ein Protokoll-PC je Team |
| 2 | Standard-Vorgehensmodell | **kombiniert** | nur VDI · nur Scrum · Lehrkraft wählt je Vorlage (zusätzlich ohnehin möglich) |
| 3 | VDI-Fassung | **entschieden:** Systematisches Entwickeln und Konstruieren nach VDI 2222 (Planen, Konzipieren, Entwerfen, Ausarbeiten) | VDI 2221:2019 |
| 4 | Rollen | eduScrum: Lehrkraft = Product Owner, Scrum Master aus dem Team | Product Owner aus dem Team |
| 5 | Einzelbeiträge sichtbar | Belege ja, **keine Zahl je Person** | Statistik je Person · gar nicht |
| 6 | Konzeptfreigabe vor dem Bauen | je Vorlage einstellbar, Standard aus | immer Pflicht |
| 7 | Klassenstufe | **entschieden:** 8–11 wie im Bildungsplan, Klasse 12/13 erst mit deren eigenem Bildungsplan; drei Stufen (4.1), Texte der Stufe Einstieg auf Klasse 8 ausgelegt; **Scrum-Grundzüge ab Klasse 8** | VDI allein in Klasse 8 |
| 10 | Sprintlänge | **entschieden:** offen: feste Länge (Vorschlag 2 Wochen), ein Sprint je Phase oder frei; Stand-up und Board jede Stunde (4.1) | – |
| 11 | Teambildung | **entschieden:** nach Stärken wie in eduScrum als Angebot in der Lehrkraft-Ansicht (5.9) | nur von Hand |
| 8 | Name | **ProjektWerk** (Wortmarke `Projekt<span>Werk</span>`, Zeichen: Kanban-Spalten mit Haken) | – |
| 9 | Gemeinsames Paket der Werk-Familie | erst kopieren, nach Etappe 5 entscheiden | sofort gemeinsames Paket |

---

## 10. Anti-Ziele

Diese Ergebnisse wären ein Fehlschlag, auch wenn alles technisch läuft:

- Zwei Schüler speichern gleichzeitig und einer verliert seine Arbeit, ohne es zu merken.
- Die Doku muss am Ende trotzdem in Word nachgeschrieben werden.
- Ein Team verbringt mehr Zeit mit dem Pflegen des Boards als mit dem Projekt. Ein Stand-up dauert länger als eine Minute je Person.
- Die Lehrkraft muss Dateien einzeln öffnen, um zu sehen, wie weit die Klasse ist.
- Schülerinnen und Schüler fühlen sich überwacht oder sehen nicht, was die Lehrkraft sieht.
- Bei 1024 × 640 ist das Board nicht bedienbar.
- Methodenbegriffe stehen ohne Erklärung da („Velocity“, „Inkrement“, „Lösungsprinzip“).

---

## 11. Was noch offen ist

1. **Werte für die beiden Vorlagen** (5.11): Maße, Strecke, Gebläseabstand, Kosten, Bestand an Motoren, Solarzellen und Generatoren.
2. **Projektart „Forschungsvorhaben“** mit Forschungskreis (BP 3.2.1 (4)) zusätzlich zu VDI 2222? Vorschlag: nach Version 1.0.
3. **Messung am Schul-PC** mit Netzlaufwerk, vor Etappe 3.
