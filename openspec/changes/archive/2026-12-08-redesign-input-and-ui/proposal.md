# Proposal: redesign-input-and-ui

## Why
Na de eerste test van v1 (7 dec 2026) vindt Thijs per pijl invullen bij 20 t/m 15 en 1 t/m 20 omslachtig, de UI niet goed genoeg en te "standaard AI". Bij x01 lijken het toetsenblok en de snelkeuze-scores te veel op elkaar, en de knop "Rest invoeren" is niet duidelijk.

## What Changes
- **20 t/m 15 + bull**: invoer per beurt in plaats van per pijl: één tik op de punten van die beurt (0–9). **BREAKING** voor de opgeslagen statistieken per enkel/dubbel/triple; die vervallen
- **1 t/m 20**: invoer per beurt: één tik op het getal waar je na de beurt op staat, of "Klaar". De app telt de beurten
- **x01**: toetsenblok en snelkeuze krijgen een duidelijk verschillende vorm en plek. "Rest invoeren" vervalt
- **Nieuwe visuele stijl** volgens UX-richtlijnen: alle bediening in de duimzone, één duidelijke hoofdactie per scherm, eigen karakter in plaats van de standaard kaartjes-look
- Vóór het bouwen een klikbaar ontwerp (mockup) om goed te keuren

## Capabilities
### New Capabilities
- `ui-design`: visuele stijl, layout en bediening op de telefoon

### Modified Capabilities
- `count-up-20-15`: invoer per beurt, statistieken aangepast
- `around-the-clock`: invoer per beurt
- `x01-game`: toetsenblok, snelkeuze, rest-invoer

## Impact
- app.js, styles.css en logic.js worden herschreven. Opgeslagen potjes van v1 blijven leesbaar
- Nog niet gepubliceerd, dus er zijn geen gebruikers om te migreren
