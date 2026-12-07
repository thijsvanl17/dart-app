# Dart scorebord

Offline dart score-app (PWA) voor iPhone. Spelvormen: x01 (121/201/301/501, double of single out), 20 t/m 15 + bull en 1 t/m 20 (beide invoer per beurt). Stijl: tv-scorebord, lettertypes lokaal in fonts/.
Geen server, geen account: alle data staat in de browser van het toestel (localStorage).

## Bestanden
- `index.html`, `styles.css`, `app.js`: schermen
- `logic.js`: spelregels (pure functies)
- `sw.js`, `manifest.webmanifest`, `icons/`: offline en installeren
- `tests/logic.test.js`: tests, draaien met `node --test tests/logic.test.js`

## Publiceren op GitHub Pages
1. Maak een publieke repo en zet de inhoud van deze map in de root.
2. Settings → Pages → Source: *Deploy from a branch*, branch `main`, map `/ (root)`.
3. Na ±1 minuut staat de app op `https://<gebruikersnaam>.github.io/<repo>/`.

## Op de iPhone zetten
Open de link in Safari → Deel-knop → **Zet op beginscherm**. Speel daarna altijd vanuit het icoon:
Safari en de geïnstalleerde app bewaren hun gegevens apart.

## Nieuwe versie uitbrengen
Verhoog `CACHE` in `sw.js` (en `VERSION` in `app.js`). De iPhone haalt de update op de achtergrond op
en gebruikt hem bij de volgende start. Data blijft bewaard.

## Back-up
Instellingen → Exporteren (deelmenu: Bestanden/AirDrop). Importeren vervangt alle gegevens.
