## ADDED Requirements

### Requirement: Recordsoverzicht per speler
Het Stats-scherm SHALL bovenaan een overzicht "Records" hebben met per speler één blok met al zijn records: x01 per startscore (minste darts per leg, beste gemiddelde), hoogste finish, aantal 180's, 20 t/m 15 hoogste score, 1 t/m 20 minste pijlen, en het aantal gespeelde potjes. Records die nog niet bestaan tonen "–". Tikken op een speler MUST naar zijn uitgebreide stats (grafieken en geschiedenis) gaan.

#### Scenario: Twee spelers vergelijken
- **WHEN** de gebruiker Stats opent en er zijn 2 spelers met potjes
- **THEN** ziet hij beide spelers met hun records onder elkaar, zonder eerst een speler te kiezen

#### Scenario: Doorklikken
- **WHEN** de gebruiker op een speler tikt
- **THEN** ziet hij de grafieken en geschiedenis van die speler
