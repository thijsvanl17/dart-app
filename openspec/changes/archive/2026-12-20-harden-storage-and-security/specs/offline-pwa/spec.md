## MODIFIED Requirements
### Requirement: Updates
Bij een nieuwe versie SHALL de app die op de achtergrond ophalen en bij de volgende start gebruiken, zonder dat opgeslagen data of een lopend potje verloren gaat. De service worker MUST de bestanden van een nieuwe versie vers van de server halen, niet uit de browsercache.

#### Scenario: Nieuwe versie gepubliceerd
- **WHEN** de gebruiker de app opent met internet nadat er een update is gepubliceerd
- **THEN** draait bij de volgende start de nieuwe versie en zijn alle potjes en records er nog

#### Scenario: Snel na elkaar publiceren
- **WHEN** een update binnen 10 minuten na het vorige bezoek wordt opgehaald
- **THEN** bevat de nieuwe cache toch de nieuwe bestanden

## ADDED Requirements
### Requirement: Beveiliging
De app SHALL een Content-Security-Policy hebben die alleen scripts van de eigen site toestaat (geen inline scripts, geen externe bronnen), en MUST alle opgeslagen of geïmporteerde tekst ge-escaped tonen.

#### Scenario: Ingesloten script
- **WHEN** er via data toch een `<script>` of `onerror=` in de pagina belandt
- **THEN** voert de browser het niet uit
