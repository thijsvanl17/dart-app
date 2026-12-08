# Statistieken en geschiedenis Specification

## Purpose
Zie change add-dart-score-pwa (gearchiveerd 2026-12-07).

## Requirements
### Requirement: Geschiedenis
De app SHALL elk afgerond potje opslaan met datum, spelvorm, spelers en resultaat, en een lijst van eerdere potjes tonen.

#### Scenario: Potje terugzien
- **WHEN** de gebruiker een potje in de geschiedenis opent
- **THEN** ziet hij de eindstand en statistieken van dat potje

### Requirement: High scores en records
De app SHALL per profiel en spelvorm records tonen: x01 per startscore minste darts per leg en beste gemiddelde, plus hoogste finish en aantal 180's; 20–15 hoogste totaal; 1–20 minste beurten en darts.

#### Scenario: Nieuw record
- **WHEN** een potje een record verbetert
- **THEN** meldt de app "Nieuw record" bij de eindstand

### Requirement: Voortgang
De app SHALL per spelvorm (en bij x01 per startscore) een grafiek tonen van de kernscore van de laatste 20 potjes. Filteren op week of maand valt buiten v1.

#### Scenario: Gemiddelde over tijd
- **WHEN** de gebruiker x01-statistieken opent
- **THEN** ziet hij een lijn van zijn 3-dart gemiddelde per potje

### Requirement: Back-up
De app SHALL alle data als JSON kunnen exporteren via het iOS-deelmenu (bijv. naar Bestanden of AirDrop) of kopiëren, en importeren uit een bestand of geplakte tekst. De app MUST niet zelf aan een back-up herinneren.

#### Scenario: Nieuwe telefoon
- **WHEN** de gebruiker een export importeert op een ander toestel
- **THEN** zijn alle potjes en records daar zichtbaar

### Requirement: Recordsoverzicht per speler
Het Stats-scherm SHALL bovenaan een overzicht "Records" hebben met per speler één blok met al zijn records: x01 per startscore (minste darts per leg, beste gemiddelde), hoogste finish, aantal 180's, 20 t/m 15 hoogste score, 1 t/m 20 minste pijlen, en het aantal gespeelde potjes. Records die nog niet bestaan tonen "–". Tikken op een speler MUST naar zijn uitgebreide stats (grafieken en geschiedenis) gaan.

#### Scenario: Twee spelers vergelijken
- **WHEN** de gebruiker Stats opent en er zijn 2 spelers met potjes
- **THEN** ziet hij beide spelers met hun records onder elkaar, zonder eerst een speler te kiezen

#### Scenario: Doorklikken
- **WHEN** de gebruiker op een speler tikt
- **THEN** ziet hij de grafieken en geschiedenis van die speler
