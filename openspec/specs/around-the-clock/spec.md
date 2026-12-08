# 1 t/m 20 (rond de klok) Specification

## Purpose
Zie change add-dart-score-pwa (gearchiveerd 2026-12-07).

## Requirements
### Requirement: 1 t/m 20 in volgorde
De app SHALL per speler bijhouden welk getal hij moet raken, beginnend bij 1 en eindigend bij 20 (geen bull). Na elke beurt van 3 darts tikt de gebruiker in één keer aan op welk getal hij nu staat. De app MUST alleen haalbare getallen tonen (huidig doel tot en met huidig doel + 9), plus "Niets geraakt" en "Klaar".

#### Scenario: Beurt invoeren
- **WHEN** de speler op 5 staat en deze beurt 5, dubbel 6 en mis gooit
- **THEN** tikt hij 8 en is de volgende speler aan de beurt

#### Scenario: Klaar
- **WHEN** de speler de 20 raakt of eroverheen springt
- **THEN** tikt hij "Klaar" en stopt de invoer voor die speler

### Requirement: Beurten tellen
De app SHALL beurten en pijlen tellen. Zodra een speler "Klaar" tikt, MUST het potje direct eindigen en wint die speler. Bij "Klaar" MUST de app vragen met welke pijl van de beurt (1, 2 of 3) de speler klaar was. Pijlen totaal = (beurten − 1) × 3 + die pijl.

#### Scenario: Solo klaar
- **WHEN** de speler in zijn 9e beurt met de 2e pijl klaar is
- **THEN** is het resultaat 9 beurten en 26 pijlen

#### Scenario: Twee spelers
- **WHEN** speler 1 in zijn 7e beurt "Klaar" tikt en speler 2 nog op 15 staat
- **THEN** eindigt het potje direct en wint speler 1

### Requirement: Statistieken 1–20
De app SHALL per potje beurten, pijlen en per getal hoe vaak een beurt daar eindigde zonder vooruitgang opslaan. Het record MUST minste pijlen zijn; oude potjes zonder pijlen tellen als beurten × 3.

#### Scenario: Record
- **WHEN** een speler klaar is in 26 pijlen en zijn record was 30
- **THEN** meldt de app "Nieuw record: 26 pijlen"
