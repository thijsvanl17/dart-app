# x01 Specification

## Purpose
Zie change add-dart-score-pwa (gearchiveerd 2026-12-07).

## Requirements
### Requirement: x01 aftellen
De app SHALL x01-spellen ondersteunen met startscore 121, 201, 301 of 501. De gebruiker voert per beurt het totaal van 3 darts in (0–180), dat van de resterende punten wordt afgetrokken. Invoer per dart valt buiten v1.

#### Scenario: Geldige beurt
- **WHEN** speler op 501 staat en 100 invoert
- **THEN** staat de speler op 401 en is de andere speler aan de beurt

#### Scenario: Onmogelijke score
- **WHEN** de gebruiker 179 of meer dan 180 invoert
- **THEN** weigert de app de invoer met een melding

### Requirement: Uitgooien en bust
De app SHALL double-out of single-out ondersteunen. Bij double-out MUST een beurt die onder 0 of op 1 eindigt als bust gelden (0 punten).

#### Scenario: Bust
- **WHEN** speler op 32 staat en 40 invoert
- **THEN** blijft de speler op 32 en telt de beurt als 3 darts met 0 punten

#### Scenario: Uitgooien
- **WHEN** speler de resterende punten precies uitgooit
- **THEN** vraagt de app met hoeveel darts (1–3) en wint de speler de leg

### Requirement: Finish-suggestie
De app SHALL voor de speler die aan de beurt is de beste finish-route tonen zodra zijn rest met 3 darts uit te gooien is (rekening houdend met double-out of single-out). De beste route MUST zo min mogelijk darts gebruiken en daarna gangbare doubles voorkeur geven (D20, D16, D8, ...). Is er geen route, dan toont de app geen suggestie.

#### Scenario: 170
- **WHEN** de speler op 170 staat
- **THEN** toont de app T20 · T20 · Bull

#### Scenario: Twee darts genoeg
- **WHEN** de speler op 100 staat
- **THEN** toont de app T20 · D20

#### Scenario: Niet uit te gooien
- **WHEN** de speler op 159 staat
- **THEN** toont de app geen finish-route

#### Scenario: Na een beurt
- **WHEN** een speler van 141 naar 40 gaat
- **THEN** toont de app bij zijn volgende beurt D20

### Requirement: Legs en sets
De app SHALL "first to X legs" en optioneel "first to Y sets" ondersteunen. De beginner MUST per leg wisselen, over sets heen doorlopend. 

#### Scenario: Wedstrijd gewonnen
- **WHEN** een speler het vereiste aantal legs/sets haalt
- **THEN** toont de app de winnaar en slaat het potje op in de geschiedenis

### Requirement: x01-statistieken
De app SHALL per speler 3-dart gemiddelde, first-9 gemiddelde, hoogste beurt, aantal 100+/140+/180, hoogste finish en minste darts per leg bijhouden.

#### Scenario: Gemiddelde
- **WHEN** een speler 300 punten in 9 darts gooide
- **THEN** is het 3-dart gemiddelde 100,0

### Requirement: x01 solo
Met 1 speler SHALL de gebruiker een aantal legs spelen op 121, 201, 301 of 501. Het record per startscore MUST het minste aantal darts voor een leg zijn, en het 3-dart gemiddelde MUST per leg en per potje zichtbaar zijn.

#### Scenario: Nieuw record
- **WHEN** de speler 501 uitgooit in 15 darts en zijn record was 18
- **THEN** meldt de app "Nieuw record: 15 darts" en staat 15 bij zijn records voor 501

#### Scenario: Gemiddelde inzien
- **WHEN** de speler het stats-scherm opent
- **THEN** ziet hij per startscore zijn gemiddelde per potje in een grafiek

### Requirement: Toetsenblok en snelkeuze
Het x01-scherm SHALL een cijfertoetsenblok onderin het scherm (duimzone) hebben, en daarboven een aparte groep ronde snelkeuze-knoppen (26, 41, 45, 60, 81, 85, 100, 140, 180 en 0 · mis) in twee rijen van vijf, allemaal zichtbaar zonder scrollen, in een duidelijk andere vorm dan de vierkante cijfertoetsen. Een tik op een snelkeuze-score MUST de beurt direct invoeren. OK MUST de enige gevulde (opvallende) knop van het toetsenblok zijn.

#### Scenario: Snelkeuze
- **WHEN** de speler op de snelkeuze 100 tikt
- **THEN** wordt 100 ingevoerd zonder op OK te hoeven drukken

#### Scenario: Onderscheid
- **WHEN** de gebruiker het scherm bekijkt
- **THEN** zijn snelkeuze en toetsenblok in één oogopslag als twee aparte groepen te herkennen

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
