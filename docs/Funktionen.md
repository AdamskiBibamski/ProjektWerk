# ProjektWerk: alle Funktionen (Stand 0.14.0)

ProjektWerk begleitet Schülerprojekte im NIT-Unterricht (Klasse 8–11) nach **VDI 2222**, nach **Scrum** oder in einer Kombination aus beiden. Es läuft offline als Windows-App (Tauri) und braucht kein Konto. Die Oberfläche ist auf Deutsch, in du-Form, im Design „Ruhiger Messplatz“.

Die Projektdaten stehen nur im Projektordner bzw. im Paket des Teams. Eine Ausnahme sind Notfall-Sicherung, Bewertungsraster und Leseliste, die lokal am PC liegen.

---

## 1. Grundaufbau

| Bereich | Was es gibt |
|---|---|
| **Schrittleiste links** | nach Phasen geordnet: **Start** (Auftrag · Anforderungen · Lösungsideen) · **Sprints** (Planen · Durchführung · Sprint-Ende) · **Abschluss** (Prüfen · Dokumentation). Wechsel mit `Alt+1…8`. Schritte, die zum Vorgehen nicht passen, sind ausgeblendet; die Nummern zählen nur die sichtbaren Schritte. Ohne Sprints heißt die mittlere Phase „Umsetzung“ (VDI) bzw. „Forschen“ und hat nur die Durchführung. Jede Phase steht in einem eigenen Kasten mit Überschrift; bei wenig Fensterhöhe (1024 × 640) entfallen nur die Überschriften. Die Leiste hat eine feste Breite und keinen sichtbaren Rollbalken. |
| **Kopf der Fläche** | links Rückgängig und Wiederholen, rechts die Hauptaktion des Schritts, in der Durchführung dazu **Stundenabschluss …**. |
| **Fläche** | Arbeitsbereich des Schritts mit Teilreitern (z. B. Planen: Sprint/Backlog, Lösungsideen: Funktionen/Kasten/Bewertung). |
| **Werkzeugleiste** | Aktionen des Schritts, teils mit Taste (A, F, V, N, T, P, R). |
| **Rechte Leiste** | Reiter Eigenschaften (der gewählte Eintrag), Verlauf und Projektcheck. Klick auf den aktiven Schritt klappt die Leiste ein und aus. |
| **Statuszeile** | Ampel des Projektchecks, wer gerade mitarbeitet, Speicherort und Speicherzustand, Anmeldename. |
| **Hilfe (F1)** | Aufbau, Methodenerklärungen (Anforderungsliste, morphologischer Kasten, Board, Testplan, Bewertungsmatrix, Dokumentation) und Tastenkürzel. |

### Vorgehen und Stufen

- **Vorgehen:** nur VDI 2222, nur Scrum, kombiniert (VDI-Phasen mit Sprints) oder **Forschungsvorhaben** (forschen statt ein Produkt entwickeln, siehe Abschnitt 2a). Die Lehrkraft kann einen Standard vorgeben.
- **Stufen:**

  | Stufe | Für | Was sie zeigt |
  |---|---|---|
  | Einstieg | Klasse 8 | Board mit 3 Spalten, Schätzung klein/mittel/groß (zählt 1/3/5 Punkte), Burndown, Scrum-Begriffe zweisprachig („Sprint (Arbeitsabschnitt)“), Beispiele in den Feldern |
  | Fortgeschritten | | 4 Spalten, Story Points (1, 2, 3, 5, 8, 13), Fortschrittsbalken |
  | Profi | Klasse 11 | dazu User Stories, Definition of Done, Messreihen |

- Ein Wechsel von Stufe oder Vorgehen löscht keine Daten. Was nicht passt, wird nur ausgeblendet.

---

## 2. Die Schritte nach Phasen

| Phase | Schritte | Vorgehen |
|---|---|---|
| Start | Auftrag, Anforderungen, Lösungsideen | Lösungsideen nicht im reinen Scrum |
| Sprints (VDI: Umsetzung) | Planen, Durchführung, Sprint-Ende | Planen und Sprint-Ende nur mit Sprints (Scrum, kombiniert) |
| Abschluss | Prüfen (Testplan, Produktbewertung, Präsentation, Reflexion) | alle |
| Dokumentation | Vorschau, Ergänzen | alle |

### Start · Auftrag (VDI: Planen)

- Steckbrief: Thema, Problemstellung, Ziel in einem Satz, „Für wen?“.
- **„Ist das machbar?“** (BP 2.2 (1)): Zeit, Material und Können jeweils mit ja/unsicher/nein, dazu eine Notiz.
- **Team:**
  - Namen, Klasse und Anmeldename
  - Rolle (Teamleitung/Scrum Master), **mehrere Aufgaben im Team** zum Antippen (Zeitwächter, Materialwart, Protokoll, Fotos, Präsentation) und eigene dazu, damit auch im Zweierteam alles verteilt ist
  - Stärken (BP 2.3 (6))
  - „Mich eintragen“ übernimmt den Anmeldenamen; steht man schon im Team, verbindet „Das bin ich“ die Zeile mit dem Anmeldenamen.
- **Teamvertrag** mit 3–5 Regeln.
- **Termine:** Beginn, Phasen, Meilensteine, Abgabe; dazu die Sprintlänge.
- **Kasten „Auftrag von eurer Lehrkraft“** bei Projekten aus einer Vorlage.
- **Rückmeldungen der Lehrkraft** stehen oben. Neue sind markiert, bis jemand auf „Gelesen“ klickt; in der Schrittleiste zeigt der Auftrag dann einen Punkt.

### Start · Anforderungen (VDI: Planen)

- **Anforderungsliste:**
  - Fest- oder Wunschforderung, Text, Wert, Einheit, Prüfkriterium, Quelle
  - Änderungsvermerk; sortieren (Festforderungen zuerst)
- Anforderungen aus einer Vorlage können gesperrt sein; dann ändert sie nur die Lehrkraft.
- Anforderungen gehen mit einem Klick in den Backlog (unter Planen).

### Start · Lösungsideen (VDI: Konzipieren; nicht im reinen Scrum)

- **Funktionen:** Gesamtfunktion und Teilfunktionen.
- **Morphologischer Kasten:**
  - je Funktion mehrere Teillösungen
  - Varianten als farbige, nummerierte Linien durch den Kasten
- **Bewertungsmatrix** (Nutzwertanalyse):
  - Kriterien mit Gewicht (zusammen 100 %), 0–4 Punkte je Variante
  - Ergebnis in %, beste Variante markiert
  - Kriterien lassen sich aus den Wunschforderungen übernehmen.
  - Aus der Vorlage können Gewichte oder Kriterien gesperrt sein.
- **Skizzen** (BP 2.2 (4)): Foto je Idee im Kasten (Stift-Symbol), Ideenskizze der gewählten Lösung im Dialog „Lösung festlegen“ und darunter weitere (bis 12).
- **„Lösung festlegen“** mit Pflicht-Begründung; die Ideenskizze ist Pflicht, wenn die Vorlage es verlangt.

### Sprints · Planen (nur mit Sprints)

- Reiter **Sprint** und **Backlog**.
- **Backlog** (Begriff „Aufgabenliste“ in Einstieg):
  - Aufgaben oder User Stories, verknüpft mit Anforderungen
  - die Reihenfolge ist die Wichtigkeit; Schätzung ab Fortgeschritten
  - Definition of Done ab Profi
  - Werkzeug „Neuer Eintrag“
- **Sprint planen:** „Sprint N planen“ mit Schrittfolge: Vorführen und Rückblick des letzten Sprints (mit Häkchen, sobald festgehalten, Knopf „Zum Sprint-Ende“), Arbeitspakete im Backlog sammeln, dann **„Sprint N starten …“** mit Ziel, Zeitraum und Auswahl aus dem Backlog. Hat die Vorlage Arbeitspakete einer Phase zugeordnet, stehen die passenden oben und sind angekreuzt, sonst die ersten fünf; bei einer anderen Phase wechselt die Auswahl mit. Vor dem ersten Sprint zeigt eine Vorschau bis zu sechs Backlog-Einträge (Versuche mit Kolben-Symbol). Nach dem Start springt ProjektWerk in die Durchführung.
- **Während ein Sprint läuft**, ist „Sprint starten“ gesperrt. Planen zeigt dann, welcher Sprint läuft und bis wann, mit Knöpfen „Zur Durchführung“ und „Zum Sprint-Ende“. Den Backlog könnt ihr jederzeit pflegen.

### Sprints · Durchführung (VDI: Entwerfen und Bauen)

- **Stundentakt** oben: Stundenbeginn (Stand-up, nur bei Scrum mit laufendem Sprint) → Arbeiten → Stundenabschluss („2 von 4 geschrieben“). Erledigtes trägt einen Haken, ein Klick öffnet den Dialog.
- Reiter **Board** und **Tagebuch**; Werkzeuge Neues Arbeitspaket, Stundenbeginn, Foto, Versuch, Datei. **Stundenabschluss …** steht oben neben der Hauptaktion.
- **Sprints:** Sprintleiste mit Ziel, Zeitraum, Phase und den Seiten im Arbeitsheft („Heft S. 24–36“, aus der Phase der Vorlage oder dem Meilenstein „Sprint N abgeschlossen“; nicht im Prüfungsmodus); frühere Sprints über die Sprint-Chips ansehen, „Ohne Sprint“ zeigt Arbeitspakete, die auf den nächsten Sprint warten.
- **Board:**
  - **Burndown** des Sprints neben Ziel und Datum: offen je Tag gegen die Ideallinie (gestrichelt), in Story Points oder, ohne Schätzung, in Arbeitspaketen
  - Arbeitspakete in Zu tun · In Bearbeitung · (Prüfen) · Erledigt
  - mit Maus oder Stift ziehen, am Touchscreen Finger kurz halten und ziehen (Esc bricht ab), oder per Tastatur (`Umschalt+Pfeile`)
- **Arbeitspaket:**
  - Verantwortliche, verknüpfte Anforderungen, Schätzung (Einstieg: klein/mittel/groß, sonst Story Points), Notiz
  - **Verlauf:** jeder Spaltenwechsel mit Datum (und wer gezogen hat); daraus Burndown, Zeitleiste und „Wer hat was gemacht?“
  - Teilschritte zum Abhaken, Fotos
  - Seiten im Arbeitsheft, wenn die Vorlage sie nennt (auf der Karte, in den Eigenschaften und im Backlog)
  - **Rechnungen und Skizzen** (BP 2.2 (5)): Fotos von Rechnungen aus dem Heft, mit Zähler auf der Karte
- **Versuche** (BP 2.1, Forschungskreis): Werkzeug „Neuer Versuch“ oder „Als Versuch planen“ am Arbeitspaket
  - Art: naturwissenschaftlich (verstehen) oder technisch (gestalten); Karte mit Kolben und NW oder T
  - 1 Forschungsfrage · 2 Hypothese bzw. „Was heißt am besten?“ und Erwartung · 3 Das verändern wir / Das messen wir / Das bleibt gleich · 4 Messreihe · 5 Auswertung mit Urteil (gestützt, nicht gestützt, unklar) bzw. Entscheidung für das Produkt, daraus „Arbeitspaket daraus“
  - Messreihe in jeder Stufe; Beispiele im Lernmodus, Satzanfänge sonst
  - Projektcheck: Frage fehlt, Hypothese oder Kriterium fehlt nach dem Messen, Planung fehlt, erledigt ohne Auswertung (Fehler)
  - „seit“-Datum: Zu lange in Bearbeitung wird gemeldet.
- **Sprint abschließen** (unter Sprint-Ende) hält fest, welche Arbeitspakete im Sprint lagen und welche unfertig weiterwandern; der Burndown des alten Sprints bleibt dadurch richtig.
- **Sprint bearbeiten …** (im Board neben Ziel, Beginn, Ende und Phase): Auch ein laufender oder abgeschlossener Sprint lässt sich noch ändern. Eine kurze Warnung sagt vorher, was sich mitändert (Burndown, Zeitleiste in der Doku). Beim laufenden Sprint holt ihr dort auch weitere Einträge aus dem Backlog dazu, wie beim Starten. Den zuletzt abgeschlossenen Sprint kann man **wieder öffnen**, solange kein anderer läuft; seine unfertigen Arbeitspakete kommen dann zurück.
- **Abschluss zurücknehmen …** (bei jedem abgeschlossenen Sprint): Der Sprint läuft wieder, seine unfertigen Arbeitspakete von damals kommen zurück. Das geht, solange kein anderer Sprint läuft; sonst diesen erst abschließen oder löschen.
- **Sprint löschen** (Papierkorb neben „Bearbeiten …“, auch im Dialog): mit Rückfrage; die Arbeitspakete bleiben und haben danach keinen Sprint, Vorführen und Rückblick des Sprints fallen weg. Rückgängig mit Strg+Z.
- **Läuft kein Sprint**, sagt eine schmale Leiste über dem Board „Gerade läuft kein Sprint“ mit Knopf „Zu Planen“. Leere Spalten erscheinen erst, wenn es Arbeitspakete gibt.
- **Sprintleiste:** Ziel, Beginn, Ende und Phase stehen links, Burndown und Fortschritt rechts daneben; erst bei schmalen Fenstern rutschen sie untereinander.
- **Stand-up ohne laufenden Sprint** fragt, ob ein Sprint gestartet werden soll; eingetragen wird ins Tagebuch, die Ansicht springt dorthin.
- **Kapitel „Umsetzung“ in der Doku** (kompakt, meist zwei Seiten): Kennzahlen in einer Zeile · **Wer hat was gemacht?** (je Person erledigte Pakete, Punkte, Anteil als Balken, Nummern) · **Zeitleiste** aller Arbeitspakete (wartet, in Bearbeitung, erledigt, Sprints als Bänder, heute) · **Burndown je Sprint** (ohne Sprints: „Erledigt über die Zeit“) · je Sprint Ziel, Ergebnis, Review und Retro in kurz.
- **Tagebuch je Person und Tag:**
  - Stand-up (Was habe ich gemacht? Was mache ich jetzt? Was hält mich auf?)
  - Stundenabschluss mit Text und Foto
- Bei „nur VDI 2222“ gibt es Arbeitspakete ohne Sprints.

### Sprints · Sprint-Ende (nur mit Sprints)

- Reiter **Review** (Vorführen) und **Retro** (Rückblick: gut · schlecht · ändern wir) je Sprint, dazu die Frage, ob der Teamvertrag eingehalten wurde. „Ändern wir“ wird mit einem Klick ein Arbeitspaket, neue Ideen aus dem Review gehen in den Backlog.
- Hauptaktion **„Sprint abschließen …“** solange ein Sprint läuft, danach **„Nächsten Sprint planen“** (springt zu Planen).

### Abschluss · Prüfen (VDI: Ausarbeiten)

- Reiter **Testplan**, **Produktbewertung**, **Präsentation** und **Reflexion** (beim Forschungsvorhaben: Auswerten, Präsentation, Reflexion).

- **Testplan gegen die Anforderungen:**
  - Ist-Wert, Ergebnis (erfüllt/teilweise/nicht), Datum
  - **Belege:** jeder ein eigener Eintrag mit Text und/oder Foto (rechts unter Eigenschaften; in der Tabelle „2 Belege“ bzw. „+ Beleg“, das Kamera-Symbol macht aus jedem Foto einen Beleg). In der Doku stehen sie unter der Testtabelle je Anforderung: Texte als Liste, Fotos zu zweit mit ihrem Text als Unterschrift
  - ab Profi eine Messreihe mit Diagramm
- **Messreihen** (Test und Versuch): erste Spalte und eine bis sechs Datenreihen, Diagramm mit Legende; Reihen unterscheiden sich in Farbe und Form der Marke
- **Histogramm** als zweite Diagrammart (Test ab Profi, Versuch in jeder Stufe): zählt die Messwerte je Klasse, Klassenbreite einstellbar (leer: Vorschlag), mehrere Datenreihen nebeneinander, zum Beispiel vor und nach einer Änderung; dazu n, Mittelwert und Median. Quartile und Boxplot gibt es hier nicht. Auch in PDF und Präsentation
  - **Aus Datei …** liest eine CSV-Datei (MaßWerk, SteckWerk, Tabellenkalkulation): Spalten wählen, Vorschau ansehen, übernehmen. Steht wie in MaßWerk jede Messung in einer eigenen Zeile („Messung Nr.“), kommen die Wiederholungen nebeneinander. Die Kipplast in N wird auf Wunsch (voreingestellt) als Masse in g übernommen, geteilt durch 9,81 N/kg und auf ganze g gerundet.
  - Grenzen: 6 Datenreihen, 200 Zeilen. Hat die Datei mehr, sagt die Vorschau, was mitkommt.
- **Produktbewertung** nach BP 2.2 (13): Funktionalität, Materialeffizienz, Reparierbarkeit, ökologischer Fußabdruck; dazu Optimierungsansätze (BP 2.2 (12)).
- „Nachbessern“ wird mit einem Klick ein Arbeitspaket.
- **Präsentation:** Überblick und Knopf „Präsentation vorbereiten …“ (auch `P` oder `F5`), Einzelheiten unter Dokumentation.
- **Reflexion je Person**, getrennt nach Produkt und Prozess. Ändern kann sie nur die Person selbst (am eigenen Anmeldenamen). Werkzeug mit `R`.

### Dokumentation

- **Vorschau Seite für Seite**, genau wie das PDF:
  - Deckblatt, Inhalt mit Seitenzahlen
  - Kapitel in der Reihenfolge des Vorgehens, Fußzeile „Seite n von N“
- **Kapitel an und aus.** Pflichtkapitel aus der Vorlage; fehlt eins, steht „fehlt noch“ in der Doku.
- **Ergänzen** (BP 2.2 (11)):
  - Deckblatt (Untertitel, Schule, Lehrkraft, Titelfoto)
  - Stückliste mit Werkstoff, Quelle, Kosten und Summe; ab Fortgeschritten je Teil „Warum dieses Material?“ (BP 2.2 (7)), im PDF als Tabelle „Werkstoffwahl“
  - Kapitel **„Berechnungen“**: die Rechnungen aller Arbeitspakete, je Paket eine Überschrift
  - Kapitel **„Versuche“**: je Versuch Frage, Hypothese oder Kriterium, Planung, Diagramm, Wertetabelle, Auswertung
  - Zeichnungen, Schaltpläne und Datenblätter als Foto
  - Programmcode (ab Fortgeschritten), Bedienungsanleitung
- Reiter **Vorschau** und **Ergänzen**; die Reflexionen schreibt ihr unter Prüfen, sie stehen im PDF.
- **PDF:** offline mit jsPDF, IBM Plex ist eingebettet.
- **Abgeben:**
  - Paket `Klasse_Projekt.pwz` mit dem ganzen Projekt, `abgabe.json` und `Dokumentation.pdf`
  - wird im Tauschordner vorgeschlagen; danach steht in der Dokumentation „Abgegeben am …“
- **Abgabe-Sperre** (Vorlage, Lehrkraft oder Prüfungsmodus): PDF und Abgabe erst ohne Fehler im Projektcheck.
- **Präsentation** (BP 2.3 (11)), Werkzeug in Prüfen, Datei-Menü oder `F5`:
  - Folien entstehen aus dem Projekt: Titel mit Team und Titelfoto, Auftrag, Team, Anforderungen, Ideen, Bewertung der Varianten als Balken, gewählte Lösung, „Unsere Ideenskizze“, Umsetzung mit Kennzahlen, Fotos vom Bau und Pläne, je Versuch eine Folie mit Diagramm, Tests mit Ergebnis, Produktbewertung, Verbesserungen, Reflexion, „Danke“.
  - **Vorbereiten:** Folien an und aus, Notiz je Folie, „Ab hier“ starten; grobe Redezeit (etwa eine Minute je Folie).
  - **Vortrag im Vollbild**, immer hell und groß für den Beamer (16:9, Schrift ab 17 px auf 1280 × 720). Blättern mit Pfeiltasten, Leertaste, Bild auf/ab oder Klick (linkes Drittel zurück); `N` Notizen, `B` Bild schwarz, `F` Vollbild, `Esc` beenden. Die Steuerleiste mit Uhr erscheint nur bei Mausbewegung.
  - **Handzettel drucken:** eine Folie je A4-Seite quer, Notiz darunter; im Druckdialog auch als PDF.

---

## 2a. Forschungsvorhaben (BP 3.2.1 (1)–(8))

Ein Vorgehen für Projekte, die eine Frage untersuchen statt ein Produkt zu bauen. Die Schritte heißen dann 1 Auftrag · 2 Frage · 3 Versuchsplan (Phase Start) · 4 Durchführung (Phase Forschen) · 5 Auswerten (Abschluss) · 6 Bericht. Es gibt **keine Sprints**: Den Takt gibt der Forschungskreis. Die Durchführung hat ein Board mit Arbeitspaketen (ohne Sprintleiste, Burndown und Stand-up) und das Tagebuch; Auswerten hat Reiter Auswerten, Präsentation und Reflexion, aber kein Vorführen und keinen Rückblick. Der Backlog bleibt, ein Eintrag wird mit dem Board-Symbol ein Arbeitspaket. Im Auftrag entfällt die Sprintlänge, die Rolle heißt Projektleitung. Die Daten liegen im Ordner `forschung/` (`frage.json`, `plan.json`, `messreihe.json`, `auswertung.json`).

- **Forschungskreis** oben in Frage bis Bericht: sechs Stationen auf einem Kreis (Frage, Hypothese, Planen, Messen, Auswerten, Berichten, gestrichelt zurück zur neuen Frage). Die aktuelle Station ist gefüllt, erledigte tragen einen Haken, die nächste offene ist gestrichelt umrandet. Daneben steht, was als Nächstes zu tun ist, mit Knopf „Weiter zu …“. Ein Klick auf eine Station springt in ihren Schritt. Mit dem Pfeil wird der Kreis zu einer Zeile (je PC gemerkt).
- **Frage:** Art der Frage (naturwissenschaftlich: verstehen, technisch: gestalten), Beobachtung, Forschungsfrage, Hypothese mit Begründung, Vorwissen, Quellen mit Fundstelle und „Wie verlässlich?“; daneben der Backlog
- **Versuchsplan:** was ihr verändert (unabhängige Variable), was ihr messt (abhängige Variable) und womit, was gleich bleibt (Liste), Stufen (zum Beispiel „20, 25, 30 °C“), Wiederholungen je Stufe (1 bis 6), daraus „3 Stufen × 3 Wiederholungen = 9 Messwerte“; Ablauf, Aufbau als Fotos oder Skizzen, Material, Sicherheit, Vorversuch. „Messreihe aus dem Plan anlegen“ legt die Tabelle an
- **Auswerten:** Messwerttabelle (eine Zeile je Stufe, eine Spalte je Wiederholung), **Kennwerte je Stufe** (n, Mittelwert, Median, kleinster und größter Wert, Spannweite), Diagramm mit Einzelwerten, Mittelwert und Spannweite (bei naturwissenschaftlichen Fragen verbunden); in der Stufe Profi zusätzlich Kasten von Q1 bis Q3 mit Median. Dazu Deutung, Hypothese gestützt, nicht gestützt oder unklar (technisch: Entscheidung), zufällige und systematische Fehler, Gütekriterien (objektiv, reliabel, valide), Fazit und Ausblick.
- **Bericht:** Forschungsbericht mit Einleitung, Material und Methode, Ergebnissen (Tabellen und Diagramm), Diskussion, Fazit und Ausblick, danach Backlog, Durchführung, Tagebuch, Reflexion und Quellen. Produktkapitel (Anforderungen, Lösungsfindung, Stückliste, Testplan, Produktbewertung, Bedienungsanleitung) entfallen
- **Präsentation:** Folien zu Forschungsfrage, Messmethode, Versuchsaufbau, Ergebnissen (Diagramm und Kennwerte), Deutung und Antwort
- **Projektcheck:** zum Beispiel „Die Hypothese hat keine Begründung“, „Es fehlt, was ihr gleich haltet“, „Ihr wiederholt jede Stufe nur einmal“, „Die Messreihe hat weniger Stufen als der Messplan“, „Die Fehlerbetrachtung fehlt“
- **Meilensteine** mit den Bedingungen „Frage und begründete Hypothese“, „Versuchsplan vollständig“, „alle geplanten Messwerte eingetragen“, „Auswertung mit Fehlerbetrachtung“
- **Bewertungsraster:** Zeile 2.1 / 3.2.1 (4) bekommt die Belege aus Frage, Quellen, Plan, Messung, Auswertung und Gütekriterien
- Versuche an Arbeitspaketen gehen weiterhin, zum Beispiel für einen Vorversuch

---

## 3. Projektcheck

- Er prüft laufend, was fehlt oder nicht passt (rund 45 Prüfungen). Beispiele:
  - Steckbrief, Machbarkeit, Team und Rollen, Teamvertrag, Termine
  - Anforderungen ohne Wert oder Prüfkriterium
  - Funktionen, Varianten, Gewichte ≠ 100 %, fehlende Begründung
  - Backlog, Sprintziel, Review/Retro
  - Arbeitspakete ohne Titel oder Verantwortliche, zu viel oder zu lange in Bearbeitung
  - Tests ohne Ergebnis, leere Pflichtkapitel, fehlende Reflexion
  - Meilensteine: wartet auf Freigabe, gebaut vor der Freigabe der Lösung, überfällig
- Jeder Befund ist **Fehler** oder **Hinweis** und erklärt, warum er wichtig ist. Ein Klick springt zur Stelle.
- Die Hinweise sind nach Schritten gruppiert, gleiche sind zusammengefasst. Leere Pflichtkapitel und fehlende Reflexionen meldet der Check erst ab dem ersten Test oder zwei Wochen vor der Abgabe.
- Die Ampel in der Statuszeile und am Reiter zeigt die Anzahl.
- Die Lehrkraft kann ganze Prüfgruppen abschalten, ebenso die Vorlage.

---

## 4. Speichern und Teamarbeit

- **Projektordner** im Tauschordner mit einer Datei je Eintrag. Geschrieben wird erst als temporäre Datei, dann umbenannt, sodass nie eine halbe Datei entsteht.
- **Paket `.pwz`** zum Mitnehmen oder Abgeben.
- **Speichern unter …** (`Strg+Umschalt+S`): als neuer Projektordner oder als Paket. Danach arbeitest du in der neuen Fassung weiter; die alte bleibt, wie sie ist.
- **Zuletzt geöffnet** im Datei-Menü und im Startbild: die letzten fünf Projekte (Ordner und Pakete). Gemerkt werden nur die Pfade. Im Prüfungsmodus fehlt die Liste.
- **Rückgängig und Wiederholen** (`Strg+Z` / `Strg+Y`).
- **Notfall-Sicherung** im Browser-Speicher (abschaltbar). Nicht gespeicherte Arbeit aus früheren Sitzungen bleibt auf dem Startbild, bis sie wiederhergestellt oder verworfen wird (bis zu fünf Projekte).
- **Mehrere PCs an einem Projekt:**
  - Beim Öffnen eines Projekts zeigt ein Ladebildschirm „… wird geöffnet“, bis alle Dateien und Fotos eingelesen sind (auf Netzlaufwerken kann das ein paar Sekunden dauern).
  - Der Ordner wird jede Minute eingelesen, außerdem vor jedem Speichern und wenn das Fenster den Fokus bekommt; 1,5 s nach jeder Änderung speichert ProjektWerk von selbst. Einlesen und Speichern laufen im Hintergrund; auch auf einem langsamen Netzlaufwerk stockt das Tippen dabei nicht.
  - Änderungen anderer werden Feld für Feld zusammengeführt. Eine Rückfrage kommt nur bei einem echten Widerspruch („meine Fassung / Fassung von Tim“).
  - Doppelte Nummern von zwei PCs (z. B. zwei K-007) werden automatisch umnummeriert.
  - Ohne Laufwerk wird weitergearbeitet („nicht verbunden · N Änderungen warten“).
  - Verlauf im Team (wer hat was geändert), auch je Eintrag in den Eigenschaften.
  - „Lena und Tim arbeiten mit“ in der Statuszeile.
- **Fotos** werden beim Einfügen verkleinert (Standard 1600 px, JPEG) und liegen in `anhaenge/`.
- **Dateien aus MaßWerk, RoboWerk, SimWerk und SteckWerk** (Abschnitt 6) liegen ebenfalls in `anhaenge/`, mit einer Prüfsumme vorn im Namen. Sie werden nie überschrieben oder gelöscht und sind in Paket und Abgabe enthalten.
- **Laufwerk testen …** (Lehrkraft-Bereich › Rechner) prüft, ob ein Tauschordner zum gemeinsamen Arbeiten taugt.
- Doppelklick auf `projekt.pw`, `.pwz` oder `.pwvorlage` öffnet die Datei. Es läuft immer nur ein Programmfenster.
- **Passwortschutz** (Datei › Mit Passwort schützen …):
  - Das Team setzt ein Passwort (mindestens 6 Zeichen). Alle Dateien im Projektordner werden verschlüsselt, auch Fotos und Werkdateien, ebenso Paket und Abgabe (außer `abgabe.json` und `Dokumentation.pdf`).
  - **Die Lehrkraft öffnet jedes geschützte Projekt** mit ihrem Schlüssel (PIN, dann Schlüssel-Passwort) und kann ein vergessenes Passwort neu setzen, ohne das alte zu kennen.
  - Im Team fragt jeder PC einmal nach dem Passwort. Schaltet ein PC den Schutz ein oder aus oder ändert das Passwort, merken es die anderen beim nächsten Einlesen; bis zur Eingabe ruht der Abgleich (Chip „Passwort nötig“).
  - Werkdateien öffnen als entschlüsselte Kopie im Temp-Ordner.
  - Technik: AES-GCM 256 je Datei, Schlüssel des Projekts für das Passwort (PBKDF2, 600 000 Runden) und für die Lehrkraft (ECDH P-256) eingepackt.

---

## 5. Für die Lehrkraft

Alles Folgende liegt in einem Fenster hinter einer **PIN** (4–8 Ziffern): **Menü › Lehrkraft-Bereich …** mit den Reitern **Unterricht**, **Vorlagen**, **Klasse** und **Rechner**. Änderungen gelten sofort. Schließt du das Fenster, ist wieder gesperrt.

Es gilt zuerst die PIN aus der Einstellungsdatei der Schul-IT, dann die am PC festgelegte, dann die Standard-PIN, falls die App mit einer gebaut ist. Die Standard-PIN erfragst du beim Herausgeber; solange sie gilt, fordert der Lehrkraft-Bereich auf, eine eigene festzulegen. Ohne Standard-PIN legst du beim ersten Öffnen selbst eine fest.

### Unterricht und Rechner

- **Lernmodus** zeigt Hilfen und Beispiele. **Prüfungsmodus** blendet die Beispiele aus, und die Abgabe-Sperre gilt immer. Der aktuelle Modus steht als Chip in der Kopfzeile.
- Abgabe-Sperre auch ohne Vorlage.
- Prüfungen des Projektchecks lassen sich in 15 Gruppen einzeln abschalten.
- Tauschordner der Klasse, Vorgehen für neue Projekte, PIN ändern.
- **Gemerkte Ordner …:** Ordner der Klasse und Tauschordner, die im Dialog gewählt wurden, bleiben nach einem Neustart freigegeben: höchstens 10, nie ganze Laufwerke, der Benutzerordner oder Systemordner (dann ein Hinweis). Die Liste lässt sich einzeln oder ganz leeren.

### Einstellungsdatei der Schul-IT

- Die Datei heißt `projektwerk-einstellungen.json`. Sie liegt neben der exe, im Ressourcenordner oder in `%PUBLIC%\ProjektWerk`.
- Sie gilt vor den Einstellungen am PC. Mit `"festgelegt": true` ändert die Lehrkraft am PC nichts mehr.
- Schlüssel:

  | Schlüssel | Bedeutung |
  |---|---|
  | `modus` | Lern- oder Prüfungsmodus |
  | `pinHash` | PIN der Lehrkraft (als Hash) |
  | `tauschordner` | Tauschordner der Klasse; ProjektWerk darf ihn ohne Rückfrage lesen und schreiben |
  | `vorgehen` | Vorgehen für neue Projekte |
  | `abgabeSperre` | Abgabe-Sperre an oder aus |
  | `pruefungenAus` | abgeschaltete Prüfgruppen |
  | `fotosMaxKantenlaenge` | größte Kantenlänge der Fotos |
  | `notfallSicherung` | Notfall-Sicherung an oder aus |

### Projektvorlagen

- **Eingebaut:** Papierturm als ein Sprint (Heft 8.0, 1 Doppelstunde), Der Kran (Heft 8A, nur VDI 2222, 8 Wochen), Das Solarfahrzeug (Heft 8B, 15 Wochen), Solarfahrzeug allgemein (Klasse 8, Einstieg), Klimabox (Klasse 10, Fortgeschritten, Heft 10A, 22 Wochen), Windkraftanlage (Klasse 11, Profi, Heft 11A, 15 Wochen), Energiemonitor (Klasse 11, Profi, Heft 11B, 9 Wochen), Dämmerungsschalter (Klasse 9, Fortgeschritten, Heft 9A, 10 Wochen), mBot-Mission (Klasse 9, Fortgeschritten, Heft 9B, 19 Wochen), mBot im Labyrinth (Klasse 9, Fortgeschritten, 8 Doppelstunden, siehe `Vorlage_mBot_Labyrinth.md`), Kresse und Temperatur (Klasse 10, Forschungsvorhaben, 6 Wochen, siehe `Vorlage_Kresse_Temperatur.md`) und das Übungsprojekt Papierturm (2 Doppelstunden).
- **mBot-Mission, Klimabox, Windkraftanlage und Energiemonitor** folgen den Heften: vier Sprints mit Heftseiten, Anforderungen von S. 4, Arbeitspakete im Backlog. **Dämmerungsschalter** hat statt der Sprintnamen die Phasen Planen, Konzipieren, Entwerfen, Ausarbeiten (ein Sprint je Phase). Bei den beiden Vorlagen für Klasse 9 ergänzen die Teams fehlende Prüfkriterien selbst.
- **Musterprojekt:** `beispiele/Musterprojekt_Kresse.pwz` ist ein fertig ausgefülltes Forschungsvorhaben aus der Vorlage Kresse und Temperatur. Alle Messwerte sind ausgedachte Beispielwerte; das steht im Namen, auf dem Deckblatt und in der Auswertung. Öffnen über „Team-Projekt öffnen“.
- **Vorlagen-Editor** (Reiter Vorlagen): eigene Vorlagen als `.pwvorlage`. Eine Vorlage enthält:
  - Thema, Auftrag, Klasse, Stufe, Vorgehen, Sprintlänge
  - „Fertig, wenn …“
  - Phasen mit Wochen und Seiten im Heft
  - Meilensteine mit Bedingung und Freigabe, dazu die Abgabe
  - vorgegebene und sperrbare Anforderungen
  - Lösungsideen und Kriterien
  - Pflichtkapitel, Abgabe-Sperre, abgeschaltete Prüfungen
  - „Ideenskizze ist Pflicht“
  - **Versuche:** Titel, Art, Forschungsfrage, im Heft; jedes Team bekommt sie in den Backlog; mit „Sprint starten“ kommen sie als Arbeitspakete mit Versuch aufs Board (ohne Sprints, also bei „nur VDI 2222“ und im Forschungsvorhaben, gleich aufs Board)
  - **Arbeitspakete:** Titel, Phase und Seiten im Heft; das Projekt startet mit gefülltem Backlog (ohne Sprints mit gefülltem Board). Was schon als Versuch dabei ist, braucht hier keinen zweiten Eintrag
  - **Forschungsvorhaben** (bei diesem Vorgehen statt Anforderungen und Lösungsideen): Startwerte für Art, Frage, Variablen, Messgerät, was gleich bleibt, Stufen, Wiederholungen, Material und Sicherheit; das Team kann alles ändern und schreibt die Hypothese selbst
  - **Arbeitsheft:** Titel des Hefts, Seiten je Schritt; dazu die Spalte „im Heft“ bei Phasen, Meilensteinen, Versuchen und Arbeitspaketen
- **Datei › Projektvorlage starten …** findet Vorlagen im Tauschordner und im Unterordner `vorlagen`.
- **Vorlagenfenster** im Projekt (links „Vorlage“):
  - schwebt über der Fläche, ist einklappbar und lässt sich am Kopf an eine freie Stelle ziehen (Tastatur: `Alt`+Pfeile auf dem Titel); die Lage bleibt gemerkt, „Zurück an den Rand“ stellt sie zurück
  - zeigt den Auftrag, „Fertig, wenn …“ (mit automatischen Punkten wie „Festforderungen erfüllt 2 von 3“) und die Meilensteine mit Häkchen, dazu die Heftverweise (nicht im Prüfungsmodus)
  - Meilensteine mit Freigabe gibt die Lehrkraft mit der PIN frei. Ist auf dem PC keine PIN eingerichtet, geht es nur in der Klassenübersicht.
- **Meilenstein-Bedingungen:**
  - Anforderungsliste vollständig, Backlog angelegt, Lösung festgelegt
  - erstes Arbeitspaket erledigt, Sprint 1–4 abgeschlossen
  - Festforderungen getestet, Produkt bewertet, Reflexion von allen, Dokumentation abgegeben

### Schlüssel für geschützte Projekte

- Lehrkraft-Bereich › Rechner › **Geschützte Projekte …:** Schlüssel anlegen (Schlüssel-Passwort, mindestens 10 Zeichen), Datei laden, Sicherung speichern.
- Die Datei `projektwerk-lehrkraft.json` liegt im Tauschordner: öffentlicher Teil offen, privater Teil mit dem Schlüssel-Passwort verschlüsselt. Ohne sie können Teams ihr Projekt nicht schützen.
- **Mehrere Lehrkräfte:** Die Schul-IT schreibt eine Liste öffentlicher Schlüssel in die Einstellungsdatei (`lehrkraftSchluessel`, mit Namen, auf Wunsch mit Notfall-Schlüssel). Jedes geschützte Projekt wird für alle in der Liste verschlüsselt; bestehende Projekte übernehmen eine geänderte Liste beim nächsten Öffnen. Die Liste hat Vorrang vor der Datei im Tauschordner.
- **Für die Schul-IT …** zeigt den passenden Eintrag (bisherige Liste und eigener Schlüssel mit Namen) und kopiert ihn. Steht der eigene Schlüssel nicht in der Liste, warnt der Dialog.
- Dialoge zeigen, für wen das Projekt geschützt ist (Namen und Fingerabdrücke).
- Die Klassenübersicht liest geschützte Projekte mit dem Schlüssel; Freigaben und Rückmeldungen werden verschlüsselt geschrieben.

### Klassenübersicht

- Sie liest alle Projektordner im Ordner der Klasse und eine Ebene darunter. Der zuletzt gewählte Ordner bleibt auch nach einem Neustart gemerkt.
- **Tabelle Team × Meilenstein:**
  - Phase, Sprint, Arbeitspakete (zu tun · in Bearbeitung · erledigt)
  - je Meilenstein: erreicht / wartet auf Freigabe / überfällig / offen
  - Projektcheck, zuletzt aktiv (nur „heute“, „diese Woche“, „älter“), Zahl der Rückmeldungen
- **Detail eines Teams:**
  - **Überblick:** Steckbrief, Meilensteine mit Freigeben/Zurücknehmen, Team mit Belegen je Person (Tage mit Tagebuch, Einträge, erledigte Arbeitspakete, Reflexion), Projektcheck
  - **Tagebuch je Person:** alle Stand-ups und Stundenabschlüsse, nur lesend
  - **Rückmeldung an das Team:** auf das ganze Projekt, einen Meilenstein, eine Anforderung oder ein Arbeitspaket bezogen; wird in den Projektordner des Teams geschrieben
  - **Bewertungsraster**
- Die Übersicht schreibt nur bei Freigabe und Rückmeldung in den Ordner eines Teams und löscht nie etwas. Die Lehrkraft zählt nicht als Aktivität des Teams.

### Bewertungsraster

- Zeilen: Teilkompetenzen nach BP NIT **2.2 (1)–(13)** (Produkte entwickeln) und **2.3 (1)–(11)** (Projekte organisieren). Zeilen lassen sich einzeln an- und abwählen.
- Zu jeder Zeile zeigt ProjektWerk **Belege aus dem Projekt**, fürs Team und, wo es passt, je Person.
- **Stufen** vergibt die Lehrkraft für Team und Person: in Ansätzen, teilweise, überwiegend, vollständig. Dazu kommen Bemerkungen je Zeile und insgesamt.
- **ProjektWerk rechnet keine Note.** Das Raster bleibt am PC der Lehrkraft, nicht im Ordner des Teams.
- Export als **CSV** (Excel-tauglich) und als **PDF**.

---

## 6. Werk-Familie: MaßWerk, RoboWerk, SimWerk, SteckWerk

- **Datei anhängen** an Arbeitspakete (Eigenschaften oder Büroklammer-Werkzeug in Durchführung) und an Tests (Eigenschaften in Prüfen):
  - MaßWerk `.mwz`, `.mwteil`, `.mwfw` · RoboWerk `.rml`, `.rcode`, `.py` · SimWerk `.simwerk` · SteckWerk `.swz`, je bis 8 MB
  - Die Datei wird in den Projektordner kopiert; die Karte zeigt eine Büroklammer mit der Anzahl.
- **Öffnen** startet die Datei im zuständigen Programm, das Windows kennt (im Browser: herunterladen). Ist sie noch nicht gespeichert, speichert ProjektWerk vorher.
- **Teile …** (MaßWerk): Tabelle mit Teil, Anzahl, Werkstoff, Dicke, Fertigung und Maß (Hüllmaß, auch bei freien Umrissen). Teile mit gleichem Namen, Werkstoff und gleicher Dicke stehen in einer Zeile, die Anzahlen zählen zusammen. Gekaufte Standardteile aus MaßWerk (Schrauben, Muttern, Steckachsen) stehen als „Kaufteil“ da. Standardteile zeigen ihre Kennung (zum Beispiel SPN-SCR-0126) statt der Dicke. **In die Stückliste übernehmen** trägt die Teile in die Stückliste der Doku ein, mit Quelle „MaßWerk: Datei“. Kommt dieselbe Datei in neuer Fassung, zeigt die Spalte „Stückliste“ vorher, was sich ändert („neu“, „Anzahl 10 → 12“, „unverändert“); **Stückliste aktualisieren** ändert nur die Anzahl, Kosten, Bezugsquelle und „Warum“ bleiben. Teile, die nicht mehr in der Datei stehen, werden genannt und bleiben in der Stückliste.
- **Stückliste aus CSV:** In Dokumentation → Ergänzen übernimmt **Aus Datei …** Teile aus einer CSV-Datei, zum Beispiel der Stückliste aus SteckWerk (Wert → Material). Die Vorschau zeigt wie bei MaßWerk, was neu ist und welche Anzahl sich ändert.
- In der **Doku** listet das Kapitel „Zeichnungen und Pläne“ alle angehängten Dateien mit Programm und Zuordnung.
- ProjektWerk ändert die Dateien nie. Neue Fassung aus MaßWerk = neu anhängen.

---

## 7. Darstellung und Bedienung

- **Menü › Einstellungen …:** Farbschema, Größe der Oberfläche (80 bis 150 %) und Bewegung reduzieren.
- Farbschemata **Dunkel**, **Hell**, **Hoher Kontrast** (auch für den Beamer) und **Farbenblind** (nach Okabe-Ito): Bedeutungen in Blaugrün, Zinnoberrot, Gelb und Himmelblau, Akzent Blau. Zustände stehen immer zusätzlich als Text oder Symbol da.
- Alle Farbschemata erfüllen WCAG 2.2 AA (Text 4,5 : 1, Bedienelemente 3 : 1), gemessen mit `npm run kontrast` → [`Kontrast.md`](Kontrast.md).
- Ausgelegt und geprüft für 1024 × 640 und den Beamer. Unter 1500 px Breite und bei großer Schrift startet das Vorlagenfenster zugeklappt.
- Größe 90–150 %, „Bewegung reduzieren“.
- Alles ist mit der Tastatur bedienbar:

  | Taste | Wirkung |
  |---|---|
  | `Strg+N` | neues Projekt |
  | `Strg+O` | Projekt öffnen |
  | `Strg+S` | speichern |
  | `Strg+Z` / `Strg+Y` | rückgängig / wiederholen |
  | `Alt+1…6` | Schritt wählen |
  | `A` · `F` · `V` · `N` · `T` · `R` | neue Anforderung · Funktion · Variante · Arbeitspaket · Test · Reflexion |
  | `Esc` | bricht ab |
  | `F1` | Hilfe |

- Dialoge statt Browser-Meldungen. Gefährliche Aktionen sind nie vorausgewählt.
- „Über ProjektWerk“ listet die verwendeten Bibliotheken mit Lizenzen.
- Zum Ausprobieren im Browser: `?testordner&konto=lena` und in einem zweiten Tab `&konto=tim`, wie zwei PCs am selben Tauschordner.

---

## 8. Einstieg: Methode kennenlernen

- **Startbild → Methode kennenlernen** oder **Menü → Rundgang …** legt das Übungsprojekt **Papierturm** an (nur VDI 2222, Einstieg) und startet einen **Mitmach-Rundgang** in 10 Schritten.
- Ein Kasten erklärt jeden Schritt, ein Rahmen zeigt die Stelle. Die App bleibt bedienbar.
- Fünf Aufgaben macht man selbst: Namen ins Team, eigene Anforderung, Idee im morphologischen Kasten, Arbeitspaket, Testergebnis. Der Rundgang erkennt am Projekt, wann sie geschafft sind; überspringen geht immer.
- Bis zum ersten Start ist die Kachel im Startbild mit „Neu hier?“ hervorgehoben.
- Die Vorlage „Papierturm (Methode kennenlernen)“ (2 Doppelstunden) steht auch in der Vorlagenauswahl.

---

## 9. Anleitungen

- [`Anleitung_Schueler_Projekt.md`](Anleitung_Schueler_Projekt.md) und [`Anleitung_Schueler_Forschungsvorhaben.md`](Anleitung_Schueler_Forschungsvorhaben.md): Schritt für Schritt für Schülerinnen und Schüler
- [`Kurzanleitung_Schueler.md`](Kurzanleitung_Schueler.md): für Schülerinnen und Schüler (kurz)
- [`Handreichung_Lehrkraefte.md`](Handreichung_Lehrkraefte.md): Einstieg, Vorlagen, Klassenübersicht, Bewertung, Datenschutz
- [`Schul-IT.md`](Schul-IT.md): Installation, Einstellungsdatei, Tauschordner und Rechte, Speicherorte, Fehlersuche

---

## 10. Noch nicht drin

- Vorlagen nach dem Pilot überarbeiten.
- Pilot mit 1–2 Lerngruppen, Code-Signatur (Version 1.0).
