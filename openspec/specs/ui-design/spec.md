# ui-design Specification

## Purpose
Zie change redesign-input-and-ui (gearchiveerd 2026-12-08).

## Requirements
### Requirement: Duimzone
Alle invoer tijdens een potje SHALL in de onderste helft van het scherm staan. Doelen MUST minimaal 44×44 pt zijn. Stoppen en andere destructieve knoppen MUST buiten de invoerzone staan en om bevestiging vragen.

#### Scenario: Eén hand
- **WHEN** de gebruiker de telefoon met één hand vasthoudt
- **THEN** bereikt hij alle invoerknoppen met zijn duim zonder te verschuiven

### Requirement: Eén hoofdactie per scherm
Elk scherm SHALL één visueel dominante actie hebben (bijv. Start, OK, het puntenraster). Overige acties MUST visueel ondergeschikt zijn.

#### Scenario: Startscherm
- **WHEN** de gebruiker het startscherm opent
- **THEN** springt Start er als enige knop uit

### Requirement: Eigen stijl
De app SHALL één gekozen stijlrichting consequent toepassen. Generieke patronen (witte kaartjes met schaduw, pastelkleuren, verlopen, emoji) MUST vermeden worden. Het scorebord MUST het grootste element op het spelscherm zijn.

#### Scenario: Spelscherm
- **WHEN** een potje loopt
- **THEN** is de resterende score of het doel van de speler aan de beurt van afstand leesbaar

### Requirement: Navigatie onderin
De hoofdonderdelen (Spelen, Stats, Spelers, Instellingen) SHALL via een tabbalk onderin bereikbaar zijn, die tijdens een potje verborgen is.

#### Scenario: Tijdens potje
- **WHEN** een potje loopt
- **THEN** is de tabbalk niet zichtbaar en staat de invoer op die plek

### Requirement: Past op iPhone 11
Elk spelscherm en het startscherm SHALL als beginscherm-app op een iPhone 11 (414×896 pt, minus safe areas) zonder scrollen passen.

#### Scenario: x01 met 2 spelers
- **WHEN** een x01-potje met 2 spelers loopt op een iPhone 11
- **THEN** zijn scorebord, finish-balk, snelkeuze, toetsenblok en Ongedaan maken allemaal zichtbaar zonder te scrollen
