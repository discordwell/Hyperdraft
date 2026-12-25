// The page: one canvas, drawn whole each frame. Pieces ease to where the state says they are; the rules do all the counting.
const { CARDS, DECKS, FIGHTS } = R;
let opt = { fight: 'hour', hard: false, deck: 'plain', seed: 1 };
try { Object.assign(opt, JSON.parse(localStorage.getItem('elves') ?? '{}')); } catch { /* a page without storage plays as well */ }
let lesson = null; // { at, wrong } while it is taught
let S, view, hist = [], busy = false, hurry = 1, sel = null, drag = null, hover = null, pre = null, dark = 0, darkTo = 0, now = 0, shown = null;
let L, hits = [], fx = [];
const pos = new Map(), shake = {}, fall = {};
const clone = (s) => JSON.parse(JSON.stringify(s));

// ---- where things are

function layout() {
  const W = innerWidth, H = innerHeight, phone = H < 560;
  const w = phone ? 844 : 1728, h = phone ? 390 : 934, k = Math.min(W / w, H / h);
  const l = phone
    ? { base: 108, houseX: 14, houseS: 0.42, helperH: 34, foesX: 222, foeH: 82, bar: 7, day: 126, dayH: 78, night: 204, nightH: 58, card: [70, 112], handY: 270, handX: 6, handW: 728, btnX: 746, btnW: 92, f: [11, 13, 17, 26], pane: [11, 13], tok: [78, 26], gap: 4 }
    : { base: 288, houseX: 40, houseS: 1.05, helperH: 86, foesX: 560, foeH: 205, bar: 14, day: 342, dayH: 210, night: 552, nightH: 122, card: [150, 212], handY: 694, handX: 24, handW: 1440, btnX: 1496, btnW: 208, f: [16, 20, 28, 46], pane: [24, 28], tok: [157, 72], gap: 8 };
  const dpr = Math.min(2, devicePixelRatio || 1);
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  L = { ...l, w, h, k, ox: (W - w * k) / 2, oy: (H - h * k) / 2, dpr, phone, cw: (w - l.gap * 6) / 5 };
}
const colX = (i) => L.gap + i * (L.cw + L.gap);
const slot = (i, n) => { const W = (L.w - L.foesX) / n; return { x: L.foesX + W * i, w: W, cx: L.foesX + W * (n === 1 ? 0.68 : i + 0.5) - (L.phone ? 18 : 40) }; };
const doorAt = () => ({ x: L.houseX + 75 * L.houseS, y: L.base });

/** Where the token of a job stands: the column of the day it comes home, two beside each other. */
function tokens(jobs) {
  const seen = {}, out = new Map();
  for (const j of jobs) { const c = Math.min(4, j.left), i = (seen[c] = (seen[c] ?? -1) + 1); out.set(j.id, { col: c, i }); }
  const [tw, th] = L.tok, top = L.day + L.pane[1] * 1.25 + (L.phone ? 6 : 17);
  for (const [id, p] of out) { const many = seen[p.col] >= (L.phone ? 4 : 4); const s = many ? 0.69 : 1, per = many ? 3 : 2; out.set(id, { x: colX(p.col) + (L.cw - per * tw * s - (per - 1) * 2) / 2 + (p.i % per) * (tw * s + 2), y: top + Math.floor(p.i / per) * (th * s + 2), s }); }
  return out;
}
function ease(key, x, y, from, rate = 9) {
  let p = pos.get(key);
  if (!p) { p = { x: from?.x ?? x, y: from?.y ?? y }; pos.set(key, p); }
  const a = 1 - Math.exp(-dt * rate * Math.min(3, hurry)); p.x += (x - p.x) * a; p.y += (y - p.y) * a; p.at = now;
  return p;
}
let dt = 0.016;

// ---- what is being tried

const cardOf = (id) => (id === 'errand' ? 'errand' : S.hand.find((k) => `c${k.id}` === id)?.c);
const keysOf = (id) => R.legal(S).filter((a) => a.key.split('>')[0] === id).map((a) => a.key);
/** The key that a card dropped here would press, or null. */
function dropAt(id, x, y) {
  const keys = keysOf(id), c = CARDS[cardOf(id)];
  if (keys.length === 0 || !c || y > L.handY - (L.phone ? 6 : 14)) return null;
  if (keys.length === 1 && !keys[0].includes('>')) return keys[0];
  let best = null, m = Infinity; const rest = tokens(S.jobs); // where the jobs stand, not where what is tried would move them
  for (const k of keys) {
    const to = k.split('>')[1]; let d = Infinity;
    if (to[0] === 'f') { const live = S.foes.length, i = S.foes.findIndex((f) => f.id === to), s = slot(i, live); d = y < L.day ? Math.abs(x - s.cx) : keys.length === 1 ? 0 : Infinity; if (y < L.day && x < L.foesX - 90 * (L.phone ? 0.5 : 1)) d = Infinity; }
    if (to[0] === 'j') { const p = rest.get(Number(to.slice(1))); d = Math.hypot(x - p.x - (L.tok[0] * p.s) / 2, y - p.y - (L.tok[1] * p.s) / 2); if (d > L.tok[0] * 1.3) d = Infinity; }
    if (to[0] === 'd') { const i = Number(to.slice(1)) - S.turn; if (x >= colX(i) && x < colX(i) + L.cw && y > L.day - 20) d = 0; }
    if (d < m) { m = d; best = k; }
  }
  return best;
}
const tryKey = (key) => { if ((pre?.key ?? null) === key) return; pre = key ? { key, ...R.step(S, key) } : null; look(); };
/** The line ahead with what is being tried; reckoned once for each change. */
function look() {
  const s = pre?.state ?? S;
  shown = { s, days: R.ahead(s, 5), nums: {} };
  const read = (events, day) => { for (const e of events) {
    if (e.t === 'home') for (const id of e.jobs) (shown.nums[`${id}@${day}`] ??= { n: 0, day });
    if ((e.t === 'hit' || e.t === 'shield' || e.t === 'helper') && (e.by ?? e.job) !== undefined) { const v = shown.nums[`${e.by ?? e.job}@${day}`]; if (v) v.n = Math.max(v.n, e.n); }
  } };
  shown.days.forEach((d, i) => read(d.came, i));
}

// ---- playing

async function press(key) {
  if (busy || R.over(S)) return;
  if (!R.legal(S).some((a) => a.key === key)) return;
  const r = R.step(S, key), before = S, wrong = lesson && LESSONS[lesson.at] && !LESSONS[lesson.at].want(key);
  sel = null; pre = null; drag = null; hover = null; hurry = 1;
  if (key === 'end') { hist = []; busy = true; view = clone(S); await playNight(r); }
  else {
    hist = r.events.some((e) => e.t === 'draw') ? [] : [...hist, before];
    if (r.events.some((e) => e.t === 'home')) { busy = true; view = clone(r.state); view.foes = clone(before.foes); view.shield = before.shield; view.helpers = before.helpers; view.jobs = [...view.jobs, ...before.jobs.filter((j) => !r.state.jobs.some((x) => x.id === j.id)).map((j) => ({ ...j, left: 0 }))]; view.hand = before.hand.filter((k) => `c${k.id}` !== key.split('>')[0]); view.landed = before.landed; await wait(260); await playHome(r.events); }
  }
  S = r.state; view = null; busy = false; look();
  if (wrong) { busy = true; view = clone(S); await wait(key === 'end' ? 500 : 1000); S = before; hist = []; view = null; busy = false; pos.clear(); for (const k in fall) delete fall[k]; look(); }
  else if (lesson) { lesson.at++; hist = []; }
}
/** Six small steps on the real board. A move that is not the step's plays out, is seen, and runs back. */
const named = (c) => (key) => { const id = key.split('>')[0]; return cardOf(id) === c; };
const LESSONS = [
  { say: 'You strike through your helpers. Send one for the Axe: drag it to the Clock.', want: named('axe'), from: 'axe', to: 'foe' },
  { say: 'The Axe is home in two days, and strikes then. End the turn.', want: (k) => k === 'end', to: 'end' },
  { say: 'Snowballs take one day: home together with the Axe. Two windows lit, all counts twice.', want: named('snow'), from: 'snow', to: 'foe' },
  { say: 'Tomorrow night the Clock hits for 32. Shutters home that day stop it, and are the third at once: three times.', want: named('boards'), from: 'boards', to: 'road' },
  { say: 'End the turn, and all three come home at once.', want: (k) => k === 'end', to: 'end' },
  { say: 'Whoever is at home stops 4 a night. Keep them all here for this one, and end the turn.', want: (k) => k === 'end', to: 'end' },
];
const teach = () => { begin({}, true); };
/** Real time, so that a slow machine does not stretch the end of a turn; a press hurries it. */
const wait = (ms) => new Promise((ok) => { let left = ms, t = performance.now(); const tick = () => { const n = performance.now(); left -= (n - t) * hurry; t = n; left <= 0 ? ok() : setTimeout(tick, 12); }; tick(); });
const foeAt = (id) => { const i = S.foes.findIndex((f) => f.id === id), s = slot(i, S.foes.length); return { x: s.cx, y: L.base - L.foeH * 0.45 }; };
const pop = (text, x, y, color, size = L.f[3], dur = 1100) => fx.push({ kind: 'pop', text, x, y, color, size, t0: now, dur });
const fly = (from, to, art, size, dur = 380, arc = 90) => { fx.push({ kind: 'fly', from, to, art, size, t0: now, dur, arc: L.phone ? arc * 0.4 : arc }); return wait(dur); };

async function playNight(r) {
  darkTo = 1; await wait(180);
  let i = 0; const ev = r.events, day = ev.findIndex((e) => e.t === 'day'), nightEv = day < 0 ? ev : ev.slice(0, day);
  for (const e of nightEv) {
    const f = view.foes.find((x) => x.id === e.foe), a = foeAt(e.foe), d = doorAt();
    if (e.t === 'blow') {
      fx.push({ kind: 'lunge', id: e.foe, t0: now, dur: 420 });
      await fly(a, { x: d.x + 90 * L.houseS, y: d.y - 50 * L.houseS }, 'claw', L.foeH * (0.25 + Math.min(0.4, e.n / 60)), 290);
      if (e.stopped > 0) pop(`${e.stopped}`, d.x + 150 * L.houseS, d.y - 60 * L.houseS, C.green, L.f[2]);
      if (e.through > 0) { pop(`−${e.through}`, d.x + 30 * L.houseS, d.y - 120 * L.houseS, C.red); shake.house = now; }
      view.hp = e.hp; await wait(130);
    } else if (e.t === 'sack') { view.sack++; pop('1', a.x, a.y - 60, C.red); await wait(260); }
    else if (e.t === 'grow') { pop(`+${f.more}`, a.x, a.y - L.foeH * 0.4, C.red, L.f[2]); f.now = e.now; await wait(160); }
    else if (e.t === 'up') { f.down = false; f.hp = f.max; fx.push({ kind: 'lunge', id: e.foe, t0: now, dur: 420 }); pop('↻', a.x, a.y - 50, C.red); await wait(260); }
    i++;
  }
  if (day < 0) { await wait(400); return; }
  darkTo = 0; view.turn++; view.shield = 0; view.bar = 0; view.landed = 0; view.errand = true;
  for (const j of view.jobs) { j.left--; j.age++; j.wait = Math.min(j.wait, j.left); } for (const f of view.foes) f.today = 0;
  await wait(440);
  await playHome(ev.slice(day + 1));
}

async function playHome(ev) {
  const put = new Map();
  for (const e of ev) {
    if (e.t === 'home') { view.landed = e.n; fx.push({ kind: 'flash', x: e.x, t0: now, dur: 900 }); await wait(340); for (const id of e.jobs) { const p = pos.get(`j${id}`); if (p) put.set(id, { x: p.x + L.tok[0] / 2, y: p.y + L.tok[1] / 2, c: view.jobs.find((j) => j.id === id)?.c }); } }
    else if (e.t === 'again') { const j = view.jobs.find((x) => x.id === e.job); if (j) { j.left = j.t; j.again = false; j.age = 0; j.stay = true; } }
    else if (e.t === 'hit') { const p = put.get(e.by), a = foeAt(e.foe), f = view.foes.find((x) => x.id === e.foe); if (p) await fly(p, a, p.c, L.phone ? 24 : 62, 260); f.hp = e.hp; f.today += e.n; if (f.type === 'grow') f.now = f.hit; shake[e.foe] = now; fx.push({ kind: 'burst', x: a.x, y: a.y, t0: now, dur: 260, n: e.n }); pop(`−${e.n}`, a.x + (fx.length % 3 - 1) * 26, a.y - 30, C.snow, L.f[3] * (e.n > 30 ? 1.35 : 1)); leave(e.by); await wait(80); }
    else if (e.t === 'shield') { const p = put.get(e.job), d = doorAt(); if (p) await fly(p, { x: d.x, y: d.y - 40 }, 'shield', L.phone ? 24 : 62, 300); view.shield += e.n; leave(e.job); }
    else if (e.t === 'helper') { view.helpers += e.n; pop(`+${e.n}`, doorAt().x + 120 * L.houseS, L.base - 90 * L.houseS, C.green); leave(e.job); await wait(200); }
    else if (e.t === 'down' || e.t === 'dead') { const f = view.foes.find((x) => x.id === e.foe); f.down = e.t === 'down'; if (e.t === 'dead') fall[e.foe] ??= now; await wait(180); }
    else if (e.t === 'free') { view.sack = 0; pop(`+${e.n}`, doorAt().x + 120 * L.houseS, L.base - 90 * L.houseS, C.green); }
    else if (e.t === 'draw') { view.jobs = view.jobs.filter((j) => j.left > 0 || j.stay); if (!view.hand.some((k) => k.id === e.card)) view.hand.push({ id: e.card, c: e.c }); await wait(110); }
  }
  view.jobs = view.jobs.filter((j) => j.left > 0 || j.stay);
  await wait(120);
}
const leave = (id) => { view.jobs = view.jobs.filter((j) => j.id !== id || j.stay); };

function begin(o = {}, taught = false) {
  Object.assign(opt, o, taught ? { taught: true } : {}); try { localStorage.setItem('elves', JSON.stringify(opt)); } catch { /* as above */ }
  lesson = taught ? { at: 0 } : null;
  S = taught ? R.start({ fight: 'lesson' }) : R.start({ seed: opt.seed, fight: opt.fight + (opt.hard ? '-hard' : ''), deck: opt.deck });
  hist = []; view = null; busy = false; sel = drag = pre = null; fx = []; dark = darkTo = 0; pos.clear(); for (const k in fall) delete fall[k]; look(); menu();
}
const undo = () => { if (busy || hist.length === 0) return; S = hist.pop(); sel = pre = drag = null; for (const k in fall) if (S.foes.some((f) => f.id === k && R.up(f))) delete fall[k]; look(); };

// ---- drawing

const hit = (kind, id, x, y, w, h) => hits.push({ kind, id, x, y, w, h });
const inside = (r, x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

function frame(ms) {
  dt = Math.min(0.05, (ms - now) / 1000 || 0.016); now = ms; dark += (darkTo - dark) * (1 - Math.exp(-dt * 7));
  layout(); hits = [];
  g.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
  g.fillStyle = C.night; g.fillRect(0, 0, innerWidth, innerHeight);
  g.setTransform(L.dpr * L.k, 0, 0, L.dpr * L.k, L.dpr * L.ox, L.dpr * L.oy);
  const V = view ?? shown.s, f = L.f;
  sky(); scene(V); road(V); hand(V); buttons(); effects(); teaching(); tip(); ending();
  fx = fx.filter((e) => now - e.t0 < e.dur);
  requestAnimationFrame(frame);
}

function sky() {
  const x0 = -L.ox / L.k, w = innerWidth / L.k, gr = g.createLinearGradient(0, 0, 0, L.day);
  gr.addColorStop(0, '#0f2350'); gr.addColorStop(1, '#2f5ea8'); g.fillStyle = gr; g.fillRect(x0, -L.oy / L.k, w, L.day + L.oy / L.k);
  for (let i = 0; i < 40; i++) disc((i * 397) % L.w, (i * 151) % (L.base * 0.7), (i % 3) * 0.5 + 0.7, '#cfe0ff');
  poly([[x0, L.base - L.foeH * 0.32], [L.w * 0.25, L.base - L.foeH * 0.7], [L.w * 0.45, L.base - L.foeH * 0.3], [L.w * 0.7, L.base - L.foeH * 0.8], [x0 + w, L.base - L.foeH * 0.35], [x0 + w, L.day], [x0, L.day]], '#24488a');
  poly([[x0, L.base - 14], [L.w * 0.3, L.base - 22], [L.w * 0.6, L.base - 10], [x0 + w, L.base - 20], [x0 + w, L.day], [x0, L.day]], C.snow2);
  poly([[x0, L.base + 6], [L.w * 0.5, L.base - 2], [x0 + w, L.base + 8], [x0 + w, L.day], [x0, L.day]], C.snow);
}

function scene(V) {
  const f = L.f, d = doorAt(), out = shown.days, end = R.over(S) ? S.hp : out[0].hp;
  const sh = now - (shake.house ?? -1e9) < 300 ? Math.sin(now / 18) * 5 : 0;
  house(L.houseX + sh, L.base, L.houseS, true, V.bar > 0);
  hit('house', 0, L.houseX, L.base - 230 * L.houseS, 260 * L.houseS, 230 * L.houseS);
  // health, and what the night leaves of it
  let hx = L.houseX + 120 * L.houseS; const hy = L.phone ? 14 : 30; const hp = busy ? view.hp : S.hp;
  const s1 = `${hp}`, s2 = !busy && end !== hp ? ` → ${end}` : '';
  const W = wide(s1 + s2, f[3], 800) + f[3] * 1.2; hx = Math.max(hx, W / 2 + 14); rr(hx - W / 2 - 10, hy - f[3] * 0.62, W + 20, f[3] * 1.24, 8, 'rgba(10,21,48,.78)');
  icon('heart', hx - W / 2 + f[3] * 0.45, hy, f[3] * 0.95); let tx = hx - W / 2 + f[3] * 1.05; tx += txt(s1, tx, hy + 2, f[3], C.snow, 'left', 800); if (s2) txt(s2, tx, hy + 2, f[3], C.red, 'left', 800);
  hit('health', 0, hx - W / 2 - 10, hy - f[3] * 0.6, W + 20, f[3] * 1.2);
  // who is at home
  const n = R.home(V), free = busy ? n : R.home(S), here = d.x + 105 * L.houseS, sp = Math.min(L.helperH * 0.56, (L.foesX - here - L.helperH * 0.9) / Math.max(1, free));
  for (let i = 0; i < Math.max(n, free); i++) { const x = here + i * sp + L.helperH * 0.3; helper(x, L.base + 6 + (i % 2) * L.helperH * 0.09, L.helperH, false, 0, i >= n); if (i < n) hit('helper', i, x - sp / 2, L.base - L.helperH, sp, L.helperH * 1.15); }
  if (V.shield > 0) { icon('shield', here - L.helperH * 0.1, L.base - L.helperH * 0.3, L.helperH * 0.62); txt(`${V.shield}`, here - L.helperH * 0.1, L.base - L.helperH * 0.3, f[1], C.snow); }
  // the foes
  const base = busy ? view : S; base.foes.forEach((fo, i) => foe(fo, i, base, V));
}

/** What is under way to a foe: day by day, with whether it falls. */
function due(id) {
  const out = []; const read = (events, day) => { let n = 0, end = null; for (const e of events) if (e.foe === id) { if (e.t === 'hit') n += e.n; if (e.t === 'dead') end = 'dead'; if (e.t === 'down') end = 'down'; } if (n > 0) out.push({ day, n, end }); };
  if (pre) read(pre.events, 0); shown.days.forEach((d, i) => read(d.came, i)); return out;
}
function foe(fo, i, base, V) {
  const f = L.f, s = slot(i, base.foes.length), x = s.cx, dead = fo.hp <= 0 && !fo.down, y = L.base, gone = fall[fo.id];
  const sh = now - (shake[fo.id] ?? -1e9) < 260 ? Math.sin(now / 14) * 7 : 0, lu = fx.find((e) => e.kind === 'lunge' && e.id === fo.id), lx = lu ? -Math.sin(((now - lu.t0) / lu.dur) * Math.PI) * L.foeH * 0.3 : 0;
  const n = dead ? 0 : R.blow(base, fo), aim = targets().includes(fo.id), chosen = pre?.key.endsWith(`>${fo.id}`);
  g.save();
  if (dead) { const a = Math.min(1, (now - (gone ?? 0)) / 600); if (a >= 1) { g.restore(); return; } g.globalAlpha = 1 - a; g.translate(0, a * L.foeH * 0.4); }
  if (aim) { g.save(); g.globalAlpha = chosen ? 0.85 : 0.35 + 0.15 * Math.sin(now / 200); g.scale(1, 0.22); disc(x, (y + 2) / 0.22, L.foeH * 0.52, chosen ? C.lit : C.snow, C.lit, 6); g.restore(); }
  g.save(); g.globalAlpha *= 0.25; g.scale(1, 0.18); disc(x, y / 0.18, L.foeH * 0.42, C.ink); g.restore();
  foeArt(fo, base, x + sh + lx, y, L.foeH * (fo.type === 'sack' ? 1.02 : 0.88), n > 0, now / 1000);
  g.restore(); if (dead) return;
  hit('foe', fo.id, x - s.w * 0.42, y - L.foeH * 1.1, s.w * 0.84, L.foeH * 1.1 + 30);
  // its blow tonight, and its own rule
  const bx = x - L.foeH * 0.62, by = y - L.foeH * (L.phone ? 0.86 : 0.88);
  if (n > 0) { icon('claw', bx, by, f[3] * 0.95); txt(`${n}`, bx, by + f[3] * 0.86, f[3], C.red, 'center', 800); if (R.takes(base, fo)) icon('sack', bx - f[3] * 0.9, by, f[3] * 0.8); }
  else icon('moon', bx, by, f[2]);
  const mark = fo.type === 'grow' ? ['more', `+${fo.more}`] : fo.type === 'rise' ? ['up', `${fo.need}`] : fo.type === 'sack' ? ['sack', `${fo.need}`] : null;
  if (mark) { const my = y - L.foeH * 0.26; icon(mark[0], bx, my - (L.phone ? 6 : 0), f[2]); otxt(mark[1], bx, my + f[2] * 0.98 - (L.phone ? 6 : 0), f[1], C.snow); }
  // its health: what is left when all that is under way has come home
  const list = busy ? [] : due(fo.id), bw = Math.min(s.w * 0.62, L.phone ? 110 : 230), x0 = x - bw / 2, yb = y + (L.phone ? 5 : 12);
  let left = fo.hp; const cuts = []; for (const d of list) { const was = left; left = Math.max(0, left - d.n); cuts.push([left, was]); if (d.end) break; }
  rr(x0 - 2, yb - 2, bw + 4, L.bar + 4, 4, C.ink); rr(x0, yb, (bw * left) / fo.max, L.bar, 3, C.red); cuts.forEach(([a, b], k) => rr(x0 + (bw * a) / fo.max, yb, Math.max(0, (bw * (b - a)) / fo.max - 1), L.bar, 2, k % 2 ? C.lit2 : C.lit));
  txt(`${fo.hp}`, x0 - 8, yb + L.bar / 2 + 1, f[1], C.ink, 'right', 800); if (cuts.length) txt(left === 0 ? '0' : `${left}`, x0 + bw + 8, yb + L.bar / 2 + 1, f[1], C.red2, 'left', 800);
  list.slice(0, 4).forEach((d, k) => {
    const cx = Math.min(L.w - f[2] * 5, x + L.foeH * 0.4), cy = y - L.foeH * (L.phone ? 0.7 : 0.84) + k * f[2] * 1.32, W = f[2] * (d.end ? 4.9 : 3.9);
    rr(cx, cy - f[2] * 0.58, W, f[2] * 1.16, 4, C.ink, C.lit, 1.5); txt(d.day === 0 ? 'now' : `+${d.day}`, cx + f[2] * 0.82, cy + 1, f[0], C.lit); txt(`−${d.n}`, cx + f[2] * 2.7, cy + 1, f[1], C.snow, 'center', 800);
    if (d.end) icon(d.end === 'dead' ? 'skull' : 'up', cx + W - f[2] * 0.62, cy, f[2] * 0.85);
  });
}
const active = () => drag?.moved ? drag.id : sel;
const targets = () => { const id = active(); return id ? keysOf(id).map((k) => k.split('>')[1]).filter(Boolean) : []; };

function road(V) {
  const f = L.f, T = targets(), tk = tokens(V.jobs), whole = active() && keysOf(active()).some((k) => !k.includes('>'));
  const x0 = -L.ox / L.k, w = innerWidth / L.k;
  g.fillStyle = '#9db8e4'; g.fillRect(x0, L.day, w, L.dayH); g.fillStyle = '#13285a'; g.fillRect(x0, L.night, w, L.h - L.night + L.oy);
  for (const y of [0.52, 0.94]) { g.fillStyle = '#87a4d6'; g.fillRect(x0, L.day + L.dayH * y, w, L.phone ? 2 : 5); }
  for (let i = 0; i < 26; i++) { const x = ((i * 70 - (now / 60)) % (L.w + 70) + L.w + 70) % (L.w + 70); if (!L.phone || i % 2) line([[x + 8, L.day + L.dayH - 14], [x, L.day + L.dayH - 8], [x + 8, L.day + L.dayH - 2]], '#c9d9f5', 3); }
  for (let i = 0; i < 5; i++) {
    const x = colX(i), jobs = V.jobs.filter((j) => Math.min(4, j.left) === i), day = shown.days[i], c = V.candles[V.turn + i] ?? 0;
    const count = i === 0 ? V.landed + (busy ? 0 : 0) : jobs.length, lit = i === 0 ? (V.landed ? R.lights(V, V.landed) : 0) : count ? R.lights(V, count, V.turn + i) : Math.min(V.cap, c), cand = i === 0 ? 0 : Math.min(c, lit);
    const over = !busy && day.over, aim = T.includes(`d${S.turn + i}`), chosen = pre?.key.endsWith(`>d${S.turn + i}`);
    rr(x, L.day + 3, L.cw, L.dayH - 6, 8, i === 0 ? 'rgba(255,255,255,.34)' : 'rgba(255,255,255,.16)', aim || whole ? C.lit : null, chosen || (whole && pre) ? 5 : 2);
    hit('day', i, x, L.day, L.cw, L.dayH);
    const [pw, ph] = L.pane, W = V.cap * pw + (V.cap + 1) * pw * 0.12, py = L.day + (L.phone ? 5 : 10);
    const fl = i === 0 && fx.find((e) => e.kind === 'flash'); if (fl) { g.save(); g.globalAlpha = 0.6 * (1 - (now - fl.t0) / fl.dur); disc(x + L.cw / 2, py + ph / 2, ph * 2.6, C.lit); g.restore(); }
    panes(x + L.cw / 2 - W / 2, py, pw, ph, V.cap, lit, cand);
    txt(i === 0 ? 'TODAY' : `+${i}`, x + (L.phone ? 6 : 14), py + ph * 0.55, i === 0 ? f[1] : f[2], C.ink, 'left', 800);
    if (lit > 0 && (i > 0 || busy || pre || S.hand.some((k) => CARDS[k.c].sooner))) txt(`×${lit}`, x + L.cw - (L.phone ? 6 : 14), py + ph * 0.55, f[3] * (lit > 2 ? 1 : 0.8), lit > 2 ? '#8f1f3a' : C.ink, 'right', 800);
    night(i, x, V, day, over);
  }
  for (const j of V.jobs) token(j, tk.get(j.id), V, T);
  if (!busy) { // who comes home now by what is being tried, and who goes out again
    const come = (pre?.events ?? []).filter((e) => e.t === 'home').flatMap((e) => e.jobs).map((id) => S.jobs.find((q) => q.id === id)).filter(Boolean).map((j) => ({ ...j, left: 0 })), put = tokens(come);
    for (const j of come) { g.save(); g.globalAlpha = 0.75; body(j, put.get(j.id), pre.events.filter((q) => (q.by ?? q.job) === j.id && q.n).reduce((a, q) => Math.max(a, q.n), 0), false); g.restore(); }
  }
}
function token(j, to, V, T) {
  const d = doorAt(), p = ease(`j${j.id}`, to.x, to.y, { x: d.x, y: L.base - 20 }); p.s = to.s;
  const fresh = !busy && pre && !S.jobs.some((q) => q.id === j.id), pointed = !busy && !drag?.moved && hover?.kind === 'job' && hover.id === j.id, n = shown.nums[`${j.id}@${j.left}`]?.n;
  if (n !== undefined && !busy) j.num = shown.nums[`${j.id}@${j.left}`].n;
  const aim = T.includes(`j${j.id}`), chosen = pre?.key.endsWith(`>j${j.id}`);
  if (fresh || pointed) { const y0 = L.day + L.dayH * 0.94, x0 = colX(0) + L.cw / 2, x1 = p.x + (L.tok[0] * p.s) / 2, st = L.phone ? 13 : 26; for (let q = x1, k = 0; q > x0; q -= st, k++) { g.save(); g.scale(1, 0.55); disc(q - ((now / 40) % st), (y0 + (k % 2 ? 4 : -4)) / 0.55, L.phone ? 2.4 : 5, C.ink); g.restore(); } }
  g.save(); if (fresh) g.globalAlpha = 0.72 + 0.2 * Math.sin(now / 160);
  body(j, p, j.num || numbers.get(j.id) || guess(j, V), aim || chosen, chosen, V); if (j.num !== undefined) numbers.set(j.id, j.num);
  g.restore(); hit('job', j.id, p.x, p.y, L.tok[0] * p.s, L.tok[1] * p.s);
}
const numbers = new Map();
const guess = (j, V) => { const n = V.jobs.filter((q) => q.left === j.left).length; return R.worth({ ...j, age: j.age + Math.max(0, j.left) }, n, R.home(V)) * Math.max(1, R.lights(V, n, V.turn + j.left)); };
/** A job on its way: who is out, what they fetch, what it will be worth on its day, and whom it is for. */
function body(j, p, n, aim, chosen, V) {
  const [w, h] = L.tok, c = CARDS[j.c], f = L.f;
  at(p.x, p.y, p.s ?? 1, () => {
    rr(0, 0, w, h, 6, '#1b3a78', chosen ? C.lit : aim ? C.snow : '#0f2350', chosen ? 4 : 2);
    const moving = pos.get(`j${j.id}`), hh = h * 0.86, sp = h * 0.36;
    for (let i = 0; i < j.h; i++) helper(h * 0.34 + i * sp, h * 0.94, hh, j.left > j.wait, busy ? now / 70 : now / 420 + i);
    const ix = h * 0.62 + j.h * sp; icon(j.c, ix, h * 0.6, h * (j.h > 1 ? 0.6 : 0.74));
    const v = c.draw ? c.draw * (V ? R.lights(V, V.jobs.filter((q) => q.left === j.left).length || 1, V.turn + j.left) : R.lights(pre.state, pre.state.landed)) : n;
    txt(c.helper ? `+${v}` : `${v}`, w - h * 0.12, h * 0.36, L.phone ? 14 : 28, c.shield || c.helper ? '#7be0a4' : C.snow, 'right', 800);
    const kind = c.shield ? 'shield' : c.draw ? 'card' : c.helper ? 'helper' : null;
    if (kind) icon(kind, w - h * 0.3, h * 0.78, h * 0.34); else if (j.to) { const fo = S.foes.find((q) => q.id === j.to); mini(fo, w - h * 0.32, h * 0.98, h * 0.42); } else icon('hit', w - h * 0.3, h * 0.78, h * 0.34);
    if (j.again) icon('again', h * 0.16, h * 0.16, h * 0.42);
  });
}
const mini = (fo, x, y, h) => { if (fo) foeArt({ ...fo, now: 16, down: false, hp: 1 }, { ...S, sack: 0 }, x, y, h, false, 0); };

function night(i, x, V, day, over) {
  const f = L.f, y = L.night, h = L.nightH;
  rr(x, y + 3, L.cw, h - 6, 8, i === 0 ? '#1f3d7e' : '#182f66', i === 0 ? '#4b6ca8' : null, 1.5); hit('night', i, x, y, L.cw, h);
  if (busy || R.over(S)) return;
  if (over) { if (R.over(day.state) === 'won') txt('✓', x + L.cw / 2, y + h / 2, f[3], C.green); else icon('skull', x + L.cw / 2, y + h / 2, h * 0.6); return; }
  const m = h * 0.4, rx = x + L.cw - (L.phone ? 6 : 14), room = L.cw - (L.phone ? 40 : 84), q = Math.min(1, room / (day.blows.length * m * 2.05)); let bx = x + m * 0.72 * q;
  if (day.blows.length === 0) icon('moon', bx, y + h * 0.3, h * 0.3);
  for (const b of day.blows) { const fo = S.foes.find((z) => z.id === b.foe); mini(fo, bx, y + h * 0.48, m * q * (fo.type === 'sack' ? 0.8 : 1)); if (R.takes(day.state, fo)) icon('sack', bx - m * 0.1, y + h * 0.12, m * 0.42); bx += m * 0.5 * q; bx += txt(`${b.n}`, bx, y + h * 0.31, f[2] * q, '#ff8a97', 'left', 800) + m * 0.6 * q; }
  // who holds the door that night
  let sx = x + m * 0.4; const n = day.door, sp = Math.min(m * 0.42, m * 2.6 / Math.max(1, n));
  for (let k = 0; k < n; k++) helper(sx + k * sp, y + h * 0.93, m * 0.86); sx += Math.max(0, n - 1) * sp + m * 0.4;
  if (day.state.shield) { icon('shield', sx + m * 0.22, y + h * 0.75, m * 0.62); sx += m * 0.62; }
  sx += txt(`${day.stops}`, sx + m * 0.08, y + h * 0.76, f[2], '#7be0a4', 'left', 800);
  if (V.turn + i >= R.LATE) { const z = f[1] * 0.95, lx = sx + z * 0.95; icon('more', lx, y + h * 0.75, z); txt(`${R.LATER * (V.turn + i - R.LATE + 1)}`, lx + z * 0.5, y + h * 0.76, f[0], '#ff8a97', 'left', 800); }
  txt(day.loses ? `−${day.loses}` : '0', rx, y + h * 0.7, f[3] * (L.phone ? 0.85 : 1), day.loses ? C.red : '#7be0a4', 'right', 800);
  const hw = txt(`${day.hp}`, rx, y + h * 0.24, f[1], C.snow2, 'right', 700); icon(day.hp > 0 ? 'heart' : 'skull', rx - hw - f[1] * 0.65, y + h * 0.24, f[1]);
}

function spots() {
  const V = busy ? view : S, [w, h] = L.card, list = ['errand', ...V.hand.map((k) => `c${k.id}`)], n = Math.max(1, list.length - 1), gap = L.phone ? 4 : 12;
  const x1 = L.handX + w + (L.phone ? 12 : 34), room = L.handX + L.handW - x1, sp = Math.min(w + gap, (room - w) / Math.max(1, n - 1));
  return { w, h, list: list.map((id, i) => ({ id, x: i === 0 ? L.handX : x1 + (i - 1) * sp, y: L.handY, i, sp: i === 0 ? w : sp })) };
}
function hand() {
  const V = busy ? view : S, { w, h, list } = spots(), up = active() ?? (hover?.kind === 'card' ? hover.id : null);
  let top = null;
  for (const c of list) {
    if (c.id === 'errand' && !V.errand) { rr(c.x, c.y, w, h, 8, null, '#2b4a88', 2); continue; }
    const p = ease(c.id, c.x, c.y - (up === c.id && !L.phone ? 14 : 0), c.id === 'errand' ? null : { x: L.w + 80, y: L.handY + 40 }, 12);
    hit('card', c.id, c.x, c.y, up === c.id ? w : Math.min(w, c.sp), h);
    if (up === c.id) { top = [c, p]; continue; }
    card(c.id, p.x, p.y, 1, c.i);
  }
  if (top) { const [c, p] = top; if (drag?.moved && drag.id === c.id) { const s = pre ? 0.55 : 0.85; g.save(); g.globalAlpha = pre ? 0.8 : 1; card(c.id, drag.x - w * s * 0.5, drag.y - h * s * (L.phone ? 0.9 : 0.5), s, c.i); g.restore(); p.x = drag.x - w / 2; p.y = drag.y - h / 2; } else card(c.id, p.x, p.y, 1, c.i, true); }
}
function card(id, x, y, s, i, lit) {
  const c = id === 'errand' ? 'errand' : (busy ? view : S).hand.find((k) => `c${k.id}` === id)?.c, k = CARDS[c]; if (!k) return;
  const [w, h] = L.card, f = L.f, can = busy || keysOf(id).length > 0, call = !k.h;
  at(x, y, s, () => {
    rr(3, 5, w, h, 9, 'rgba(0,0,0,.35)'); rr(0, 0, w, h, 9, call ? '#e9d9a6' : '#dfe9fb', lit || sel === id ? C.lit : c === 'errand' ? C.green : '#5f7db5', lit || sel === id ? 5 : 2.5);
    rr(w * 0.07, h * 0.2, w * 0.86, h * 0.42, 5, call ? '#7a2b45' : '#21468b'); icon(c, w * 0.5, h * 0.41, h * 0.36);
    if (k.h) { for (let q = 0; q < k.h; q++) helper(w * 0.15 + q * w * 0.15, h * 0.185, h * 0.165); for (let q = 0; q < k.t; q++) moonAt(w * 0.88 - q * w * 0.125, h * 0.1, h * 0.105); }
    { const F = L.phone ? 10.5 : 18; txt(k.name, w / 2, h * 0.695, F * Math.min(1, (w * 0.93) / wide(k.name, F)), C.ink, 'center', 700); }
    face(c, k, w, h);
    if (!L.phone && i !== undefined) txt(i === 0 ? 'Q' : `${i}`, w - 10, h - 11, 13, '#5f7db5', 'center', 700);
    if (!can) rr(0, 0, w, h, 9, 'rgba(12,26,60,.58)');
  });
}
const moonAt = (x, y, s) => { disc(x, y, s / 2, '#1b3566'); at(x, y, s / 100, () => { g.save(); g.scale(0.9, 0.9); ICON.moon(); g.restore(); }); };
/** The icon and the number at the foot of a card. */
function face(c, k, w, h) {
  const y = h * 0.86, F0 = L.phone ? 20 : 34, s0 = h * 0.17, pair = (a, n, b) => { const W0 = wide(n, F0, 800) + s0 * 1.1 + (b ? s0 * 1.15 : 0), z = Math.min(1, (w * 0.88) / W0), F = F0 * z, s = s0 * z, W = W0 * z; let x = w / 2 - W / 2; icon2(a, x + s / 2, y, s); x += s * 1.1; x += txt(n, x, y + 1, F, C.ink, 'left', 800); if (b) icon2(b, x + s * 0.65, y, s); };
  if (k.dmg) pair('hit', `${k.dmg}`); else if (k.all) pair('hit', `${k.all}`, 'all'); else if (k.shield) pair('shield', `${k.shield}`); else if (k.draw) pair('card', `+${k.draw}`); else if (k.helper) pair('helper', `+${k.helper}`);
  else if (k.grow) pair('hit', `${k.grow}×`, 'moon'); else if (k.mates) pair('hit', `${k.mates}×`, 'pane'); else if (k.house) pair('hit', `${k.house}×`, 'house');
  else if (k.sooner) pair('moon', `−${k.sooner}`); else if (k.later) pair('moon', `+${k.later}`); else if (k.again) pair('again', '×2'); else if (k.light) pair('pane', '+1'); else if (k.bar) pair('helper', `+${k.bar}`, 'shield'); else if (k.cap) pair('pane', '×4');
}
function icon2(n, x, y, s) {
  if (n === 'hit') return at(x, y, s / 100, () => { g.save(); ICON.hit(); g.strokeStyle = C.ink; g.lineWidth = 7; g.lineJoin = 'round'; g.stroke(); g.restore(); });
  if (n === 'moon') return moonAt(x, y, s * 0.95);
  if (n === 'pane') { rr(x - s * 0.4, y - s * 0.45, s * 0.8, s * 0.9, 3, '#5a3f56'); return rr(x - s * 0.28, y - s * 0.33, s * 0.56, s * 0.66, 2, C.lit); }
  if (n === 'all') { for (const q of [-0.3, 0, 0.3]) at(x + q * s, y, s / 190, () => { ICON.hit(); g.strokeStyle = C.ink; g.lineWidth = 8; g.stroke(); }); return; }
  if (n === 'card') return at(x, y, s / 100, () => { ICON.card(); g.strokeStyle = C.ink; g.lineWidth = 5; g.strokeRect(-26, -38, 52, 76); });
  icon(n, x, y, s);
}

function buttons() {
  const { btnX: x, btnW: w, handY: y, phone, f } = L, h = L.card[1], one = h * 0.52, on = !busy && !R.over(S), can = !busy && hist.length > 0;
  const hv = (k) => hover?.kind === k;
  rr(x, y + h - one, w, one, 10, on ? (hv('end') ? '#e33a52' : C.red2) : '#33406b', on ? '#ff9aa6' : null, 2); txt('END TURN', x + w / 2, y + h - one / 2 + 1, phone ? 15 : 30, on ? C.snow : C.dim, 'center', 800); hit('end', 0, x, y + h - one, w, one);
  rr(x, y, w, h * 0.38, 10, can ? (hv('undo') ? '#2d549c' : '#1f3f7e') : 'transparent', can ? '#6f92d0' : '#2b4a88', 2); txt('UNDO', x + w / 2, y + h * 0.19 + 1, phone ? 14 : 24, can ? C.snow : '#4b6ca8', 'center', 800); hit('undo', 0, x, y, w, h * 0.38);
}

function effects() {
  if (dark > 0.01) { g.save(); g.globalAlpha = dark * 0.35; g.fillStyle = '#050b20'; g.fillRect(-L.ox / L.k, -L.oy / L.k, innerWidth / L.k, innerHeight / L.k); g.restore(); }
  for (const e of fx) {
    const a = Math.min(1, (now - e.t0) / e.dur);
    if (e.kind === 'fly') { const q = a * a * (3 - 2 * a), x = e.from.x + (e.to.x - e.from.x) * q, y = e.from.y + (e.to.y - e.from.y) * q - Math.sin(q * Math.PI) * e.arc; icon(e.art, x, y, e.size); }
    if (e.kind === 'pop') { g.save(); g.globalAlpha = a > 0.7 ? (1 - a) / 0.3 : 1; const y = e.y - 46 * Math.sqrt(a) * (L.phone ? 0.5 : 1); otxt(e.text, e.x, y, e.size, e.color); g.restore(); }
    if (e.kind === 'burst') { g.save(); g.globalAlpha = 1 - a; icon('hit', e.x, e.y, (L.phone ? 40 : 100) * (0.6 + a) * (0.7 + Math.min(1, e.n / 40))); g.restore(); }
  }
}

// ---- words, only where one points

const FOES = {
  clock: ['The Clock', (f) => `Hits for ${f.hit} every third turn, to the minute.`], flick: ['The Lamp', (f) => `Hits for ${f.hit} every other turn.`],
  grow: ['The Heap', (f) => `Hits for ${f.more} more each turn. When anything reaches it, it is back at ${f.hit}.`], rise: ['The Riser', (f) => `Gets up again whole, unless ${f.need} land on it in one day.`],
  sack: ['The Sack', (f) => `${f.hits.join(', ')}, and again. If any of the third gets through, a helper goes into the sack. ${f.need} landing in one day open it.`],
};
const does = (c) => { const k = CARDS[c]; return {
  dmg: `${k.dmg} to one foe.`, all: `${k.all} to every foe.`, shield: `Stops ${k.shield} on the night of the day it comes home.`, grow: `${k.grow} to one foe for each night it was out.`, mates: `${k.mates} to one foe for each job home that day.`, house: `${k.house} to one foe for each helper at home then.`,
  draw: `${k.draw} card.`, helper: `${k.helper} more helper for this fight. The card is gone then.`, later: 'A job comes home a day later. The last night its helpers stand at the door and hold it.', again: 'When it comes home, a job goes out again by itself.', light: 'One more light on a day you choose.', bar: `Tonight each helper at home stops ${k.bar} more.`, cap: 'From now on a day can hold a fourth light. The card is gone then.',
  sooner: k.on === 'line' ? 'Every job comes home a day sooner. What has one night left is home now.' : 'A job comes home a day sooner. With one night left, it is home now.' }[Object.keys(k).find((q) => ['dmg', 'all', 'shield', 'grow', 'mates', 'house', 'draw', 'helper', 'later', 'again', 'light', 'bar', 'cap', 'sooner'].includes(q))]; };
function words(h) {
  if (h.kind === 'card') { const c = cardOf(h.id), k = CARDS[c]; if (!k) return null; return [k.name, `${k.h ? `${k.h} helper${k.h > 1 ? 's' : ''}, out ${k.t} night${k.t > 1 ? 's' : ''}. ` : ''}${does(c)}${c === 'errand' ? ' Always there, once a turn.' : ''}`]; }
  if (h.kind === 'foe') { const f = S.foes.find((q) => q.id === h.id); return [FOES[f.type][0], FOES[f.type][1](f) + (S.turn >= R.LATE ? ` It is late: ${R.LATER} harder each turn.` : '')]; }
  if (h.kind === 'job') { const j = shown.s.jobs.find((q) => q.id === h.id); if (!j) return null; return [CARDS[j.c].name, `Home in ${j.left}. ${does(j.c)}${j.wait ? ' Waits at the door on its last night.' : ''}${j.again ? ' Goes out again.' : ''}`]; }
  if (h.kind === 'day') return ['What comes home together', `Each job lights a window. Everything that day counts as often as windows are lit, ${shown.s.cap} at most.`];
  if (h.kind === 'night') { const d = shown.days[h.id]; return [h.id === 0 ? 'Tonight' : `Night +${h.id}`, d.over ? 'The fight is over by then.' : `They hit for ${d.blows.reduce((a, b) => a + b.n, 0)}. ${d.door} at the door stop ${d.stops}. If nothing more is done.`]; }
  if (h.kind === 'helper') return ['Helper', `At home each stops ${R.STOPS} a night. Drag one to a foe for the errand.`];
  if (h.kind === 'health' || h.kind === 'house') return ['Your health', 'What nobody stops at the door is taken from it.'];
  return null;
}
function tip() {
  if (!hover || busy || drag?.moved || (sel && hover.kind !== 'card') || now - hover.t0 < 160) return;
  const w = words(hover); if (!w) return; const r = hits.find((q) => q.kind === hover.kind && q.id === hover.id); if (!r) return;
  const F = L.phone ? 12 : 18, W = L.phone ? 210 : 330, rows = []; let row = '';
  for (const q of w[1].split(' ')) { if (wide(row + q, F, 500) > W - F * 1.6) { rows.push(row); row = ''; } row += q + ' '; } rows.push(row);
  const H = F * (2.1 + rows.length * 1.3), x = Math.max(6, Math.min(L.w - W - 6, r.x + r.w / 2 - W / 2)), above = r.y - H - 18, y = above > 4 ? above : Math.min(L.h - H - 6, r.y + r.h + 8);
  rr(x, y, W, H, 8, '#0a1530', '#6f92d0', 2); txt(w[0], x + F * 0.8, y + F * 1.05, F, C.lit, 'left', 700); rows.forEach((q, i) => txt(q, x + F * 0.8, y + F * (2.35 + i * 1.3), F, C.snow, 'left', 500));
}
function teaching() {
  if (!lesson) return;
  const st = LESSONS[lesson.at], F = L.phone ? 12 : 22, W = L.phone ? 300 : 620, x = L.phone ? 214 : 480, y = L.phone ? 5 : 16, rows = [''];
  for (const q of (st ? st.say : 'Finish it as you like, or start a real one.').split(' ')) { if (wide(rows.at(-1) + q, F, 600) > W - F * 2) rows.push(''); rows[rows.length - 1] += q + ' '; }
  const H = F * (rows.length * 1.3 + 1), bw = F * 5; rr(x, y, W, H, 10, '#0a1530', C.lit, 2.5); rows.forEach((q, i) => txt(q, x + F, y + F * (1.2 + i * 1.3), F, C.snow, 'left', 600));
  const label = st ? 'SKIP' : 'PLAY', by = y + H + 5; rr(x + W - bw, by, bw, F * 1.9, 7, st ? '#1f3f7e' : C.lit, st ? '#6f92d0' : null, 2); txt(label, x + W - bw / 2, by + F * 0.98, F * 0.85, st ? C.snow : C.ink, 'center', 800); hits.push({ kind: 'skip', id: 0, x: x + W - bw, y: by, w: bw, h: F * 1.9 });
  for (let i = 0; i < LESSONS.length; i++) disc(x + F + i * F * 0.8, by + F * 0.6, F * 0.24, i < lesson.at ? C.lit : i === lesson.at ? C.snow : '#4b6ca8');
  if (!st || busy || drag?.moved) return;
  const mid = (h) => h && { x: h.x + h.w / 2, y: h.y + h.h / 2 }, card = st.from && S.hand.find((k) => k.c === st.from), a = mid(card && hits.find((h) => h.kind === 'card' && h.id === `c${card.id}`)), z = mid(hits.find((h) => (st.to === 'end' ? h.kind === 'end' : st.to === 'road' ? h.kind === 'day' && h.id === 1 : h.kind === 'foe')));
  const q = (now % 1700) / 1700, e = Math.min(1, q / 0.7), s = e * e * (3 - 2 * e), r = L.phone ? 11 : 24;
  if (a && z) { g.save(); g.setLineDash([4, r * 0.7]); line([[a.x, a.y], [z.x, z.y]], C.lit, 4); g.restore(); disc(a.x + (z.x - a.x) * s, a.y + (z.y - a.y) * s, r, 'rgba(255,215,94,.45)', C.lit, 4); }
  else if (z) { const end = hits.find((h) => h.kind === 'end'); rr(end.x - 5 - 5 * Math.sin(now / 200), end.y - 5 - 5 * Math.sin(now / 200), end.w + 10 + 10 * Math.sin(now / 200), end.h + 10 + 10 * Math.sin(now / 200), 13, null, C.lit, 5); }
}
function ending() {
  const o = !busy && R.over(S); if (!o) return;
  const w = L.phone ? 360 : 640, h = L.phone ? 130 : 230, x = L.w / 2 - w / 2, y = L.phone ? 118 : 330, F = L.f[3];
  rr(x, y, w, h, 14, '#0d1f47', o === 'won' ? C.lit : C.red, 4); txt(o === 'won' ? 'DOOR HELD' : 'DOOR LOST', x + w / 2, y + h * 0.28, F * 1.2, o === 'won' ? C.lit : C.red, 'center', 800);
  const b = (label, id, i) => { const bw = w * 0.4, bx = x + w * 0.07 + i * w * 0.46, by = y + h * 0.56, bh = h * 0.3; rr(bx, by, bw, bh, 8, hover?.kind === id ? '#2d549c' : '#1f3f7e', '#6f92d0', 2); txt(label, bx + bw / 2, by + bh / 2 + 1, L.f[2] * 0.85, C.snow, 'center', 800); hits.push({ kind: id, id: 0, x: bx, y: by, w: bw, h: bh }); };
  b('SAME AGAIN', 'same', 0); b('NEW SEED', 'fresh', 1);
}

// ---- hands

const where = (e) => ({ x: (e.clientX - L.ox) / L.k, y: (e.clientY - L.oy) / L.k });
const under = (p) => { for (let i = hits.length - 1; i >= 0; i--) if (inside(hits[i], p.x, p.y)) return hits[i]; return null; };
const point = (h) => { if (h?.kind !== hover?.kind || h?.id !== hover?.id) hover = h ? { ...h, t0: now } : null; };
cv.addEventListener('pointerdown', (e) => {
  const p = where(e), h = under(p); document.getElementById('menu').classList.remove('open');
  if (busy) { hurry = 5; return; }
  point(h); cv.setPointerCapture(e.pointerId);
  if (h?.kind === 'same') return begin(); if (h?.kind === 'fresh') return begin({ seed: opt.seed + 1 });
  if (h?.kind === 'skip') return begin(); if (h?.kind === 'end') return press('end'); if (h?.kind === 'undo') return undo();
  if (sel && h?.kind !== 'card') { const k = dropAt(sel, p.x, p.y); if (k) return press(k); sel = null; tryKey(null); return; }
  if (h?.kind === 'card' || (h?.kind === 'helper' && S.errand)) { const id = h.kind === 'card' ? h.id : 'errand'; drag = { id, x: p.x, y: p.y, x0: p.x, y0: p.y, moved: false, was: sel }; }
});
cv.addEventListener('pointermove', (e) => {
  const p = where(e); if (busy) return;
  if (drag) { drag.x = p.x; drag.y = p.y; if (!drag.moved && Math.hypot(p.x - drag.x0, p.y - drag.y0) > 9) { drag.moved = true; sel = null; } if (drag.moved) tryKey(dropAt(drag.id, p.x, p.y)); return; }
  const h = under(p); point(h); if (sel) tryKey(h?.kind === 'card' ? null : dropAt(sel, p.x, p.y));
  cv.style.cursor = h && ['card', 'end', 'undo', 'helper', 'same', 'fresh', 'skip'].includes(h.kind) ? 'pointer' : 'default';
});
const drop = (e) => { if (!drag) return; const d = drag; drag = null; if (d.moved) { const k = dropAt(d.id, d.x, d.y); if (e.type === 'pointerup' && k) press(k); else tryKey(null); } else { sel = d.was === d.id || keysOf(d.id).length === 0 ? null : d.id; tryKey(null); } };
cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return; if (busy) { hurry = 5; return; }
  const k = e.key.toLowerCase(); if (k === 'e') return press('end'); if (k === 'u') return undo(); if (k === 'escape') { sel = null; tryKey(null); return; }
  if ((k === 'enter' || k === ' ') && pre) { e.preventDefault(); return press(pre.key); }
  const id = k === 'q' ? 'errand' : /^[1-9]$/.test(k) ? S.hand[Number(k) - 1] && `c${S.hand[Number(k) - 1].id}` : null;
  if (id) { const keys = keysOf(id); if (keys.length === 0) return; const i = sel === id ? keys.indexOf(pre?.key) : -1; sel = id; tryKey(keys[(i + 1) % keys.length]); }
});

function menu() {
  document.getElementById('learn').className = opt.taught ? '' : 'on';
  const m = document.getElementById('menu'), b = (label, on, f) => { const x = document.createElement('button'); x.textContent = label; x.className = on ? 'on' : ''; x.onclick = f; return x; };
  const row = (title, ...kids) => { const t = document.createElement('span'); t.textContent = title; const d = document.createElement('div'); d.append(...kids); m.append(t, d); };
  m.replaceChildren();
  row('Fight', ...Object.entries(FIGHTS).map(([id, f]) => b(f.name, opt.fight === id, () => begin({ fight: id }))));
  row('How hard', b('Regular', !opt.hard, () => begin({ hard: false })), b('Hard', opt.hard, () => begin({ hard: true })));
  row('Deck', ...Object.entries(DECKS).map(([id, d]) => b(d.name, opt.deck === id, () => begin({ deck: id }))));
  const seed = document.createElement('input'); seed.type = 'number'; seed.value = opt.seed; seed.onchange = () => begin({ seed: Math.max(1, Number(seed.value) || 1) });
  row('Seed', seed, b('New', false, () => begin({ seed: opt.seed + 1 })));
}
const learn = document.getElementById('learn'); learn.onclick = () => { teach(); };
document.getElementById('open').onclick = () => document.getElementById('menu').classList.toggle('open');

layout(); begin(); requestAnimationFrame(frame);
/** For whoever tests the page: where things stand on the screen, in its own points. */
window.toy = { state: () => S, busy: () => busy, hits: () => hits.map((h) => ({ ...h, sx: L.ox + (h.x + h.w / 2) * L.k, sy: L.oy + (h.y + h.h / 2) * L.k })), legal: () => R.legal(S), rules: R, begin, lesson: () => lesson, set: (s) => { S = s; hist = []; look(); } };
