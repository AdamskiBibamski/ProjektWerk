# ProjektWerk: Anleitung für euer Projekt

*Für Schülerinnen und Schüler · Stand: Version 0.13.8*

Diese Anleitung führt euch einmal durch ein ganzes Projekt, vom Start bis zur Abgabe. Sie gilt für Projekte, in denen ihr **ein Produkt entwickelt**: ein Fahrzeug, eine Windkraftanlage, einen Roboter. Für ein **Forschungsvorhaben** (ihr untersucht eine Frage, zum Beispiel „Wie hängt das Wachstum von Kresse von der Temperatur ab?“) gibt es eine eigene Anleitung: [Anleitung Forschungsvorhaben](Anleitung_Schueler_Forschungsvorhaben.md).

> **Zum ersten Mal mit ProjektWerk?** Klickt im Startbild auf **Methode kennenlernen**. Der Rundgang mit dem Übungsprojekt „Papierturm“ zeigt euch in zehn Minuten alle sechs Schritte. Später findet ihr ihn unter **Menü → Rundgang**.

---

## Auf einen Blick

| Schritt | Frage | Was am Ende dasteht |
|---|---|---|
| ① **Auftrag** | Was wollen wir bauen, und wer macht mit? | Steckbrief, Team mit Rollen, Teamvertrag, Termine |
| ② **Anforderungen** | Was muss unser Produkt können? | Anforderungsliste mit Prüfkriterien, bei Scrum der Backlog |
| ③ **Lösungsideen** | Wie könnte es gehen, und welche Idee ist die beste? | Funktionen, morphologischer Kasten, Bewertung, festgelegte Lösung |
| ④ **Umsetzung** | Wer baut was, und wie weit sind wir? | Arbeitspakete auf dem Board, Sprints, Tagebuch |
| ⑤ **Prüfen** | Kann unser Produkt, was es können muss? | Testplan mit Belegen, Vorführen und Rückblick, Produktbewertung |
| ⑥ **Dokumentation** | Was zeigen wir am Ende? | Dokumentation als PDF, Reflexion, Abgabe |

Je nach Vorgabe eurer Lehrkraft arbeitet ihr mit einem von drei **Vorgehen**. Es steht oben unter dem Projektnamen:

- **VDI 2222 mit Scrum** (am häufigsten): alle sechs Schritte, gebaut wird in Sprints.
- **Nur VDI 2222**: alle sechs Schritte, ohne Sprints und ohne Backlog. Ihr legt Arbeitspakete direkt auf dem Board an.
- **Nur Scrum**: ohne ③ Lösungsideen. Ihr arbeitet mit Backlog und Sprints.

Steht in dieser Anleitung „bei Scrum“, gilt das für die beiden Vorgehen mit Sprints.

---

## 0. Projekt starten

### Das erste Mal: Projekt aus der Vorlage

1. Startbild → **Projektvorlage starten**.
2. Die Vorlage eurer Lehrkraft wählen, zum Beispiel „Solarfahrzeug“.
3. Den **Namen eures Teams** eintragen, zum Beispiel „Team Blau“.
4. **Starten**.
5. Gleich danach **speichern** (`Strg`+`S`). ProjektWerk fragt, wohin: Wählt den **Tauschordner eurer Klasse**. Dort legt ProjektWerk euren Projektordner an. Nur dort sieht ihn das ganze Team.

Rechts erscheint das **Vorlagenfenster** mit dem Auftrag eurer Lehrkraft, den Meilensteinen und dem, was am Ende fertig sein muss. Ihr könnt es am Kopf verschieben oder mit einem Klick auf den Titel einklappen.

### Jedes weitere Mal: weiterarbeiten

1. Startbild → **Team-Projekt öffnen**.
2. Im Tauschordner eurer Klasse den Ordner eures Teams öffnen und darin **`projekt.pw`** wählen.
3. Während das Projekt lädt, zeigt ProjektWerk „… wird geöffnet“. Auf dem Netzlaufwerk kann das ein paar Sekunden dauern.

### Speichern

Ihr müsst kaum etwas tun: Im Projektordner **speichert ProjektWerk von selbst**, kurz nachdem ihr ein Feld verlassen habt. `Strg`+`S` speichert sofort. Was ihr in ein Feld tippt, zählt, sobald ihr das Feld verlasst (Klick woanders hin oder `Tab`).

---

## ① Auftrag

Hier legt ihr fest, worum es geht und wer mitmacht.

1. **Steckbrief:** Thema, **Problemstellung** (welches Problem gibt es?), **Ziel in einem Satz** und **für wen** euer Produkt ist.
2. **Ist das machbar?** Schätzt Zeit, Material und Können ehrlich ein. Steht irgendwo „nein“, sprecht mit eurer Lehrkraft.
3. **Team:** Mit **Mich eintragen** trägt sich jede und jeder am eigenen PC ein. Wählt eine Rolle:
   - **Scrum Master** (bei „Nur VDI 2222“: **Projektleitung**). Eine Person achtet darauf, dass das Team gut arbeiten kann, und leitet die Kurzbesprechung.
   - **Teammitglied**. Dazu schreibt jede Person eine **Aufgabe im Team** (zum Beispiel Zeitwächter, Materialwart) und ihre **Stärken**.
4. **Teamvertrag:** mindestens drei Regeln, an die ihr euch halten wollt. Im Rückblick prüft ihr später, ob es geklappt hat.
5. **Termine:** Der Abgabetermin und die Meilensteine kommen aus der Vorlage. Eigene Termine fügt ihr mit **Termin hinzufügen** dazu.

Bei Scrum wählt ihr hier auch die **Sprintlänge**. Rückmeldungen eurer Lehrkraft erscheinen ebenfalls in ①; ein Punkt an ① zeigt neue an.

---

## ② Anforderungen

**Was muss euer Produkt können?** Eine Anforderung legt ihr mit **Neue Anforderung** (oder Taste `A`) an.

| Feld | Was hinein gehört | Beispiel |
|---|---|---|
| Art | **F** = Festforderung (muss erfüllt sein), **W** = Wunschforderung (soll möglichst gut erfüllt sein) | F |
| Anforderung | ein kurzer Satz | Das Fahrzeug fährt mit Sonnenlicht. |
| Wert und Einheit | eine Zahl, die man prüfen kann | 3 m in höchstens 20 s |
| Prüfkriterium | **Wie testet ihr das?** | Auf der Teststrecke in der Sonne die Zeit stoppen |

**Tipps**
- Ohne Prüfkriterium könnt ihr am Ende nicht zeigen, dass eine Anforderung erfüllt ist. Der Projektcheck meldet das als Fehler.
- Steht beim Wert „…“, legt ihn eure Lehrkraft fest oder ihr klärt ihn mit ihr.
- Mit **Sortieren: Festforderungen zuerst** bringt ihr Ordnung in die Liste.

### Backlog (bei Scrum)

Der **Backlog** ist eure Aufgabenliste. Oben steht das Wichtigste.

1. Mit **Anforderungen übernehmen** wird aus jeder Anforderung ein Eintrag. Mit **Neuer Eintrag** schreibt ihr weitere Aufgaben dazu, zum Beispiel „Rahmen aus Holzleisten zusägen“.
2. Mit den Pfeilen sortiert ihr: Was zuerst gebaut werden muss, kommt nach oben.
3. Ab Klasse 9 schätzt ihr jeden Eintrag in **Story Points** (1, 2, 3, 5, 8, 13), sonst als klein, mittel oder groß.
4. Versuche aus der Vorlage (Kolben-Symbol) liegen auch hier und kommen mit dem Sprint aufs Board.

---

## ③ Lösungsideen

*Nicht bei „Nur Scrum“.* Hier sucht ihr erst viele Ideen und wählt dann begründet die beste.

1. **Funktionen:** Was muss euer Produkt *tun*? Schreibt jede Funktion als Tätigkeit, zum Beispiel „Energie wandeln“, „Fahrzeug lenken“. Neue Funktion mit `F`.
2. **Morphologischer Kasten:** Jede Funktion ist eine Zeile. Tragt in jede Zeile **mindestens zwei Ideen** ein (Teillösungen). Eine Skizze aus dem Arbeitsheft hängt ihr mit dem **Stift-Symbol** an die Idee.
3. **Varianten:** Mit **Variante hinzufügen** (`V`) stellt ihr eine Kombination zusammen: aus jeder Zeile eine Idee. Zwei bis drei Varianten lassen sich gut vergleichen.
4. **Bewertung:** Legt Kriterien fest (zum Beispiel „leicht“, „günstig“; gute Kriterien sind eure Wunschforderungen). Jedes Kriterium bekommt ein Gewicht, zusammen 100 %. Dann vergebt ihr je Variante 0 bis 4 Punkte.
5. **Lösung festlegen:** Oben auf **Lösung festlegen**. Wählt die Variante, schreibt in ein, zwei Sätzen **warum**, und fügt ein **Foto eurer Ideenskizze** hinzu.

Der Knopf „Lösung festlegen“ geht erst, wenn alles dafür da ist. Die Zeile unter den Werkzeugen sagt euch, was noch fehlt.

---

## ④ Umsetzung

Jetzt wird gebaut. Jede Aufgabe ist ein **Arbeitspaket**, also eine Karte auf dem **Board**:

**Zu tun → In Bearbeitung → Prüfen → Erledigt**

- Karten zieht ihr mit der Maus (am Tablet: kurz halten, dann ziehen) oder ihr wählt sie an und schiebt sie mit `Umschalt`+Pfeiltasten.
- Klickt ihr eine Karte an, stehen rechts ihre **Eigenschaften**: wer verantwortlich ist, Größe, Notiz, Haken, Fotos, Rechnungen, angehängte Dateien.
- **Jedes Arbeitspaket, das jemand bearbeitet, braucht eine verantwortliche Person.**

### So läuft ein Sprint (bei Scrum)

Ein **Sprint** ist ein Arbeitsabschnitt von etwa zwei Wochen mit einem Ziel.

**1. Sprint starten**
Vor dem ersten Sprint steht mitten im Board der Knopf **Sprint 1 starten …**. Darunter seht ihr, was im Backlog wartet.
- Schreibt ein **Ziel** in einem Satz, zum Beispiel „Das Fahrgestell rollt.“
- Prüft **Beginn**, **Ende** und **Phase**.
- Kreuzt die Backlog-Einträge an, die ihr in diesem Sprint schaffen wollt. Sie kommen als Arbeitspakete aufs Board.

Über dem Board stehen dann Ziel, Zeitraum und Phase. Rechts daneben zeigt der **Burndown**, wie viel noch offen ist: Liegt eure Linie über der gestrichelten, seid ihr hinter dem Plan.

**2. Jede Stunde**
1. **Zu Beginn: Stand-up** (Kurzbesprechung, Werkzeug in ④ oder im Tagebuch). Jede Person beantwortet drei Fragen:
   - Was habe ich seit dem letzten Mal gemacht?
   - Was mache ich jetzt?
   - Was hält mich auf?
2. **Arbeiten** und dabei die Karten weiterschieben.
3. **Am Ende: Stundenabschluss** (unten rechts). Zwei Sätze, was du heute gemacht hast, gern mit Foto.

Aus Stand-ups und Stundenabschlüssen entsteht euer **Tagebuch** (Reiter neben dem Board). Es kommt in die Dokumentation.

**3. Sprint abschließen**
Am Ende des Sprints: oben **Sprint abschließen …**. Unfertige Arbeitspakete wandern in den nächsten Sprint. Danach haltet ihr in ⑤ **Vorführen** und **Rückblick** und startet den nächsten Sprint.

**Etwas falsch eingetragen?**
- **Bearbeiten …** neben dem Sprint ändert Ziel, Zeitraum und Phase. Beim laufenden Sprint holt ihr dort auch weitere Einträge aus dem Backlog dazu.
- **Abschluss zurücknehmen …** öffnet einen abgeschlossenen Sprint wieder, solange kein anderer läuft.
- Der **Papierkorb** löscht einen Sprint. Die Arbeitspakete bleiben erhalten.

ProjektWerk warnt euch vorher kurz, weil sich dadurch Burndown und Zeitleiste in der Doku mitändern.

### Ohne Sprints („Nur VDI 2222“)

Ihr legt Arbeitspakete direkt mit **Neues Arbeitspaket** (`N`) an und schiebt sie über das Board. Das Tagebuch füllt ihr mit dem **Stundenabschluss** am Ende jeder Stunde.

### Was noch an ein Arbeitspaket gehört

- **Fotos:** in den Eigenschaften **Foto hinzufügen**, am Tablet direkt mit der Kamera.
- **Rechnungen:** **Rechnung hinzufügen**, zum Beispiel ein Foto aus dem Arbeitsheft. Sie erscheinen in der Doku unter „Berechnungen“.
- **Dateien aus Maßwerk, RoboWerk oder SimWerk:** **Datei anhängen** (oder die Büroklammer in ④). Die Datei wird in den Projektordner kopiert, damit alle sie haben. Ändert ihr sie später, hängt die neue Fassung wieder an. Bei Maßwerk-Dateien übernimmt **Teile …** → **In die Stückliste übernehmen** die Teile in die Stückliste.
- **Versuche:** Mit **Neuer Versuch** (Kolben) oder am Arbeitspaket mit **Als Versuch planen**. Ihr geht durch Frage, Hypothese, Planung, Messen und Auswerten. **Schreibt die Hypothese auf, bevor ihr messt**, und verändert immer nur eine Größe.

---

## ⑤ Prüfen

### Testplan

Für jede Anforderung aus ② gibt es eine Zeile. Mit **Test eintragen** (`T`) springt ihr zum nächsten offenen Test.

1. **Ist:** Was kam beim Test heraus? Zum Beispiel „3 m in 17 s“.
2. **Ergebnis:** erfüllt, teilweise oder nicht erfüllt.
3. **Belege:** Jeder Beleg ist ein eigener Eintrag: ein Messwert, eine Beobachtung oder ein Foto mit einem Satz dazu (**+ Beleg**, **Foto als Beleg**).

Ist etwas nicht oder nur teilweise erfüllt, macht ihr daraus mit einem Klick ein neues Arbeitspaket zum Nachbessern.

### Vorführen und Rückblick (bei Scrum)

Nach jedem Sprint wählt ihr oben den Sprint und füllt aus:
- **Vorführen (Review):** Was habt ihr gezeigt? Welche Rückmeldung gab es?
- **Rückblick (Retro):** Das lief gut · Das lief schlecht · Das ändern wir. Dazu die Frage: **Haben wir uns an unseren Teamvertrag gehalten?**

Was ihr ändern wollt, wird mit dem Board-Symbol ein Arbeitspaket.

### Produktbewertung

Am Ende bewertet ihr euer fertiges Produkt nach festen Kriterien (Funktion, Material, Reparierbarkeit, Umwelt …). Unter **Optimierungsansätze** schreibt ihr, was ihr noch besser machen würdet. Auch daraus können Arbeitspakete werden.

---

## ⑥ Dokumentation und Abgabe

**Was ihr in den Schritten eingetragen habt, ist schon eure Dokumentation.** Hier ergänzt ihr nur noch, was fehlt.

1. **Vorschau:** zeigt euer PDF Seite für Seite. Kapitel mit „fehlt noch“ brauchen noch Inhalt. Rechts unter Eigenschaften schaltet ihr Kapitel an oder aus; Pflichtkapitel der Lehrkraft bleiben an.
2. **Ergänzen:** Deckblatt, Stückliste (ab Stufe Fortgeschritten mit „Warum dieses Material?“), Zeichnungen und Pläne, Programmcode, Bedienungsanleitung.
3. **Reflexion** (`R`): **Jede und jeder schreibt die eigene.** Was hast du über das Produkt gelernt, was über die Zusammenarbeit? Nur du selbst kannst deine Reflexion ändern.
4. **Abgeben …** (oben, oder **Datei → Abgeben …**): legt euer Projekt als Paket mit der Dokumentation als PDF in den Abgabeordner eurer Lehrkraft. Ohne Vorlage heißt der Knopf **PDF speichern …**.

Ist die Abgabe noch gesperrt, sagt die Zeile unter den Werkzeugen, was fehlt.

### Präsentation

**Datei → Präsentation …** (oder `P` in ⑥) baut Folien aus eurem Projekt. Schaltet aus, was ihr nicht zeigen wollt, und schreibt zu jeder Folie eine Notiz: Was sagst du, wer spricht? **Handzettel drucken …** hilft beim Üben, **Präsentation starten** zeigt die Folien im Vollbild. Mit `→` geht es weiter, mit `B` wird das Bild schwarz, mit `Esc` ist Schluss.

---

## Projektcheck: Was fehlt noch?

Unten links zeigt eine **Ampel**, ob noch etwas fehlt. Ein Klick öffnet rechts den **Projektcheck**. Jeder Hinweis sagt, warum er wichtig ist, und ein Klick bringt euch an die richtige Stelle.

- **Grün:** alles da.
- **Gelb:** Hinweise, ihr könnt weiterarbeiten.
- **Rot:** Fehler, zum Beispiel eine Festforderung ohne Prüfkriterium. Mit Fehlern lässt eure Lehrkraft die Abgabe vielleicht nicht zu.

Schaut am Ende jeder Stunde kurz drauf.

---

## Im Team an mehreren PCs

- Alle öffnen **denselben Projektordner** im Tauschordner.
- ProjektWerk speichert von selbst und liest **jede Minute** ein, was die anderen geändert haben. Das passiert auch, wenn ihr speichert oder ins Fenster zurückkommt.
- Unten rechts steht, wer gerade mitarbeitet.
- Ändern zwei Personen **dasselbe Feld** unterschiedlich, fragt ProjektWerk, welche Fassung gelten soll. Alles andere wird von selbst zusammengeführt.
- Steht unten **„nicht verbunden“**, arbeitet einfach weiter. Sobald das Laufwerk wieder da ist, wird gespeichert.

---

## Tasten

| Taste | Wirkung |
|---|---|
| `Strg`+`S` | Speichern |
| `Strg`+`Z` / `Strg`+`Y` | Rückgängig / Wiederholen |
| `Alt`+`1` … `Alt`+`6` | In einen Schritt springen |
| `A` | Neue Anforderung (in ②) |
| `F` / `V` | Neue Funktion / Variante (in ③) |
| `N` | Neues Arbeitspaket (in ④) |
| `T` | Nächster Test (in ⑤) |
| `R` | Reflexion schreiben (in ⑥) |
| `Esc` | Auswahl aufheben, Menü schließen |
| `F1` | Hilfe zum aktuellen Schritt |

---

## Wenn etwas schiefgeht

| Problem | Lösung |
|---|---|
| Aus Versehen gelöscht | `Strg`+`Z`, oder rechts im Verlauf nachsehen, wer was geändert hat |
| PC abgestürzt, nicht gespeichert | Beim nächsten Start bietet das Startbild **Wiederherstellen** an |
| Öffnen dauert lange | Auf dem Netzlaufwerk kann das ein paar Sekunden dauern; der Ladebildschirm zeigt, dass es läuft |
| „nicht verbunden“ | Weiterarbeiten; dauert es länger, der Lehrkraft Bescheid sagen |
| Projektordner nicht gefunden | Im Tauschordner der Klasse suchen; jedes Team hat einen eigenen Ordner mit `projekt.pw` |
| Oben steht „Passwort nötig“ | Jemand im Team hat das Projekt geschützt: klicken und das Passwort eingeben. Vergessen? Die Lehrkraft setzt ein neues. |
| Datei aus Maßwerk öffnet nicht | Ist Maßwerk auf dem PC installiert? In der Doku steht die Datei trotzdem. |
| Schrift zu klein, Beamer zu blass | **Menü → Größe** oder **Menü → Farbschema → Hoher Kontrast (Beamer)** |
| Farben schwer zu unterscheiden | **Menü → Farbschema → Farbenblind (Okabe-Ito)** |
