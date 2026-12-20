# Offline PWA Specification

## Purpose
Zie change add-dart-score-pwa (gearchiveerd 2026-12-07).

## Requirements

### Requirement: Installeerbaar en offline
De app SHALL een web-app manifest, Apple-touch-iconen en een service worker hebben, zodat hij via Safari "Zet op beginscherm" op de iPhone te installeren is, schermvullend opent (zonder Safari-balken) en zonder internet werkt. iPhone met Safari is het primaire doel; Android en desktop MUST ook werken.

#### Scenario: Geen bereik
- **WHEN** de telefoon offline is en de gebruiker de app opent
- **THEN** start de app normaal en is alle data beschikbaar

### Requirement: Onafhankelijk van Claude
De app MUST draaien als statische site zonder Claude, accounts of betaalde diensten.

#### Scenario: Abonnement gestopt
- **WHEN** de gebruiker geen Claude-abonnement meer heeft
- **THEN** werkt de app op zijn telefoon ongewijzigd door

### Requirement: Mobiel-eerst
De app SHALL op schermen vanaf 360px breed zonder horizontaal scrollen werken, met knoppen van minimaal 44px.

#### Scenario: Telefoon staand
- **WHEN** de app op een telefoon in staande stand wordt gebruikt
- **THEN** passen scorebord en invoer op één scherm

### Requirement: Updates
Bij een nieuwe versie SHALL de app die op de achtergrond ophalen en bij de volgende start gebruiken, zonder dat opgeslagen data of een lopend potje verloren gaat. De service worker MUST de bestanden van een nieuwe versie vers van de server halen, niet uit de browsercache.

#### Scenario: Nieuwe versie gepubliceerd
- **WHEN** de gebruiker de app opent met internet nadat er een update is gepubliceerd
- **THEN** draait bij de volgende start de nieuwe versie en zijn alle potjes en records er nog

#### Scenario: Snel na elkaar publiceren
- **WHEN** een update binnen 10 minuten na het vorige bezoek wordt opgehaald
- **THEN** bevat de nieuwe cache toch de nieuwe bestanden

### Requirement: Installatie-uitleg iPhone
Wanneer de app in Safari wordt geopend en nog niet op het beginscherm staat, SHALL de app een korte uitleg tonen hoe je hem installeert (Deel-knop → Zet op beginscherm). Daarbij MUST staan dat data in Safari en in de geïnstalleerde app los van elkaar worden bewaard, dus dat je beter eerst installeert en dan pas speelt.

#### Scenario: Eerste keer in Safari
- **WHEN** de gebruiker de link opent in Safari op zijn iPhone
- **THEN** ziet hij de installatie-uitleg, die hij kan wegklikken

#### Scenario: Geïnstalleerd
- **WHEN** de app vanaf het beginscherm wordt geopend
- **THEN** wordt de uitleg niet getoond

### Requirement: Werkt op iPhone-schermen
De app SHALL rekening houden met de notch en de home-balk (safe areas) en in staande stand op een iPhone SE (375px) en grotere iPhones scorebord en invoer op één scherm tonen.

#### Scenario: iPhone met notch
- **WHEN** de app schermvullend draait op een iPhone met notch
- **THEN** valt geen knop of score onder de notch of de home-balk

### Requirement: Beveiliging
De app SHALL een Content-Security-Policy hebben die alleen scripts van de eigen site toestaat (geen inline scripts, geen externe bronnen), en MUST alle opgeslagen of geïmporteerde tekst ge-escaped tonen.

#### Scenario: Ingesloten script
- **WHEN** er via data toch een `<script>` of `onerror=` in de pagina belandt
- **THEN** voert de browser het niet uit
