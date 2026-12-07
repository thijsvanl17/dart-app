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
De app SHALL per dart invoeren: mis, enkel, dubbel of triple op het huidige doel. Op 20 t/m 15 MUST enkel 1, dubbel 2 en triple 3 punten geven. Op bull MUST bull (25) 2 punten en bullseye (50) 3 punten geven. Een dart in een ander vak MUST als mis tellen (0 punten).

#### Scenario: Triple 20
- **WHEN** het doel 20 is en de speler triple invoert
- **THEN** krijgt de speler 3 punten

#### Scenario: Bullseye
- **WHEN** het doel bull is en de speler bullseye invoert
- **THEN** krijgt de speler 3 punten

#### Scenario: Ander vak
- **WHEN** het doel 17 is en de dart in de 2 landt
- **THEN** voert de gebruiker mis in en telt de dart 0 punten

### Requirement: Einde en winnaar
Na de bull-ronde SHALL het potje eindigen. Bij 2 spelers MUST de hoogste totaalscore winnen; bij gelijke stand is het gelijkspel. De maximale score is 63.

#### Scenario: Einde solo-potje
- **WHEN** een solo-speler zijn 3 darts op bull heeft gegooid
- **THEN** toont de app de totaalscore en of dit een nieuw record is

### Requirement: Statistieken 20–15
De app SHALL per potje totaal, punten per ronde, aantal enkel/dubbel/triple per doel en raak-percentage (darts met meer dan 0 punten / 21) opslaan.

#### Scenario: Overzicht
- **WHEN** het potje klaar is
- **THEN** ziet de gebruiker per doel zijn punten en hoeveel enkel/dubbel/triple hij gooide

### Requirement: Snelknop 3× mis
De app SHALL een knop "3× mis" hebben die in één tik de resterende darts van de beurt als mis invoert.

#### Scenario: Hele beurt mis
- **WHEN** een speler aan het begin van zijn beurt op "3× mis" tikt
- **THEN** telt de beurt als 3 darts met 0 resultaat en is de volgende aan de beurt
