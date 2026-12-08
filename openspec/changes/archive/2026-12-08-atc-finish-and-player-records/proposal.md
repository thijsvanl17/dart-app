# Proposal: atc-finish-and-player-records

## Why
Na gebruik van v2 (8 dec 2026) wil Thijs dat 1 t/m 20 stopt zodra iemand de 20 haalt, dat records op het aantal pijlen tellen in plaats van alleen beurten, en dat hij records per speler kan zien.

## What Changes
- **1 t/m 20**: het potje eindigt zodra een speler klaar is (de 20 gehaald of eroverheen). **BREAKING** t.o.v. v2, waar iedereen doorgooide
- **1 t/m 20**: bij "Klaar" kiest de speler met welke pijl (1, 2 of 3) hij klaar was. Resultaat = pijlen totaal ((beurten − 1) × 3 + die pijl). Record = minste pijlen
- **Records per speler**: een overzicht met per speler al zijn records van alle spellen op één scherm
- De change redesign-input-and-ui wordt eerst gearchiveerd (v2 is in gebruik)

## Capabilities
### Modified Capabilities
- `around-the-clock`: einde potje, finishpijl, record in pijlen
- `stats-history`: recordsoverzicht per speler

## Impact
- logic.js (1 t/m 20, records), app.js (finishkeuze, stats-scherm), tests
- Oude 1 t/m 20-potjes hebben geen pijlen: die tellen als beurten × 3
- Daarna opnieuw publiceren op GitHub Pages (nieuwe versie wordt bij volgende start geladen)
