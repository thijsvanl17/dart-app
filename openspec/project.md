# Project: Dart score-app

## Purpose
Persoonlijke dart score-app voor op de telefoon. Houdt spellen, scores en prestaties bij, zonder account en zonder afhankelijkheid van Claude of andere betaalde diensten.

## Tech stack
- Plain HTML, CSS en JavaScript (geen build-stap, geen framework)
- Progressive Web App: manifest + service worker, offline bruikbaar
- Opslag: localStorage / IndexedDB op het toestel
- Hosting: statische site (voorkeur GitHub Pages, gratis)

## Conventions
- UI-taal: Nederlands
- Mobile-first, touch targets minimaal 44px, werkt met één hand
- Alle spellogica in pure functies zodat ze los te testen zijn (Node)
