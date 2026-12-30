# ProjektWerk

Werkzeug zur Verwaltung und Dokumentation von Schülerprojekten nach **VDI 2222** und/oder **Scrum** für den NIT-Unterricht (Klasse 8–11). Teil der Werk-Familie (MaßWerk, RoboWerk, SimWerk, SteckWerk): Tauri 2, offline, ohne Konto, Designsystem „Ruhiger Messplatz“.

- Konzept, Featureset und Projektplan: [`docs/Konzept.md`](docs/Konzept.md)
- Bezug zum Bildungsplan NIT: [`docs/Bildungsplan_NIT.md`](docs/Bildungsplan_NIT.md)
- Alle Funktionen im Überblick: [`docs/Funktionen.md`](docs/Funktionen.md)
- Anleitungen: [Anleitung für Schüler: Projekt](docs/Anleitung_Schueler_Projekt.md) · [Anleitung für Schüler: Forschungsvorhaben](docs/Anleitung_Schueler_Forschungsvorhaben.md) · [Kurzanleitung für Schüler](docs/Kurzanleitung_Schueler.md) · [Handreichung für Lehrkräfte](docs/Handreichung_Lehrkraefte.md) · [Hinweise für die Schul-IT](docs/Schul-IT.md)

## Stand: Etappe 10 (0.17.0)

- **Schrittleiste nach Phasen:** Start (Auftrag, Anforderungen, Lösungsideen) · Sprints (Planen, Durchführung, Sprint-Ende) · Abschluss (Prüfen) · Dokumentation; ohne Sprints heißt die mittlere Phase Umsetzung, beim Forschungsvorhaben Forschen
- **Auftrag:** Steckbrief, „Ist das machbar?“, Team mit Rollen, Aufgaben und Stärken, Teamvertrag, Termine, Sprintlänge
- **Anforderungen:** Anforderungsliste mit Fest- und Wunschforderung, Wert, Einheit, Prüfkriterium, Quelle, Änderungsvermerk
- **Lösungsideen:** Funktionen, morphologischer Kasten mit Varianten, Bewertungsmatrix, „Lösung festlegen“ mit Begründung
- **Projektcheck** in der rechten Leiste und als Ampel in der Statuszeile, Klick springt zur Stelle
- **Speichern** als Projektordner (eine Datei je Eintrag) und als Paket `.pwz`, „Speichern unter …“ (Strg+Umschalt+S, Ordner oder Paket), „Zuletzt geöffnet“ im Datei-Menü und im Startbild, Rückgängig/Wiederholen, Notfall-Sicherung
- **Planen** (mit Sprints): Backlog mit Aufgaben oder User Stories, Aufgaben oder User Stories, verknüpft mit Anforderungen, Reihenfolge = Wichtigkeit, Schätzung ab Fortgeschritten, Definition of Done (Profi); Sprint planen und starten
- **Durchführung:** Stundentakt (Stundenbeginn → Arbeiten → Stundenabschluss), Sprints mit Ziel, Zeitraum und Phase, Board mit Ziehen und Tastatur (Umschalt+Pfeile), Arbeitspakete mit Verantwortlichen, Teilschritten und Fotos, Schätzung (Einstieg klein/mittel/groß, sonst Story Points), Burndown im Board, Verlauf je Arbeitspaket, Tagebuch mit Stand-up und Stundenabschluss; in der Doku kompakt: wer was wann und wie viel erledigt hat (Zeitleiste, Burndown je Sprint); bei „nur VDI 2222“ Arbeitspakete ohne Sprints
- **Sprint-Ende** (mit Sprints): Review und Retro je Sprint, Sprint abschließen; „ändern wir“ wird mit einem Klick ein Arbeitspaket
- **Prüfen** (Abschluss): Testplan gegen die Anforderungen (Ist, Ergebnis, Beleg, Fotos, Messreihe ab Profi), Produktbewertung nach BP 2.2 (13) mit Optimierungsansätzen, Präsentation, Reflexion je Person; Nachbessern wird mit einem Klick ein Arbeitspaket
- **Stufen:** Einstieg 3 Spalten, zweisprachige Scrum-Begriffe; Fortgeschritten 4 Spalten, Schätzung, Fortschrittsbalken; Profi dazu User Stories, Definition of Done, Messreihen
- **Vorlagen** Papierturm als ein Sprint (Heft 8.0, 1 Doppelstunde), Der Kran (Heft 8A, nur VDI 2222, 8 Wochen), Das Solarfahrzeug (Heft 8B, 15 Wochen), Solarfahrzeug allgemein (Klasse 8, Einstieg), Dämmerungsschalter (Klasse 9, Heft 9A), mBot-Mission (Klasse 9, Heft 9B), Klimabox (Klasse 10, Fortgeschritten, Heft 10A), Windkraftanlage (Klasse 11, Profi, Heft 11A), Energiemonitor (Klasse 11, Profi, Heft 11B), mBot im Labyrinth (Klasse 9, 8 Doppelstunden), Kresse und Temperatur (Klasse 10, Forschungsvorhaben) und Papierturm (Übungsprojekt, 2 Doppelstunden); dazu das Musterprojekt `beispiele/Musterprojekt_Kresse.pwz` mit Beispielwerten
- **Forschungsvorhaben** als eigenes Vorgehen: Frage mit Hypothese und Quellen, Versuchsplan mit Variablen, Stufen und Wiederholungen, Durchführung mit Board und Tagebuch (ohne Sprints), Auswerten mit Kennwerten je Stufe (Mittelwert, Median, Spannweite, bei Profi Quartile) und Diagramm, Fehlerbetrachtung und Gütekriterien, Forschungsbericht als PDF
- Fotos werden beim Einfügen verkleinert (1600 px, JPEG) und liegen in `anhaenge/`
- **Team an mehreren PCs** (Etappe 3): Projektordner im Tauschordner, jede Minute und vor jedem Speichern eingelesen, automatisch gespeichert; Änderungen anderer werden Feld für Feld zusammengeführt, nur bei echtem Widerspruch kommt eine Rückfrage. Ohne Laufwerk wird weitergearbeitet („nicht verbunden · N Änderungen warten“). Verlauf im Team und je Arbeitspaket, „wer arbeitet mit“ in der Statuszeile. Lehrkraft-Bereich › Rechner › „Laufwerk testen …“ prüft einen Tauschordner

- **Dokumentation** (Etappe 4): Vorschau Seite für Seite, genau wie das PDF (Deckblatt, Inhalt, Kapitel nach Vorgehen, Fußzeile); Kapitel an und aus, Pflichtkapitel aus der Vorlage; Ergänzen von Deckblatt, Stückliste mit Kosten, Zeichnungen und Plänen, Programmcode und Bedienungsanleitung; die Reflexion je Person (Produkt und Prozess, nur die Person selbst ändert sie) steht seit 0.14 unter Prüfen. Datei › „Als PDF speichern …“ und „Abgeben …“ (Paket mit `abgabe.json` und PDF in den Tauschordner), Abgabe-Sperre der Vorlage. Das PDF entsteht offline mit jsPDF, IBM Plex ist eingebettet
- **Lehrkraft** (Etappe 5), alles in einem Fenster hinter einer PIN (4–8 Ziffern): Menü › „Lehrkraft-Bereich …“ mit den Reitern Unterricht, Vorlagen, Klasse und Rechner. Beim Schließen ist wieder gesperrt:
  - Reiter Unterricht und Rechner: Lern- oder Prüfungsmodus (Prüfungsmodus: keine Beispiele, Abgabe-Sperre gilt immer), Abgabe-Sperre, einzelne Prüfungen des Projektchecks abschalten, Tauschordner der Klasse, Vorgehen für neue Projekte
  - Reiter Vorlagen, Vorlagen-Editor: eigene Vorlagen als `.pwvorlage` (Auftrag, „Fertig, wenn …“, Phasen, Meilensteine mit Bedingung und Freigabe, vorgegebene und sperrbare Anforderungen, Lösungsideen, Kriterien, Pflichtkapitel, abgeschaltete Prüfungen). Datei › „Projektvorlage starten …“ findet Vorlagen im Tauschordner und im Unterordner `vorlagen`; ein Doppelklick auf eine `.pwvorlage` startet ein Projekt daraus
  - **Vorlagenfenster** bei Projekten aus einer Vorlage (links „Vorlage“, am Kopf verschiebbar): Auftrag, „Fertig, wenn …“ und Meilensteine mit Häkchen aus dem Stand des Projekts; Meilensteine mit Freigabe gibt die Lehrkraft mit der PIN frei
  - Reiter Klasse, Klassenübersicht: alle Projektordner des Tauschordners (und eine Ebene darunter) als Tabelle Team × Meilenstein mit Phase, Sprint, Arbeitspaketen, Projektcheck und letzter Aktivität (nur „heute“, „diese Woche“, „älter“). Detail je Team: Überblick, Meilensteine freigeben, Tagebuch je Person, Rückmeldung an das Team (Datei in `rueckmeldung/`, das Team sieht sie im Auftrag mit einem Punkt), Bewertungsraster
  - **Bewertungsraster** mit den Teilkompetenzen BP NIT 2.2 (1)–(13) und 2.3 (1)–(11) und Belegen aus dem Projekt, Stufen für Team und Person, Bemerkungen; Export als CSV und PDF. ProjektWerk rechnet keine Note, das Raster bleibt am PC der Lehrkraft

- **Werk-Familie** (Etappe 6): Dateien aus MaßWerk (`.mwz`, `.mwteil`, `.mwfw`), RoboWerk (`.rml`, `.rcode`, `.py`), SimWerk (`.simwerk`) und SteckWerk (`.swz`) an Arbeitspaketen und Tests, als Kopie in `anhaenge/`; Öffnen mit dem zuständigen Programm; Teile aus MaßWerk ansehen und in die Stückliste der Doku übernehmen; Liste in der Doku
- **Methode kennenlernen** (Etappe 6): Übungsprojekt Papierturm mit Mitmach-Rundgang durch alle Schritte (Startbild, Menü › „Rundgang“)
- **Farbschema „Farbenblind“** (Farben nach Okabe-Ito), Audit bei 1024 × 640, Kontrastmessung aller Farbschemata (`npm run kontrast` → [`docs/Kontrast.md`](docs/Kontrast.md), alles WCAG 2.2 AA)

- **Präsentation** (Etappe 7, BP 2.3 (11)): Datei › „Präsentation …“ oder `F5`; Folien aus dem Projekt (Titel, Auftrag, Team, Anforderungen, Ideen, Bewertung, Lösung, Umsetzung, Fotos, Tests, Produktbewertung, Verbesserungen, Reflexion), an- und abschaltbar, mit Notizen; Vollbild hell für den Beamer, Handzettel mit Notizen drucken
- **Passwortschutz** (Etappe 7): Datei › „Mit Passwort schützen …“ verschlüsselt den ganzen Projektordner (AES-GCM je Datei); die Lehrkraft öffnet jedes geschützte Projekt mit ihrem Schlüssel (`projektwerk-lehrkraft.json` im Tauschordner, angelegt unter Lehrkraft-Bereich › Rechner › „Geschützte Projekte …“) und setzt vergessene Passwörter neu; mehrere Lehrkräfte und ein Notfall-Schlüssel als Liste `lehrkraftSchluessel` in der Einstellungsdatei; Teamabgleich und Klassenübersicht funktionieren weiter

- **Arbeitsheft und App** (Etappe 8): Heftverweise in der Vorlage (Seiten je Schritt und Meilenstein), Ideenskizze als Foto an Ideen und an der festgelegten Lösung (auf Wunsch Pflicht), Rechnungen als Foto am Arbeitspaket mit Kapitel „Berechnungen“, „Warum dieses Material?“ in der Stückliste; Belege dazu im Bewertungsraster
- **Versuche** (Etappe 9, BP 2.1): Arbeitspakete mit Forschungsteil, naturwissenschaftlich (verstehen) oder technisch (gestalten): Frage, Hypothese bzw. Kriterium, Planung, Messreihe, Auswertung mit Urteil bzw. Entscheidung; Kapitel „Versuche“, Folie je Versuch, Zeile 2.1 im Bewertungsraster. Messreihen haben jetzt eine bis sechs Datenreihen

### Einstellungsdatei der Schul-IT

`projektwerk-einstellungen.json` neben der `ProjektWerk.exe`, im Ressourcenordner oder in `%PUBLIC%\ProjektWerk\` gilt vor den Einstellungen am PC. Alle Schlüssel sind freiwillig; mit `"festgelegt": true` ändert die Lehrkraft am PC nichts mehr. Ausführlich in [`docs/Schul-IT.md`](docs/Schul-IT.md), Beispiel in [`docs/projektwerk-einstellungen.beispiel.json`](docs/projektwerk-einstellungen.beispiel.json).

```json
{
  "festgelegt": false,
  "modus": "lernen",
  "pinHash": "<SHA-256 von „projektwerk:“ + PIN, hex>",
  "tauschordner": "\\\\server\\tausch\\8a",
  "vorgehen": "kombiniert",
  "abgabeSperre": true,
  "pruefungenAus": ["machbar", "wip"],
  "fotosMaxKantenlaenge": 1600,
  "notfallSicherung": true
}
```

Den `pinHash` erzeugt zum Beispiel PowerShell:

```bash
pwsh -c "[BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes('projektwerk:4711'))).Replace('-','').ToLower()"
```

Den Tauschordner aus der Datei darf ProjektWerk ohne Rückfrage lesen und schreiben. Andere Ordner wählt die Lehrkraft einmal im Dialog; sie bleiben nach einem Neustart freigegeben (höchstens 10, nie ganze Laufwerke, Benutzer- oder Systemordner; Liste unter Lehrkraft-Bereich › Rechner › „Gemerkte Ordner …“), und die Klassenübersicht öffnet den zuletzt gewählten Ordner der Klasse wieder.

### Standard-PIN beim Bauen

Dieses Repository enthält keine Standard-PIN. Wer die App baut, kann eine mitgeben: Der Hash (wie beim `pinHash`) kommt aus der Umgebungsvariable `VITE_STANDARD_PIN_HASH`, im GitHub-Lauf aus dem Secret `STANDARD_PIN_HASH`. Es gilt zuerst die PIN aus der Einstellungsdatei der Schul-IT, dann die am PC festgelegte, dann die Standard-PIN. Ist die Variable leer, legt die Lehrkraft beim ersten Öffnen des Lehrkraft-Bereichs selbst eine PIN fest. Die PIN und den Hash nie einchecken; aus dem Hash lässt sich eine kurze PIN ausprobieren.

## Entwickeln

```bash
npm install
```

```bash
npm run dev
```

Im Browser unter http://localhost:1420 (ohne Dateizugriff) oder als Desktop-App mit `npm run tauri dev`. Teamarbeit im Browser ausprobieren: http://localhost:1420/?testordner&konto=lena und in einem zweiten Tab `?testordner&konto=tim` (ein gemeinsamer Testordner im Speicher des Browsers).

```bash
npm test
```

```bash
npm run build
```

Die Windows-Installer (NSIS und MSI) baut der Workflow „Windows“ in GitHub Actions, von Hand gestartet.
