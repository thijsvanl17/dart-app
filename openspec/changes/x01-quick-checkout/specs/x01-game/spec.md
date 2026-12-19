## ADDED Requirements
### Requirement: Snelknop uitgooien
Het x01-scherm SHALL een knop "Uit · <rest>" tonen zodra de rest van de speler aan de beurt met 3 darts uit te gooien is (double-out of single-out volgens het potje). Een tik MUST de rest als beurt invoeren en daarna vragen met hoeveel darts (1–3) is uitgegooid. Is de rest niet uit te gooien, dan MUST de knop ontbreken.

#### Scenario: Uitgooien op 16
- **WHEN** de speler op 16 staat en op "Uit · 16" tikt
- **THEN** vraagt de app met hoeveel darts (1, 2 of 3) en wint de speler daarna de leg

#### Scenario: Niet uit te gooien
- **WHEN** de speler op 159 staat
- **THEN** is er geen uitgooi-knop

#### Scenario: Minimaal aantal darts
- **WHEN** de speler op 100 staat en op "Uit · 100" tikt
- **THEN** kan hij alleen 2 of 3 darts kiezen
