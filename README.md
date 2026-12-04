# ProjektWerk

Werkzeug zur Verwaltung und Dokumentation von Schülerprojekten nach **VDI 2222** und/oder **Scrum** für den NIT-Unterricht (Klasse 8–11). Teil der Werk-Familie (Maßwerk, RoboWerk): Tauri 2, offline, ohne Konto, Designsystem „Ruhiger Messplatz“.

- Konzept, Featureset und Projektplan: [`docs/Konzept.md`](docs/Konzept.md)
- Bezug zum Bildungsplan NIT: [`docs/Bildungsplan_NIT.md`](docs/Bildungsplan_NIT.md)

## Stand: Etappe 4

- **① Auftrag:** Steckbrief, „Ist das machbar?“, Team mit Rollen, Aufgaben und Stärken, Teamvertrag, Termine, Sprintlänge
- **② Anforderungen:** Anforderungsliste mit Fest- und Wunschforderung, Wert, Einheit, Prüfkriterium, Quelle, Änderungsvermerk
- **③ Lösungsideen:** Funktionen, morphologischer Kasten mit Varianten, Bewertungsmatrix, „Lösung festlegen“ mit Begründung
- **Projektcheck** in der rechten Leiste und als Ampel in der Statuszeile, Klick springt zur Stelle
- **Speichern** als Projektordner (eine Datei je Eintrag) und als Paket `.pwz`, Rückgängig/Wiederholen, Notfall-Sicherung
- **② Backlog** (bei Scrum): Aufgaben oder User Stories, verknüpft mit Anforderungen, Reihenfolge = Wichtigkeit, Schätzung ab Fortgeschritten, Definition of Done (Profi)
- **④ Umsetzung:** Sprints mit Ziel, Zeitraum und Phase, Board mit Ziehen und Tastatur (Umschalt+Pfeile), Arbeitspakete mit Verantwortlichen, Teilschritten und Fotos, Tagebuch mit Stand-up und Stundenabschluss; bei „nur VDI 2222“ Arbeitspakete ohne Sprints
- **⑤ Prüfen:** Testplan gegen die Anforderungen (Ist, Ergebnis, Beleg, Fotos, Messreihe ab Profi), Review und Retro je Sprint, Produktbewertung nach BP 2.2 (13) mit Optimierungsansätzen; Nachbessern und „ändern wir“ werden mit einem Klick Arbeitspakete
- **Stufen:** Einstieg 3 Spalten, zweisprachige Scrum-Begriffe; Fortgeschritten 4 Spalten, Schätzung, Fortschrittsbalken; Profi dazu User Stories, Definition of Done, Messreihen
- **Vorlagen** Solarfahrzeug (Klasse 8, Einstieg) und Windkraftanlage (Klasse 11, Profi)
- Fotos werden beim Einfügen verkleinert (1600 px, JPEG) und liegen in `anhaenge/`
- **Team an mehreren PCs** (Etappe 3): Projektordner im Tauschordner, alle 5 s eingelesen, automatisch gespeichert; Änderungen anderer werden Feld für Feld zusammengeführt, nur bei echtem Widerspruch kommt eine Rückfrage. Ohne Laufwerk wird weitergearbeitet („nicht verbunden · N Änderungen warten“). Verlauf im Team und je Arbeitspaket, „wer arbeitet mit“ in der Statuszeile. Menü › „Laufwerk testen …“ prüft einen Tauschordner

- **⑥ Dokumentation** (Etappe 4): Vorschau Seite für Seite, genau wie das PDF (Deckblatt, Inhalt, Kapitel nach Vorgehen, Fußzeile); Kapitel an und aus, Pflichtkapitel aus der Vorlage; Ergänzen von Deckblatt, Stückliste mit Kosten, Zeichnungen und Plänen, Programmcode und Bedienungsanleitung; Reflexion je Person (Produkt und Prozess, nur die Person selbst ändert sie). Datei › „Dokumentation als PDF …“ und „Abgeben …“ (Paket mit `abgabe.json` und PDF in den Tauschordner), Abgabe-Sperre der Vorlage. Das PDF entsteht offline mit jsPDF, IBM Plex ist eingebettet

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
