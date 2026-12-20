// Run: node --test tests/   (Node 18+)
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../logic.js');
const P1 = [{ id: 'a', name: 'A' }], P2 = [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }];

test('x01: geldige beurt en wissel', () => {
  const s = L.x01New({ start: 501 }, P2, 0);
  assert.equal(L.x01Apply(s, 100), 'turn');
  assert.equal(L.x01Rem(s, 0), 401);
  assert.equal(L.x01Cur(s), 1);
});
test('x01: onmogelijke scores', () => {
  const s = L.x01New({ start: 501 }, P1, 0);
  for (const v of [179, 181, 163]) assert.equal(L.x01Check(s, v).kind, 'invalid');
});
test('x01: bust op 32 met 40, en rest 1 bij double-out', () => {
  const s = L.x01New({ start: 121 }, P1, 0);
  L.x01Apply(s, 89); assert.equal(L.x01Rem(s, 0), 32);
  assert.equal(L.x01Apply(s, 40), 'bust'); assert.equal(L.x01Rem(s, 0), 32);
  assert.equal(L.x01Apply(s, 31), 'bust');
});
test('x01: uitgooien, darts, legs en record', () => {
  const s = L.x01New({ start: 121, legs: 2 }, P1, 0);
  L.x01Apply(s, 81); assert.equal(L.x01Check(s, 40).kind, 'checkout');
  assert.equal(L.x01Apply(s, 40, 1), 'leg');
  const st = L.x01Stats(s, 0); assert.equal(st.bestLeg, 4); assert.equal(st.legsWon, 1);
  L.x01Apply(s, 121 - 60); assert.equal(L.x01Apply(s, 60, 2), 'match'); assert.equal(s.winner, 0);
});
test('x01: single-out staat rest 1 toe', () => {
  const s = L.x01New({ start: 121, dbl: false }, P1, 0);
  assert.equal(L.x01Apply(s, 120), 'turn'); assert.equal(L.x01Apply(s, 1, 1), 'match');
});
test('x01: gemiddelde 300 in 9 darts = 100', () => {
  const s = L.x01New({ start: 501 }, P1, 0);
  [100, 100, 100].forEach(v => L.x01Apply(s, v));
  assert.equal(L.x01Stats(s, 0).avg, 100);
});
test('x01: gekozen beginner en wissel per leg, over sets heen', () => {
  const s = L.x01New({ start: 121, legs: 1, sets: 2 }, P2, 1);
  assert.equal(L.x01Cur(s), 1);
  L.x01Apply(s, 121 - 40); L.x01Apply(s, 0); assert.equal(L.x01Apply(s, 40, 3), 'set');
  assert.equal(s.leg.starter, 0);
});
test('finish-suggesties', () => {
  assert.deepEqual(L.checkout(170, true).arr, ['T20', 'T20', 'Bull']);
  assert.deepEqual(L.checkout(100, true).arr, ['T20', 'D20']);
  assert.deepEqual(L.checkout(40, true).arr, ['D20']);
  assert.equal(L.checkout(159, true), null);
  for (const v of [169, 168, 166, 165, 163, 162]) assert.equal(L.checkout(v, true), null, v);
  for (let v = 2; v <= 158; v++) assert.ok(L.checkout(v, true), 'finish ' + v);
});
test('20-15: volgorde 20..15, bull, per beurt', () => {
  const s = L.cuNew({}, P2, 0);
  const seen = [];
  for (let i = 0; i < 14; i++) { if (i % 2 === 0) seen.push(L.cuTarget(s)); if (i < 13) L.cuApply(s, i % 2 ? 0 : 4); }
  assert.deepEqual(seen, [20, 19, 18, 17, 16, 15, 25]);
  assert.equal(L.cuPlayer(s), 1);
  assert.equal(L.cuApply(s, 0), 'match');
  assert.equal(L.cuTotal(s, 0), 28); assert.equal(s.winner, 0);
});
test('20-15: na de 20 komt 19 (geen 1)', () => {
  const s = L.cuNew({}, P1, 0);
  L.cuApply(s, 5);
  assert.equal(L.cuTarget(s), 19);
});
test('20-15: bull staat geen 1 toe, max 63', () => {
  const s = L.cuNew({}, P1, 0);
  for (let r = 0; r < 6; r++) L.cuApply(s, 9);
  assert.equal(L.cuTarget(s), 25);
  assert.throws(() => L.cuApply(s, 1));
  assert.throws(() => L.cuApply(s, 10));
  assert.equal(L.cuApply(s, 9), 'match');
  assert.equal(L.cuTotal(s, 0), 63);
  assert.equal(L.cuStats(s, 0).per[25].pts, 9);
});
test('20-15: gelijkspel', () => {
  const s = L.cuNew({}, P2, 1);
  for (let i = 0; i < 14; i++) L.cuApply(s, 3);
  assert.equal(s.winner, -1);
});
test('1-20: per beurt, alleen haalbare getallen, klaar met pijl', () => {
  const s = L.atcNew({}, P1, 0);
  assert.deepEqual(L.atcOptions(1), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.deepEqual(L.atcOptions(15), [15, 16, 17, 18, 19, 20]);
  L.atcApply(s, 8); assert.equal(s.players[0].target, 8);
  assert.throws(() => L.atcApply(s, 18));
  assert.throws(() => L.atcApply(s, 7));
  L.atcApply(s, 8); assert.equal(s.players[0].stuck[8], 1);
  assert.throws(() => L.atcApply(s, 'klaar', 4));
  assert.equal(L.atcApply(s, 'klaar', 2), 'match');
  const st = L.atcStats(s, 0); assert.equal(st.turns, 3); assert.equal(st.darts, 8);
});
test('1-20: 9e beurt met 2e pijl = 26 pijlen', () => {
  const s = L.atcNew({}, P1, 0);
  for (let i = 0; i < 8; i++) L.atcApply(s, s.players[0].target);
  L.atcApply(s, 'klaar', 2);
  assert.equal(L.atcStats(s, 0).darts, 26);
});
test('1-20: potje stopt bij eerste die klaar is', () => {
  const s = L.atcNew({}, P2, 1);
  L.atcApply(s, 10); assert.equal(s.p, 0);
  L.atcApply(s, 5);  assert.equal(s.p, 1);
  assert.equal(L.atcApply(s, 'klaar', 1), 'match');
  assert.equal(s.winner, 1);
  assert.equal(L.atcApply(s, 6), 'over');
});
test('records: 1-20 in pijlen, v2-potjes als beurten x 3', () => {
  const h = [{ id: 'a1', mode: 'atc', cfg: {}, players: [{ id: 'a', turns: 10 }] }];
  const g = { id: 'a2', mode: 'atc', cfg: {}, players: [{ id: 'a', turns: 10, darts: 28, finished: true }] };
  assert.equal(L.records(h, 'a').atcDarts, 30);
  assert.deepEqual(L.newRecords(h.concat([g]), g, 'a'), ['Minste pijlen: 28']);
  const lost = { id: 'a3', mode: 'atc', cfg: {}, players: [{ id: 'a', turns: 2, darts: 6, finished: false }] };
  assert.equal(L.records(h.concat([g, lost]), 'a').atcDarts, 28);
});
test('records en nieuw record', () => {
  const mk = (bestLeg, avg) => ({ id: Math.random() + '', mode: 'x01', cfg: { start: 501 }, players: [{ id: 'a', bestLeg, avg, bestCo: 0, t180: 0 }] });
  const h = [mk(18, 60)];
  const g = mk(15, 70);
  assert.deepEqual(L.newRecords(h.concat([g]), g, 'a'), ['Minste darts 501: 15', 'Beste gemiddelde 501: 70.0']);
  assert.equal(L.records(h.concat([g]), 'a').x01[501].bestLeg, 15);
});

// ---------- v2.3: actielog en replay ----------
function playAndCheckUndo(init, actions) {
  const s = JSON.parse(JSON.stringify(init)), log = [], snaps = [];
  for (const a of actions) { snaps.push(JSON.stringify(s)); L.applyAction(s, a); log.push(a); }
  assert.deepEqual(L.replay(init, log), s);
  for (let i = actions.length - 1; i >= 0; i--) { log.pop(); assert.equal(JSON.stringify(L.replay(init, log)), snaps[i]); }
  return s;
}
test('replay: x01 undo na elke actie = vorige stand', () => {
  const init = L.x01New({ start: 121, legs: 2 }, P2, 0);
  const s = playAndCheckUndo(init, [{ t: 'x', v: 60 }, { t: 'x', v: 100 }, { t: 'x', v: 61 }, { t: 'x', v: 21, d: 2 }, { t: 'x', v: 0 }, { t: 'x', v: 180 }]);
  assert.equal(s.players[0].legs, 1);
  assert.equal(init.leg.turns.length, 0); // beginstand blijft ongemoeid
});
test('replay: 20-15 en 1-20', () => {
  playAndCheckUndo(L.cuNew({}, P1, 0), [3, 0, 9, 2, 5, 1, 3].map(v => ({ t: 'c', v })));
  const s = playAndCheckUndo(L.atcNew({}, P2, 1), [{ t: 'a', to: 4 }, { t: 'a', to: 1 }, { t: 'a', to: 'klaar', d: 2 }]);
  assert.equal(s.winner, 1);
});
test('replay: ongeldige actie gooit', () => {
  assert.throws(() => L.applyAction(L.x01New({}, P1, 0), { t: 'c', v: 1 }));
  assert.throws(() => L.applyAction(L.x01New({}, P1, 0), { t: 'x', v: 179 }));
});
test('opslag lange wedstrijd blijft klein', () => {
  const init = L.x01New({ start: 501, legs: 7, sets: 3 }, P2, 0), s = JSON.parse(JSON.stringify(init)), log = [];
  while (s.winner === null) {
    const r = L.x01Rem(s, L.x01Cur(s)), a = L.x01Check(s, r).kind === 'checkout' ? { t: 'x', v: r, d: 3 } : { t: 'x', v: r > 62 ? 60 : 0 };
    L.applyAction(s, a); log.push(a);
  }
  assert.ok(log.length > 800);
  assert.ok(JSON.stringify({ init, log }).length < 50000);
});

// ---------- v2.3: sanitize ----------
const goodGame = () => ({ id: 'g1', date: 1700000000000, mode: 'x01', cfg: { start: 501, dbl: true, legs: 1, sets: 1 }, winner: 0, players: [{ id: 'a', name: 'A', avg: 50, bestLeg: 18, t180: 1, legDarts: [18] }] });
test('sanitize: geldige data blijft gelijk bruikbaar', () => {
  const c = L.sanitize({ profiles: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B', deleted: true }], history: [goodGame()], settings: { flash: false, sound: true } });
  assert.equal(c.skipped, 0); assert.equal(c.profiles.length, 2); assert.equal(c.history[0].players[0].bestLeg, 18);
  assert.deepEqual(c.settings, { flash: false, sound: true });
  assert.equal(L.records(c.history, 'a').x01[501].bestLeg, 18);
});
test('sanitize: HTML in id of getal wordt geweigerd of genegeerd', () => {
  const g = goodGame(); g.players[0].bestLeg = '<img src=x onerror=alert(1)>'; g.cfg.start = '501<script>';
  const g2 = goodGame(); g2.id = 'g2'; g2.players[0].bestLeg = '<b>'; 
  const c = L.sanitize({ profiles: [{ id: '"><img src=x onerror=alert(1)>', name: 'X' }, { id: 'ok', name: '<b>hi</b>' }], history: [g, g2] });
  assert.equal(c.profiles.length, 1); assert.equal(c.profiles[0].name, '<b>hi</b>'); // naam blijft tekst, wordt bij tonen ge-escaped
  assert.equal(c.history.length, 1); assert.equal(c.history[0].players[0].bestLeg, 0);
  assert.equal(c.skipped, 2);
});
test('sanitize: __proto__, onbekende modus en rommel', () => {
  const c = L.sanitize(JSON.parse('{"profiles":[null,5,{"id":"a","name":"A"}],"history":[{"mode":"golf"},"x",null],"settings":{"__proto__":{"evil":1},"flash":"ja"}}'));
  assert.equal(c.profiles.length, 1); assert.equal(c.history.length, 0); assert.equal(c.skipped, 5);
  assert.equal(c.settings.flash, true); assert.equal({}.evil, undefined); assert.equal(c.settings.evil, undefined);
  assert.equal(L.sanitize(null).profiles.length, 0); assert.equal(L.sanitize('tekst').history.length, 0);
});
