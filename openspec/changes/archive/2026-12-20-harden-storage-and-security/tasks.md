## 1. Opslag en ongedaan maken
- [x] 1.1 Actielog + replay in app.js (x01, 20-15, 1-20), undo zonder 300-grens
- [x] 1.2 Migratie lopend v2.2-potje
- [x] 1.3 Tests: undo na elke actie = vorige stand; opslaggrootte lange wedstrijd < 50 KB

## 2. Veiligheid
- [x] 2.1 `sanitize()` in logic.js + tests (vreemde types, HTML in id/naam/getal, `__proto__`, onbekende modus)
- [x] 2.2 Import en opstarten via sanitize; defecte data bewaren + melding
- [x] 2.3 Escapen van id's en getallen in alle HTML
- [x] 2.4 Meta-CSP; SW-registratie naar app.js
- [x] 2.5 sw.js: `cache: 'reload'` bij installeren

## 3. Optioneel (alleen als Thijs kiest; niet in v2.3.0, eventueel aparte change)
- [ ] 3.A Vangnet bij importeren
- [ ] 3.B Verwijderde speler herstellen
- [ ] 3.C Updatemelding
- [ ] 3.D Esc/terug sluit dialoog

## 4. Afronden
- [x] 4.1 VERSION + CACHE naar 2.3.0, alle tests, test op iPhone-formaat
- [x] 4.2 Branch + PR; Thijs zegt "live" => merge; change archiveren
