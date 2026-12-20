// Dart score-app: UI, opslag en schermen. Spellogica staat in logic.js.
{
const L = window.DartLogic;
const KEY = 'dartapp-v1';
const VERSION = '2.3.0';
const MODES = { x01: 'x01', count: '20 t/m 15 + bull', atc: '1 t/m 20' };
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const f1 = x => (x ? x.toFixed(1) : '–');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// ---------- opslag ----------
const DEF = () => ({
  v: 1, profiles: [], history: [], current: null, hintOff: false,
  settings: { flash: true, sound: false },
  last: { mode: 'x01', n: 1, pids: [], starter: 0, x01: { start: 501, dbl: true, legs: 1, sets: 1 } }
});
let D = DEF(), startMsg = '';
// Opgeslagen data wordt bij elke start gecontroleerd (zelfde controle als importeren).
// Is er iets mis, dan blijft de ruwe tekst apart bewaard en start de app gewoon.
(function load() {
  let txt = null;
  try { txt = localStorage.getItem(KEY); } catch (e) { return; }
  if (!txt) return;
  const keepDefect = () => { try { localStorage.setItem(KEY + '-defect', txt); } catch (e) {} };
  let raw;
  try { raw = JSON.parse(txt); } catch (e) { raw = null; }
  if (!raw || raw.v !== 1) { keepDefect(); startMsg = 'Opgeslagen gegevens waren onleesbaar en zijn apart bewaard.'; return; }
  const c = L.sanitize(raw);
  if (c.skipped) { keepDefect(); startMsg = c.skipped + ' onleesbare onderdelen overgeslagen (apart bewaard).'; }
  D.profiles = c.profiles; D.history = c.history; D.settings = c.settings;
  D.hintOff = raw.hintOff === true;
  const l = raw.last || {}, x = l.x01 || {}, d = DEF().last;
  D.last = {
    mode: ['x01', 'count', 'atc'].includes(l.mode) ? l.mode : d.mode,
    n: l.n === 2 ? 2 : 1,
    pids: Array.isArray(l.pids) ? l.pids.slice(0, 2).map(id => (D.profiles.some(p => p.id === id && !p.deleted) ? id : '')) : [],
    starter: l.starter === 1 ? 1 : 0,
    x01: { start: [121, 201, 301, 501].includes(x.start) ? x.start : 501, dbl: x.dbl !== false, legs: [1, 2, 3, 5, 7].includes(x.legs) ? x.legs : 1, sets: [1, 2, 3].includes(x.sets) ? x.sets : 1 }
  };
  D.current = loadCurrent(raw.current);
})();
// Lopend potje: beginstand + lijst acties. De stand zelf (s) wordt niet opgeslagen maar opnieuw afgespeeld.
function loadCurrent(c) {
  if (!c || typeof c !== 'object') return null;
  try {
    let init = c.init, log = Array.isArray(c.log) ? c.log : [];
    if (!init && c.s) { init = c.s; log = []; } // v2.2: oude stand wordt beginstand, undo-geschiedenis vervalt
    if (!init || !['x01', 'count', 'atc'].includes(init.mode)) return null;
    if (init.mode !== 'x01' && init.v !== 2) return null; // v1-potjes passen niet op de invoer per beurt
    const s = L.replay(init, log);
    if (s.winner !== null || !Array.isArray(s.names)) return null;
    s.names = s.names.map(n => String(n).slice(0, 24));
    return { init, log, s, endedId: null };
  } catch (e) { return null; }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(D, function (k, v) { return k === 's' && this === D.current ? undefined : v; })); }
  catch (e) { toast('Opslaan mislukt: geheugen vol?', 'bad'); }
}
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}

const activeProfiles = () => D.profiles.filter(p => !p.deleted);
const profile = id => D.profiles.find(p => p.id === id);
function addProfile(name) {
  name = (name || '').trim().slice(0, 24);
  if (!name) return null;
  const p = { id: uid(), name };
  D.profiles.push(p); save();
  return p;
}

// ---------- staat van het scherm ----------
let view = D.current ? 'game' : 'home';
let entry = '', msg = { t: startMsg, c: startMsg ? 'bad' : '' }, statsPid = null, statsMode = 'x01', statsStart = null, statsView = 'overview';

// ---------- feedback ----------
let actx = null;
function beep(kind) {
  if (!D.settings.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = kind === 'bad' ? [220, 165] : [660, 880];
    notes.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * 0.12;
      o.frequency.value = f; o.type = 'triangle';
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.2);
    });
  } catch (e) {}
}
function feedback(kind) { // 'bad' | 'good'
  if (D.settings.flash) {
    const f = $('#flash');
    f.style.background = kind === 'bad' ? 'var(--red)' : 'var(--green)';
    f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
  }
  beep(kind);
}
let toastT;
function toast(t, c) { msg = { t, c: c || '' }; clearTimeout(toastT); }

// ---------- scherm aan ----------
let wl = null;
async function keepAwake(on) {
  try {
    if (on && !wl && 'wakeLock' in navigator && document.visibilityState === 'visible') {
      wl = await navigator.wakeLock.request('screen');
      wl.addEventListener('release', () => { wl = null; });
    } else if (!on && wl) { const w = wl; wl = null; await w.release(); }
  } catch (e) { wl = null; }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') keepAwake(view === 'game'); });

// ---------- dialogen ----------
function openOv(html, focusSel) {
  $('#dlg').innerHTML = html; $('#ov').hidden = false;
  const el = focusSel ? $('#dlg ' + focusSel) : $('#dlg button');
  if (el) el.focus();
}
function closeOv() { $('#ov').hidden = true; }
$('#ov').addEventListener('click', e => { if (e.target.id === 'ov' && !$('#ov').dataset.lock) closeOv(); });
function confirmDlg(text, yesLabel, onYes) {
  delete $('#ov').dataset.lock;
  openOv(`<h2>${esc(text)}</h2><div class="row"><button class="sbtn red" id="y">${esc(yesLabel)}</button><button class="sbtn" id="n">Annuleer</button></div>`);
  $('#y').onclick = () => { closeOv(); onYes(); };
  $('#n').onclick = closeOv;
}
function nameDlg(title, value, onOk) {
  delete $('#ov').dataset.lock;
  openOv(`<form id="nf"><h2>${esc(title)}</h2><input id="nm" maxlength="24" autocomplete="off" autocapitalize="words" value="${esc(value || '')}" placeholder="Naam"><div class="row"><button class="sbtn pri" type="submit">Opslaan</button><button class="sbtn" type="button" id="n">Annuleer</button></div></form>`, '#nm');
  $('#nf').onsubmit = e => { e.preventDefault(); const v = $('#nm').value.trim(); if (!v) return; closeOv(); onOk(v); };
  $('#n').onclick = closeOv;
}

// ---------- spel starten en spelen ----------
function startGame() {
  const l = D.last, pids = l.pids.slice(0, l.n);
  const players = pids.map(id => profile(id)).filter(Boolean).map(p => ({ id: p.id, name: p.name }));
  if (players.length !== l.n) { toast('Kies ' + (l.n === 1 ? 'een speler' : 'twee spelers'), 'bad'); render(); return; }
  if (l.n === 2 && players[0].id === players[1].id) { toast('Kies twee verschillende spelers', 'bad'); render(); return; }
  const st = l.n === 2 ? l.starter : 0;
  const xcfg = Object.assign({}, l.x01, l.n === 1 ? { sets: 1 } : {});
  const s = l.mode === 'x01' ? L.x01New(xcfg, players, st) : l.mode === 'count' ? L.cuNew({}, players, st) : L.atcNew({}, players, st);
  D.current = { init: JSON.parse(JSON.stringify(s)), log: [], s, endedId: null };
  entry = ''; msg = { t: '', c: '' }; view = 'game';
  save(); render();
}
// Voert een spelactie uit en zet hem in het log. after(ev, s) mag feedback geven.
function act(action, after) {
  const c = D.current; if (!c || c.s.winner !== null) return;
  let ev;
  try { ev = L.applyAction(c.s, action); } catch (e) { c.s = L.replay(c.init, c.log); toast(e.message, 'bad'); render(); return; }
  c.log.push(action);
  if (after) after(ev, c.s);
  if (ev === 'match') { finishMatch(); return; }
  save(); render();
}
function undo() {
  const c = D.current; if (!c || !c.log.length) return;
  if (c.endedId) { D.history = D.history.filter(h => h.id !== c.endedId); c.endedId = null; }
  c.log.pop(); c.s = L.replay(c.init, c.log);
  entry = ''; toast('Teruggedraaid', 'ok'); closeOv(); delete $('#ov').dataset.lock;
  save(); render();
}
function finishMatch() {
  const c = D.current, s = c.s, sum = L.summary(s);
  D.history.push(sum); c.endedId = sum.id;
  save(); feedback('good'); render(); showEnd(sum);
}
function quitGame() {
  confirmDlg('Potje stoppen? Het telt dan niet mee.', 'Stoppen', () => { D.current = null; view = 'home'; save(); render(); });
}
function showEnd(sum) {
  const s = D.current.s;
  const recs = sum.players.flatMap(p => L.newRecords(D.history, sum, p.id).map(r => (sum.players.length > 1 ? p.name + ': ' : '') + r));
  let title;
  if (s.winner === -1) title = 'Gelijkspel';
  else if (sum.players.length === 1) title = s.mode === 'x01' ? 'Uitgegooid' : s.mode === 'count' ? sum.players[0].total + ' punten' : sum.players[0].darts + ' pijlen';
  else title = esc(s.names[s.winner]) + ' wint';
  $('#ov').dataset.lock = '1';
  openOv(`<div class="sub">${esc(MODES[s.mode])}${s.mode === 'x01' ? ' · ' + s.cfg.start : ''}</div><div class="big">${title}</div>
    ${recs.length ? `<div class="records">Nieuw record · ${recs.map(esc).join('<br>')}</div>` : ''}
    ${resultTable(sum)}
    <div class="row"><button class="sbtn pri" id="again">Nog een</button><button class="sbtn" id="un2">↶ Terug</button><button class="sbtn" id="home2">Klaar</button></div>`);
  $('#again').onclick = () => { closeOv(); delete $('#ov').dataset.lock; D.current = null; startGame(); };
  $('#un2').onclick = undo;
  $('#home2').onclick = () => { closeOv(); delete $('#ov').dataset.lock; D.current = null; view = 'home'; save(); render(); };
}
function resultTable(sum) {
  const ps = sum.players;
  let rows;
  if (sum.mode === 'x01') rows = [['3-dart gem.', p => f1(p.avg)], ['First 9', p => f1(p.f9)], ['Legs', p => p.legsWon], ['Minste darts', p => p.bestLeg || '–'], ['Hoogste beurt', p => p.hi || '–'], ['100+ · 140+ · 180', p => p.t100 + ' · ' + p.t140 + ' · ' + p.t180], ['Hoogste finish', p => p.bestCo || '–']];
  else if (sum.mode === 'count') rows = [['Totaal', p => p.total]].concat(L.COUNT_TARGETS.map(t => [t === 25 ? 'Bull' : String(t), p => (p.per && p.per[t] ? p.per[t].pts : '–')]));
  else rows = [['Pijlen', p => (p.finished === false ? '–' : (p.darts || p.turns * 3))], ['Beurten', p => p.turns], ['Eindstand', p => (p.finished === false ? 'op ' + (p.target || '?') : 'klaar')]].filter(([l]) => l !== 'Eindstand' || ps.length > 1);
  return `<table><thead><tr><th></th>${ps.map(p => `<th>${esc(p.name)}</th>`).join('')}</tr></thead><tbody>${rows.map(([l, f]) => `<tr><td>${l}</td>${ps.map(p => `<td>${esc(f(p))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

// ---------- x01 invoer ----------
function x01Submit(raw) {
  const c = D.current; if (!c || c.s.winner !== null) return;
  if (raw === '') { toast('Typ eerst een score', 'bad'); render(); return; }
  const val = +raw, s = c.s, chk = L.x01Check(s, val);
  if (chk.kind === 'invalid') { toast(chk.msg, 'bad'); feedback('bad'); render(); return; }
  if (chk.kind === 'checkout') {
    delete $('#ov').dataset.lock;
    openOv(`<h2>Uit! Met hoeveel darts?</h2><div class="row">${[1, 2, 3].filter(d => d >= chk.minDarts).map(d => `<button class="sbtn pri" data-d="${d}" style="font-size:30px;min-height:64px">${d}</button>`).join('')}</div><div class="row"><button class="sbtn" id="cx">Annuleer</button></div>`);
    $('#dlg').querySelectorAll('[data-d]').forEach(b => b.onclick = () => {
      closeOv(); entry = '';
      const name = s.names[L.x01Cur(s)];
      act({ t: 'x', v: val, d: +b.dataset.d }, (ev, st) => { if (ev === 'leg' || ev === 'set') { feedback('good'); toast(name + ' wint de ' + ev + '. ' + st.names[st.leg.starter] + ' begint.', 'ok'); } });
    });
    $('#cx').onclick = closeOv;
    return;
  }
  entry = '';
  act({ t: 'x', v: val }, ev => {
    if (ev === 'bust') { feedback('bad'); toast(chk.msg, 'bad'); }
    else if (val === 180) { feedback('good'); toast('180!', 'ok'); }
    else toast('', '');
  });
}
function x01Key(k) {
  if (k === 'del') entry = entry.slice(0, -1);
  else if (k === 'ok') { x01Submit(entry); return; }
  else if (entry.length < 3) entry = (entry + k).replace(/^0+(?=\d)/, '');
  msg = { t: '', c: '' }; render();
}
document.addEventListener('keydown', e => {
  if (view !== 'game' || !D.current || D.current.s.mode !== 'x01' || !$('#ov').hidden) return;
  if (e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey) return;
  if (/^\d$/.test(e.key)) x01Key(e.key);
  else if (e.key === 'Backspace') x01Key('del');
  else if (e.key === 'Enter') { e.preventDefault(); x01Key('ok'); }
});

// ---------- render ----------
function render() {
  const a = $('#app');
  if (view === 'game' && D.current) renderGame(a);
  else { if (view === 'game') view = 'home'; renderShell(a); }
  keepAwake(view === 'game' && D.current && D.current.s.winner === null);
}
function tabs() {
  const items = [['home', 'Spelen'], ['stats', 'Stats'], ['profiles', 'Spelers'], ['settings', 'Instellingen']];
  return `<nav class="tabs">${items.map(([v, l]) => `<button data-nav="${v}" ${view === v ? 'aria-current="page"' : ''}>${l}</button>`).join('')}</nav>`;
}
const TITLES = { home: 'Dart', stats: 'Stats', profiles: 'Spelers', settings: 'Instellingen' };
function renderShell(a) {
  const body = view === 'stats' ? statsHtml() : view === 'profiles' ? profilesHtml() : view === 'settings' ? settingsHtml() : homeHtml();
  a.innerHTML = `<div class="head"><h1>${TITLES[view]}</h1></div><div class="scroll">${body}</div>${view === 'home' ? '<button class="cta" id="go">Start</button>' : ''}${tabs()}`;
  a.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => { view = b.dataset.nav; if (view === 'stats') statsView = 'overview'; msg = { t: '', c: '' }; render(); a.querySelector('.scroll').scrollTop = 0; });
  if (view === 'stats') bindStats(a); else if (view === 'profiles') bindProfiles(a); else if (view === 'settings') bindSettings(a); else bindHome(a);
}
const pills = (id, vals, cur, lab) => `<div class="pills" data-seg="${id}">${vals.map(v => `<button type="button" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${lab ? lab(v) : v}</button>`).join('')}</div>`;

// ----- start -----
function isIOS() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
function isStandalone() { return navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches); }
function homeHtml() {
  const l = D.last, profs = activeProfiles();
  const hint = isIOS() && !isStandalone() && !D.hintOff ? `<div class="txt"><b>Zet Dart op je beginscherm.</b> Tik in Safari op de Deel-knop en kies <b>Zet op beginscherm</b>. Dan opent de app schermvullend en werkt hij offline.
    <div class="note">Safari en de app op je beginscherm bewaren hun gegevens apart. Installeer dus eerst en speel daarna in de app.</div>
    <button class="sbtn" id="hintx" style="margin-top:10px">Begrepen</button></div>` : '';
  const running = D.current ? `<div class="banner"><span class="sp"><b>Potje bezig</b><br><span class="msg" style="text-align:left">${esc(MODES[D.current.s.mode])}</span></span><button class="sbtn pri" id="resume">Verder</button></div>` : '';
  const opt = (id, b, sub) => `<button class="opt" data-mode="${id}" aria-pressed="${l.mode === id}"><span class="stripe"></span><span class="l"><b>${b}</b><span>${sub}</span></span><span class="r"></span></button>`;
  const slot = i => `<select data-slot="${i}" aria-label="Speler ${i + 1}"><option value="">Kies speler ${i + 1}</option>${profs.map(p => `<option value="${esc(p.id)}" ${p.id === l.pids[i] ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}<option value="__new">+ Nieuwe speler</option></select>`;
  const names = [0, 1].map(i => (profile(l.pids[i]) || { name: 'Speler ' + (i + 1) }).name);
  return `${hint}${running}
  <div class="sec">Spel</div>
  ${opt('x01', 'x01', '121 · 201 · 301 · 501')}
  ${opt('count', '20 t/m 15 + bull', '7 rondes, punten per beurt, max 63')}
  ${opt('atc', '1 t/m 20', 'rond de klok, minste beurten')}
  ${l.mode === 'x01' ? `<div class="sec">Startscore</div>${pills('start', [121, 201, 301, 501], l.x01.start)}
   <div class="sec">Uitgooien</div>${pills('dbl', [1, 0], l.x01.dbl ? 1 : 0, v => (v ? 'Double out' : 'Single out'))}
   <div class="sec">${l.n === 2 ? 'Legs (first to)' : 'Aantal legs'}</div>${pills('legs', [1, 2, 3, 5, 7], l.x01.legs)}
   ${l.n === 2 ? `<div class="sec">Sets (first to)</div>${pills('sets', [1, 2, 3], l.x01.sets)}` : ''}` : ''}
  <div class="sec">Spelers</div>${pills('n', [1, 2], l.n, v => (v === 1 ? '1 speler' : '2 spelers'))}
  <div style="display:grid;gap:2px;margin-top:2px">${slot(0)}${l.n === 2 ? slot(1) : ''}</div>
  ${l.n === 2 ? `<div class="sec">Wie begint</div>${pills('starter', [0, 1], l.starter, v => esc(names[v]))}` : ''}
  ${msg.t ? `<div class="err">${esc(msg.t)}</div>` : ''}`;
}
function bindHome(a) {
  const l = D.last;
  const h = $('#hintx'); if (h) h.onclick = () => { D.hintOff = true; save(); render(); };
  const rs = $('#resume'); if (rs) rs.onclick = () => { view = 'game'; render(); };
  a.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { l.mode = b.dataset.mode; msg = { t: '', c: '' }; save(); render(); });
  a.querySelectorAll('[data-seg]').forEach(g => g.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const v = b.dataset.v, k = g.dataset.seg;
    if (k === 'start') l.x01.start = +v; else if (k === 'dbl') l.x01.dbl = v === '1'; else if (k === 'legs') l.x01.legs = +v; else if (k === 'sets') l.x01.sets = +v; else if (k === 'n') l.n = +v; else if (k === 'starter') l.starter = +v;
    msg = { t: '', c: '' }; save(); render();
  });
  a.querySelectorAll('[data-slot]').forEach(sel => sel.onchange = () => {
    const i = +sel.dataset.slot;
    if (sel.value === '__new') {
      sel.value = l.pids[i] || '';
      nameDlg('Nieuwe speler', '', v => { const p = addProfile(v); if (p) { l.pids[i] = p.id; save(); } render(); });
      return;
    }
    l.pids[i] = sel.value; msg = { t: '', c: '' }; save(); render();
  });
  $('#go').onclick = () => {
    if (D.current) { confirmDlg('Het lopende potje stoppen en een nieuw beginnen?', 'Nieuw potje', () => { D.current = null; startGame(); }); return; }
    startGame();
  };
}

// ----- spelscherm -----
function renderGame(a) {
  const s = D.current.s;
  const head = s.mode === 'x01'
    ? `<b>${s.cfg.start}</b> · ${s.cfg.dbl ? 'double' : 'single'} out · ${s.names.length === 1 ? s.cfg.legs + (s.cfg.legs > 1 ? ' legs' : ' leg') : 'first to ' + s.cfg.legs + (s.cfg.sets > 1 ? ' · sets ' + s.cfg.sets : '')} · leg ${s.legCount + 1}`
    : s.mode === 'count' ? '<b>20 t/m 15 + bull</b>' : `<b>1 t/m 20</b> · ronde ${Math.max(...s.players.map(p => p.turns)) + (s.players[s.p].turns >= Math.max(...s.players.map(p => p.turns)) ? 1 : 0)}`;
  const body = s.mode === 'x01' ? x01Html(s) : s.mode === 'count' ? countHtml(s) : atcHtml(s);
  a.innerHTML = `<div class="head"><div class="t">${head}</div><button class="quit" id="quit">Stoppen</button></div>${body}`;
  $('#quit').onclick = quitGame;
  $('#un').onclick = undo;
  a.querySelectorAll('[data-k]').forEach(b => b.onclick = () => x01Key(b.dataset.k));
  a.querySelectorAll('[data-q]').forEach(b => b.onclick = () => x01Submit(b.dataset.q));
  a.querySelectorAll('[data-c]').forEach(b => b.onclick = () => act({ t: 'c', v: +b.dataset.c }));
  a.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
    if (b.dataset.a !== 'klaar') { act({ t: 'a', to: +b.dataset.a }); return; }
    delete $('#ov').dataset.lock;
    openOv(`<h2>Klaar! Met welke pijl?</h2><div class="row">${[1, 2, 3].map(d => `<button class="sbtn pri" data-d="${d}" style="font-size:30px;min-height:64px">${d}e</button>`).join('')}</div><div class="row"><button class="sbtn" id="cx">Annuleer</button></div>`);
    $('#dlg').querySelectorAll('[data-d]').forEach(x => x.onclick = () => { closeOv(); const d = +x.dataset.d; act({ t: 'a', to: 'klaar', d }); });
    $('#cx').onclick = closeOv;
  });
}
const undoBtn = () => `<button class="undo" id="un" ${D.current.log.length ? '' : 'disabled'}>↶ Ongedaan maken</button>`;
function x01Html(s) {
  const p = L.x01Cur(s);
  const rows = s.names.map((nm, i) => {
    const on = i === p, r = L.x01Rem(s, i), st = L.x01Stats(s, i), co = on ? L.checkout(r, s.cfg.dbl) : null;
    const lt = s.leg.turns.slice().reverse().find(t => t.p === i), pl = s.players[i];
    const dots = s.cfg.legs > 1 && s.cfg.legs <= 7 ? `<span class="dots">${Array.from({ length: s.cfg.legs }, (_, k) => `<i class="${k < pl.legs ? 'w' : ''}"></i>`).join('')}</span>` : `<span>legs <b>${pl.legs}</b></span>`;
    return `<div class="pr ${on ? 'on' : ''}"><span class="stripe"></span><div class="who"><div class="nm">${esc(nm)}</div><div class="meta">${dots}${s.cfg.sets > 1 ? `<span>sets <b>${pl.sets}</b></span>` : ''}<span>gem. <b>${f1(st.avg)}</b></span><span>laatste <b>${lt ? (lt.bust ? 'bust' : lt.s) : '–'}</b></span></div></div><div class="score">${r}</div></div>${co ? `<button class="finish" data-q="${r}" aria-label="Uitgegooid: ${r}"><small>finish</small>${esc(co.arr.join(' · '))}<span class="uit">Uit ✓</span></button>` : ''}`;
  }).join('');
  return `<div class="rows">${rows}</div>
  <div class="input">
   <div class="entry"><span class="v ${entry ? '' : 'ph'}">${entry || 'Score'}</span><span class="msg ${msg.c}" aria-live="polite">${esc(msg.t || (s.names.length > 1 ? s.names[p] + ' gooit' : ''))}</span></div>
   <div class="lab">Snel</div>
   <div class="chips">${[26, 41, 45, 60, 81, 85, 100, 140, 180, 0].map(v => `<button class="chip ${v === 0 ? 'z' : ''}" data-q="${v}">${v === 0 ? '0 · mis' : v}</button>`).join('')}</div>
   <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button class="key" data-k="${d}">${d}</button>`).join('')}<button class="key del" data-k="del" aria-label="Wissen">⌫</button><button class="key" data-k="0">0</button><button class="key ok" data-k="ok">OK</button></div>
   ${undoBtn()}
  </div>`;
}
function countHtml(s) {
  const tgt = L.cuTarget(s), ri = L.cuRoundIdx(s), p = L.cuPlayer(s), bull = tgt === 25;
  const track = L.COUNT_TARGETS.map((t, k) => `<div class="${k < ri ? 'done' : k === ri ? 'now' : ''}">${t === 25 ? 'B' : t}<small>${k < ri ? '✓' : k === ri ? 'nu' : ''}</small></div>`).join('');
  const rows = s.names.map((nm, i) => {
    const mine = s.turns.filter(t => t.p === i), last = mine[mine.length - 1];
    return `<div class="pr ${i === p ? 'on' : ''}"><span class="stripe"></span><div class="who"><div class="nm">${esc(nm)}</div><div class="meta"><span>laatste <b>${last ? last.pts : '–'}</b></span><span>beurt <b>${Math.min(mine.length + (i === p ? 1 : 0), 7)}/7</b></span></div></div><div class="score">${L.cuTotal(s, i)}</div></div>`;
  }).join('');
  return `<div class="track">${track}</div><div class="rows">${rows}</div>
  <div class="input">
   <div class="target"><span class="num">${bull ? 'Bull' : tgt}</span><span class="lab">${s.names.length > 1 ? esc(s.names[p]) + ' · ' : ''}punten deze beurt?</span></div>
   ${msg.t ? `<div class="msg ${msg.c}" style="text-align:left;padding:0 4px">${esc(msg.t)}</div>` : ''}
   <div class="grid">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(v => `<button class="g ${v === 0 ? 'zero' : ''}" data-c="${v}" ${L.cuAllowed(tgt, v) ? '' : 'disabled'}>${v}${v === 0 ? '<small>mis</small>' : ''}</button>`).join('')}</div>
   <div class="hint">${bull ? 'Bull 2 · bullseye 3' : 'Enkel 1 · dubbel 2 · triple 3'}</div>
   ${undoBtn()}
  </div>`;
}
function atcHtml(s) {
  const rows = s.names.map((nm, i) => {
    const pl = s.players[i];
    return `<div class="pr ${i === s.p ? 'on' : ''}"><span class="stripe"></span><div class="who"><div class="nm">${esc(nm)}</div><div class="meta"><span>beurten <b>${pl.turns}</b></span>${pl.finished ? '<span><b>klaar</b></span>' : ''}</div></div><div class="score">${pl.finished ? '✓' : pl.target}</div></div>`;
  }).join('');
  const t = s.players[s.p].target, opts = L.atcOptions(t);
  return `<div class="rows">${rows}</div>
  <div class="input">
   <div class="target"><span class="lab">${s.names.length > 1 ? esc(s.names[s.p]) + ' · ' : ''}stond op ${t} · waar sta je nu?</span></div>
   <div class="grid">${opts.map(v => `<button class="g ${v === t ? 'zero' : ''}" data-a="${v}">${v}${v === t ? '<small>niets</small>' : ''}</button>`).join('')}<button class="g fin" data-a="klaar">Klaar<small>20 geraakt of eroverheen${s.names.length > 1 ? ' · potje eindigt' : ''}</small></button></div>
   ${undoBtn()}
  </div>`;
}

// ----- stats -----
function statPlayers() {
  const ids = [...new Set(D.history.flatMap(h => h.players.map(p => p.id)))];
  const act = activeProfiles().map(p => p.id);
  return act.filter(id => ids.includes(id)).concat(ids.filter(id => !act.includes(id)));
}
const nameOf = id => (profile(id) || {}).name || (D.history.flatMap(h => h.players).find(p => p.id === id) || {}).name || '?';
function overviewHtml() {
  const ids = statPlayers();
  if (!ids.length) return `<div class="txt">Nog geen potjes. Speel er een, dan verschijnen hier je records.</div>`;
  return ids.map(id => {
    const R = L.records(D.history, id);
    const x = [121, 201, 301, 501].filter(k => R.x01[k]);
    const cell = (v, l) => `<div class="rec"><div class="num">${esc(v)}</div><small>${l}</small></div>`;
    return `<button class="hrow" data-pl="${esc(id)}" style="margin-top:10px;background:var(--bar2)"><span>${esc(nameOf(id))}</span><span>${R.games} potjes ›</span></button>
      <div class="recs">${x.map(k => cell(R.x01[k].bestLeg || '–', 'x01 ' + k + ' · minste darts') + cell(f1(R.x01[k].bestAvg), 'x01 ' + k + ' · beste gem.')).join('')}
      ${cell(R.x01BestCo || '–', 'hoogste finish')}${cell(R.x01T180, "180's")}
      ${cell(R.count || '–', '20 t/m 15 · hoogste')}${cell(R.atcDarts || '–', '1 t/m 20 · minste pijlen')}</div>`;
  }).join('') + '<div class="txt" style="background:none">Tik op een speler voor grafieken en geschiedenis.</div>';
}
function statsHtml() {
  const opts = statPlayers();
  if (statsView === 'overview' || !opts.length) return overviewHtml();
  if (!statsPid || !opts.includes(statsPid)) statsPid = opts[0];
  const mine = D.history.filter(h => h.players.some(p => p.id === statsPid));
  const R = L.records(D.history, statsPid), me = h => h.players.find(p => p.id === statsPid);
  const starts = [121, 201, 301, 501].filter(k => R.x01[k]);
  if (!statsStart || !starts.includes(statsStart)) statsStart = starts.includes(D.last.x01.start) ? D.last.x01.start : starts[0];
  let body = '';
  if (statsMode === 'x01') {
    if (!starts.length) body = '<div class="txt">Nog geen x01-potjes.</div>';
    else {
      const r = R.x01[statsStart], g = mine.filter(h => h.mode === 'x01' && h.cfg.start === statsStart).slice(-20);
      body = `${starts.length > 1 ? pills('sstart', starts, statsStart) : ''}<div class="recs" style="margin-top:2px">
        <div class="rec"><div class="num">${r.bestLeg || '–'}</div><small>minste darts ${statsStart}</small></div>
        <div class="rec"><div class="num">${f1(r.bestAvg)}</div><small>beste gemiddelde</small></div>
        <div class="rec"><div class="num">${R.x01BestCo || '–'}</div><small>hoogste finish</small></div>
        <div class="rec"><div class="num">${R.x01T180}</div><small>180's</small></div></div>
        <div class="sec">Gemiddelde per potje · ${statsStart}</div>${chartBox(g.map(h => me(h).avg))}`;
    }
  } else if (statsMode === 'count') {
    const g = mine.filter(h => h.mode === 'count');
    if (!g.length) body = '<div class="txt">Nog geen potjes 20 t/m 15.</div>';
    else {
      const avg = L.COUNT_TARGETS.map(t => [t, g.reduce((a, h) => a + ((me(h).per && me(h).per[t]) ? me(h).per[t].pts : 0), 0) / g.length]);
      body = `<div class="recs"><div class="rec"><div class="num">${R.count}</div><small>hoogste (max 63)</small></div><div class="rec"><div class="num">${f1(g.reduce((a, h) => a + me(h).total, 0) / g.length)}</div><small>gemiddeld</small></div></div>
        <div class="sec">Score per potje</div>${chartBox(g.slice(-20).map(h => me(h).total))}
        <div class="sec">Gemiddeld per doel (max 9)</div><div class="bars">${avg.map(([t, v]) => `<div class="b"><span>${t === 25 ? 'Bull' : t}</span><span class="t"><i style="width:${(v / 9 * 100).toFixed(1)}%"></i></span><span>${v.toFixed(1)}</span></div>`).join('')}</div>`;
    }
  } else {
    const g = mine.filter(h => h.mode === 'atc');
    if (!g.length) body = '<div class="txt">Nog geen potjes 1 t/m 20.</div>';
    else {
      const stuck = {}; g.forEach(h => Object.entries(me(h).stuck || {}).forEach(([n, c]) => { stuck[n] = (stuck[n] || 0) + c; }));
      const top = Object.entries(stuck).sort((x, y) => y[1] - x[1]).slice(0, 6), mx = Math.max(1, ...top.map(x => x[1]));
      const fin = g.filter(h => me(h).finished !== false), dd = h => me(h).darts || me(h).turns * 3;
      body = `<div class="recs"><div class="rec"><div class="num">${R.atcDarts || '–'}</div><small>minste pijlen</small></div><div class="rec"><div class="num">${fin.length ? f1(fin.reduce((a, h) => a + dd(h), 0) / fin.length) : '–'}</div><small>gemiddeld (pijlen)</small></div></div>
        <div class="sec">Pijlen per potje (lager is beter)</div>${chartBox(fin.slice(-20).map(dd))}
        ${top.length ? `<div class="sec">Hier bleef je het vaakst hangen</div><div class="bars">${top.map(([n, c]) => `<div class="b"><span>${n}</span><span class="t"><i style="width:${(c / mx * 100).toFixed(1)}%"></i></span><span>${c}×</span></div>`).join('')}</div>` : ''}`;
    }
  }
  const hist = mine.slice().reverse().slice(0, 40).map(h => {
    const p = me(h), d = new Date(h.date);
    const res = h.mode === 'x01' ? `gem. ${f1(p.avg)}${p.bestLeg ? ' · ' + p.bestLeg + ' darts' : ''}` : h.mode === 'count' ? p.total + ' pt' : (p.finished === false ? p.turns + ' beurten' : (p.darts || p.turns * 3) + ' pijlen');
    const who = h.players.length > 1 ? (h.winner === -1 ? ' · gelijk' : (h.players[h.winner] && h.players[h.winner].id === statsPid ? ' · gewonnen' : ' · verloren')) : '';
    return `<button class="hrow" data-h="${esc(h.id)}"><span>${esc(MODES[h.mode])}${h.mode === 'x01' ? ' ' + esc(h.cfg.start) : ''}</span><span>${d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })} · ${res}${who}</span></button>`;
  }).join('');
  return `<button class="hrow" id="sback" style="background:var(--bar2)"><span>‹ Alle spelers</span><span></span></button>${opts.length > 1 ? `<select id="spid" aria-label="Speler" style="margin-top:2px">${opts.map(id => `<option value="${esc(id)}" ${id === statsPid ? 'selected' : ''}>${esc(nameOf(id))}</option>`).join('')}</select>` : `<div class="hrow"><span>${esc(nameOf(statsPid))}</span><span></span></div>`}
    <div style="margin-top:2px">${pills('smode', ['x01', 'count', 'atc'], statsMode, v => ({ x01: 'x01', count: '20–15', atc: '1–20' })[v])}</div>
    ${body}
    <div class="sec">Geschiedenis (${mine.length})</div>${hist || '<div class="txt">Nog geen potjes.</div>'}`;
}
function chartBox(vals) { return vals.length ? `<div class="chart" data-vals="${vals.map(v => +(+v).toFixed(2)).join(',')}"><svg></svg></div>` : ''; }
function drawCharts() {
  document.querySelectorAll('.chart').forEach(c => {
    const svg = c.querySelector('svg'), W = c.clientWidth, H = c.clientHeight;
    if (!W) return;
    const v = c.dataset.vals.split(',').map(Number);
    const lo = Math.min(...v), hi = Math.max(...v), pad = (hi - lo) * 0.15 || 5;
    const y0 = Math.max(0, lo - pad), y1 = hi + pad, L0 = 40, B = 20;
    const x = i => L0 + (v.length === 1 ? (W - L0 - 16) / 2 : i * (W - L0 - 16) / (v.length - 1));
    const y = val => 10 + (H - B - 10) * (1 - (val - y0) / (y1 - y0));
    const ticks = [y0, (y0 + y1) / 2, y1];
    const line = v.map((val, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(val).toFixed(1)).join('');
    svg.innerHTML = ticks.map(t => `<line x1="${L0}" x2="${W - 8}" y1="${y(t)}" y2="${y(t)}" stroke="#2a2a2a"/><text x="${L0 - 8}" y="${y(t) + 4}" text-anchor="end" font-size="12" fill="#8c8c86" font-family="Barlow Condensed" font-weight="700">${Math.round(t)}</text>`).join('')
      + `<path d="${line}" fill="none" stroke="#18b45b" stroke-width="3" stroke-linejoin="round"/>`
      + v.map((val, i) => `<rect x="${x(i) - 3.5}" y="${y(val) - 3.5}" width="7" height="7" fill="${i === v.length - 1 ? '#f5f5f2' : '#18b45b'}"/>`).join('')
      + `<text x="${W - 8}" y="${H - 5}" text-anchor="end" font-size="11" fill="#8c8c86">nu</text><text x="${L0}" y="${H - 5}" font-size="11" fill="#8c8c86">eerder</text>`;
  });
}
const chartRO = new ResizeObserver(() => drawCharts());
function bindStats(a) {
  a.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => { statsPid = b.dataset.pl; statsView = 'detail'; render(); a.querySelector('.scroll').scrollTop = 0; });
  const bk = $('#sback'); if (bk) bk.onclick = () => { statsView = 'overview'; render(); };
  const sp = $('#spid'); if (sp) sp.onchange = () => { statsPid = sp.value; render(); };
  a.querySelectorAll('[data-seg]').forEach(g => g.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (g.dataset.seg === 'smode') statsMode = b.dataset.v; else statsStart = +b.dataset.v;
    render();
  });
  a.querySelectorAll('[data-h]').forEach(b => b.onclick = () => {
    const h = D.history.find(x => x.id === b.dataset.h); if (!h) return;
    delete $('#ov').dataset.lock;
    openOv(`<div class="sub">${new Date(h.date).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })}</div><h2>${esc(MODES[h.mode])}${h.mode === 'x01' ? ' ' + esc(h.cfg.start) : ''}</h2>${resultTable(h)}<div class="row"><button class="sbtn" id="cl">Sluiten</button></div>`);
    $('#cl').onclick = closeOv;
  });
  chartRO.disconnect(); a.querySelectorAll('.chart').forEach(c => chartRO.observe(c));
  drawCharts();
}

// ----- spelers -----
function profilesHtml() {
  const ps = activeProfiles();
  return `${ps.map(p => {
    const n = D.history.filter(h => h.players.some(x => x.id === p.id)).length;
    return `<div class="banner"><span class="sp"><b>${esc(p.name)}</b><br><span class="msg" style="text-align:left">${n} potjes</span></span><button class="sbtn" data-ren="${esc(p.id)}">Naam</button><button class="sbtn" data-del="${esc(p.id)}" aria-label="Verwijder ${esc(p.name)}">✕</button></div>`;
  }).join('') || '<div class="txt">Nog geen spelers.</div>'}
  <div style="padding:12px 12px 0"><button class="sbtn pri" id="addp" style="width:100%;min-height:52px">+ Nieuwe speler</button></div>
  <div class="txt" style="background:none">Stats horen bij de speler, dus een andere naam geven is veilig. Verwijderen bewaart de oude potjes.</div>`;
}
function bindProfiles(a) {
  $('#addp').onclick = () => nameDlg('Nieuwe speler', '', v => { addProfile(v); render(); });
  a.querySelectorAll('[data-ren]').forEach(b => b.onclick = () => {
    const p = profile(b.dataset.ren);
    nameDlg('Naam wijzigen', p.name, v => { p.name = v.slice(0, 24); D.history.forEach(h => h.players.forEach(x => { if (x.id === p.id) x.name = p.name; })); save(); render(); });
  });
  a.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
    const p = profile(b.dataset.del);
    confirmDlg(p.name + ' verwijderen?', 'Verwijderen', () => { p.deleted = true; D.last.pids = D.last.pids.map(id => (id === p.id ? '' : id)); save(); render(); });
  });
}

// ----- instellingen en back-up -----
function settingsHtml() {
  return `<div class="sec">Feedback</div>
    <label class="check"><input type="checkbox" id="sflash" ${D.settings.flash ? 'checked' : ''}> Scherm laat oplichten bij bust, 180 en winst</label>
    <label class="check"><input type="checkbox" id="ssound" ${D.settings.sound ? 'checked' : ''}> Kort geluid (niet als je iPhone op stil staat)</label>
    <div class="sec">Back-up</div>
    <div class="txt">${D.history.length} potjes en ${activeProfiles().length} spelers, alleen op dit toestel.</div>
    <div class="pills"><button id="exp">Exporteren</button><button id="cpy">Kopiëren</button></div>
    <div class="sec">Importeren</div>
    <input type="file" id="impf" accept="application/json,.json,text/plain">
    <textarea id="impt" placeholder="…of plak hier een export" style="margin-top:2px"></textarea>
    <div class="pills" style="margin-top:2px"><button id="imp">Importeren (vervangt alles)</button></div>
    ${msg.t ? `<div class="err" style="color:${msg.c === 'ok' ? 'var(--green)' : 'var(--red)'}">${esc(msg.t)}</div>` : ''}
    <div class="sec">Over</div>
    <div class="txt">Dart ${VERSION}. Werkt offline, zonder account of server.${D.hintOff ? '<br><button class="sbtn" id="hinton" style="margin-top:10px">Installatie-uitleg weer tonen</button>' : ''}</div>`;
}
function exportJson() { return JSON.stringify({ app: 'dart', v: 1, exported: new Date().toISOString(), profiles: D.profiles, history: D.history, settings: D.settings }); }
function bindSettings() {
  $('#sflash').onchange = e => { D.settings.flash = e.target.checked; save(); };
  $('#ssound').onchange = e => { D.settings.sound = e.target.checked; save(); if (e.target.checked) beep('good'); };
  const hon = $('#hinton'); if (hon) hon.onclick = () => { D.hintOff = false; save(); view = 'home'; render(); };
  $('#exp').onclick = async () => {
    const txt = exportJson(), d = new Date(), name = `dart-backup-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`;
    try {
      const file = new File([txt], name, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Dart back-up' }); toast('Back-up gedeeld', 'ok'); render(); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(txt); toast('Delen kan hier niet; back-up is gekopieerd', 'ok'); }
    catch (e) { $('#impt').value = txt; toast('Kopieer de tekst hieronder handmatig', 'bad'); return; }
    render();
  };
  $('#cpy').onclick = async () => {
    const txt = exportJson();
    try { await navigator.clipboard.writeText(txt); toast('Gekopieerd', 'ok'); render(); }
    catch (e) { $('#impt').value = txt; $('#impt').select(); }
  };
  $('#impf').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { $('#impt').value = t; }); };
  $('#imp').onclick = () => {
    let data;
    try { data = JSON.parse($('#impt').value); } catch (e) { toast('Dit is geen geldige back-up', 'bad'); render(); return; }
    if (!data || data.app !== 'dart' || !Array.isArray(data.history) || !Array.isArray(data.profiles)) { toast('Dit is geen Dart-back-up', 'bad'); render(); return; }
    const c = L.sanitize(data), skip = c.skipped ? ` ${c.skipped} onleesbare onderdelen worden overgeslagen.` : '';
    confirmDlg(`Importeren: ${c.history.length} potjes en ${c.profiles.filter(p => !p.deleted).length} spelers.${skip} Je huidige gegevens worden vervangen.`, 'Importeren', () => {
      D.profiles = c.profiles; D.history = c.history; D.settings = c.settings;
      D.last.pids = D.last.pids.map(id => (c.profiles.some(p => p.id === id && !p.deleted) ? id : ''));
      D.current = null; save(); toast('Geïmporteerd', 'ok'); render();
    });
  };
}

render();
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
}
