## MODIFIED Requirements

### Requirement: 1 t/m 20 in volgorde
De app SHALL per speler bijhouden welk getal hij moet raken, beginnend bij 1 en eindigend bij 20 (geen bull). Na elke beurt van 3 darts tikt de gebruiker in één keer aan op welk getal hij nu staat. De app MUST alleen haalbare getallen tonen (huidig doel tot en met huidig doel + 9), plus "Niets geraakt" en "Klaar".

#### Scenario: Beurt invoeren
- **WHEN** de speler op 5 staat en deze beurt 5, dubbel 6 en mis gooit
- **THEN** tikt hij 8 en is de volgende speler aan de beurt

#### Scenario: Klaar
- **WHEN** de speler de 20 raakt of eroverheen springt
- **THEN** tikt hij "Klaar" en stopt de invoer voor die speler

### Requirement: Beurten tellen
De app SHALL het aantal beurten tellen tot de speler klaar is. Minder is beter. Bij 2 spelers MUST iedereen doorgooien tot hij klaar is; wie de minste beurten nodig had wint (gelijk = gelijkspel).

#### Scenario: Klaar in 9 beurten
- **WHEN** de speler in zijn 9e beurt "Klaar" tikt
- **THEN** is het resultaat 9 beurten

### Requirement: Statistieken 1–20
De app SHALL per potje het aantal beurten opslaan en per getal hoe vaak een beurt daar eindigde zonder vooruitgang.

#### Scenario: Lastig getal
- **WHEN** de gebruiker de statistieken opent
- **THEN** ziet hij op welke getallen hij het vaakst bleef hangen

## REMOVED Requirements

### Requirement: Overslaan met dubbel en triple
**Reason**: De gebruiker telt dit zelf bij het kiezen van het nieuwe getal; de regel blijft geldig maar de app hoeft het niet te berekenen.
**Migration**: Geen; spelregel staat in de uitleg op het startscherm.

### Requirement: Snelknop 3× mis
**Reason**: Vervangen door "Niets geraakt".
**Migration**: Gebruik "Niets geraakt".
