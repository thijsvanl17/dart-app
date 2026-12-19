# Change: x01-quick-checkout

## Why
Bij uitgooien moet je nu de rest (bv. 16) zelf intypen. Dat is onnodig: de app weet de rest al.

## What Changes
- De groene finish-balk onder de score (bv. "FINISH D8") wordt een knop met rechts "Uit ✓". Hij staat er alleen als de rest met 3 darts uit te gooien is (gekozen door Thijs, 19 dec).
- Tik = rest invoeren als beurt. Daarna komt de bestaande vraag "Met hoeveel darts?" (1–3, onmogelijke aantallen verborgen), zodat stats en records (minste darts) kloppen.
- Typen van de rest blijft gewoon werken.

## Impact
- Spec: x01-game (Toetsenblok en snelkeuze)
- Code: app.js (x01Html), styles.css (.finish); VERSION/CACHE ophogen.
