# Design: harden-storage-and-security

## Undo als actielog
- `D.current = { init, log: [...], endedId }`. `init` = staat direct na `x01New/cuNew/atcNew`. Elke actie in `log` is klein, bv. `{t:'x', v:60}`, `{t:'x', v:16, d:2}`, `{t:'c', v:5}`, `{t:'a', to:7}`, `{t:'a', to:'klaar', d:2}`.
- De actuele staat `s` wordt in het geheugen bijgehouden (niet opgeslagen) en bij laden/undo opnieuw opgebouwd door `log` af te spelen op een kopie van `init`. De logica is deterministisch, dus dat geeft exact dezelfde stand. Afspelen van ~1000 acties kost < 5 ms.
- Opslag per beurt: `init` (~0,5 KB) + log (~15 B/actie). Een sets-wedstrijd van 845 beurten: ~15 KB in plaats van ~6,6 MB.
- Test: per spelvorm een reeks acties afspelen, telkens undo, en vergelijken met de staat van vóór die actie (zelfde als oude snapshot).
- Migratie v2.2: `current.s` wordt `init`, `log` leeg (undo van dat ene lopende potje vervalt).

## Validatie van import en opgeslagen data
- Eén functie `sanitize(data)` (in logic.js, testbaar) voor import én opstarten:
  - profiles: `{id: /^[a-z0-9]{1,20}$/, name: string ≤ 24, deleted?: bool}`
  - history: alleen modes x01/count/atc; getallen via `Number.isFinite`, anders weg; spelers id/naam als hierboven; ongeldige potjes overslaan (met telling in de melding: "3 potjes overgeslagen").
  - settings: alleen bekende sleutels (flash, sound) als boolean; geen `Object.assign` met vreemde sleutels (voorkomt `__proto__`-trucs).
- Defense in depth: `esc()` ook op id's in attributen en op getallen uit de geschiedenis.
- Opstarten: lukt `JSON.parse` of `sanitize` niet, dan blijft de ruwe tekst onder `dartapp-v1-defect` staan en start de app leeg met melding.

## CSP
- Via `<meta http-equiv>` (GitHub Pages kan geen headers). `frame-ancestors` werkt niet via meta; clickjacking is hier geen reëel risico (geen account/acties met gevolgen).
- Inline `style="…"` attributen blijven, dus `style-src 'unsafe-inline'`; scripts strikt `'self'`.
- Grafieken maken SVG via innerHTML met alleen getallen: blijft werken.

## Service worker
- `c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))`.
- Fetch-strategie blijft cache-first (spec "Updates": nieuwe versie bij volgende start).
