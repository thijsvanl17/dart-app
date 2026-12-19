# Change: x01-quick-checkout

## Why
Bij uitgooien moet je nu de rest (bv. 16) zelf intypen. Dat is onnodig: de app weet de rest al.

## What Changes
- Op het x01-scherm komt een groene knop **Uit · <rest>** rechts in de invoerbalk, alleen zichtbaar als de rest van de speler aan de beurt met 3 darts uit te gooien is (zelfde regel als de finish-suggestie).
- Tik = rest invoeren als beurt. Daarna komt de bestaande vraag "Met hoeveel darts?" (1–3, onmogelijke aantallen verborgen), zodat stats en records (minste darts) kloppen.
- Typen van de rest blijft gewoon werken.

## Impact
- Spec: x01-game (Toetsenblok en snelkeuze)
- Code: app.js (x01Html), styles.css; VERSION/CACHE ophogen.
