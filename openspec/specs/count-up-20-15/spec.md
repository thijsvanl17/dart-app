# 20 t/m 15 + bull Specification

## Purpose
Zie change add-dart-score-pwa (gearchiveerd 2026-12-07).

## Requirements
### Requirement: Volgorde 20 t/m 15 en bull
Het spel SHALL bestaan uit 7 rondes in vaste volgorde: 20, 19, 18, 17, 16, 15, bull. Per ronde gooit elke speler 3 darts op alleen dat doel. Een potje heeft dus 21 darts per speler.

#### Scenario: Volgende ronde
- **WHEN** alle spelers hun 3 darts op de 20 hebben gegooid
- **THEN** is het doel voor iedereen 19

#### Scenario: Twee spelers
- **WHEN** speler 1 zijn 3 darts op de 18 heeft gegooid
- **THEN** gooit speler 2 zijn 3 darts op de 18 voordat het doel 17 wordt

### Requirement: Punten per dart
De app SHALL per beurt het puntentotaal van de 3 darts op het huidige doel invoeren met één tik op 0 t/m 9. Op 20 t/m 15 telt enkel 1, dubbel 2 en triple 3 punten. Op bull telt bull (25) 2 en bullseye (50) 3 punten; een totaal van 1 MUST daar niet kiesbaar zijn. Na de tik MUST de volgende speler of ronde volgen.

#### Scenario: Beurt op 20
- **WHEN** het doel 20 is en de speler triple, enkel en mis gooit
- **THEN** tikt hij 4 en gaat het spel naar de volgende speler of ronde

#### Scenario: Bull
- **WHEN** het doel bull is
- **THEN** is de knop 1 uitgeschakeld en zijn 0 en 2 t/m 9 te kiezen

### Requirement: Einde en winnaar
Na de bull-ronde SHALL het potje eindigen. Bij 2 spelers MUST de hoogste totaalscore winnen; bij gelijke stand is het gelijkspel. De maximale score is 63.

#### Scenario: Einde solo-potje
- **WHEN** een solo-speler zijn 3 darts op bull heeft gegooid
- **THEN** toont de app de totaalscore en of dit een nieuw record is

### Requirement: Statistieken 20–15
De app SHALL per potje totaal, punten per doel en gemiddelde per beurt opslaan.

#### Scenario: Overzicht
- **WHEN** het potje klaar is
- **THEN** ziet de gebruiker zijn punten per doel (20 t/m 15, bull)

### Requirement: Doel altijd zichtbaar
Het spelscherm SHALL het huidige doel groot tonen, met daaronder een voortgangsbalk van alle 7 doelen (20, 19, 18, 17, 16, 15, Bull) waarin gespeelde, huidige en komende doelen te onderscheiden zijn.

#### Scenario: Na de 20
- **WHEN** alle spelers hun beurt op de 20 hebben gegooid
- **THEN** toont de app 19 als doel en is 20 in de voortgangsbalk als gespeeld gemarkeerd
