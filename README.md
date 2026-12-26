# X Bookmarks Exporter (for AI)

Eine schlanke Browser-Erweiterung (Manifest V3) für Morphe / Chromium-Browser, mit der du deine Lesezeichen auf **X (Twitter)** automatisch sammeln und als **KI-optimierten Prompt** (Markdown oder JSON) kopieren oder herunterladen kannst.

## Features
- **Auto-Scroll & Sammeln**: Scrollt automatisch durch deine X-Lesezeichen (`x.com/i/bookmarks`) und sammelt alle Tweets inkl. Autor, Datum, Text, Tweet-Link und externen Links (ohne Duplikate).
- **Ein-Klick-Kopie für KI**: Kopiert alle gesammelten Lesezeichen mit einem fertigen Analyse-Prompt in die Zwischenablage – direkt bereit für ChatGPT, Claude, Gemini usw.
- **Export**: Download als `.md` (Markdown) oder `.json`.

## Lokal in Morphe / Chrome installieren
1. Klone dieses Repository auf deinen Rechner:
   ```bash
   git clone https://github.com/littlebignerd/morphe-twitter-extension.git
   ```
2. Öffne in Morphe (oder Chrome/Brave/Edge) die Erweiterungsseite: `chrome://extensions`
3. Aktiviere oben rechts den **Entwicklermodus** (Developer Mode).
4. Klicke auf **Entpackte Erweiterung laden** (Load unpacked) und wähle den Ordner `morphe-twitter-extension` aus.
5. Öffne `https://x.com/i/bookmarks`, klicke auf das Erweiterungs-Icon und starte **Auto-Scroll & Sammeln**.
