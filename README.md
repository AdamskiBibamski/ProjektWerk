# ProjektWerk

Werkzeug zur Verwaltung und Dokumentation von Schülerprojekten nach **VDI 2222** und/oder **Scrum** für den NIT-Unterricht (Klasse 8–11). Teil der Werk-Familie (Maßwerk, RoboWerk): Tauri 2, offline, ohne Konto, Designsystem „Ruhiger Messplatz“.

- Konzept, Featureset und Projektplan: [`docs/Konzept.md`](docs/Konzept.md)
- Bezug zum Bildungsplan NIT: [`docs/Bildungsplan_NIT.md`](docs/Bildungsplan_NIT.md)

## Stand: Etappe 1

- **① Auftrag:** Steckbrief, „Ist das machbar?“, Team mit Rollen, Aufgaben und Stärken, Teamvertrag, Termine, Sprintlänge
- **② Anforderungen:** Anforderungsliste mit Fest- und Wunschforderung, Wert, Einheit, Prüfkriterium, Quelle, Änderungsvermerk
- **③ Lösungsideen:** Funktionen, morphologischer Kasten mit Varianten, Bewertungsmatrix, „Lösung festlegen“ mit Begründung
- **Projektcheck** in der rechten Leiste und als Ampel in der Statuszeile, Klick springt zur Stelle
- **Speichern** als Projektordner (eine Datei je Eintrag) und als Paket `.pwz`, Rückgängig/Wiederholen, Notfall-Sicherung
- **Vorlage Solarfahrzeug** (Klasse 8, Stufe Einstieg)

Schritte ④–⑥ kommen mit Etappe 2 und 4.

## Entwickeln

```bash
npm install
```

```bash
npm run dev
```

Im Browser unter http://localhost:1420 (ohne Dateizugriff) oder als Desktop-App mit `npm run tauri dev`.

```bash
npm test
```

```bash
npm run build
```

Die Windows-Installer (NSIS und MSI) baut der Workflow „Windows“ in GitHub Actions, von Hand gestartet.
