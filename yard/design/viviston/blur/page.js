import { start, step, forecast, over, legal, numbers, nameOf, alive, plansNow, aimed, CARDS, VERBS, HABITS, FOES, FIGHTS, DECKS } from './rules.mjs';

// ---- the page keeps: the state, what can be undone, where each thing is drawn, and what is held
const $ = (q) => document.querySelector(q);
const canvas = $('#c'), g = canvas.getContext('2d');
let W = 1728, H = 934, scale = 1, small = false, k = 1;
let setup = { fight: 'lance', deck: 'plain', seed: 1, late: false };
let state, past = [], busy = false, hurry = false, gone = 0, lesson = null;
const sprites = new Map(); // thing id -> { x, y, s, thing, where }
const gaps = new Map(); // where a thing stood when it went out: what was aimed at it goes through there
const jolts = {}; // foe id -> when it was last struck
let held = null, hover = null, mouse = { x: 0, y: 0 }, disp = null, marks = [], beams = [], shake = 0, now = 0;

const INK = '#4a1c30', RED = '#ff4f7b', MINT = '#7ff0cf', PALE = '#f3dcd2', NIGHT = '#0a0f16';
const HUE = { arm: '#f0a9a0', hide: '#d9c3a5', twins: '#f3b6cf', bud: '#c9dc9a', lung: '#a9d8ee', gland: '#d2e35f', fronds: '#8fd8b4', bell: '#f2d479', nerve: '#9fb4f5', choir: '#d6a9ee', shoal: '#8fd0d6', eel: '#7fb7d8', heart: '#ef7f8d', drum: '#cfa186', scar: '#c98a92', wake: '#a3e0c4', nurse: '#f7f2ee', elder: '#b9b3c9', womb: '#f7a1b8', cord: '#e2b3f0', spore: '#e8e07f', crate: '#7f9db3', '?': '#8aa' };

// ---- icons: 24 by 24
const P = (d) => new Path2D(d);
const ICON = {
  hit: [P('M12 1 L17 13 L13.5 12 L13.5 23 L10.5 23 L10.5 12 L7 13 Z'), 1],
  rake: [P('M4 3 L7 12 L5 11.5 L5 22 L3 22 L3 11.5 L1 12 Z M12 1 L15 11 L13 10.5 L13 22 L11 22 L11 10.5 L9 11 Z M20 3 L23 12 L21 11.5 L21 22 L19 22 L19 11.5 L17 12 Z'), 1],
  daze: [P('M12 12 C12 10 15 10 15 12.5 C15 16 9 16.5 8.5 12 C8 7 15 5 18 9.5 C21 15 16 21 10.5 20 C4 18.5 2.5 10 6 5'), 0],
  sour: [P('M12 2 C16 8 19 11.5 19 15.5 A7 7 0 0 1 5 15.5 C5 11.5 8 8 12 2 Z'), 1],
  draw: [P('M12 21 L12 5 M6 11 L12 4 L18 11'), 0], mend: [P('M9 3 H15 V9 H21 V15 H15 V21 H9 V15 H3 V9 H9 Z'), 1],
  twin: [P('M7.5 6 a5 5 0 1 0 .01 0 M16.5 8 a5 5 0 1 0 .01 0'), 0], again: [P('M19 12 a7 7 0 1 1 -3 -5.8 M16.5 1.5 L16.5 6.8 L11.3 6.8'), 0],
  swell: [P('M3 21 V16 H9 V11 H15 V6 H21 V21 Z'), 1], chorus: [P('M6 6 a3 3 0 1 0 .01 0 M12 12 a3 3 0 1 0 .01 0 M18 6 a3 3 0 1 0 .01 0'), 1],
  shoal: [P('M2 7 Q6 3 10 7 Q6 11 2 7 M13 7 Q17 3 21 7 Q17 11 13 7 M7 16 Q11 12 15 16 Q11 20 7 16'), 1], scar: [P('M3 6 L9 10 L7 13 L14 13 L12 17 L21 20'), 0],
  wake: [P('M2 6 L9 12 L2 18 M9 6 L16 12 L9 18 M16 6 L23 12 L16 18'), 0],
  loud: [P('M4 9 V15 H8 L13 20 V4 L8 9 Z M16 9 Q18 12 16 15 M19 6 Q23 12 19 18'), 0], nerve: [P('M13 1 L5 13 H11 L9 23 L19 9 H12.5 Z'), 1],
  slip: [P('M2 16 C7 16 7 7 12 7 C17 7 16 16 22 16 M18 12 L22 16 L18 20'), 0], stay: [P('M12 21 C2 14 2 5 8 5 C11 5 12 8 12 8 C12 8 13 5 16 5 C22 5 22 14 12 21 Z'), 1],
  keep: [P('M12 2 L20 5 V12 C20 17 16 20 12 22 C8 20 4 17 4 12 V5 Z'), 0], cord: [P('M3 4 C16 4 2 14 12 13 C22 12 10 22 21 20'), 0], burst: [P('M12 1 L14 9 L21 4 L16 11 L23 13 L15.5 14 L19 21 L12.5 16 L9 23 L9 15.5 L2 17 L7.5 12 L1 8 L9.5 9 Z'), 1],
  once: [P('M12 3 a9 9 0 1 0 9 9 M12 8 V13 M12 16 V17'), 0], proud: [P('M3 19 V7 L8 12 L12 4 L16 12 L21 7 V19 Z'), 1],
};
const icon = (name, x, y, size, color) => { const [p, fill] = ICON[name]; g.save(); g.translate(x - size / 2, y - size / 2); g.scale(size / 24, size / 24); g.lineWidth = 2.6; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = color; if (fill) g.fill(p); else g.stroke(p); g.restore(); };
const text = (s, x, y, size, color, align = 'center', weight = 700, rim = null) => { g.font = `${weight} ${size}px "Avenir Next","Segoe UI",system-ui,sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; if (rim) { g.lineWidth = size / 5; g.lineJoin = 'round'; g.strokeStyle = rim; g.strokeText(s, x, y); } g.fillStyle = color; g.fillText(s, x, y); return g.measureText(s).width; };

// ---- where things are
function resize() {
  const w = innerWidth, h = innerHeight, d = devicePixelRatio || 1;
  small = h < 560; H = small ? 520 : Math.max(934, 934 * Math.min(1.6, 1400 / (w / (h / 934)))); scale = h / H; W = w / scale; k = small ? 0.64 : Math.min(1, W / 1500);
  canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
}
const floorY = () => (small ? 402 : 712);
const thingW = (t) => (172 + Math.min(80, 10 * (t.bodies.length - 1))) * k;
const thingH = (t) => (158 + Math.min(70, t.flesh * 2.2) + (t.acts.length > 4 ? 40 : 0) + (Object.keys(t.hab).length > 5 ? 26 : 0)) * k;
const handBox = () => (small ? [150, W - 170] : [250, W - 300]);
function slots(hand) {
  const [l, r] = handBox(), widths = hand.map(thingW), sum = widths.reduce((a, b) => a + b, 0);
  const gap = hand.length > 1 ? Math.min(34 * k, (r - l - sum) / (hand.length - 1)) : 0;
  let x = (l + r) / 2 - (sum + gap * (hand.length - 1)) / 2;
  return hand.map((t, i) => { const c = x + widths[i] / 2; x += widths[i] + gap; return c; });
}
const foeAt = (s, i) => { const n = s.foes.length, gap = Math.min(430 * k, (W - (small ? 260 : 400)) / n); return { x: W / 2 + (small ? 0 : -25) + (i - (n - 1) / 2) * gap, y: small ? 112 : 204 }; };
const foePos = (id) => foeAt(state, state.foes.findIndex((f) => f.id === id));
const hullY = () => floorY() + (small ? 46 : 78);
const awayAt = (i, late) => ({ x: W - (small ? 60 : 120) + (i % 2 ? 26 : -26) * k, y: (small ? 150 : 270) + (late ? 0 : (small ? 105 : 250)) + i * 34 * k });

/** Every thing gets a place to swim to. */
function settle(snap = false) {
  const seen = new Set();
  const put = (t, where, x, y, s) => { seen.add(t.id); let p = sprites.get(t.id); if (!p) { p = { x: 120 * k, y: hullY(), s: 0.2, wob: Math.random() * 9 }; sprites.set(t.id, p); } p.thing = t; p.where = where; p.tx = x; p.ty = y; p.ts = s; if (snap) { p.x = x; p.y = y; p.s = s; } };
  const xs = slots(state.hand);
  state.hand.forEach((t, i) => put(t, 'hand', xs[i], floorY(), 1));
  state.out.forEach((t, i) => { const p = awayAt(i, true); put(t, 'out', p.x, p.y, 0.3); });
  state.rest.forEach((t, i) => { const p = awayAt(i, false); put(t, 'rest', p.x, p.y, 0.3); });
  for (const [id, p] of sprites) if (!seen.has(id)) { if (p.dying) { if (p.s < 0.03) sprites.delete(id); } else sprites.delete(id); }
}

// ---- what would happen
/** What is not known stays unknown: the pile is blank in a preview. */
const blank = (t) => ({ id: -t.id, bodies: ['?'], acts: [], hab: {}, flesh: 1, plus: 0, hidden: true });
const blind = (s) => ({ ...s, draw: s.draw.map(blank), disc: s.disc.map(blank) });
function dropKey(a, target) {
  if (!target) return null;
  if (target.kind === 'thing') return target.id === a ? null : `melt:${a}:${target.id}`;
  const t = state.hand.find((x) => x.id === a), f = target.kind === 'foe' ? state.foes.find((x) => x.id === target.id) : null;
  if (!t) return null;
  if (f && f.hp > 0) return `go:${a}:${f.id}`;
  if (alive(state).length === 1 || !aimed(t)) return `go:${a}:${alive(state)[0].id}`;
  return null;
}
let shownKey = null, shownFor = null, shown = null;
/** The board as it would be if what is held were dropped here, and as END TURN would then leave it. */
function look() {
  const key = held && held.moved !== false ? dropKey(held.id, held.over) : null;
  if (shown && shownKey === key && shownFor === state) return shown;
  shownKey = key; shownFor = state;
  const pre = key ? step(blind(state), key) : { state, events: [] };
  const fc = over(pre.state) === null ? forecast(blind(pre.state)) : pre;
  const took = {}, torn = new Set();
  if (fc !== pre) for (const e of fc.events) { if (e.t === 'shot' && e.at) took[e.at] = (took[e.at] ?? 0) + e.took; if (e.t === 'torn') torn.add(e.id); }
  shown = { key, pre: pre.state, after: fc.state, took, torn, drawn: pre.events.filter((e) => e.t === 'draw').length };
  return shown;
}

// ---- doing
const wait = (ms) => new Promise((ok) => { const t0 = performance.now(); const tick = () => (hurry || performance.now() - t0 >= ms ? ok() : requestAnimationFrame(tick)); tick(); });
const mark = (s, x, y, color, size = 40, name = null) => marks.push({ s, x, y, color, size, name, t: now });
function snapshot() { disp = { hull: state.hull, foes: Object.fromEntries(state.foes.map((f) => [f.id, f.hp])), flesh: {} }; }

async function press(key, { quick = false } = {}) {
  if (busy || over(state) !== null) return;
  const before = state, r = step(state, key);
  const xs = slots(before.hand); before.hand.forEach((t, i) => { if (key.startsWith(`go:${t.id}:`)) gaps.set(t.id, xs[i]); });
  hover = null; held = null; tip(null);
  busy = true; hurry = quick; snapshot();
  if (key !== 'end' && !r.events.some((e) => e.t === 'draw')) past.push(before); else past = [];
  if (key !== 'end') { // shots that lost their thing remember where it stood
    r.state.foes.forEach((f, i) => { const old = before.foes[i].shots; if (old.length === f.shots.length) f.shots.forEach((x, j) => { if (x.at === 0) Object.defineProperty(x, 'gapX', { value: old[j].gapX ?? gaps.get(old[j].at), enumerable: true }); }); });
    state = r.state; settle();
  }
  await play(r.events, before, r.state);
  state = r.state; settle(); disp = null; busy = false; hurry = false;
  $('#undo').disabled = past.length === 0;
  if (lesson) lesson.after(key, before);
  else if (over(state) !== null) setTimeout(ending, 350);
}

async function play(events, before, next) {
  let actor = null, first = true;
  const ending = !events.some((e) => e.t === 'go' || e.t === 'melt');
  const beat = ending ? Math.max(90, Math.min(330, 2400 / Math.max(1, events.filter((e) => e.t !== 'draw').length))) : 170;
  const where = (id) => { const p = sprites.get(id); return p ? { x: p.x, y: p.y - 90 * k } : { x: W / 2, y: floorY() }; };
  for (const e of events) {
    if (e.t === 'melt') { const p = sprites.get(e.b); if (p) p.pop = now; mark('', p?.x ?? 0, floorY() - 100 * k, PALE, 10, null); await wait(140); }
    else if (e.t === 'go') { actor = sprites.get(e.id); if (actor && e.to) { const f = foePos(e.to); actor.x += (f.x - actor.x) * 0.45; actor.y += (f.y + 170 * k - actor.y) * 0.45; actor.s = Math.max(actor.s, 0.8); actor.hold = now + 260; } await wait(60); }
    else if (e.t === 'hit') { const f = foePos(e.to), from = sprites.get(e.by); const a = from ? { x: from.x, y: from.y - 60 * k } : { x: W / 2, y: floorY() }; beams.push({ a, b: f, color: MINT, t: now, w: 9 + Math.min(20, e.n / 3) }); disp.foes[e.to] -= e.n; mark(`${e.n}`, f.x + (Math.random() - 0.5) * 70 * k, f.y - 20 * k, e.n ? '#fff' : '#8fa6b8', (38 + Math.min(40, e.n / 2)) * k); jolts[e.to] = now; await wait(first ? beat : beat * 0.8); first = false; }
    else if (e.t === 'daze' || e.t === 'sour') { const f = foePos(e.to); mark(`${e.t === 'daze' ? '-' : ''}${e.n}`, f.x + 60 * k, f.y + 60 * k, e.t === 'daze' ? '#a9d8ee' : '#d2e35f', 34 * k, e.t); await wait(beat * 0.7); }
    else if (e.t === 'mend') { for (const t of state.hand) if (t.id !== e.by) mark(`+${e.n}`, sprites.get(t.id)?.x ?? 0, floorY() - 30 * k, '#f7a1b8', 30 * k, null); await wait(beat * 0.7); }
    else if (e.t === 'tally') { const f = foePos(e.to); mark('+2', f.x - 90 * k, f.y + 40 * k, RED, 30 * k); }
    else if (e.t === 'sours') { const f = foePos(e.to); disp.foes[e.to] -= e.n; mark(`${e.n}`, f.x, f.y, '#d2e35f', 44 * k, 'sour'); await wait(beat); }
    else if (e.t === 'dead') { const f = foePos(e.to); for (let i = 0; i < 14; i++) marks.push({ bit: 1, x: f.x, y: f.y, vx: (Math.random() - 0.5) * 900 * k, vy: (Math.random() - 0.7) * 600 * k, color: NIGHT, size: (8 + Math.random() * 26) * k, t: now }); shake = now; await wait(beat); }
    else if (e.t === 'shot') {
      const f = foePos(e.by); const to = e.at ? where(e.at) : { x: gapFor(before, e) , y: hullY() };
      beams.push({ a: { x: f.x, y: f.y + 50 * k }, b: to, color: RED, t: now, w: 8 + Math.min(34, e.n) });
      if (e.took) { disp.flesh[e.at] = (disp.flesh[e.at] ?? 0) + e.took; mark(`${e.took}`, to.x, to.y, '#ffd3dd', 38 * k); }
      if (e.hull) { disp.hull = Math.max(0, disp.hull - e.hull); mark(`${e.hull}`, to.x + 24 * k, hullY() - 6, RED, 58 * k); shake = now; }
      const p = sprites.get(e.at); if (p) p.jolt = now;
      await wait(beat);
    }
    else if (e.t === 'torn') { const p = sprites.get(e.id); if (p) { p.dying = true; p.ts = 0; for (const b of p.thing.bodies) for (let i = 0; i < 4; i++) marks.push({ bit: 1, x: p.x, y: p.y - 80 * k, vx: (Math.random() - 0.5) * 700 * k, vy: -Math.random() * 500 * k, color: HUE[b], size: (7 + Math.random() * 15) * k, t: now }); } await wait(beat); }
    else if (e.t === 'goad') { const f = foePos(e.to); mark(`+${e.n}`, f.x - 80 * k, f.y + 50 * k, RED, 34 * k); await wait(beat * 0.7); }
    else if (e.t === 'draw' && !ending) await wait(70);
  }
  if (ending) await wait(160);
}
let gapN = 0;
function gapFor(before, e) { const f = before.foes.find((x) => x.id === e.by); const list = f ? f.shots.filter((x) => x.at === 0) : []; return list.length ? list[gapN++ % list.length].gapX ?? W / 2 : W / 2; }

function undo() { if (busy || past.length === 0) return; state = past.pop(); for (const p of sprites.values()) p.dying = false; settle(); $('#undo').disabled = past.length === 0; $('#say').className = ''; shown = null; }
function begin(over_ = {}) { setup = { ...setup, ...over_ }; lesson = null; $('#teach').className = ''; state = start(setup); past = []; gaps.clear(); sprites.clear(); settle(); $('#say').className = ''; $('#undo').disabled = true; menu(false); }
function ending() { const o = over(state); if (!o) return; const s = $('#say'); s.innerHTML = `<h1>${o === 'won' ? `Won, ${state.hull} left` : 'She is gone'}</h1><button data-a="again">Again</button><button data-a="next">Another</button>`; s.className = 'on'; s.onclick = (e) => { const a = e.target.dataset?.a; if (a === 'again') begin(); if (a === 'next') { const all = Object.keys(FIGHTS); begin({ fight: all[(all.indexOf(setup.fight) + 1) % all.length], seed: setup.seed + 1 }); } }; }

// ---- drawing
const lerp = (a, b, t) => a + (b - a) * t;
function round(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

function drawShip(v) {
  const y = floorY(), t = now / 1000, end = W - (small ? 40 : 60);
  const body = (o) => { g.beginPath(); g.moveTo(-60, y + 60 + o); g.bezierCurveTo(W * 0.1, y - 10 - o + Math.sin(t) * 3, W * 0.3, y + 4 - o, W * 0.5, y - o + Math.sin(t * 0.8) * 3); g.bezierCurveTo(W * 0.72, y - 4 - o, W * 0.86, y - 8 - o, end + o, y + 86 * k + Math.sin(t * 0.7) * 5); g.bezierCurveTo(W * 0.9, H + 30, W * 0.6, H + 60, W * 0.4, H + 80); g.lineTo(-60, H + 90); g.closePath(); };
  body(7 * k); g.fillStyle = '#b98a92'; g.fill();
  body(0); const grad = g.createLinearGradient(0, y, 0, H + 40); grad.addColorStop(0, '#f1d9cf'); grad.addColorStop(0.45, '#d8aeb0'); grad.addColorStop(1, '#8a5a74'); g.fillStyle = grad; g.fill();
  g.save(); g.clip();
  // what she was built for: ribs, and the containers between them
  for (let i = 0; i < 9; i++) { const x = W * 0.2 + i * W * 0.068, top = y + (small ? 72 : 122) + Math.sin(t * 0.8 + i) * 2; if (i < 8) { g.fillStyle = ['#7f9db3', '#93a58a', '#a8919f', '#8a90ad'][i % 4]; round(x + 9 * k, top + 6, W * 0.068 - 18 * k, 74 * k, 5); g.fill(); g.fillStyle = '#0002'; for (let j = 1; j < 6; j++) g.fillRect(x + 9 * k + j * (W * 0.068 - 18 * k) / 6, top + 10, 2, 66 * k); } g.strokeStyle = '#f7e6dd'; g.lineWidth = 9 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, top - 16 * k); g.quadraticCurveTo(x - 14 * k, top + 50 * k, x + 4 * k, top + 130 * k); g.stroke(); }
  g.restore();
  // her eye, and her hull
  g.fillStyle = '#3b1626'; g.beginPath(); g.ellipse(end - 90 * k, y + 76 * k, 13 * k, 15 * k, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(end - 86 * k, y + 71 * k, 4 * k, 0, 7); g.fill();
  const hx = small ? 74 : 128, hy = y + (small ? 62 : 104), hull = disp ? disp.hull : state.hull, then = Math.max(0, v.after.hull);
  text(`${hull}`, hx, hy, small ? 44 : 76, INK);
  if (!busy) { const lose = hull - then; if (lose > 0) { text(`${then}`, hx + (small ? 72 : 128), hy, small ? 34 : 56, '#c01445'); g.fillStyle = '#c01445'; g.beginPath(); const ax = hx + (small ? 36 : 64); g.moveTo(ax - 5 * k, hy - 11 * k); g.lineTo(ax + 11 * k, hy); g.lineTo(ax - 5 * k, hy + 11 * k); g.fill(); } }
  const bw = small ? 130 : 218, bx = hx - (small ? 58 : 92), by = hy + (small ? 28 : 48); round(bx, by, bw, 11 * k, 6); g.fillStyle = '#0003'; g.fill(); round(bx, by, Math.max(2, (bw * hull) / state.hullMax), 11 * k, 6); g.fillStyle = busy ? INK : '#e88aa3'; g.fill(); if (!busy) { round(bx, by, Math.max(2, (bw * then) / state.hullMax), 11 * k, 6); g.fillStyle = INK; g.fill(); }
}

function head(x, y, r, card, look = true) {
  g.fillStyle = HUE[card] ?? '#ccc'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  const a = Math.atan2(mouse.y - y, mouse.x - x), d = look ? r * 0.18 : 0; g.fillStyle = INK;
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * r * 0.34 + Math.cos(a) * d, y - r * 0.05 + Math.sin(a) * d, r * 0.14, (Math.sin(now / 1000 + x) > 0.995 ? 0.02 : 0.19) * r, 0, 0, 7); g.fill(); }
}
/** Where the heads of a thing are, from its foot. */
function heads(t) {
  const n = t.bodies.length, w = thingW(t), h = thingH(t), row = Math.max(3, Math.min(7, Math.ceil(n / Math.ceil(n / 7)))), r = Math.min(27, 25 - n * 0.5 + 4) * k;
  return t.bodies.map((b, i) => { const rw = Math.floor(i / row), inRow = Math.min(row, n - rw * row), j = i - rw * row, sp = Math.min(r * 1.75, (w - r * 2) / Math.max(1, inRow - 1)); return { b, r, x: (j - (inRow - 1) / 2) * sp, y: -h - r * 0.55 - rw * r * 1.15 + Math.abs(j - (inRow - 1) / 2) * r * 0.16 }; }).reverse();
}

function drawThing(t, x, y, s, o = {}) {
  const w = thingW(t), h = thingH(t), wob = Math.sin(now / 700 + (o.wob ?? 0)) * 2.4 * k;
  g.save(); g.translate(x, y); g.scale(s, s); if (o.alpha) g.globalAlpha = o.alpha;
  if (o.jolt && now - o.jolt < 300) g.translate(Math.sin(now / 14) * 8 * k * (1 - (now - o.jolt) / 300), 0);
  if (o.pop && now - o.pop < 420) { const q = (now - o.pop) / 420, z = Math.sin(q * 9) * (1 - q) * 0.13; g.scale(1 + z, 1 - z); }
  const hs = heads(t), blob = (e) => { g.beginPath(); g.moveTo(-w / 2 - e, -h * 0.3); g.bezierCurveTo(-w / 2 - e - 7 * k, -h * 0.72 + wob, -w * 0.42 - e, -h - e, 0, -h - e); g.bezierCurveTo(w * 0.42 + e, -h - e, w / 2 + e + 7 * k, -h * 0.72 - wob, w / 2 + e, -h * 0.3); g.bezierCurveTo(w / 2 + e, 0 + e, w * 0.36, 8 * k + e, 0, 8 * k + e); g.bezierCurveTo(-w * 0.36, 8 * k + e, -w / 2 - e, 0 + e, -w / 2 - e, -h * 0.3); g.closePath(); };
  const rim = o.rim ?? '#8a5a6c';
  for (const q of hs) { g.fillStyle = rim; g.beginPath(); g.arc(q.x, q.y, q.r + 4 * k, 0, 7); g.fill(); }
  blob(4 * k); g.fillStyle = rim; g.fill();
  for (const q of hs) head(q.x, q.y, q.r, q.b, s > 0.5);
  blob(0); const grad = g.createLinearGradient(-w / 2, -h, w / 2, 0), hues = [...new Set(t.bodies)].slice(0, 5); hues.forEach((b, i) => grad.addColorStop(hues.length === 1 ? 0 : i / (hues.length - 1), HUE[b] ?? '#ccc')); g.fillStyle = grad; g.fill();
  blob(0); const soft = g.createLinearGradient(0, -h, 0, 0); soft.addColorStop(0, '#fff8'); soft.addColorStop(0.5, '#fff3'); soft.addColorStop(1, '#5a1c3a30'); g.fillStyle = soft; g.fill();
  if (s > 0.5) face(t, w, h, o);
  g.restore();
}
function face(t, w, h, o) {
  const nums = t.hidden ? [] : numbers(o.state ?? state, t), n = nums.length, habs = Object.entries(t.hab), rows = habs.length > 5 ? 2 : habs.length ? 1 : 0;
  const foot = 40 * k, habH = rows * 30 * k, top = -h + 14 * k, bottom = -foot - habH, midH = bottom - top;
  const cols = n > 2 ? 2 : 1, lines = Math.ceil(n / cols), size = Math.min(n <= 2 ? 46 * k : 34 * k, (midH / Math.max(1, lines)) * 0.86, n > 2 ? w / 5.2 : 99);
  nums.forEach(([v, x], i) => { const c = i % cols, l = Math.floor(i / cols), alone = n % 2 === 1 && i === n - 1 && cols === 2; const cx = cols === 1 || alone ? 0 : (c - 0.5) * w * 0.45, cy = top + (midH * (l + 0.5)) / lines; const reps = i === 0 && t.hab.again ? `×${1 + t.hab.again}` : ''; const s = `${x}${reps}`; g.font = `700 ${size}px "Avenir Next","Segoe UI",system-ui,sans-serif`; const tw = g.measureText(s).width, all = tw + size * 0.85; const was = o.was?.find((q) => q[0] === v)?.[1]; icon(v, cx - all / 2 + size * 0.36, cy, size * 0.8, INK); text(s, cx - all / 2 + size * 0.85, cy + size * 0.04, size, was !== undefined && x > was ? '#0d6b52' : INK, 'left'); });
  habs.forEach(([name, v], i) => { const per = rows === 2 ? Math.ceil(habs.length / 2) : habs.length, rw = Math.floor(i / per), inRow = Math.min(per, habs.length - rw * per), j = i - rw * per, sp = Math.min(46 * k, (w - 30 * k) / inRow), x = (j - (inRow - 1) / 2) * sp, y = bottom + 15 * k + rw * 29 * k; const label = name === 'twin' ? `×${v + 1}` : ['swell', 'chorus', 'shoal', 'wake', 'scar'].includes(name) ? `+${v}` : name === 'burst' ? `×${v + 1}` : ''; const bw = label ? 43 * k : 28 * k; round(x - bw / 2, y - 13 * k, bw, 26 * k, 13 * k); g.fillStyle = '#4a1c30d8'; g.fill(); if (label) { icon(name, x - 11 * k, y, 16 * k, '#ffe9e0'); text(label, x + 8 * k, y + 1, 16 * k, '#ffe9e0'); } else icon(name, x, y, 19 * k, '#ffe9e0'); });
  // flesh: how thick she is here, and what the shots leave of it
  const took = o.took ?? 0, left = Math.max(0, t.flesh - took), fy = -20 * k, fw = Math.min(w - 26 * k, (50 + t.flesh * 3.6) * k);
  round(-fw / 2, fy - 13 * k, fw, 27 * k, 13 * k); g.fillStyle = '#fff6'; g.fill(); if (left > 0) { round(-fw / 2, fy - 13 * k, Math.max(26 * k, (fw * left) / t.flesh), 27 * k, 13 * k); g.fillStyle = '#d3587a'; g.fill(); }
  text(took ? `${t.flesh} › ${left}` : `${t.flesh}`, 0, fy + 1, 20 * k, '#fff', 'center', 700, left ? '#a83258' : '#c01445');
}

function drawFoe(f, p, v) {
  const hp = disp ? disp.foes[f.id] : f.hp, pre = v.pre.foes.find((x) => x.id === f.id), aft = v.after.foes.find((x) => x.id === f.id);
  if (hp <= 0) return;
  const kd = FOES[f.kind], z = k * (small ? 0.85 : f.max > 80 ? 1.15 : 0.92), bob = Math.sin(now / 1100 + f.id * 2) * 5 * k, j = now - (jolts[f.id] ?? -999) < 200 ? Math.sin(now / 10) * 9 * k : 0;
  g.save(); g.translate(p.x + j, p.y + bob); g.scale(z, z);
  const lit = held?.over?.kind === 'foe' && held.over.id === f.id;
  g.lineJoin = 'round'; g.lineWidth = lit ? 6 : 3; g.strokeStyle = lit ? MINT : '#6f8fb0'; g.fillStyle = NIGHT;
  const poly = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.stroke(); g.fill(); };
  if (f.kind === 'lance') { poly([[-150, -34], [-60, -58], [120, -48], [165, -8], [110, 22], [18, 26], [6, 92], [-6, 92], [-18, 26], [-130, 14]]); poly([[-90, -58], [-60, -92], [-20, -54]]); }
  else if (f.kind === 'wasp') { poly([[-72, -20], [-20, -44], [40, -36], [92, -62], [66, -8], [22, 18], [0, 62], [-12, 18], [-50, 10]]); }
  else if (f.kind === 'brood') { poly([[-100, -40], [100, -40], [122, 6], [80, 34], [-80, 34], [-122, 6]]); for (let i = -2; i <= 2; i++) poly([[i * 38 - 11, 34], [i * 38 + 11, 34], [i * 38, 58]]); }
  else if (f.kind === 'shell') { poly([[0, -92], [92, -54], [116, 14], [56, 62], [-56, 62], [-116, 14], [-92, -54]]); g.strokeStyle = '#8fb0cf'; g.lineWidth = 5; for (const q of [0.72, 0.46]) { g.beginPath(); [[0, -92], [92, -54], [116, 14], [56, 62], [-56, 62], [-116, 14], [-92, -54]].forEach(([x, y], i) => (i ? g.lineTo(x * q, y * q) : g.moveTo(x * q, y * q))); g.closePath(); g.stroke(); } }
  else if (f.kind === 'maw') { const o = Math.sin(now / 500) * 6; poly([[-126, -50], [40, -74], [132, -30], [110, 10], [-20, 4], [-112, 0]]); poly([[-112, 14 + o], [-20, 18 + o], [100, 24 + o], [40, 70 + o], [-70, 62 + o]]); for (let i = 0; i < 6; i++) poly([[-90 + i * 34, 2], [-66 + i * 34, 3], [-78 + i * 34, 24]]); }
  else if (f.kind === 'goad') { poly([[-54, -50], [54, -50], [34, 12], [-34, 12]]); poly([[-6, 12], [6, 12], [0, 74]]); poly([[-54, -50], [-104, -76], [-66, -24]]); poly([[54, -50], [104, -76], [66, -24]]); }
  else { poly([[-190, -30], [-120, -78], [130, -78], [200, -34], [170, 26], [70, 40], [40, 84], [-40, 84], [-70, 40], [-170, 26]]); poly([[-60, -78], [-40, -112], [50, -112], [70, -78]]); g.fillStyle = RED; const n = state.out.length; for (let i = 0; i < Math.min(9, n); i++) { g.beginPath(); g.arc(-88 + i * 22, -52, 7, 0, 7); g.fill(); } }
  g.fillStyle = RED; g.beginPath(); g.ellipse(0, -14, 15, 7, 0, 0, 7); g.fill();
  g.restore();
  // what is left of it: now, after this, after the turn
  const bw = Math.min(220, 90 + f.max) * k, y = p.y - (f.kind === 'dread' ? 136 : 124) * k * (z / k), a = pre?.hp ?? 0, b = aft?.hp ?? 0;
  round(p.x - bw / 2, y, bw, 13 * k, 7); g.fillStyle = '#0a1420'; g.fill();
  round(p.x - bw / 2, y, Math.max(2, (bw * hp) / f.max), 13 * k, 7); g.fillStyle = busy ? '#c9dce8' : MINT; g.fill();
  if (!busy && b > 0) { round(p.x - bw / 2, y, Math.max(2, (bw * b) / f.max), 13 * k, 7); g.fillStyle = '#c9dce8'; g.fill(); }
  const label = !busy && b < hp ? `${hp} › ${b}` : `${hp}`; text(label, p.x, y - 19 * k, 27 * k, !busy && b < hp ? MINT : '#e6f0f6', 'center', 700, '#16283a');
  if (f.sour) { icon('sour', p.x + bw / 2 + 18 * k, y + 5 * k, 24 * k, '#d2e35f'); text(`${pre?.sour ?? f.sour}`, p.x + bw / 2 + 42 * k, y + 6 * k, 22 * k, '#d2e35f'); }
  if (f.armour) { icon('keep', p.x - bw / 2 - 42 * k, y + 5 * k, 24 * k, '#8fb0cf'); text(`${f.armour}`, p.x - bw / 2 - 18 * k, y + 6 * k, 22 * k, '#8fb0cf'); }
  // and after that: the next turn's shots, small
  const plan = busy || over(v.after) !== null || !aft || aft.hp <= 0 ? [] : plansNow(v.after, aft), nx = p.x + ({ dread: 215, lance: 180, maw: 145, shell: 128, brood: 132, goad: 108 }[f.kind] ?? 100) * z, ny = p.y - 6 * k;
  plan.forEach(([aim, n], i) => aimGlyph(aim, n, nx + 26 * k, ny + i * 38 * k, 0.62));
}
/** How a shot chooses, as a picture: the big one, the thin one, every one, every head in one. */
function aimGlyph(aim, n, x, y, a = 1) {
  g.save(); g.globalAlpha = a; g.fillStyle = g.strokeStyle = '#ffa3ba'; g.lineWidth = 2 * k; const c = (dx, r, full) => { g.beginPath(); g.arc(x + dx * k, y, r * k, 0, 7); if (full) g.fill(); else g.stroke(); };
  if (aim === 'big') { c(-10, 11, true); c(9, 4); } else if (aim === 'small') { c(-12, 10); c(6, 5, true); } else if (aim === 'each') { c(-16, 5, true); c(-3, 5, true); c(10, 5, true); } else { c(-6, 13); c(-11, 4, true); c(-1, 4, true); c(-6, -0 + 4, true); }
  text(`${n}`, x + 32 * k, y + 1, 23 * k, '#ffa3ba'); g.restore();
}

function drawShots(v) {
  const xs = new Map(slots(state.hand).map((x, i) => [state.hand[i].id, x]));
  const st = v.pre, at = new Map();
  for (const f of st.foes) if (f.hp > 0 && (disp ? disp.foes[f.id] > 0 : true)) {
    const p = foeAt(state, state.foes.findIndex((x) => x.id === f.id));
    f.shots.forEach((x, i) => {
      const t = x.at ? st.hand.find((q) => q.id === x.at) : null, spr = t ? sprites.get(t.id) : null;
      const from = { x: p.x + (i - (f.shots.length - 1) / 2) * 13 * k, y: p.y + 66 * k };
      const key = t ? t.id : `h${Math.round((x.gapX ?? held?.x0 ?? W / 2) / 40)}`, nth = at.get(key) ?? 0; at.set(key, nth + 1);
      const cx = t ? (held?.id === t.id && !v.key ? spr.x : xs.get(t.id) ?? spr?.x ?? W / 2) : x.gapX ?? (held ? xs.get(held.id) ?? W / 2 : W / 2);
      const h = t ? thingH(t) : 0, to = { x: cx + (nth - 0.5) * 20 * k * (nth ? 1 : 0), y: t ? floorY() - h - 24 * k : hullY() };
      const dead = x.n <= 0, thick = Math.max(2, Math.min(26, x.n * 0.62)) * k;
      g.save(); g.lineCap = 'round';
      const mid = { x: (from.x + to.x) / 2 + (to.x - from.x) * 0.1, y: lerp(from.y, to.y, 0.45) };
      const strand = (tx, ty, w) => { const gr = g.createLinearGradient(0, from.y, 0, ty); gr.addColorStop(0, '#ff4f7b22'); gr.addColorStop(1, dead ? '#ff4f7b33' : '#ff4f7bdd'); g.strokeStyle = gr; g.lineWidth = w; if (dead) g.setLineDash([4, 12]); g.beginPath(); g.moveTo(from.x, from.y); g.quadraticCurveTo(mid.x, mid.y, tx, ty); g.stroke(); };
      if (x.per && t) for (const q of heads(t)) strand(cx + q.x, floorY() + q.y - q.r * 0.6, Math.max(2, thick / Math.sqrt(t.bodies.length)));
      else strand(to.x, to.y, thick);
      if (!t && !dead) { g.fillStyle = '#c01445'; g.beginPath(); g.ellipse(to.x, to.y, (16 + x.n * 0.5) * k, (8 + x.n * 0.2) * k, 0, 0, 7); g.fill(); }
      g.restore();
      const q = 0.7 - (nth % 4) * 0.19, bx = lerp(lerp(from.x, mid.x, q), lerp(mid.x, to.x, q), q), by = lerp(lerp(from.y, mid.y, q), lerp(mid.y, to.y, q), q);
      if (!busy || !dead) { const r = (19 + Math.min(12, x.n * 0.25)) * k; g.fillStyle = dead ? '#33485c' : '#c01445'; g.beginPath(); g.arc(bx, by, r, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = '#ffd3dd'; g.stroke(); text(`${x.n}`, bx, by + 1, r * 1.05, '#fff'); }
    });
  }
}

function frame(ms) {
  const dt = Math.min(50, ms - now) / 1000; now = ms;
  const d = devicePixelRatio || 1; g.setTransform(d * scale, 0, 0, d * scale, 0, 0);
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#0f1f33'); sky.addColorStop(0.7, '#24475c'); sky.addColorStop(1, '#3a5f6b'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  g.fillStyle = '#ffffff50'; for (let i = 0; i < 70; i++) { const x = ((i * 733.7 - ms * (0.002 + (i % 5) * 0.0012)) % W + W) % W; g.fillRect(x, (i * 197.3) % (H * 0.75), 1.6 + (i % 3) * 0.6, 1.6 + (i % 3) * 0.6); }
  if (now - shake < 260) g.translate(Math.sin(now / 11) * 9 * k * (1 - (now - shake) / 260), 0);
  const v = busy ? { pre: state, after: state, took: {}, torn: new Set(), key: null } : look();
  for (const p of sprites.values()) { const q = 1 - Math.exp(-dt * (hurry ? 30 : 11)); if (!(p.hold > now)) { p.x = lerp(p.x, p.tx, q); p.y = lerp(p.y, p.ty, q); p.s = lerp(p.s, p.ts, q); } }
  // what is away, and comes back
  const awayX = W - (small ? 60 : 120); if (state.rest.length) text('back next turn', awayX, awayAt(0, false).y - (small ? 104 : 74) * k, (small ? 20 : 17) * k, '#b8d3e0', 'center', 500); if (state.out.length) text('in two', awayX, awayAt(0, true).y - (small ? 104 : 74) * k, (small ? 20 : 17) * k, '#8fb0c2', 'center', 500);
  drawShip(v);
  state.foes.forEach((f, i) => drawFoe(f, foeAt(state, i), v));
  drawShots(v);
  const inHand = state.hand.map((t) => sprites.get(t.id)).filter(Boolean);
  for (const p of sprites.values()) if (p.where !== 'hand' || p.dying) drawThing(p.thing, p.x, p.y, p.s, { wob: p.wob, alpha: p.where === 'out' ? 0.75 : 1 });
  for (const p of inHand) {
    const t = p.thing; if (held?.id === t.id || p.dying) continue;
    const over_ = v.key?.startsWith('melt') && held.over.id === t.id, show = v.pre.hand.find((x) => x.id === t.id) ?? t, took = disp ? disp.flesh[t.id] ?? 0 : v.took[t.id] ?? 0;
    const was = v.key ? numbers(state, t) : null;
    drawThing(show, p.x, p.y, p.s * (over_ ? 1.12 : 1), { wob: p.wob, jolt: p.jolt, pop: p.pop, took, was, state: v.pre, rim: over_ ? MINT : v.torn.has(t.id) ? RED : hover?.kind === 'thing' && hover.id === t.id ? '#fff' : undefined });
  }
  if (held) { const t = state.hand.find((x) => x.id === held.id); if (t) { const over_ = v.key?.startsWith('melt'); const p = sprites.get(t.id); p.x = held.moved ? mouse.x - held.dx : p.x; p.y = held.moved ? mouse.y - held.dy : p.y; const gone_ = v.pre.hand.find((x) => x.id === t.id); drawThing(t, p.x, p.y, held.moved ? 0.9 : 1.05, { wob: p.wob, rim: MINT, alpha: over_ ? 0.001 : 1, took: 0, state, was: null }); if (v.drawn) text(`+${v.drawn}`, p.x, p.y - thingH(t) * 0.5 - 130 * k, 34 * k, MINT); } }
  beams = beams.filter((b) => now - b.t < 260);
  for (const b of beams) { const q = (now - b.t) / 260; g.strokeStyle = b.color; g.globalAlpha = 1 - q; g.lineWidth = b.w * k * (1 - q * 0.6); g.lineCap = 'round'; g.beginPath(); g.moveTo(b.a.x, b.a.y); g.quadraticCurveTo((b.a.x + b.b.x) / 2 + 40 * k, (b.a.y + b.b.y) / 2, b.b.x, b.b.y); g.stroke(); g.globalAlpha = 1; }
  marks = marks.filter((m) => now - m.t < (m.bit ? 800 : 900));
  for (const m of marks) { const q = (now - m.t) / 900; g.globalAlpha = Math.max(0, 1 - q * q); if (m.bit) { const s = (now - m.t) / 1000; g.fillStyle = m.color; g.beginPath(); g.arc(m.x + m.vx * s, m.y + m.vy * s + 500 * s * s * k, m.size * (1 - q), 0, 7); g.fill(); } else if (m.s) { const y = m.y - 55 * k * q; if (m.name) icon(m.name, m.x - m.size * 0.8, y, m.size * 0.8, m.color); text(m.s, m.x, y, m.size, m.color, 'center', 700, '#1a0a14'); } g.globalAlpha = 1; }
  text(`Turn ${state.turn}`, small ? 60 : 62, small ? 82 : 74, 17, '#9fc3d8', 'center', 600);
  // what is still inside her
  const px = small ? 62 : 128, py = floorY() - (small ? 26 : 34); text(`${state.draw.length + state.disc.length}`, px, py, 26 * k, '#dff0f6'); icon('draw', px - 28 * k, py, 20 * k, '#dff0f6');
  requestAnimationFrame(frame);
}

// ---- hands on
const toV = (e) => ({ x: e.clientX / scale, y: e.clientY / scale });
function under(p, not = null) {
  for (const t of state.hand) { if (t.id === not) continue; const s = sprites.get(t.id); if (s && Math.abs(p.x - s.tx) < thingW(t) / 2 + 8 * k && p.y > s.ty - thingH(t) - 50 * k && p.y < s.ty + 40 * k) return { kind: 'thing', id: t.id }; }
  for (let i = 0; i < state.foes.length; i++) { const f = state.foes[i]; if (f.hp <= 0) continue; const q = foeAt(state, i); if (Math.abs(p.x - q.x) < 190 * k && Math.abs(p.y - q.y) < 150 * k) return { kind: 'foe', id: f.id }; }
  for (const [id, s] of sprites) if (s.where !== 'hand' && Math.hypot(p.x - s.x, p.y - 30 * k - s.y + 60 * k) < 46 * k) return { kind: 'away', id };
  if (p.y < floorY() - (small ? 175 : 300)) return { kind: 'space' };
  if (p.x < (small ? 130 : 220) && Math.abs(p.y - floorY() + 30 * k) < 40 * k) return { kind: 'pile' };
  return null;
}
canvas.addEventListener('pointerdown', (e) => {
  mouse = toV(e); if (busy) { hurry = true; return; }
  menu(false); const u = under(mouse);
  if (held && !held.moved) { const key = dropKey(held.id, u); const same = u?.kind === 'thing' && u.id === held.id; held = null; if (key) return void press(key); if (same) return; }
  if (u?.kind === 'thing') { const s = sprites.get(u.id); held = { id: u.id, dx: mouse.x - s.x, dy: mouse.y - s.y, moved: false, down: mouse, over: null, x0: s.x }; tip(u); try { canvas.setPointerCapture(e.pointerId); } catch {} }
});
canvas.addEventListener('pointermove', (e) => {
  mouse = toV(e); if (busy) return;
  if (held) { if (e.buttons && !held.moved && Math.hypot(mouse.x - held.down.x, mouse.y - held.down.y) > 9) { held.moved = true; tip(null); } held.over = under(mouse, held.id); if (held.over?.kind === 'thing' || held.over?.kind === 'foe') { } }
  else { hover = under(mouse); tip(hover); }
  canvas.style.cursor = held ? 'grabbing' : hover?.kind === 'thing' ? 'grab' : 'default';
});
canvas.addEventListener('pointerup', (e) => { mouse = toV(e); if (!held || busy || !held.moved) return; const key = dropKey(held.id, under(mouse, held.id)); held = null; shown = null; if (key) press(key); });
canvas.addEventListener('pointercancel', () => { held = null; });

const line = (s) => `<div>${s}</div>`, cap = (s) => s[0].toUpperCase() + s.slice(1);
const AIMS = { big: 'at the one with most heads', small: 'at the thinnest', each: 'at every one', burn: 'for every head, at the one with most' };
function tip(u) {
  const el = $('#tip'); if (!u || u.kind === 'space') { el.style.opacity = 0; return; }
  let html = '', x = mouse.x, y = mouse.y;
  if (u.kind === 'thing' || u.kind === 'away') {
    const t = state.hand.find((q) => q.id === u.id) ?? sprites.get(u.id)?.thing; if (!t) return;
    const acts = numbers(state, t).map(([v, n]) => line(v === 'daze' ? `${n} ${VERBS.daze}` : v === 'mend' ? `${n} ${VERBS.mend}` : v === 'rake' ? `Hits every foe for ${n}` : v === 'sour' ? `Sours ${n}: the foe loses this much every turn` : `${cap(VERBS[v])} ${n}`));
    const struck = u.kind === 'thing' && state.foes.some((f) => f.shots.some((q) => q.at === t.id && q.n > 0));
    html = `<b>${nameOf(t)}</b>${acts.join('')}${Object.entries(t.hab).map(([h, n]) => line(cap(HABITS[h](n)))).join('')}<i>${struck ? 'Stay: its flesh takes the shot. Go: the hull does.' : u.kind === 'away' ? (sprites.get(u.id).where === 'rest' ? 'Back in her next turn.' : 'Back in her in two turns.') : `Flesh ${t.flesh}. Melted into another, it loses it.`}</i>`;
    const s = sprites.get(u.id); if (u.kind === 'thing') { x = s.tx + thingW(t) / 2; y = s.ty - thingH(t) - 40 * k; }
  } else if (u.kind === 'foe') {
    const f = state.foes.find((q) => q.id === u.id), d = FOES[f.kind]; const v = look(), aft = v.after.foes.find((q) => q.id === f.id), say = (list) => list.map(([a, n]) => `${n} ${AIMS[a]}`).join(', ') || 'nothing';
    html = `<b>${d.name}</b>${d.armour ? line(`${d.armour} off every hit`) : ''}${d.eats ? line(`+${d.eats} to its shots for each one it tears`) : ''}${d.goads ? line(`+${d.goads} to the other's shots every turn`) : ''}${d.tally ? line(`+${d.tally} to its shots for each one that goes out`) : ''}<i>Next turn: ${over(v.after) !== null || aft.hp <= 0 ? 'nothing' : say(plansNow(v.after, aft))}</i>`;
    x = mouse.x + 20 * k;
  } else if (u.kind === 'pile') { const all = {}; for (const t of [...state.draw, ...state.disc]) all[nameOf(t)] = (all[nameOf(t)] ?? 0) + 1; html = `<b>Still inside</b>${Object.keys(all).sort().map((n) => line(all[n] > 1 ? `${n} ×${all[n]}` : n)).join('')}`; }
  el.innerHTML = html; el.style.opacity = 1; const r = el.getBoundingClientRect(); el.style.left = `${Math.min(innerWidth - r.width - 8, Math.max(8, x * scale + 12))}px`; el.style.top = `${Math.min(innerHeight - r.height - 8, Math.max(8, y * scale))}px`;
}

addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (busy) { hurry = true; return; }
  const n = '123456789'.indexOf(e.key), f = 'qwe'.indexOf(e.key.toLowerCase());
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); held = null; press('end'); } else if (e.key === 'u' || e.key === 'Backspace') undo(); else if (e.key === 'Escape') { held = null; menu(false); }
  else if (n >= 0 && state.hand[n]) { const t = state.hand[n]; if (!held) { const s = sprites.get(t.id); held = { id: t.id, dx: 0, dy: 0, moved: false, down: mouse, over: null, x0: s.x }; } else if (held.id === t.id) held = null; else press(dropKey(held.id, { kind: 'thing', id: t.id })); }
  else if (f >= 0 && held) { const foe = alive(state)[f] ?? alive(state)[0]; press(`go:${held.id}:${foe.id}`); }
});
$('#end').onclick = () => { if (busy) hurry = true; else press('end'); };
$('#undo').onclick = undo;
function menu(open) {
  const m = $('#menu'), pick = (kind, list) => `<div>${Object.keys(list).map((n) => `<button data-k="${kind}" data-v="${n}" class="${setup[kind] === n && !lesson ? 'on' : ''}">${list[n].name}</button>`).join('')}</div>`;
  m.innerHTML = `<button data-k="open">${lesson ? 'Lesson' : `${setup.late ? 'Late ' : ''}${FIGHTS[setup.fight].name}, ${DECKS[setup.deck].name}`}</button>${open ? `<div class="open">${pick('fight', FIGHTS)}${pick('deck', DECKS)}<div><button data-k="late" class="${setup.late ? 'on' : ''}">Late foes</button><button data-k="seed">New hand</button><button data-k="lesson">Lesson</button></div></div>` : ''}`;
  m.onclick = (e) => { const b = e.target.closest('button'); if (!b || busy) return; const { k: kind, v } = b.dataset; if (kind === 'open') menu(!open); else if (kind === 'seed') begin({ seed: Math.floor(Math.random() * 1e6) }); else if (kind === 'late') begin({ late: !setup.late }); else if (kind === 'lesson') teach(0); else begin({ [kind]: v }); };
}

// ---- five positions, one move each
const LESSONS = [
  { say: 'Drag it at the foe.', deck: ['arm'], hp: 6, shots: [], good: (s) => over(s) === 'won' },
  { say: 'It is aimed at Hide. If Hide stays, its flesh takes it.', deck: ['arm', 'hide'], hp: 40, shots: [['hide', 9]], good: (s) => s.hull === s.hullMax && s.turn > 1 && s.foes[0].hp === 34 },
  { say: 'Drag one onto the other. What Twins does, both do.', deck: ['arm', 'twins'], hp: 16, shots: [], good: (s) => over(s) === 'won' },
  { say: 'The one underneath keeps its flesh. Lose nothing of the hull.', deck: ['arm', 'hide', 'arm'], hp: 60, shots: [['arm', 12]], good: (s) => s.hull === s.hullMax && s.turn > 1 },
  { say: 'This one hits for every head. Lose nothing of the hull.', deck: ['hide', 'bud', 'arm'], hp: 9, shots: [['hide', 7, 'burn']], good: (s) => s.hull === s.hullMax && (s.turn > 1 || over(s) === 'won') },
];
function teach(i) {
  if (i >= LESSONS.length) { try { localStorage.setItem('blur-taught', '1'); } catch {} return begin(); }
  const L = LESSONS[i]; const s = start({ seed: 1, fight: 'lance', deck: L.deck });
  s.hand.sort((a, b) => L.deck.indexOf(a.bodies[0]) - L.deck.indexOf(b.bodies[0]));
  s.foes[0].hp = s.foes[0].max = L.hp; s.foes[0].shots = L.shots.map(([who, n, aim]) => ({ aim: aim ?? 'big', n, at: s.hand.find((t) => t.bodies[0] === who).id, ...(aim === 'burn' ? { per: n } : {}) }));
  state = s; past = []; sprites.clear(); settle(); menu(false); $('#say').className = ''; $('#undo').disabled = true;
  $('#teach').className = 'on'; $('#teach span').textContent = L.say; $('#teach button').onclick = () => teach(LESSONS.length);
  lesson = { after: (key) => { const done = L.good(state); if (done) return void setTimeout(() => teach(i + 1), 500); if (key === 'end' || over(state) !== null) setTimeout(() => teach(i), 700); } };
  menu(false);
}

addEventListener('resize', () => { resize(); settle(true); });
resize(); 
const asked = new URLSearchParams(location.search);
let taught = asked.has('fight'); try { taught ||= !!localStorage.getItem('blur-taught'); } catch {}
begin({ fight: asked.get('fight') ?? 'lance', deck: asked.get('deck') ?? 'plain', late: asked.has('late'), seed: +(asked.get('seed') ?? Math.floor(Math.random() * 1e6)) });
if (!taught) teach(0);
window.toy = { get state() { return state; }, get busy() { return busy; }, look, at: (id) => { const s = sprites.get(id); return { x: s.tx * scale, y: (s.ty - 80 * k) * scale }; }, foe: (id) => { const p = foePos(id); return { x: p.x * scale, y: p.y * scale }; } };
requestAnimationFrame(frame);
