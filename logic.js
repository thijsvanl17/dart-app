// Pure game logic for the dart app. Works in the browser (window.DartLogic) and in Node (require).
(function (root) {
  'use strict';
  const IMPOSSIBLE = new Set([163, 166, 169, 172, 173, 175, 176, 178, 179]);
  const COUNT_TARGETS = [20, 19, 18, 17, 16, 15, 25];

  // ---------- finish solver ----------
  const DARTS = [];
  for (let n = 1; n <= 20; n++) {
    DARTS.push({ l: 'S' + n, v: n, d: false, c: 5 + (20 - n) * 0.2 });
    DARTS.push({ l: 'D' + n, v: 2 * n, d: true, c: 12 + (20 - n) * 0.2 });
    DARTS.push({ l: 'T' + n, v: 3 * n, d: false, c: n === 20 ? 0 : n === 19 ? 1 : n === 18 ? 3 : n === 17 ? 4 : 6 + (20 - n) * 0.3 });
  }
  DARTS.push({ l: '25', v: 25, d: false, c: 8 });
  DARTS.push({ l: 'Bull', v: 50, d: true, c: 9 });
  const FPREF = ['D20', 'D16', 'D8', 'D10', 'D18', 'D12', 'D4', 'D6', 'D14', 'D2', 'D19', 'D17', 'D15', 'D13', 'D11', 'D9', 'D7', 'D5', 'D3', 'D1', 'Bull'];
  const coCache = {};
  function checkout(s, dbl) {
    const k = s + '|' + dbl;
    if (k in coCache) return coCache[k];
    let best = null;
    if (s > 0 && s <= 180) {
      const fin = DARTS.filter(d => (dbl ? d.d : true));
      const fcost = d => (dbl ? FPREF.indexOf(d.l) * 1.5 : (d.d ? 2 : 0) + d.c * 0.3);
      const consider = (arr, cost) => {
        cost += arr.length * 1000;
        if (!best || cost < best.cost) best = { arr: arr.map(d => d.l), cost, n: arr.length };
      };
      for (const f of fin) if (f.v === s) consider([f], fcost(f));
      if (!best) for (const a of DARTS) for (const f of fin) if (a.v + f.v === s) consider([a, f], a.c + fcost(f));
      if (!best) for (const a of DARTS) for (const b of DARTS) {
        const r = s - a.v - b.v;
        if (r <= 0) continue;
        for (const f of fin) if (f.v === r) consider(a.v >= b.v ? [a, b, f] : [b, a, f], a.c + b.c + fcost(f));
      }
    }
    return (coCache[k] = best);
  }

  // ---------- x01 ----------
  // players: [{id,name}], starter: index of the player who throws first
  function x01New(cfg, players, starter) {
    const n = players.length, st = (starter || 0) % n;
    return {
      mode: 'x01', cfg: { start: cfg.start || 501, dbl: cfg.dbl !== false, legs: cfg.legs || 1, sets: cfg.sets || 1 },
      ids: players.map(p => p.id), names: players.map(p => p.name), firstStarter: st,
      players: players.map(() => ({ legs: 0, sets: 0 })),
      done: [], leg: { starter: st, turns: [] }, legCount: 0, winner: null, startedAt: Date.now()
    };
  }
  const x01Cur = s => (s.leg.starter + s.leg.turns.length) % s.names.length;
  const x01Rem = (s, p) => s.cfg.start - s.leg.turns.filter(t => t.p === p).reduce((a, t) => a + t.s, 0);
  function x01Check(s, val) {
    if (!Number.isInteger(val) || val < 0) return { kind: 'invalid', msg: 'Voer een score in' };
    if (val > 180 || IMPOSSIBLE.has(val)) return { kind: 'invalid', msg: val + ' kan niet met 3 darts' };
    const r = x01Rem(s, x01Cur(s)), left = r - val;
    if (left < 0 || (s.cfg.dbl && left === 1)) return { kind: 'bust', msg: 'Bust! Blijft op ' + r };
    if (left === 0) {
      const co = checkout(val, s.cfg.dbl);
      if (!co) return { kind: 'invalid', msg: val + ' is niet uit te gooien' + (s.cfg.dbl ? ' op een double' : '') };
      return { kind: 'checkout', minDarts: co.n };
    }
    return { kind: 'ok' };
  }
  // Returns event: 'turn'|'bust'|'leg'|'set'|'match'
  function x01Apply(s, val, darts) {
    if (s.winner !== null) return 'over';
    const c = x01Check(s, val), p = x01Cur(s);
    if (c.kind === 'invalid') throw new Error(c.msg);
    if (c.kind === 'bust') { s.leg.turns.push({ p, s: 0, d: 3, bust: true }); return 'bust'; }
    if (c.kind === 'ok') { s.leg.turns.push({ p, s: val, d: 3 }); return 'turn'; }
    s.leg.turns.push({ p, s: val, d: Math.max(c.minDarts, Math.min(3, darts || 3)), co: true });
    s.done.push(Object.assign({}, s.leg, { winner: p }));
    s.legCount++;
    const n = s.names.length, nextStarter = (s.firstStarter + s.legCount) % n;
    const pl = s.players[p];
    let ev = 'leg';
    pl.legs++;
    if (pl.legs >= s.cfg.legs) {
      if (s.cfg.sets > 1) { pl.sets++; s.players.forEach(x => (x.legs = 0)); ev = 'set'; }
      if (s.cfg.sets === 1 || pl.sets >= s.cfg.sets) { s.winner = p; s.leg = { starter: nextStarter, turns: [] }; return 'match'; }
    }
    s.leg = { starter: nextStarter, turns: [] };
    return ev;
  }
  function x01Stats(s, p) {
    const legs = s.done.concat([s.leg]);
    let pts = 0, d = 0, f9p = 0, f9d = 0, hi = 0, t100 = 0, t140 = 0, t180 = 0, bestCo = 0, bestLeg = 0;
    const legDarts = [];
    for (const L of legs) {
      const ts = L.turns.filter(t => t.p === p);
      ts.forEach((t, i) => {
        pts += t.s; d += t.d;
        if (i < 3) { f9p += t.s; f9d += t.d; }
        hi = Math.max(hi, t.s);
        if (t.s === 180) t180++; else if (t.s >= 140) t140++; else if (t.s >= 100) t100++;
        if (t.co) bestCo = Math.max(bestCo, t.s);
      });
      if (L.winner === p) { const dd = ts.reduce((a, t) => a + t.d, 0); legDarts.push(dd); if (!bestLeg || dd < bestLeg) bestLeg = dd; }
    }
    const cur = s.leg.turns.filter(t => t.p === p);
    const lp = cur.reduce((a, t) => a + t.s, 0), ld = cur.reduce((a, t) => a + t.d, 0);
    return {
      avg: d ? pts / d * 3 : 0, f9: f9d ? f9p / f9d * 3 : 0, legAvg: ld ? lp / ld * 3 : 0,
      hi, t100, t140, t180, bestCo, bestLeg, legDarts, darts: d, legsWon: s.done.filter(L => L.winner === p).length
    };
  }

  // ---------- 20 t/m 15 + bull (invoer per beurt) ----------
  // 7 rondes in vaste volgorde; per ronde gooit elke speler 3 darts op dat doel
  // en voert in één keer het puntentotaal van de beurt in (0-9).
  function cuNew(cfg, players, starter) {
    const n = players.length;
    return { mode: 'count', v: 2, cfg: {}, ids: players.map(p => p.id), names: players.map(p => p.name), starter: (starter || 0) % n, turns: [], winner: null, startedAt: Date.now() };
  }
  const cuRoundIdx = s => Math.floor(s.turns.length / s.names.length);
  const cuTarget = s => COUNT_TARGETS[Math.min(cuRoundIdx(s), COUNT_TARGETS.length - 1)];
  const cuPlayer = s => (s.starter + s.turns.length) % s.names.length;
  // Welke beurtscores zijn mogelijk op dit doel? Bull: 1 kan niet (bull 2, bullseye 3).
  const cuAllowed = (target, pts) => Number.isInteger(pts) && pts >= 0 && pts <= 9 && !(target === 25 && pts === 1);
  const cuTotal = (s, p) => s.turns.filter(t => t.p === p).reduce((a, t) => a + t.pts, 0);
  function cuApply(s, pts) {
    if (s.winner !== null) return 'over';
    const target = cuTarget(s);
    if (!cuAllowed(target, pts)) throw new Error(pts + ' kan niet op ' + (target === 25 ? 'bull' : target));
    s.turns.push({ p: cuPlayer(s), target, pts });
    if (s.turns.length >= COUNT_TARGETS.length * s.names.length) {
      const tots = s.names.map((_, i) => cuTotal(s, i));
      const max = Math.max.apply(null, tots);
      s.winner = tots.filter(t => t === max).length > 1 ? -1 : tots.indexOf(max); // -1 = gelijkspel
      return 'match';
    }
    return 'turn';
  }
  function cuStats(s, p) {
    const per = {};
    COUNT_TARGETS.forEach(n => (per[n] = { pts: 0 }));
    const ts = s.turns.filter(t => t.p === p);
    ts.forEach(t => { per[t.target].pts += t.pts; });
    const total = cuTotal(s, p);
    return { total, turns: ts.length, perTurn: ts.length ? total / ts.length : 0, per };
  }

  // ---------- 1 t/m 20 (rond de klok, invoer per beurt) ----------
  // Na elke beurt tikt de speler aan op welk getal hij nu staat (huidig t/m +9, max 20) of 'klaar'.
  function atcNew(cfg, players, starter) {
    const n = players.length;
    return {
      mode: 'atc', v: 2, cfg: {}, ids: players.map(p => p.id), names: players.map(p => p.name),
      players: players.map(() => ({ target: 1, turns: 0, darts: 0, finished: false, stuck: {} })),
      p: (starter || 0) % n, winner: null, startedAt: Date.now()
    };
  }
  const atcOptions = t => { const o = []; for (let v = t; v <= Math.min(20, t + 9); v++) o.push(v); return o; };
  // to: nieuw doelgetal (zelfde getal = niets geraakt) of 'klaar'. dart: met welke pijl (1-3) klaar.
  // Zodra iemand klaar is, eindigt het potje en wint die speler.
  function atcApply(s, to, dart) {
    if (s.winner !== null) return 'over';
    const pl = s.players[s.p];
    if (to === 'klaar') {
      const d = Number.isInteger(dart) ? dart : 3;
      if (d < 1 || d > 3) throw new Error('Kies pijl 1, 2 of 3');
      pl.turns++; pl.finished = true; pl.darts = (pl.turns - 1) * 3 + d;
      s.winner = s.p;
      return 'match';
    }
    if (!atcOptions(pl.target).includes(to)) throw new Error('Kies een getal van ' + pl.target + ' t/m ' + Math.min(20, pl.target + 9));
    if (to === pl.target) pl.stuck[to] = (pl.stuck[to] || 0) + 1;
    pl.target = to;
    pl.turns++; pl.darts = pl.turns * 3;
    s.p = (s.p + 1) % s.names.length;
    return 'turn';
  }
  function atcStats(s, p) {
    const pl = s.players[p];
    return { turns: pl.turns, darts: pl.darts || pl.turns * 3, finished: pl.finished, target: pl.target, stuck: Object.assign({}, pl.stuck) };
  }

  // ---------- results for history ----------
  function summary(s) {
    const players = s.names.map((name, i) => {
      const base = { id: s.ids[i], name };
      if (s.mode === 'x01') { const st = x01Stats(s, i); return Object.assign(base, { avg: st.avg, f9: st.f9, hi: st.hi, t100: st.t100, t140: st.t140, t180: st.t180, bestCo: st.bestCo, bestLeg: st.bestLeg, legDarts: st.legDarts, darts: st.darts, legsWon: st.legsWon, sets: s.players[i].sets }); }
      if (s.mode === 'count') { const st = cuStats(s, i); return Object.assign(base, { total: st.total, perTurn: st.perTurn, per: st.per }); }
      const st = atcStats(s, i); return Object.assign(base, { turns: st.turns, darts: st.darts, finished: st.finished, target: st.target, stuck: st.stuck });
    });
    return { id: s.startedAt.toString(36) + Math.random().toString(36).slice(2, 7), date: Date.now(), mode: s.mode, cfg: Object.assign({}, s.cfg), winner: s.winner, players };
  }

  // ---------- records from history ----------
  // Returns records for one profile id. history: array of summaries.
  function records(history, pid) {
    const r = { x01: {}, x01BestCo: 0, x01T180: 0, count: 0, atcTurns: 0, atcDarts: 0, games: 0, byMode: { x01: 0, count: 0, atc: 0 } };
    for (const g of history) {
      const p = g.players.find(x => x.id === pid);
      if (!p) continue;
      r.games++; r.byMode[g.mode] = (r.byMode[g.mode] || 0) + 1;
      if (g.mode === 'x01') {
        const k = g.cfg.start, cur = r.x01[k] || (r.x01[k] = { bestLeg: 0, bestAvg: 0 });
        if (p.bestLeg && (!cur.bestLeg || p.bestLeg < cur.bestLeg)) cur.bestLeg = p.bestLeg;
        if (p.avg > cur.bestAvg) cur.bestAvg = p.avg;
        r.x01BestCo = Math.max(r.x01BestCo, p.bestCo || 0);
        r.x01T180 += p.t180 || 0;
      } else if (g.mode === 'count') {
        r.count = Math.max(r.count, p.total);
      } else if (g.mode === 'atc') {
        if (p.finished === false) continue; // niet uitgespeeld (verloren in v2.1+)
        const d = p.darts || p.turns * 3; // v2-potjes zonder pijlen: beurten x 3
        if (!r.atcDarts || d < r.atcDarts) { r.atcDarts = d; r.atcTurns = p.turns; }
      }
    }
    return r;
  }
  // Which records does game summary g improve for player pid compared to earlier history?
  function newRecords(history, g, pid) {
    const before = records(history.filter(h => h.id !== g.id), pid), p = g.players.find(x => x.id === pid), out = [];
    if (!p || !before.games) return out; // first game ever: no "new record" noise
    if (g.mode === 'x01') {
      const b = before.x01[g.cfg.start];
      if (p.bestLeg && (!b || !b.bestLeg || p.bestLeg < b.bestLeg)) out.push('Minste darts ' + g.cfg.start + ': ' + p.bestLeg);
      if (b && p.avg > b.bestAvg) out.push('Beste gemiddelde ' + g.cfg.start + ': ' + p.avg.toFixed(1));
      if (p.bestCo && p.bestCo > before.x01BestCo) out.push('Hoogste finish: ' + p.bestCo);
    } else if (g.mode === 'count') {
      if (p.total > before.count) out.push('Hoogste score: ' + p.total);
    } else if (g.mode === 'atc') {
      if (p.finished === false) return out;
      const d = p.darts || p.turns * 3;
      if (before.atcDarts && d < before.atcDarts) out.push('Minste pijlen: ' + d);
      else if (!before.atcDarts) out.push('Eerste keer rond: ' + d + ' pijlen');
    }
    return out;
  }


  // ---------- invoer als actielog (ongedaan maken = opnieuw afspelen) ----------
  // Actie: {t:'x', v, d?} x01 | {t:'c', v} 20-15 | {t:'a', to, d?} 1-20
  function applyAction(s, a) {
    if (!a || typeof a !== 'object') throw new Error('Ongeldige actie');
    if (a.t === 'x' && s.mode === 'x01') return x01Apply(s, a.v, a.d);
    if (a.t === 'c' && s.mode === 'count') return cuApply(s, a.v);
    if (a.t === 'a' && s.mode === 'atc') return atcApply(s, a.to, a.d);
    throw new Error('Ongeldige actie');
  }
  // Bouwt de stand op uit de beginstand plus alle acties. init wordt niet aangepast.
  function replay(init, log) {
    const s = JSON.parse(JSON.stringify(init));
    for (const a of log) applyAction(s, a);
    return s;
  }

  // ---------- controle van opgeslagen en geïmporteerde data ----------
  // Bouwt alles opnieuw op met alleen bekende velden en types; de rest wordt overgeslagen.
  const ID = /^[A-Za-z0-9_-]{1,40}$/;
  const isId = v => typeof v === 'string' && ID.test(v);
  const num = v => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
  const int = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : null);
  const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  function cleanProfile(p) {
    if (!p || !isId(p.id)) return null;
    const name = str(p.name, 24);
    if (!name) return null;
    const o = { id: p.id, name };
    if (p.deleted === true) o.deleted = true;
    return o;
  }
  function cleanGame(g) {
    if (!g || typeof g !== 'object' || !isId(g.id) || !['x01', 'count', 'atc'].includes(g.mode) || !Array.isArray(g.players)) return null;
    if (g.players.length < 1 || g.players.length > 2) return null;
    const date = num(g.date);
    if (!date) return null;
    let cfg = {};
    if (g.mode === 'x01') {
      const c = g.cfg || {}, start = int(c.start, 2, 1001);
      if (start === null) return null;
      cfg = { start, dbl: c.dbl !== false, legs: int(c.legs, 1, 99) || 1, sets: int(c.sets, 1, 99) || 1 };
    }
    const players = [];
    for (const p of g.players) {
      if (!p || !isId(p.id)) return null;
      const o = { id: p.id, name: str(p.name, 24) || '?' };
      if (g.mode === 'x01') {
        ['avg', 'f9', 'hi', 't100', 't140', 't180', 'bestCo', 'bestLeg', 'darts', 'legsWon', 'sets'].forEach(k => { o[k] = num(p[k]); });
        o.legDarts = Array.isArray(p.legDarts) ? p.legDarts.map(num) : [];
      } else if (g.mode === 'count') {
        o.total = num(p.total); o.perTurn = num(p.perTurn); o.per = {};
        COUNT_TARGETS.forEach(t => { o.per[t] = { pts: num(p.per && p.per[t] && p.per[t].pts) }; });
      } else {
        o.turns = num(p.turns); o.darts = num(p.darts); o.target = num(p.target); o.stuck = {};
        if (typeof p.finished === 'boolean') o.finished = p.finished;
        if (p.stuck && typeof p.stuck === 'object') Object.keys(p.stuck).forEach(k => { const n = int(+k, 1, 20); if (n !== null) o.stuck[n] = num(p.stuck[k]); });
      }
      players.push(o);
    }
    const winner = g.winner === null ? null : int(g.winner, -1, players.length - 1);
    return { id: g.id, date, mode: g.mode, cfg, winner: winner === null ? -1 : winner, players };
  }
  // Geeft {profiles, history, settings, skipped}. Gooit nooit.
  function sanitize(data) {
    const out = { profiles: [], history: [], settings: { flash: true, sound: false }, skipped: 0 };
    if (!data || typeof data !== 'object') { out.skipped = 1; return out; }
    const seen = new Set();
    (Array.isArray(data.profiles) ? data.profiles : []).forEach(p => {
      const c = cleanProfile(p);
      if (c && !seen.has(c.id)) { seen.add(c.id); out.profiles.push(c); } else out.skipped++;
    });
    const gseen = new Set();
    (Array.isArray(data.history) ? data.history : []).forEach(g => {
      let c = null; try { c = cleanGame(g); } catch (e) { c = null; }
      if (c && !gseen.has(c.id)) { gseen.add(c.id); out.history.push(c); } else out.skipped++;
    });
    const st = data.settings;
    if (st && typeof st === 'object') {
      if (typeof st.flash === 'boolean') out.settings.flash = st.flash;
      if (typeof st.sound === 'boolean') out.settings.sound = st.sound;
    }
    return out;
  }

  const api = {
    IMPOSSIBLE, COUNT_TARGETS, checkout,
    x01New, x01Cur, x01Rem, x01Check, x01Apply, x01Stats,
    cuNew, cuApply, cuAllowed, cuPlayer, cuRoundIdx, cuTarget, cuTotal, cuStats,
    atcNew, atcApply, atcOptions, atcStats,
    summary, records, newRecords,
    applyAction, replay, sanitize
  };
  root.DartLogic = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
