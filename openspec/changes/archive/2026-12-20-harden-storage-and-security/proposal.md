# Change: harden-storage-and-security

## Why
Review van v2.2 (20 dec) op performance, veiligheid (OWASP) en gebruiksgemak:
1. Ongedaan maken bewaart tot 300 volledige kopieën van de spelstaat, en bij elke beurt gaat alles opnieuw naar localStorage. Gesimuleerd (x01, 2 spelers): na 60 beurten ~75 KB per opslag, na 150 ~400 KB, na 300 ~1,5 MB. Een lange sets-wedstrijd loopt zo tegen de Safari-limiet (~5 MB): "Opslaan mislukt" en haperen.
2. Importeren controleert alleen of er lijsten in staan. Een aangepast bestand kan via speler-id's of getallen HTML/JS in de pagina krijgen (OWASP A03 injectie), en kapotte data laat de app bij elke start crashen (A08 integriteit).
3. Geen Content-Security-Policy (A05 configuratie): als er toch iets in de pagina belandt, mag het alles.
4. Service worker haalt bij een update bestanden uit de HTTP-cache van de browser (GitHub Pages: 10 min). Een update kan zo de oude bestanden onder het nieuwe versienummer vastzetten.

## What Changes
- Ongedaan maken bewaart de beginstand van het potje plus de lijst invoeracties. Terugdraaien = alles opnieuw afspelen behalve de laatste actie. Opslag groeit lineair (~enkele KB per potje), geen grens van 300 stappen meer.
- Import valideert elk veld (types, getallen, bekende spelvormen, id-formaat) en weigert of schoont de rest. Alle waarden uit opgeslagen data worden in de HTML ge-escaped of als getal geforceerd, ook id's en getallen.
- Bij het opstarten: is de opgeslagen data onleesbaar of ongeldig, dan start de app toch (met een melding) in plaats van te crashen; de ruwe data blijft bewaard zodat er niets verloren gaat.
- Meta-CSP in index.html (`default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'none'`). Het inline script voor de service worker verhuist naar app.js.
- Service worker haalt bij installeren altijd vers op (`cache: 'reload'`).

### Optioneel (Thijs kiest; standaard niet gedaan)
- A. Vangnet bij importeren: de huidige gegevens worden eerst bewaard, met knop "Vorige gegevens terugzetten" in Instellingen.
- B. Verwijderde speler herstellen via Spelers-scherm ("Verwijderde spelers" → Herstellen).
- C. Melding "Nieuwe versie klaar · herstart" als er een update is gedownload (niet tijdens een lopend potje).
- D. Dialogen sluiten met Esc / terug-gebaar (behalve het eindscherm).

## Impact
- Specs: players-and-turns (Ongedaan maken), stats-history (Back-up), offline-pwa (Updates, nieuwe eis Beveiliging)
- Code: app.js (undo, opslag, import, escapen, SW-registratie), index.html (CSP, inline script weg), sw.js; VERSION/CACHE ophogen
- Migratie: een lopend potje van v2.2 blijft speelbaar, maar de undo-geschiedenis van dát potje vervalt eenmalig.
- Niet zichtbaar veranderd: spelregels, schermen, stijl.
