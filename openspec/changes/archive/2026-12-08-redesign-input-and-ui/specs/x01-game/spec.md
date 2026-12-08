## ADDED Requirements

### Requirement: Toetsenblok en snelkeuze
Het x01-scherm SHALL een cijfertoetsenblok onderin het scherm (duimzone) hebben, en daarboven een aparte groep ronde snelkeuze-knoppen (26, 41, 45, 60, 81, 85, 100, 140, 180 en 0 · mis) in twee rijen van vijf, allemaal zichtbaar zonder scrollen, in een duidelijk andere vorm dan de vierkante cijfertoetsen. Een tik op een snelkeuze-score MUST de beurt direct invoeren. OK MUST de enige gevulde (opvallende) knop van het toetsenblok zijn.

#### Scenario: Snelkeuze
- **WHEN** de speler op de snelkeuze 100 tikt
- **THEN** wordt 100 ingevoerd zonder op OK te hoeven drukken

#### Scenario: Onderscheid
- **WHEN** de gebruiker het scherm bekijkt
- **THEN** zijn snelkeuze en toetsenblok in één oogopslag als twee aparte groepen te herkennen

## REMOVED Requirements

### Requirement: Rest invoeren
**Reason**: Onduidelijk voor de gebruiker en zelden nodig.
**Migration**: Voer de gegooide score in.
