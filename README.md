# ProjektWerk

Werkzeug zur Verwaltung und Dokumentation von Schülerprojekten nach **VDI 2222** und/oder **Scrum** für den NIT-Unterricht (Klasse 8–11). Teil der Werk-Familie (Maßwerk, RoboWerk): Tauri 2, offline, ohne Konto, Designsystem „Ruhiger Messplatz“.

- Konzept, Featureset und Projektplan: [`docs/Konzept.md`](docs/Konzept.md)
- Bezug zum Bildungsplan NIT: [`docs/Bildungsplan_NIT.md`](docs/Bildungsplan_NIT.md)

## Stand: Etappe 0 (Gerüst)

Kopfzeile mit Datei-Menü und Menü (Farbschema, Größe, Bewegung, Hilfe, Über), Schrittleiste ①–⑥, Flächenkopf mit Hauptaktion, Werkzeug- und Optionsleiste, rechte Leiste mit Reitern (Zustand je Schritt gemerkt), Statuszeile, Dialoge mit `frage()`, Startbild und „Neues Projekt“. Werkzeuge und Speichern sind noch gesperrt.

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
