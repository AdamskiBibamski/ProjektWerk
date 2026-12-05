# Kontrastmessung

Erzeugt mit `node scripts/kontrast.mjs --md docs/Kontrast.md` aus `src/styles.css`. Maßstab: WCAG 2.2, Stufe AA –
Text mindestens 4,5 : 1, Bedienelemente und Rahmen mindestens 3 : 1. Halbtransparente Flächen sind auf ihren
Untergrund gerechnet.

Ergebnis: alle 72 Paare in allen 4 Farbschemata erfüllt.

## Dunkel

| Paar | Vordergrund | Untergrund | Kontrast | Mindestens | |
|---|---|---|---:|---:|---|
| Text auf Hintergrund | `--text` | `--bg` | 14,90 : 1 | 4,5 : 1 | erfüllt |
| Text auf Fläche | `--text` | `--surf` | 13,35 : 1 | 4,5 : 1 | erfüllt |
| Zweittext auf Fläche | `--text2` | `--surf` | 7,11 : 1 | 4,5 : 1 | erfüllt |
| Zweittext auf Feld | `--text2` | `--surf2` | 6,46 : 1 | 4,5 : 1 | erfüllt |
| Dritttext (Beschriftungen) auf Fläche | `--text3` | `--surf` | 5,25 : 1 | 4,5 : 1 | erfüllt |
| Dritttext auf Feld | `--text3` | `--surf2` | 4,77 : 1 | 4,5 : 1 | erfüllt |
| Akzenttext auf Fläche | `--accent-text` | `--surf` | 9,60 : 1 | 4,5 : 1 | erfüllt |
| Akzenttext auf Akzentfläche | `--accent-text` | `--surf` auf `--accent-bg` | 7,81 : 1 | 4,5 : 1 | erfüllt |
| Hauptknopf | `--accent-on` | `--accent-flaeche` | 5,06 : 1 | 4,5 : 1 | erfüllt |
| „erfüllt“ | `--ok-text` | `--surf` auf `--ok-bg` | 9,18 : 1 | 4,5 : 1 | erfüllt |
| Fehler | `--fehler-text` | `--surf` auf `--fehler-bg` | 7,40 : 1 | 4,5 : 1 | erfüllt |
| Hinweis | `--hinweis-text` | `--surf` auf `--hinweis-bg` | 7,89 : 1 | 4,5 : 1 | erfüllt |
| Info | `--info-text` | `--surf` auf `--info-bg` | 7,28 : 1 | 4,5 : 1 | erfüllt |
| Fokusrahmen auf Hintergrund | `--accent` | `--bg` | 5,15 : 1 | 3 : 1 | erfüllt |
| Fokusrahmen auf Feld | `--accent` | `--surf2` | 4,19 : 1 | 3 : 1 | erfüllt |
| Ampel grün | `--ok` | `--surf` | 6,50 : 1 | 3 : 1 | erfüllt |
| Ampel rot | `--fehler` | `--surf` | 4,33 : 1 | 3 : 1 | erfüllt |
| Ampel gelb | `--hinweis` | `--surf` | 7,23 : 1 | 3 : 1 | erfüllt |

## Hell

| Paar | Vordergrund | Untergrund | Kontrast | Mindestens | |
|---|---|---|---:|---:|---|
| Text auf Hintergrund | `--text` | `--bg` | 15,69 : 1 | 4,5 : 1 | erfüllt |
| Text auf Fläche | `--text` | `--surf` | 17,88 : 1 | 4,5 : 1 | erfüllt |
| Zweittext auf Fläche | `--text2` | `--surf` | 9,76 : 1 | 4,5 : 1 | erfüllt |
| Zweittext auf Feld | `--text2` | `--surf2` | 8,79 : 1 | 4,5 : 1 | erfüllt |
| Dritttext (Beschriftungen) auf Fläche | `--text3` | `--surf` | 6,12 : 1 | 4,5 : 1 | erfüllt |
| Dritttext auf Feld | `--text3` | `--surf2` | 5,51 : 1 | 4,5 : 1 | erfüllt |
| Akzenttext auf Fläche | `--accent-text` | `--surf` | 6,69 : 1 | 4,5 : 1 | erfüllt |
| Akzenttext auf Akzentfläche | `--accent-text` | `--surf` auf `--accent-bg` | 5,90 : 1 | 4,5 : 1 | erfüllt |
| Hauptknopf | `--accent-on` | `--accent-flaeche` | 4,56 : 1 | 4,5 : 1 | erfüllt |
| „erfüllt“ | `--ok-text` | `--surf` auf `--ok-bg` | 5,19 : 1 | 4,5 : 1 | erfüllt |
| Fehler | `--fehler-text` | `--surf` auf `--fehler-bg` | 5,22 : 1 | 4,5 : 1 | erfüllt |
| Hinweis | `--hinweis-text` | `--surf` auf `--hinweis-bg` | 5,30 : 1 | 4,5 : 1 | erfüllt |
| Info | `--info-text` | `--surf` auf `--info-bg` | 5,04 : 1 | 4,5 : 1 | erfüllt |
| Fokusrahmen auf Hintergrund | `--accent` | `--bg` | 4,00 : 1 | 3 : 1 | erfüllt |
| Fokusrahmen auf Feld | `--accent` | `--surf2` | 4,11 : 1 | 3 : 1 | erfüllt |
| Ampel grün | `--ok` | `--surf` | 4,06 : 1 | 3 : 1 | erfüllt |
| Ampel rot | `--fehler` | `--surf` | 3,82 : 1 | 3 : 1 | erfüllt |
| Ampel gelb | `--hinweis` | `--surf` | 3,64 : 1 | 3 : 1 | erfüllt |

## Hoher Kontrast (Beamer)

| Paar | Vordergrund | Untergrund | Kontrast | Mindestens | |
|---|---|---|---:|---:|---|
| Text auf Hintergrund | `--text` | `--bg` | 21,00 : 1 | 4,5 : 1 | erfüllt |
| Text auf Fläche | `--text` | `--surf` | 19,80 : 1 | 4,5 : 1 | erfüllt |
| Zweittext auf Fläche | `--text2` | `--surf` | 16,76 : 1 | 4,5 : 1 | erfüllt |
| Zweittext auf Feld | `--text2` | `--surf2` | 15,32 : 1 | 4,5 : 1 | erfüllt |
| Dritttext (Beschriftungen) auf Fläche | `--text3` | `--surf` | 12,84 : 1 | 4,5 : 1 | erfüllt |
| Dritttext auf Feld | `--text3` | `--surf2` | 11,73 : 1 | 4,5 : 1 | erfüllt |
| Akzenttext auf Fläche | `--accent-text` | `--surf` | 13,80 : 1 | 4,5 : 1 | erfüllt |
| Akzenttext auf Akzentfläche | `--accent-text` | `--surf` auf `--accent-bg` | 9,58 : 1 | 4,5 : 1 | erfüllt |
| Hauptknopf | `--accent-on` | `--accent-flaeche` | 9,71 : 1 | 4,5 : 1 | erfüllt |
| „erfüllt“ | `--ok-text` | `--surf` auf `--ok-bg` | 11,53 : 1 | 4,5 : 1 | erfüllt |
| Fehler | `--fehler-text` | `--surf` auf `--fehler-bg` | 8,57 : 1 | 4,5 : 1 | erfüllt |
| Hinweis | `--hinweis-text` | `--surf` auf `--hinweis-bg` | 12,09 : 1 | 4,5 : 1 | erfüllt |
| Info | `--info-text` | `--surf` auf `--info-bg` | 10,64 : 1 | 4,5 : 1 | erfüllt |
| Fokusrahmen auf Hintergrund | `--accent` | `--bg` | 11,20 : 1 | 3 : 1 | erfüllt |
| Fokusrahmen auf Feld | `--accent` | `--surf2` | 9,66 : 1 | 3 : 1 | erfüllt |
| Ampel grün | `--ok` | `--surf` | 7,78 : 1 | 3 : 1 | erfüllt |
| Ampel rot | `--fehler` | `--surf` | 5,18 : 1 | 3 : 1 | erfüllt |
| Ampel gelb | `--hinweis` | `--surf` | 12,93 : 1 | 3 : 1 | erfüllt |

## Farbenblind (Okabe-Ito)

| Paar | Vordergrund | Untergrund | Kontrast | Mindestens | |
|---|---|---|---:|---:|---|
| Text auf Hintergrund | `--text` | `--bg` | 14,90 : 1 | 4,5 : 1 | erfüllt |
| Text auf Fläche | `--text` | `--surf` | 13,35 : 1 | 4,5 : 1 | erfüllt |
| Zweittext auf Fläche | `--text2` | `--surf` | 7,11 : 1 | 4,5 : 1 | erfüllt |
| Zweittext auf Feld | `--text2` | `--surf2` | 6,46 : 1 | 4,5 : 1 | erfüllt |
| Dritttext (Beschriftungen) auf Fläche | `--text3` | `--surf` | 5,25 : 1 | 4,5 : 1 | erfüllt |
| Dritttext auf Feld | `--text3` | `--surf2` | 4,77 : 1 | 4,5 : 1 | erfüllt |
| Akzenttext auf Fläche | `--accent-text` | `--surf` | 8,88 : 1 | 4,5 : 1 | erfüllt |
| Akzenttext auf Akzentfläche | `--accent-text` | `--surf` auf `--accent-bg` | 6,94 : 1 | 4,5 : 1 | erfüllt |
| Hauptknopf | `--accent-on` | `--accent-flaeche` | 5,19 : 1 | 4,5 : 1 | erfüllt |
| „erfüllt“ | `--ok-text` | `--surf` auf `--ok-bg` | 7,30 : 1 | 4,5 : 1 | erfüllt |
| Fehler | `--fehler-text` | `--surf` auf `--fehler-bg` | 7,12 : 1 | 4,5 : 1 | erfüllt |
| Hinweis | `--hinweis-text` | `--surf` auf `--hinweis-bg` | 9,75 : 1 | 4,5 : 1 | erfüllt |
| Info | `--info-text` | `--surf` auf `--info-bg` | 8,09 : 1 | 4,5 : 1 | erfüllt |
| Fokusrahmen auf Hintergrund | `--accent` | `--bg` | 5,32 : 1 | 3 : 1 | erfüllt |
| Fokusrahmen auf Feld | `--accent` | `--surf2` | 4,33 : 1 | 3 : 1 | erfüllt |
| Ampel grün | `--ok` | `--surf` | 5,53 : 1 | 3 : 1 | erfüllt |
| Ampel rot | `--fehler` | `--surf` | 4,92 : 1 | 3 : 1 | erfüllt |
| Ampel gelb | `--hinweis` | `--surf` | 12,51 : 1 | 3 : 1 | erfüllt |
