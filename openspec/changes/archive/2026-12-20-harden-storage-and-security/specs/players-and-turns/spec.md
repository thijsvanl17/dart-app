## MODIFIED Requirements
### Requirement: Ongedaan maken
De app SHALL invoer stap voor stap ongedaan kunnen maken (onbeperkt vaak achter elkaar, tot het begin van het potje), ook als de laatste invoer een leg of potje beëindigde. Wordt een afgerond potje heropend, dan MUST het uit de geschiedenis en records worden gehaald tot het opnieuw is afgerond. De opgeslagen data van een lopend potje MUST lineair groeien met het aantal beurten (niet met kopieën van de hele stand per beurt).

#### Scenario: Verkeerde score
- **WHEN** de gebruiker op Ongedaan maken tikt
- **THEN** wordt de vorige stand exact hersteld, inclusief beurt en speler

#### Scenario: Winnende beurt terugdraaien
- **WHEN** de gebruiker op het eindscherm op Ongedaan maken tikt
- **THEN** gaat het potje verder vóór de laatste invoer en telt het niet meer mee in de geschiedenis

#### Scenario: Lange wedstrijd
- **WHEN** twee spelers een x01-wedstrijd van meer dan 800 beurten spelen
- **THEN** blijft de opgeslagen data onder 50 KB en lukt opslaan na elke beurt
