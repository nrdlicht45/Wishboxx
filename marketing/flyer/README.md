# Flyer für Spielwarenläden

**Noch nicht drucken**, solange wishboxx.de nicht gekauft ist, die App nicht online ist und das Impressum ein Platzhalter ist.

| Datei | Format |
|---|---|
| `druck/wishboxx-flyer-a6.pdf` | A6 hoch, 2 Seiten (vorne/hinten), zum Mitnehmen |
| `druck/wishboxx-aufsteller-a5.pdf` | A5 hoch, 1 Seite, für einen Aufsteller aus Acryl |
| `druck/wishboxx-mini-7x7.pdf` | 7 × 7 cm, 2 Seiten, zum Einlegen in Geburtstagskisten (nur mit Erlaubnis des Ladens), eigener QR-Link `?q=kiste` |

Alle mit 3 mm Beschnitt rundum, Druckfarben (CMYK), eingebetteten Schriften, ohne Schnittmarken.
Auf Papier wirken Blau und Violett etwas ruhiger als am Bildschirm.

## Text, Domain oder Impressum ändern

1. `texte.json` ändern. `qrLink` ist das Ziel des QR-Codes, `domain` der gedruckte Text, `impressum` die Pflichtzeile.
2. Neu bauen:
   ```bash
   cd marketing/flyer
   npm install
   npm run build
   ```

Der Bau bricht ab, wenn der QR-Code nicht genau zu `qrLink` führt oder Schriften, Farben oder Format nicht stimmen.
Ob ein längerer Text noch passt, prüft er nicht: PDFs danach ansehen.

Voraussetzungen: Node.js, Playwright mit Chromium (`npm install --no-save playwright && npx playwright install chromium`) und
die Poppler-Werkzeuge (`pdfinfo`, `pdffonts`, `pdftoppm`).

Schriften: Outfit und Comfortaa (SIL Open Font License, siehe `fonts/`). `boxx-rund-700.woff2` ist Comfortaa in fester
Stärke; der andere Name ist nötig, weil die Lizenz den Originalnamen für veränderte Dateien nicht erlaubt.
