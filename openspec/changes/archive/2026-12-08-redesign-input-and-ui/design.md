# Design: redesign-input-and-ui

## Context
Bron: UX-richtlijnen voor duimbediening (primaire acties onderin en in het midden, doelen van minimaal 44pt, destructieve knoppen uit de gevarenzone) en hoe bestaande dart-apps invoer doen (DartCounter, kcapp: x01 per beurt; trainingsspellen met een vereenvoudigde knoppenset).

## Goals / Non-Goals
- Goals: één tik per beurt waar het kan, met één hand vanaf de oche te bedienen, en een eigen herkenbare stijl
- Non-Goals: statistieken per pijl, spraakinvoer, camera

## Decisions
- **20–15 per beurt**: alleen het puntentotaal van de beurt telt voor de score, dus de app vraagt alleen dat. Raster 0–9, één tik. Bij bull is 1 niet mogelijk (bull = 2, bullseye = 3), dus die knop is dan uitgeschakeld
- **1–20 per beurt**: "Waar sta je nu?" met alleen de haalbare getallen (huidig doel tot +9) en "Klaar". Eén tik, daarna de volgende speler. Darts tellen vervalt; het record wordt minste beurten
- **x01**: toetsenblok = grote vlakke cijfertoetsen onderin (duimzone). Snelkeuze = een rij ronde "chips" met een andere kleur en vorm bóven het toetsenblok, met het label "Snel". OK is de enige gevulde knop
- **Layout**: scorebord bovenaan, beslaat het scherm van rand tot rand. Invoer altijd onderin. Navigatie via een tabbalk onderin. Stoppen staat klein bovenaan, ver van de invoer
- **Stijl: tv-scorebord** (gekozen 7 dec): zwarte achtergrond, grote witte cijfers in strakke horizontale balken per speler, rood en groen alleen als accent (aan de beurt, bust, finish). Geen losse witte kaartjes met schaduw, geen pastel, geen emoji. Eigen vormgeving, geen kopie van tv-huisstijlen of logo's
- **Uitvoering**: eerst de change add-dart-score-pwa archiveren (de specs worden de basis), daarna deze change toepassen

- **Startscherm x01**: startscore, double out / single out, legs (first to). Spelers en wie begint gelden voor alle spellen
- **Eigen review mockup (7 dec)**: snelkeuze niet meer horizontaal scrollen (140/180 vielen buiten beeld), "gekozen"-tekst weg, onduidelijke scores in de 20–15-balk vervangen door ✓, lange namen afkappen; geen beurtenregel bij x01 (Thijs: verwarrend)

## Risks / Trade-offs
- [Per beurt = minder detail in stats] → Records blijven: hoogste score (20–15) en minste beurten (1–20)
- [Stijl blijft subjectief] → Klikbare mockup laten goedkeuren vóór het bouwen

## Open Questions
(geen)

## Beslist met Thijs (7 dec, avond)
- Rest invoeren: weghalen
- 1–20: na Klaar niet vragen met welke pijl
- 20–15: altijd zichtbaar welk doel aan de beurt is, met een voortgangsbalk 20 · 19 · 18 · 17 · 16 · 15 · Bull (Thijs dacht na de 20 een 1 te zien)
