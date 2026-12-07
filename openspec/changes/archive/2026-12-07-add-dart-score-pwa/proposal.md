# Proposal: add-dart-score-pwa

## Why
Thijs wil op zijn telefoon darts bijhouden voor 1 of 2 spelers, met meerdere spelvormen en een overzicht van zijn high scores en voortgang. De app moet blijven werken zonder Claude-abonnement, dus een zelfstandige, installeerbare web-app.

## What Changes
- Nieuwe installeerbare PWA, primair voor iPhone (Safari → Zet op beginscherm), offline bruikbaar
- Spelvorm **x01**: 121/201/301/501, invoer per beurt, double-out of single-out, legs en sets, beste finish-route, 3-dart gemiddelde; solo met minste-darts-record
- Spelvorm **20 t/m 15 + bull**: 3 darts per doel in de volgorde 20, 19, 18, 17, 16, 15, bull; enkel 1, dubbel 2, triple 3 punten; bull 2, bullseye 3; max 63, hoogste totaal wint
- Spelvorm **1 t/m 20 (rond de klok)**: per dart mis/enkel/dubbel/triple; dubbel slaat 1 getal over, triple 2; eindigt op 20 (geen bull); telt beurten en darts
- 1 of 2 spelers per potje, vaste spelersprofielen, zelf kiezen wie begint
- Visuele flash en optioneel geluid bij bust/180/finish, scherm blijft aan, snelknop 3× mis
- Lokale geschiedenis: elk afgerond potje wordt opgeslagen; high scores, persoonlijke records en voortgang per spelvorm
- Export/import van data als back-up (JSON), zonder herinneringen

## Capabilities
### New Capabilities
- `players-and-turns`: spelers kiezen (1–2), beurtwissel, ongedaan maken
- `x01-game`: aftelspel met finish, legs/sets en statistieken
- `count-up-20-15`: puntenspel op 20 t/m 15 + bull
- `around-the-clock`: 1 t/m 20 in volgorde, beurten tellen
- `stats-history`: opslaan van potjes, high scores, records en grafiek van voortgang
- `offline-pwa`: installeerbaar, offline, onafhankelijk van Claude

### Modified Capabilities
(geen)

## Impact
- Nieuwe statische app (index.html, app.js, styles.css, manifest.webmanifest, sw.js, iconen)
- Hosting op een gratis statische host; geen server, geen accounts
- Data staat in v1 alleen op het toestel; zonder back-up gaat die verloren als de browserdata gewist wordt
- Buiten scope v1: centrale opslag, login en sync tussen apparaten (mogelijk later, bijv. Supabase)
