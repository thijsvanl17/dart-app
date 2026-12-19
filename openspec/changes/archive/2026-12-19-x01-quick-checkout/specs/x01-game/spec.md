## ADDED Requirements
### Requirement: Snelknop uitgooien
De finish-suggestie-balk SHALL tegelijk een knop "Uit" zijn. Een tik op de balk MUST de rest als beurt invoeren en daarna vragen met hoeveel darts (1–3) is uitgegooid. Is de rest niet uit te gooien, dan is er geen balk en dus geen knop.

#### Scenario: Uitgooien op 16
- **WHEN** de speler op 16 staat en op de finish-balk (D8 · Uit) tikt
- **THEN** vraagt de app met hoeveel darts (1, 2 of 3) en wint de speler daarna de leg

#### Scenario: Niet uit te gooien
- **WHEN** de speler op 159 staat
- **THEN** is er geen finish-balk en geen uitgooi-knop

#### Scenario: Minimaal aantal darts
- **WHEN** de speler op 100 staat en op de finish-balk tikt
- **THEN** kan hij alleen 2 of 3 darts kiezen
