## MODIFIED Requirements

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
