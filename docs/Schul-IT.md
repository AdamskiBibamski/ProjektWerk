# ProjektWerk an Schul-PCs: Hinweise für die Schul-IT

*Stand: 30.12.2026, Version 0.17*

ProjektWerk läuft offline, braucht kein Konto und baut keine Verbindung ins Internet auf. Die Teams arbeiten gemeinsam in einem Projektordner auf dem Tauschlaufwerk der Klasse. Diese Seite beschreibt Installation, Einstellungsdatei, Tauschordner, Rechte und Speicherorte.

## 1. Installation

Der Windows-Build (GitHub Actions, Workflow „Windows-Build“, oder lokal gebaut) liefert drei Varianten:

| Datei | Wofür |
|---|---|
| `ProjektWerk-<Version>-portable.exe` | ohne Installation, zum Beispiel vom Netzlaufwerk oder USB-Stick |
| `ProjektWerk-<Version>-setup.exe` (NSIS) | Installation für den aktuellen Benutzer, keine Admin-Rechte nötig |
| `ProjektWerk-<Version>.msi` | Verteilung über Softwareverteilung oder Gruppenrichtlinie |

- **Voraussetzung:** Windows 10 oder 11 mit der WebView2-Laufzeit. Sie ist in der Regel vorhanden; der Installer lädt sie notfalls nach (Bootstrapper).
- **Unsigniert:** Solange keine Code-Signatur eingerichtet ist, zeigt SmartScreen beim ersten Start „Der Computer wurde durch Windows geschützt“. Für die Verteilung empfiehlt sich eine Freigabe per Hash oder Pfad (AppLocker/WDAC).
- **Dateizuordnungen** (Installer und MSI): `.pw` (Projektordner), `.pwz` (Paket), `.pwvorlage` (Projektvorlage). Ein Doppelklick öffnet ProjektWerk; eine zweite Instanz übergibt die Datei an das laufende Fenster.
- **Bildschirm:** mindestens 1024 × 640 Pixel. Die Oberfläche ist auf diese Größe und für Beamer geprüft.

### Zusammen mit der Werk-Familie

ProjektWerk öffnet angehängte Dateien aus MaßWerk (`.mwz`, `.mwteil`, `.mwfw`), RoboWerk (`.rml`, `.rcode`, `.py`), SimWerk (`.simwerk`) und SteckWerk (`.swz`) mit dem Programm, das Windows für die Endung kennt. Installieren Sie die Programme der Werk-Familie mit ihren Dateizuordnungen auf denselben PCs, dann funktioniert **Öffnen** direkt. Ohne das Programm meldet ProjektWerk, dass es sich nicht öffnen ließ; die Datei bleibt im Projekt und in der Doku.

## 2. Einstellungsdatei `projektwerk-einstellungen.json`

ProjektWerk sucht beim Start nach dieser Datei, in dieser Reihenfolge:

1. im Programmordner, neben `ProjektWerk.exe`
2. im Ressourcenordner der Installation
3. in `%PUBLIC%\ProjektWerk\` (meist `C:\Users\Public\ProjektWerk\projektwerk-einstellungen.json`)

Die erste gefundene Datei gilt. Sie hat Vorrang vor den Einstellungen, die die Lehrkraft am PC setzt. Fehlt sie, gelten die Einstellungen am PC.

Beispiel (im Repository unter [`docs/projektwerk-einstellungen.beispiel.json`](projektwerk-einstellungen.beispiel.json), PIN 4711):

```json
{
  "festgelegt": false,
  "modus": "lernen",
  "pinHash": "f36cbf5ccaf4b4e6a1012b01f453ffbb17af3b9f068baae09581c476fd865219",
  "tauschordner": "\\\\server\\tausch\\NIT\\8a",
  "vorgehen": "kombiniert",
  "abgabeSperre": true,
  "pruefungenAus": ["machbar"],
  "fotosMaxKantenlaenge": 1600,
  "notfallSicherung": true
}
```

Alle Schlüssel sind freiwillig. Unbekannte Schlüssel und ungültige Werte werden ignoriert.

| Schlüssel | Werte | Bedeutung |
|---|---|---|
| `festgelegt` | `true` / `false` | `true`: Es gilt nur die Datei. Die Lehrkraft ändert am PC nichts mehr; was die Datei nicht nennt, steht auf dem Standard. |
| `modus` | `"lernen"` / `"pruefen"` | Lernmodus mit Beispielen, oder Prüfungsmodus: keine Beispiele, PDF und Abgabe erst ohne Fehler im Projektcheck |
| `pinHash` | 64 Hex-Zeichen | SHA-256 von `projektwerk:` + PIN (4–8 Ziffern). Damit setzen Sie auch eine vergessene PIN zurück. **Tragen Sie ihn auf allen Schüler-PCs ein:** Ohne ihn gilt die Standard-PIN, falls die App mit einer gebaut ist (Sie erfragen sie beim Herausgeber). Gibt es auch die nicht, kann dort jeder als Erstes selbst eine PIN festlegen. |
| `tauschordner` | Pfad | Tauschordner der Klasse für Projekte, Vorlagen, Klassenübersicht und Rückmeldungen. ProjektWerk darf ihn ohne Rückfrage lesen und schreiben. |
| `vorgehen` | `"kombiniert"`, `"vdi"`, `"scrum"` | Vorgehen, das bei neuen Projekten vorgewählt ist |
| `abgabeSperre` | `true` / `false` | PDF und Abgabe erst ohne Fehler im Projektcheck, auch ohne Vorlage |
| `pruefungenAus` | Liste | abgeschaltete Prüfgruppen des Projektchecks: `steckbrief`, `machbar`, `team`, `teamvertrag`, `termine`, `anforderungen`, `loesung`, `backlog`, `sprints`, `arbeitspakete`, `wip`, `tests`, `doku`, `reflexion`, `freigabe` |
| `fotosMaxKantenlaenge` | 640–4000 | längste Kante von Fotos in Pixeln (Standard 1600). Kleiner schont das Tauschlaufwerk. |
| `notfallSicherung` | `true` / `false` | ungespeicherte Arbeit zusätzlich am PC sichern (Standard `true`) |
| `lehrkraftSchluessel` | Liste öffentlicher Schlüssel | Schlüssel für geschützte Projekte: alle Lehrkräfte, die geschützte Projekte öffnen sollen, und auf Wunsch ein Notfall-Schlüssel (höchstens 20). Jedes geschützte Projekt wird für alle in der Liste verschlüsselt. Hat Vorrang vor der Datei im Tauschordner. Ein einzelner Schlüssel ohne Liste geht auch. |

Den `pinHash` erzeugt zum Beispiel PowerShell:

```bash
pwsh -c "[BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes('projektwerk:4711'))).Replace('-','').ToLower()"
```

Welche PIN gilt: zuerst `pinHash` aus dieser Datei, dann die am PC festgelegte, dann die Standard-PIN. Gibt die Datei die PIN vor, lässt sie sich am PC nicht ändern. Wer die App selbst baut, gibt eine eigene Standard-PIN als Hash in der Umgebungsvariable `VITE_STANDARD_PIN_HASH` mit (gleiche Berechnung wie `pinHash`).

Den Eintrag für `lehrkraftSchluessel` schickt Ihnen die Lehrkraft: **Lehrkraft-Bereich → Rechner → Geschützte Projekte … → Für die Schul-IT … → Kopieren**. Er enthält nur öffentliche Schlüssel; die sind nicht geheim. Bei einer zweiten Lehrkraft kopiert diese den Eintrag mit der bisherigen Liste und ihrem Schlüssel dazu, Sie ersetzen den alten.

```json
"lehrkraftSchluessel": [
  { "name": "Frau Berg", "kty": "EC", "crv": "P-256", "x": "…", "y": "…" },
  { "name": "Herr Kunz", "kty": "EC", "crv": "P-256", "x": "…", "y": "…" },
  { "name": "Notfall",   "kty": "EC", "crv": "P-256", "x": "…", "y": "…" }
]
```

- **Bestehende Projekte** übernehmen eine geänderte Liste beim nächsten Öffnen: ProjektWerk packt den Projektschlüssel für alle Einträge neu ein. Nur `projekt.pw` ändert sich, das Passwort des Teams bleibt.
- **Notfall-Schlüssel**, falls eine Lehrkraft geht oder ihr Schlüssel-Passwort vergisst: Unter einem eigenen Konto ProjektWerk starten, PIN setzen, unter **Geschützte Projekte …** einen Schlüssel anlegen, **Sicherung speichern …** und **Für die Schul-IT …** kopieren. Datei und Schlüssel-Passwort getrennt und versiegelt aufbewahren (zum Beispiel Datei auf USB-Stick im Tresor, Passwort im Umschlag bei der Schulleitung). Die Schlüsseldatei des Notfalls gehört nicht in den Tauschordner. Öffnen: Projekt öffnen → **Als Lehrkraft öffnen …** → PIN; ProjektWerk fragt nach der Schlüsseldatei, wenn es keine passende findet: Notfall-Datei wählen, dann ihr Schlüssel-Passwort. Liegt im Tauschordner noch die Datei der bisherigen Lehrkraft, nimmt ProjektWerk zuerst diese; dann die Datei vorher dort entfernen.
- **Lehrkraft entfernen:** den Eintrag löschen. Neu geschützte Projekte sind dann nicht mehr für sie lesbar; bestehende erst, wenn das Team sie wieder geöffnet hat. Wer den Projektschlüssel einmal hatte, behält ihn, bis das Team den Schutz aus- und wieder einschaltet.

Die Datei darf mit oder ohne BOM in UTF-8 gespeichert sein. Pfade in JSON brauchen doppelte Backslashes.

## 3. Tauschordner und Rechte

**Aufbau im Tauschordner einer Klasse:**

```
\\server\tausch\NIT\8a\
├── vorlagen\                      Projektvorlagen (.pwvorlage) der Lehrkraft
├── projektwerk-lehrkraft.json     Schlüssel der Lehrkraft für geschützte Projekte
├── Solarfahrzeug_Team_Blau\       ein Projektordner je Team
│   ├── projekt.pw                 Projektdaten (Doppelklick öffnet)
│   ├── anforderungen\  loesung\  backlog\  karten\  sprints\
│   ├── tagebuch\  tests\  pruefen\  doku\  reflexion\
│   ├── rueckmeldung\              Rückmeldungen der Lehrkraft
│   ├── verlauf\                   wer hat wann was geändert
│   └── anhaenge\                  Fotos (.jpg) und Dateien aus MaßWerk, RoboWerk, SimWerk, SteckWerk
└── Solarfahrzeug_Team_Rot\
```

- Jeder Eintrag ist eine eigene kleine JSON-Datei. So können mehrere PCs gleichzeitig schreiben, ohne sich zu überschreiben. ProjektWerk liest den Ordner jede Minute ein (dazu vor jedem Speichern) und führt Änderungen Feld für Feld zusammen.
- Geschrieben wird über eine temporäre Datei (`….tmp`) und anschließendes Umbenennen.
- Dateien in `anhaenge\` werden nie überschrieben oder gelöscht; ihr Name enthält eine Prüfsumme.
- **Benötigte Rechte für die Schülerinnen und Schüler:** im Ordner der Klasse Ordner anlegen; im eigenen Projektordner lesen, schreiben, umbenennen und löschen (gelöscht werden nur Einträge in den Unterordnern, die ProjektWerk verwaltet). Lesend auf `vorlagen\`.
- **Lehrkraft:** lesend auf alle Projektordner der Klasse; schreibend nur für Freigaben und Rückmeldungen. Die Klassenübersicht löscht nie etwas.
- Für die **Abgabe** wählen die Teams einen Ordner der Lehrkraft. Dorthin werden ein Paket (`.pwz`), eine `abgabe.json` und das PDF geschrieben.
- **Schlüssel der Lehrkraft** `projektwerk-lehrkraft.json`: ProjektWerk sucht ihn im Tauschordner, im Ordner über dem Projekt und eine Ebene darüber. Teams brauchen nur **Lesezugriff**. Wer dort schreiben darf, könnte eine falsche Datei ablegen; dann wären neu geschützte Projekte nicht mehr für die Lehrkraft lesbar. Daher: Schreibrecht auf diese Datei nur für Lehrkräfte, oder die Liste `lehrkraftSchluessel` in die Einstellungsdatei (empfohlen bei mehreren Lehrkräften).
- **Geschützte Projekte:** Dateien beginnen mit `{"format":"projektwerk-geschuetzt"…` (Texte) oder `PWG1` (Fotos, Werkdateien). Verfahren: AES-GCM 256 je Datei; der Projektschlüssel ist für das Team-Passwort (PBKDF2-SHA-256, 600 000 Runden) und für die Lehrkraft (ECDH P-256) eingepackt. Alles läuft über WebCrypto, ohne Netz.
- Ein Ordner reicht bei Bedarf eine Ebene tiefer (zum Beispiel `8a\Gruppe1\Team_Blau`); die Klassenübersicht findet auch diese Projekte.

**Kontrolle:** **Menü → Lehrkraft-Bereich … → Rechner → Laufwerk testen …** prüft im gewählten Ordner Lesen, Schreiben, Umbenennen und ob ein zweiter PC die Datei sieht.

### Welche Ordner darf ProjektWerk lesen und schreiben?

ProjektWerk ist eine Tauri-2-App mit eng gefassten Rechten (`src-tauri/capabilities/default.json`):

- nur Dateien, die zu einem Projektordner gehören (`projekt.pw` und die Unterordner oben), Pakete `.pwz`, Vorlagen `.pwvorlage`, PDF und CSV der Lehrkraft und der Ordner des Laufwerktests
- der Tauschordner aus der Einstellungsdatei
- Ordner, die eine Person im Dateidialog gewählt hat, bis zum Ende der Sitzung.
- **Gemerkte Ordner:** Der Ordner der Klasse und der Tauschordner, wenn die Lehrkraft sie im Dialog wählt, bleiben nach einem Neustart freigegeben. Höchstens 10, der zuletzt gewählte zuerst. Nie gemerkt werden ganze Laufwerke und Freigaben (`T:\`, `\\server\tausch`), der Benutzerordner und Ordner darüber, Ordner direkt im Benutzerordner (Dokumente, Desktop) und Ordner von Windows und Programmen; dann kommt ein Hinweis, und der Ordner gilt nur bis zum Neustart. Gemerkt wird nur, was in der laufenden Sitzung im Dialog gewählt wurde (geprüft in Rust), nie ein Pfad aus der Oberfläche. Die Liste steht unter Lehrkraft-Bereich › Rechner › **Gemerkte Ordner …** und lässt sich dort leeren. Ab 0.8: Die Freigaben des früheren Plugins `persisted-scope` (`.persisted-scope`) werden beim ersten Start gelöscht.
- Öffnen mit einem anderen Programm nur für Dateien der Werk-Familie in `anhaenge\`; bei geschützten Projekten eine entschlüsselte Kopie in `%TEMP%\ProjektWerk\`
- `projektwerk-lehrkraft.json` lesen und schreiben
- Vollbild für die Präsentation

## 4. Speicherorte am PC

| Was | Wo |
|---|---|
| Einstellungen der Oberfläche (Farbschema, Größe), Einstellungen der Lehrkraft, Bewertungsraster, Notfall-Sicherung, zuletzt gewählter Ordner der Klasse, Pfade der fünf zuletzt geöffneten Projekte (nur Pfade, keine Inhalte) | Speicher der WebView2 im Benutzerprofil: `%LOCALAPPDATA%\de.projektwerk.app\` |
| Gemerkte Ordner (höchstens 10) | App-Datenordner: `%APPDATA%\de.projektwerk.app\gemerkte-ordner.json` |
| Projekte | nur im Projektordner, den die Teams wählen (Tauschordner) |
| Entschlüsselte Kopien geöffneter Werkdateien (geschützte Projekte) | `%TEMP%\ProjektWerk\` (beim Abmelden leeren, wenn das Profil nicht ohnehin gelöscht wird) |
| Schlüssel der Lehrkraft (Kopie, privater Teil verschlüsselt) | Speicher der WebView2 am PC der Lehrkraft |

Bei servergespeicherten Profilen (Roaming) wandern die Einstellungen mit. In Umgebungen, die das Profil bei der Abmeldung löschen, gehen Bewertungsraster und gemerkte Ordner verloren. Die Lehrkraft exportiert das Raster deshalb als CSV oder PDF. Setzen Sie den Tauschordner in der Einstellungsdatei, damit Lehrkräfte ihn nicht jedes Mal wählen müssen.

Der **Anmeldename** von Windows (`USERNAME`) erscheint im Verlauf („wer hat was geändert“). Eine Anmeldung bei ProjektWerk gibt es nicht.

## 5. Netzwerk und Datenschutz

- ProjektWerk baut **keine Verbindung ins Internet** auf: keine Updates, keine Telemetrie, keine Schriften aus dem Netz (IBM Plex ist eingebettet). Die Content Security Policy erlaubt nur lokale Inhalte.
- Alle Daten liegen im Tauschordner der Schule und im Benutzerprofil am PC.
- Personenbezogen sind: Namen im Team, Anmeldenamen im Verlauf, Tagebucheinträge, Fotos und die Bewertungen der Lehrkraft (nur an deren PC).
- Löschen nach dem Schuljahr: Projektordner im Tauschordner entfernen. ProjektWerk hält keine weiteren Kopien außer den Notfall-Sicherungen nicht gespeicherter Projekte im Benutzerprofil (höchstens sechs; verwerfen lassen sie sich auf dem Startbild).

## 6. Fehlersuche

| Beobachtung | Ursache und Abhilfe |
|---|---|
| „nicht verbunden · N Änderungen warten“ | Tauschlaufwerk nicht erreichbar. ProjektWerk schreibt nach, sobald es wieder da ist. Laufwerk und Rechte prüfen (**Laufwerk testen**). |
| Team sieht Änderungen nicht | Verschiedene Kopien geöffnet (zum Beispiel ein Paket oder eine lokale Kopie). Alle öffnen `projekt.pw` im selben Ordner. |
| Klassenübersicht leer | Falscher Ordner gewählt, oder die Projekte liegen mehr als eine Ebene tiefer |
| Einstellungsdatei wirkt nicht | Name und Ort prüfen; JSON gültig? Die Lehrkraft sieht im **Lehrkraft-Bereich**, welche Werte aus der Datei kommen. |
| „Öffnen“ einer MaßWerk-Datei scheitert | MaßWerk nicht installiert oder keine Dateizuordnung für die Endung |
| „Noch kein Schlüssel der Lehrkraft“ beim Schützen | `projektwerk-lehrkraft.json` fehlt im Tauschordner oder ist nicht lesbar, und die Einstellungsdatei nennt keinen `lehrkraftSchluessel` |
| Klassenübersicht: „anderer Schlüssel“ | Das Projekt wurde mit einem früheren Schlüssel geschützt. Alte Schlüsseldatei laden (**Geschützte Projekte → Datei laden**). |
| Druck der Handzettel ohne Farbe | Im Druckdialog „Hintergrundgrafiken“ einschalten |
| Fenster bleibt weiß | WebView2-Laufzeit fehlt oder ist durch eine Richtlinie blockiert |
