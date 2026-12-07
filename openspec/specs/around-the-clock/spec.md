# 1 t/m 20 (rond de klok) Specification

## Purpose
Zie change add-dart-score-pwa (gearchiveerd 2026-12-07).

## Requirements

### Requirement: 1 t/m 20 in volgorde
De app SHALL per speler bijhouden welk getal hij moet raken, beginnend bij 1 en eindigend bij 20 (geen bull). Per dart voert de gebruiker in: mis, enkel, dubbel of triple op het huidige doel.

#### Scenario: Enkel raak
- **WHEN** het doel 5 is en de speler enkel invoert
- **THEN** wordt het doel 6

### Requirement: Overslaan met dubbel en triple
Een dubbel SHALL het doel 2 getallen verder zetten (1 overslaan) en een triple 3 getallen verder (2 overslaan). Komt het doel daarmee voorbij 20, dan MUST de speler klaar zijn: de 20 mag dan worden overgeslagen.

#### Scenario: Dubbel 1
- **WHEN** het doel 1 is en de speler dubbel invoert
- **THEN** wordt het doel 3

#### Scenario: Triple 4
- **WHEN** het doel 4 is en de speler triple invoert
- **THEN** wordt het doel 7

#### Scenario: Triple op 19
- **WHEN** het doel 19 is en de speler triple invoert
- **THEN** is de speler klaar zonder de 20 te raken

#### Scenario: Dubbel op 19
- **WHEN** het doel 19 is en de speler dubbel invoert
- **THEN** is de speler klaar

#### Scenario: Triple op 18
- **WHEN** het doel 18 is en de speler triple invoert
- **THEN** is de speler klaar

### Requirement: Beurten tellen
De app SHALL het aantal beurten (van 3 darts) en darts tellen tot de speler klaar is (de 20 raakt of eroverheen springt). Minder is beter. Daarna MUST de invoer voor die speler stoppen.

#### Scenario: Klaar
- **WHEN** de speler de 20 raakt met de 2e dart van zijn 9e beurt
- **THEN** is het resultaat 9 beurten (26 darts)

#### Scenario: Twee spelers
- **WHEN** speler 1 klaar is en speler 2 nog niet
- **THEN** gooit speler 2 door tot hij klaar is, en wint wie de minste darts nodig had (gelijk = gelijkspel)

### Requirement: Statistieken 1–20
De app SHALL per potje beurten, darts en raak-percentage (darts die het doel raakten / alle darts) opslaan, en per getal waarop gegooid is het aantal darts. Overgeslagen getallen MUST niet meetellen in het gemiddelde per getal.

#### Scenario: Moeilijkste getal
- **WHEN** de gebruiker de statistieken opent
- **THEN** ziet hij per getal het gemiddelde aantal darts over alle potjes

### Requirement: Snelknop 3× mis
De app SHALL een knop "3× mis" hebben die in één tik de resterende darts van de beurt als mis invoert.

#### Scenario: Hele beurt mis
- **WHEN** een speler aan het begin van zijn beurt op "3× mis" tikt
- **THEN** telt de beurt als 3 darts met 0 resultaat en is de volgende aan de beurt
