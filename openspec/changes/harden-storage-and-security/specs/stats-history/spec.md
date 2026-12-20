## MODIFIED Requirements
### Requirement: Back-up
De app SHALL alle data als JSON kunnen exporteren via het iOS-deelmenu (bijv. naar Bestanden of AirDrop) of kopiëren, en importeren uit een bestand of geplakte tekst. De app MUST niet zelf aan een back-up herinneren. Bij importeren MUST elk veld worden gecontroleerd; ongeldige potjes of spelers worden overgeslagen en geteld in de melding, en tekst uit het bestand MUST nooit als HTML of code worden uitgevoerd.

#### Scenario: Nieuwe telefoon
- **WHEN** de gebruiker een export importeert op een ander toestel
- **THEN** zijn alle potjes en records daar zichtbaar

#### Scenario: Gemanipuleerd bestand
- **WHEN** een import een speler-id of score met HTML of script bevat
- **THEN** wordt dat veld geweigerd of als platte tekst getoond, en voert de app niets uit

#### Scenario: Kapotte opgeslagen data
- **WHEN** de opgeslagen data bij het opstarten onleesbaar is
- **THEN** start de app met een melding in plaats van te crashen, en blijft de oude data apart bewaard
