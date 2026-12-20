# Spelers en beurten Specification

## Purpose
Zie change add-dart-score-pwa (gearchiveerd 2026-12-07).

## Requirements

### Requirement: Spelersprofielen
De app SHALL vaste spelersprofielen hebben die de gebruiker kan aanmaken, hernoemen en verwijderen. Statistieken en records MUST per profiel worden bijgehouden, niet per getypte naam.

#### Scenario: Profiel hernoemen
- **WHEN** de gebruiker profiel "Thijs" hernoemt naar "Thijs W"
- **THEN** blijven alle eerdere potjes en records bij dat profiel horen

#### Scenario: Profiel verwijderen
- **WHEN** de gebruiker een profiel verwijdert en bevestigt
- **THEN** verdwijnt het uit de keuzelijst; eerdere potjes tonen nog de naam

### Requirement: Spelers kiezen
De app SHALL per potje 1 of 2 profielen laten kiezen; de laatst gekozen profielen en instellingen staan klaar bij het volgende potje.

#### Scenario: Solo spelen
- **WHEN** de gebruiker 1 speler kiest en een spel start
- **THEN** speelt alleen die speler alle beurten en worden zijn statistieken opgeslagen

#### Scenario: Twee spelers
- **WHEN** de gebruiker 2 spelers kiest
- **THEN** wisselen de beurten na elke beurt van 3 darts af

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

### Requirement: Potje hervatten
De app SHALL een lopend potje bewaren zodat het na sluiten of herladen verder kan.

#### Scenario: App per ongeluk gesloten
- **WHEN** de gebruiker de app opnieuw opent tijdens een potje
- **THEN** staat het potje op dezelfde stand

### Requirement: Potje stoppen
De app SHALL een lopend potje kunnen stoppen na bevestiging. Een gestopt potje MUST niet in geschiedenis en records komen.

#### Scenario: Stoppen halverwege
- **WHEN** de gebruiker Stoppen kiest en bevestigt
- **THEN** keert de app terug naar het startscherm en wordt het potje weggegooid

### Requirement: Kiezen wie begint
Bij 2 spelers SHALL de gebruiker vóór de start kiezen welke speler begint. Dit geldt voor alle spelvormen.

#### Scenario: Speler 2 begint
- **WHEN** de gebruiker speler 2 als beginner kiest en start
- **THEN** gooit speler 2 de eerste beurt

### Requirement: Feedback bij momenten
De app SHALL bij bust, 180 en een gewonnen leg of potje een duidelijke visuele flash tonen (bust rood, 180 en winst groen), en optioneel een kort geluid afspelen. Flash en geluid MUST elk aan en uit te zetten zijn; geluid staat standaard uit. Trillen valt buiten v1 omdat iPhone het niet ondersteunt.

#### Scenario: 180 met geluid aan
- **WHEN** een speler 180 invoert en geluid staat aan
- **THEN** licht het scherm kort groen op en klinkt een kort geluid

#### Scenario: Geluid uit
- **WHEN** geluid uit staat en een speler bust gooit
- **THEN** licht het scherm alleen kort rood op

### Requirement: Scherm aan
Tijdens een lopend potje SHALL de app voorkomen dat het scherm uitgaat, waar het toestel dat ondersteunt.

#### Scenario: Pauze tussen beurten
- **WHEN** er een minuut niets wordt ingevoerd tijdens een potje
- **THEN** blijft het scherm aan
