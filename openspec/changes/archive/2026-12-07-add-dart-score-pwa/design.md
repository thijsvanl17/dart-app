# Design: add-dart-score-pwa

## Context
Primair toestel: iPhone met Safari, geïnstalleerd via "Zet op beginscherm". Eén gebruiker, telefoon, vaak in de kroeg of thuis bij het bord. Moet snel invoeren, offline werken en jaren meegaan zonder onderhoud.

## Goals / Non-Goals
- Goals: snelle invoer, 3 spelvormen, lokale statistieken, installeerbaar, gratis te hosten
- Non-Goals (v1): centrale opslag, accounts/login, sync tussen toestellen, online multiplayer, camera-herkenning
- Toekomst (mogelijk v2): centrale opslag met login en sync tussen apparaten, bijvoorbeeld via Supabase. De lokale datastructuur wordt zo opgezet (vaste ids, datum per potje) dat migratie later kan

## Decisions
- **Vanilla JS, geen build**: blijft werken zonder tooling of updates. Alternatief React/Vite: onnodig onderhoud.
- **Statische hosting op GitHub Pages**: gratis, eigen URL, geen abonnement. Alternatief Netlify/Cloudflare Pages: ook prima; Claude-artifact: valt af omdat het aan Claude vastzit.
- **Opslag in localStorage** (klein: honderden potjes passen ruim). Alternatief IndexedDB pas als de data groot wordt.
- **Invoer x01 per beurt-totaal** (snelst, besloten). Daardoor kan de app double-out niet per dart controleren en geen checkout-% bijhouden. **20–15 en 1–20 per dart** via 4 grote knoppen (mis/enkel/dubbel/triple) op het huidige doel, omdat die spellen per dart scoren. Bij bull: mis/bull/bullseye.
- **Spellogica als pure functies** in een eigen module, getest met Node.

## Risks / Trade-offs
- [Browserdata gewist → historie weg] → Export/import JSON-knop en melding om af en toe te back-uppen
- [Scherm-aan (Wake Lock) werkt pas goed in geïnstalleerde apps vanaf recente iOS-versies] → Best effort, geen fout tonen; in uitleg vermelden dat Automatische vergrendeling anders kan ingrijpen
- [iOS houdt data van Safari en beginscherm-app gescheiden] → Installatie-uitleg zegt: eerst installeren, dan spelen; export/import als vangnet
- [Geluid op iOS speelt alleen na een tik en niet in stille modus] → Geluid alleen als extra; visuele flash is de hoofd-feedback
- [iOS Safari ruimt localStorage op van niet-geïnstalleerde sites] → Advies: installeren op beginscherm; `navigator.storage.persist()` aanvragen

## Beslist met Thijs (7 dec 2026)
- 20–15 + bull: 3 darts per doel, vaste volgorde, bull 2 / bullseye 3
- 1 t/m 20: dubbel en triple tellen als raak en slaan 1 resp. 2 getallen over; geen bull na de 20; wie met dubbel/triple voorbij de 20 springt is klaar

- Hosting: GitHub Pages (publieke repo, gratis)
- Spelers als profielen met vaste id; kiezen wie begint; visuele flash + optioneel geluid (geen trillen); scherm aan; 3× mis-knop; x01 op 121/201/301/501 per beurt-totaal; finish-suggestie altijd waar mogelijk; geen back-up-herinnering; geen stats-filter per periode
- Opslag v1: alleen lokaal op het toestel; back-up via export/import

## Open Questions
(geen)
