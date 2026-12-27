// The page. The preview is the fight itself, played on a copy.
const $ = (id) => document.getElementById(id), W = 1728, H = 934, TAU = Math.PI * 2;
const cv = $('c'), g = cv.getContext('2d'), stage = $('stage');
const RIB = [290, 550, 810, 1070, 1330], FRONT = 445, WOUND = 668, HAND = 850;
const HUE = { c0: '#d9a441', c1: '#3f9c94', c3: '#b4506a', c4: '#5b7fd0' };
let s, view, back = [], drag = null, mouse = { x: -99, y: -99 }, picked = null, busy = false, fast = false, fx = [], seed = 1, fight = 'pikes', deck = 'plain', blood = R.BLOOD, time = 0;
const pos = new Map(); // where each thing is drawn; it eases to where it belongs

function fit() { const k = Math.min(innerWidth / W, innerHeight / H); stage.style.transform = `scale(${k}) translate(-50%,-50%)`; const d = Math.min(2, Math.max(1, k * devicePixelRatio)); cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
addEventListener('resize', fit);

// ---- where things belong ----
const size = (id, v) => { const f = R.foe(v, id); if (f) return { pike: 62, gnat: 44, mortar: 78, comb: 96, warden: 110, claw: 50 }[f.kind]; return 46; };
function layout(v) {
  const at = new Map(), foes = v.foes.filter((f) => f.kind !== 'claw').sort((a, b) => a.slot - b.slot), claws = v.foes.filter((f) => f.kind === 'claw');
  const gap = Math.min(360, 1240 / Math.max(1, foes.length));
  foes.forEach((f, i) => at.set(f.id, f.rib !== null ? { x: RIB[f.rib], y: FRONT - 20 } : { x: 810 + (i - (foes.length - 1) / 2) * gap, y: R.caught(v, f) ? 188 : 142 }));
  let loose = 0, drift = 0;
  for (const x of v.things) {
    const held = R.holders(v, x.id).length;
    if (x.land != null) at.set(x.id, { x: RIB[x.land] + 62, y: 322 });
    else if (x.home !== null) at.set(x.id, { x: RIB[x.home] + 92, y: 566 });
    else if (held && x.rib !== null) at.set(x.id, { x: RIB[x.rib], y: FRONT });
    else if (held) at.set(x.id, { x: RIB[loose++ % 5] + 130, y: 372 });
    else at.set(x.id, { x: 1530 - 118 * (drift++), y: 300 + 10 * Math.sin(time * 1.3 + drift) });
  }
  const row = [...v.arms, ...claws], step = Math.min(196, 1060 / Math.max(1, row.length));
  if (drag && at.has(drag.id)) at.set(drag.id, { x: mouse.x, y: mouse.y });
  row.forEach((a, i) => { const x = 800 + (i - (row.length - 1) / 2) * step; if (!a.card) at.set(a.id, { x, y: HAND - 30 }); else at.set('root' + a.id, { x, y: 716 }); });
  // A hand is at what it holds, beside the others that hold it. First those on things, then those on hands.
  const tip = (a, deep = 0) => {
    if (at.has(a.id) || deep > 9) return;
    const root = at.get('root' + a.id);
    if (!a.on) return void at.set(a.id, { x: root.x, y: HAND + 6 * Math.sin(time * 1.6 + root.x) });
    const hs = R.holders(v, a.on), i = hs.indexOf(a);
    if (a.on[0] === 'a') { tip(R.arm(v, a.on), deep + 1); const p = at.get(a.on) ?? root; at.set(a.id, { x: p.x + 62, y: p.y + 46 + 40 * i }); return; }
    const p = a.on[0] === 'w' ? { x: RIB[+a.on.slice(1)], y: WOUND } : at.get(a.on);
    // While a turn is played back, what it held may be gone already.
    if (!p) return void at.set(a.id, { x: root.x, y: HAND });
    const r = a.on[0] === 'w' ? 66 : size(a.on, v) + 20, t = Math.PI / 2 + (i - (hs.length - 1) / 2) * -Math.min(0.85, 2.6 / hs.length);
    at.set(a.id, { x: p.x + r * Math.cos(t), y: p.y + r * Math.sin(t) });
  };
  v.arms.forEach((a) => tip(a));
  for (let r = 0; r < 5; r++) at.set('w' + r, { x: RIB[r], y: WOUND });
  return at;
}
const P = (id) => pos.get(id) ?? { x: 0, y: 0 };

// ---- what it would come to ----
let seen = { key: '', out: null };
function outlook() {
  const now = hover(), id = JSON.stringify([back.length, s.turn, s.dice, now, drag?.id]);
  if (seen.key !== id || seen.s !== s) { const then = now ? R.step(s, now).state : s; seen = { key: id, s, now, then, end: then.over ? null : R.step(then, 'end') }; }
  return seen;
}
const legal = () => (legal.s === s ? legal.l : (legal.s = s, legal.l = R.legal(s)));
const forId = (id) => legal().filter((a) => a.key.split(':')[1] === id);
/** The order the pointer is over while something is dragged. */
function hover() {
  if (!drag) return null;
  let top = null, near = 1e9;
  for (const a of forId(drag.id)) {
    const [verb, , to] = a.key.split(':'); if (verb === 'drop') continue;
    const p = spot(verb, to), d = Math.hypot(p.x - mouse.x, p.y - mouse.y) / p.r;
    if (d < 1 && d < near) { near = d; top = a.key; }
  }
  const on = R.arm(s, drag.id)?.on, h = on && (on[0] === 'w' ? { x: RIB[+on[1]], y: WOUND } : P(on));
  if (h && Math.hypot(h.x - mouse.x, h.y - mouse.y) > 150) top = forId(drag.id).find((a) => a.kind === 'drop')?.key ?? null;
  return top;
}
function spot(verb, to) {
  if (verb === 'put') return { x: RIB[+to], y: FRONT + 40, r: 125 };
  if (to[0] === 'r') return { x: RIB[+to[1]], y: FRONT, r: 80 };
  if (to[0] === 'x') { const [f, i] = to.slice(1).split('.'); const b = bead(R.foe(s, f), +i, s); return { ...b, r: 46 }; }
  const p = P(to); return { x: p.x, y: p.y, r: to[0] === 'w' ? 92 : to[0] === 'a' ? 42 : size(to, s) + 34 };
}
/** Where on its line the number of a shot stands. */
function bead(f, i, v) { const a = f.acts[i], p = P(f.id), y = R.front(v, a.rib) ? FRONT - 50 : 612, k = 0.42 + 0.1 * (f.slot % 3); return { x: p.x + (RIB[a.rib] - p.x) * k + (i - (f.acts.length - 1) / 2) * 10, y: p.y + 50 + (y - p.y - 50) * k }; }

// ---- doing ----
function act(key) {
  if (busy || !legal().some((a) => a.key === key)) return;
  const r = R.step(s, key), hidden = r.events.some((e) => e.t === 'draw');
  picked = null;
  if (key === 'end') return void play(r);
  back = hidden ? [] : [...back, s];
  const flies = r.events.some((e) => ['throw', 'strike', 'hurt'].includes(e.t));
  if (flies) return void play(r);
  s = view = r.state;
  buttons();
}
const wait = (ms) => new Promise((ok) => setTimeout(ok, fast ? ms / 5 : ms));
const say = (x, y, text, color) => fx.push({ kind: 'say', x, y, text, color, t: 0, life: 1.2 });
const beam = (a, b, color) => fx.push({ kind: 'beam', a: { ...a }, b: { ...b }, color, t: 0, life: 0.42 });
const burst = (p, color, n = 14) => { for (let i = 0; i < n; i++) fx.push({ kind: 'bit', x: p.x, y: p.y, vx: (Math.random() - 0.5) * 420, vy: (Math.random() - 0.5) * 420, color, t: 0, life: 0.5 + Math.random() * 0.5 }); };
async function play(r) {
  busy = true; fast = false; buttons();
  view = structuredClone(s);
  for (const e of r.events) {
    const f = e.id && R.foe(view, e.id), x = e.id && R.thing(view, e.id);
    if (e.t === 'throw') { const p = P(e.id), to = P(e.to); fx.push({ kind: 'fly', id: e.id, a: { ...p }, b: { ...to }, t: 0, life: 0.3 }); await wait(280); burst(to, '#fff'); }
    if (e.t === 'strike') { const p = P(e.arm); pos.set(e.arm, { ...P(e.to), y: P(e.to).y + 60 }); void p; await wait(160); }
    if (e.t === 'squeeze') { const p = P(e.id); fx.push({ kind: 'ring', x: p.x, y: p.y, t: 0, life: 0.35 }); await wait(120); }
    if (e.t === 'hurt' && f) { f.hull = e.left; const p = P(e.id); p.shake = 1; say(p.x, p.y - 60, `-${e.n}`, '#fff'); await wait(230); }
    if (e.t === 'break') { burst(P(e.id), '#b9d2e6', 26); view.foes = view.foes.filter((q) => q.id !== e.id); const w = r.state.things.find((q) => q.id === e.wreck); if (w) { view.things.push({ ...w, rib: null }); pos.set(w.id, { ...P(e.id) }); const hs = view.arms.filter((a) => a.on === e.id); hs.forEach((a, i) => { a.on = i ? null : w.id; }); } await wait(260); }
    if (e.t === 'drink') { view.blood += e.n; say(130, 760, `+${e.n}`, '#ff9aa8'); await wait(160); }
    if (e.t === 'grow' && (x || f)) { if (x) x.n += e.n; else f.hull += e.n; say(P(e.id).x, P(e.id).y - 60, `+${e.n}`, '#9fe8b5'); await wait(140); }
    if (e.t === 'knit') { view.wounds[e.rib].n = e.left; say(RIB[e.rib], WOUND - 50, `-${e.n}`, '#ffd9c9'); await wait(200); }
    if (e.t === 'bleed') { view.blood = Math.max(0, view.blood - e.n); for (let i = 0; i < 10; i++) fx.push({ kind: 'drop', x: RIB[e.rib] + (Math.random() - 0.5) * 50, y: WOUND + 20, t: -i * 0.03, life: 0.7 }); say(RIB[e.rib] + 60, WOUND + 60, `-${e.n}`, '#ff5b6e'); await wait(260); }
    if (e.t === 'gun') { beam(P(e.id), P(e.to), '#ffe9a8'); await wait(200); }
    if (e.t === 'block' || e.t === 'wound') {
      const from = P(e.by), to = e.t === 'block' ? { x: RIB[e.rib], y: FRONT } : { x: RIB[e.rib], y: WOUND };
      beam(from, to, '#d5b6ff'); await wait(230);
      if (e.t === 'block') { if (x) x.n -= e.n; const p = P(e.id); p.shake = 1; say(p.x, p.y - 50, `-${e.n}`, '#e8dcff'); } else { view.wounds[e.rib].n = e.now; burst(to, '#ff4d63', 16); say(to.x, to.y - 40, `${e.n}`, '#ff5b6e'); shakeAll = 1; }
      await wait(200);
    }
    if (e.t === 'lob') { view.things.push({ id: e.id, kind: 'shell', n: e.n, rib: null, home: null, left: null, land: e.rib }); pos.set(e.id, { ...P(e.by) }); await wait(260); }
    if (e.t === 'land') { const p = P(e.id); beam(p, { x: RIB[e.rib], y: R.front(view, e.rib) ? FRONT : WOUND }, '#d5b6ff'); await wait(160); }
    if (e.t === 'gone') { if (x) { burst(P(e.id), HUE[e.id] ?? '#8aa0b5', 8); view.things = view.things.filter((q) => q.id !== e.id); view.arms.forEach((a) => { if (a.on === e.id) a.on = null; }); } await wait(60); }
    if (e.t === 'slip' || e.t === 'letgo') { const a = R.arm(view, e.arm); if (a) { if (e.t === 'slip') { say(P(e.arm).x, P(e.arm).y, 'slips', '#cfe0ee'); await wait(160); } a.on = null; } }
    if (e.t === 'claw') { shakeAll = 1; await wait(200); }
  }
  await wait(160);
  const turned = r.state.turn !== s.turn;
  s = view = r.state; if (turned || s.over) back = [];
  busy = false; buttons();
  if (s.over) finish();
}
let shakeAll = 0;
function buttons() { $('undo').disabled = busy || !back.length; $('end').disabled = busy || !!s.over; $('end').textContent = s.foes.length ? 'END TURN' : 'SAIL ON'; }
function undo() { if (busy || !back.length) return; s = view = back.pop(); picked = null; buttons(); }
function finish() {
  const won = s.over === 'won';
  $('done').style.display = 'flex'; $('done').firstElementChild.textContent = won ? 'She lives' : 'She bleeds out';
  $('done').children[1].textContent = won ? `Blood ${s.blood}. She keeps ${s.kept.map((k) => `${k.name.toLowerCase()} ${k.n}`).join(', ') || 'nothing'}.` : `Turn ${s.turn}.`;
  $('next').style.display = won ? '' : 'none';
}
function begin(o = {}) { seed = o.seed ?? seed; fight = o.fight ?? fight; deck = o.deck ?? deck; $('fight').value = fight; $('deck').value = deck; s = view = R.start({ seed, fight, deck, health: blood }); back = []; pos.clear(); fx = []; $('done').style.display = 'none'; busy = false; buttons(); }

// ---- drawing ----
const path = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
function num(text, x, y, px = 40, color = '#fff', align = 'center') { g.font = `800 ${px}px "Avenir Next","Segoe UI",system-ui,sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.lineWidth = px / 5; g.strokeStyle = '#07101acc'; g.lineJoin = 'round'; g.strokeText(text, x, y); g.fillStyle = color; g.fillText(text, x, y); }
function ship() {
  const b = 5 * Math.sin(time * 0.9);
  g.save();
  const body = g.createLinearGradient(0, 590, 0, 760); body.addColorStop(0, '#fbeee2'); body.addColorStop(0.45, '#e9c9bd'); body.addColorStop(1, '#8c6377');
  // ribs that hold the cargo
  g.lineCap = 'round';
  for (const x of RIB) for (const d of [-1, 1]) { g.strokeStyle = '#d9b3a8'; g.lineWidth = 13; g.beginPath(); g.moveTo(x + 92 + d * 58, 650); g.quadraticCurveTo(x + 92 + d * 74, 585, x + 92 + d * 50, 528 + b * 0.4); g.stroke(); }
  g.fillStyle = body; g.beginPath(); g.moveTo(60, 668);
  g.bezierCurveTo(110, 590 + b, 260, 602, 420, 600 + b); g.bezierCurveTo(800, 590, 1150, 596 - b, 1430, 604); g.bezierCurveTo(1560, 606, 1650, 640, 1690, 700 + b);
  g.bezierCurveTo(1600, 716, 1540, 752, 1380, 752 - b); g.bezierCurveTo(1000, 772 + b, 600, 770, 300, 750); g.bezierCurveTo(170, 744, 90, 716, 60, 668); g.fill();
  g.strokeStyle = '#fff8ee88'; g.lineWidth = 4; g.beginPath(); g.moveTo(120, 640); g.bezierCurveTo(260, 612, 900, 604, 1480, 618); g.stroke();
  // the people: small lights along her
  for (let i = 0; i < 34; i++) { const x = 170 + i * 40; if (RIB.some((r) => Math.abs(r - x) < 52)) continue; g.fillStyle = `rgba(255,236,170,${0.5 + 0.4 * Math.sin(time * 1.7 + i * 2.1)})`; g.beginPath(); g.arc(x, 712 + 7 * Math.sin(i), 4.5, 0, TAU); g.fill(); }
  g.fillStyle = '#3b2740'; g.beginPath(); g.ellipse(118, 664, 15, 11, -0.3, 0, TAU); g.fill(); g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(114, 661, 4, 0, TAU); g.fill();
  g.restore();
}
function woundAt(r, look, end) {
  const n = view.wounds[r].n, after = end ? end.state.wounds[r].n : n, x = RIB[r], adds = end ? end.events.filter((e) => e.t === 'wound' && e.rib === r).reduce((m, e) => m + e.n, 0) : 0;
  const bleeds = end?.events.find((e) => e.t === 'bleed' && e.rib === r)?.n ?? 0;
  if (n > 0) {
    const w = 30 + Math.min(46, n * 2.4); g.fillStyle = '#7d0f2a'; g.beginPath(); g.ellipse(x, WOUND, w, 24 + n * 0.5, 0, 0, TAU); g.fill(); g.fillStyle = '#d5203f'; g.beginPath(); g.ellipse(x, WOUND, w * 0.78, 15 + n * 0.4, 0, 0, TAU); g.fill();
    num(n, x, WOUND, 42);
    if (!busy) { if (bleeds) { drop(x + 74, WOUND + 58, 13); num(`-${bleeds}`, x + 90, WOUND + 58, 30, '#ff7485', 'left'); if (Math.random() < 0.02 * bleeds) fx.push({ kind: 'drop', x: x + (Math.random() - 0.5) * w, y: WOUND + 24, t: 0, life: 0.8 }); } else num('shut', x + 74, WOUND + 58, 24, '#c9f0d0', 'left'); }
  }
  if (adds && !busy) { g.strokeStyle = '#ff4d63'; g.lineWidth = 4; g.setLineDash([9, 8]); g.beginPath(); g.ellipse(x, WOUND, 62, 40, 0, 0, TAU); g.stroke(); g.setLineDash([]); num(`+${adds}`, n ? x - 78 : x, n ? WOUND + 58 : WOUND, n ? 30 : 38, '#ff96a3'); }
  void after; void look;
}
function drop(x, y, r) { g.fillStyle = '#ff4d63'; g.beginPath(); g.moveTo(x, y - r * 1.5); g.quadraticCurveTo(x + r * 1.3, y + r * 0.2, x, y + r); g.quadraticCurveTo(x - r * 1.3, y + r * 0.2, x, y - r * 1.5); g.fill(); }
const SHAPE = {
  pike: [[-34, -52], [34, -52], [44, -14], [14, 10], [0, 74], [-14, 10], [-44, -14]], gnat: [[-44, -26], [0, -10], [44, -26], [18, 12], [0, 40], [-18, 12]],
  mortar: [[-78, -40], [-44, -62], [44, -62], [78, -40], [62, 22], [34, 22], [34, 56], [12, 56], [12, 24], [-12, 24], [-12, 56], [-34, 56], [-34, 22], [-62, 22]],
  comb: [[-150, -50], [150, -50], [168, -8], [130, 10], [122, 66], [106, 10], [16, 10], [0, 70], [-16, 10], [-106, 10], [-122, 66], [-130, 10], [-168, -8]],
  warden: [[-180, -58], [-70, -92], [70, -92], [180, -58], [150, 18], [96, 28], [84, 76], [60, 30], [28, 34], [0, 92], [-28, 34], [-60, 30], [-84, 76], [-96, 28], [-150, 18]],
  claw: [[-14, 50], [-46, 6], [-38, -42], [-22, -8], [0, 8], [22, -8], [38, -42], [46, 6], [14, 50]],
};
function foeShape(kind, k = 1) { path(SHAPE[kind].map(([x, y]) => [x * k, y * k])); const c = g.createLinearGradient(0, -90 * k, 0, 80 * k); c.addColorStop(0, '#2d3a4b'); c.addColorStop(0.5, '#0a0f17'); c.addColorStop(1, '#030508'); g.fillStyle = c; g.fill(); g.strokeStyle = '#7fb2d6'; g.lineWidth = 2.5; g.stroke(); }
function drawFoe(f, end) {
  const p = P(f.id), held = R.caught(view, f), grip = R.gripOn(view, f.id), q = p.shake ? Math.sin(time * 90) * 9 * p.shake : 0;
  g.save(); g.translate(p.x + q, p.y); if (held) g.rotate(0.13 * Math.sin(time * 5)); if (f.rib !== null) g.scale(0.85, 0.85);
  foeShape(f.kind);
  g.restore();
  // The ring of grips: closed, it is caught.
  if (f.pull < 50) { const r = size(f.id, view) + 6; for (let i = 0; i < f.pull; i++) { const a = -Math.PI / 2 + (i / f.pull) * TAU; g.strokeStyle = held ? '#9ff0c0' : i < grip ? '#ffe1cf' : '#ffffff2e'; g.lineWidth = i < grip || held ? 9 : 6; g.beginPath(); g.arc(p.x, p.y, r, a + 0.05, a + TAU / f.pull - 0.05); g.stroke(); } }
  if (!busy && drag?.id !== f.id && legal().some((a) => a.kind === 'throw' && a.key.split(':')[1] === f.id)) chevron(p.x, p.y - size(f.id, view) - 16);
  const left = end ? end.state.foes.find((x) => x.id === f.id)?.hull ?? 0 : f.hull;
  num(f.hull, p.x, p.y - 12, 46);
  if (!busy && left < f.hull) num(left > 0 ? `→${left}` : '✕', p.x + 34, p.y - 14, left > 0 ? 32 : 44, left > 0 ? '#ffe1cf' : '#9ff0c0', 'left');
}
function shots(f, look, end) {
  if (busy) return;
  const acts = end ? end.events.some((e) => e.by === f.id && ['block', 'wound', 'lob'].includes(e.t)) : true;
  const lf = R.foe(look, f.id) ?? f;
  f.acts.forEach((a, i) => {
    const p = P(f.id);
    if (a.t === 'claw') { num('✊', p.x + 120, p.y + 60, 40); return; }
    const blocked = R.front(look, a.rib), x = RIB[a.rib], y = a.t === 'lob' ? 340 : blocked ? FRONT - 46 : 622, lit = tipFor === f.id;
    g.globalAlpha = acts && lf.acts.length ? 1 : 0.22;
    g.strokeStyle = a.t === 'lob' ? '#8fd6e8' : '#c79bff'; g.lineWidth = (lit ? 5 : 2) + Math.min(9, a.n * 0.55); g.setLineDash(a.t === 'lob' ? [4, 14] : acts ? [] : [10, 12]); g.lineCap = 'round';
    g.globalAlpha *= 0.75; g.beginPath(); g.moveTo(p.x + (i - (f.acts.length - 1) / 2) * 40, p.y + 58); if (a.t === 'lob') g.quadraticCurveTo((p.x + x) / 2, 180, x + 62, y); else g.lineTo(x, y); g.stroke(); g.setLineDash([]);
    if (a.t !== 'lob') { const d = Math.atan2(y - p.y - 58, x - p.x); g.fillStyle = g.strokeStyle; g.beginPath(); g.moveTo(x + 14 * Math.cos(d), y + 14 * Math.sin(d)); g.lineTo(x + 20 * Math.cos(d + 2.4), y + 20 * Math.sin(d + 2.4)); g.lineTo(x + 20 * Math.cos(d - 2.4), y + 20 * Math.sin(d - 2.4)); g.fill(); }
    g.globalAlpha = 1;
  });
}
function beads(f, look, end) {
  if (busy) return;
  const acts = end ? end.events.some((e) => e.by === f.id && ['block', 'wound', 'lob'].includes(e.t)) : true, p = P(f.id);
  f.acts.forEach((a, i) => { if (a.t === 'claw') return; g.globalAlpha = acts ? 1 : 0.35; const b = a.t === 'lob' ? { x: (p.x + RIB[a.rib] + 62) / 2, y: 236 } : bead(f, i, look); num(a.n, b.x, b.y, 34, a.t === 'lob' ? '#c5f1fb' : '#ead8ff'); g.globalAlpha = 1; });
}
function crate(x, y, color, k = 1) { g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = color; g.beginPath(); g.roundRect(-46, -34, 92, 68, 6); g.fill(); g.fillStyle = '#ffffff30'; g.fillRect(-46, -34, 92, 9); g.strokeStyle = '#00000044'; g.lineWidth = 4; for (let i = -30; i <= 30; i += 15) { g.beginPath(); g.moveTo(i, -22); g.lineTo(i, 30); g.stroke(); } g.strokeStyle = '#0b1420'; g.lineWidth = 3; g.beginPath(); g.roundRect(-46, -34, 92, 68, 6); g.stroke(); g.restore(); }
function drawThing(x, end, mini) {
  const p = mini ?? P(x.id), k = mini ? 0.5 : 1, q = p.shake ? Math.sin(time * 90) * 8 * p.shake : 0;
  if (!mini && x.left !== null && !R.holders(view, x.id).length) g.globalAlpha = x.left > 1 ? 0.9 : x.left ? 0.7 : 0.45;
  if (x.kind === 'crate') crate(p.x + q, p.y, HUE[x.id], k);
  if (x.kind === 'plate') { g.fillStyle = '#efd9c4'; g.strokeStyle = '#a77a72'; g.lineWidth = 5 * k; g.beginPath(); g.ellipse(p.x + q, p.y, 56 * k, 36 * k, 0, 0, TAU); g.fill(); g.stroke(); }
  if (x.kind === 'shell') { g.fillStyle = '#10202c'; g.strokeStyle = '#8fd6e8'; g.lineWidth = 5 * k; g.beginPath(); g.arc(p.x + q, p.y, 36 * k, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(p.x + q, p.y, 44 * k, time * 3, time * 3 + 1.2); g.stroke(); if (x.land != null && !busy) { g.setLineDash([4, 12]); g.lineWidth = 6; g.beginPath(); g.moveTo(p.x - 14, p.y + 40); g.lineTo(RIB[x.land], R.front(seen.then ?? view, x.land) ? FRONT - 46 : 622); g.stroke(); g.setLineDash([]); } }
  if (x.kind === 'wreck') { g.save(); g.translate(p.x + q, p.y); g.rotate(0.5 + 0.1 * Math.sin(time)); foeShape(x.of, (x.of === 'warden' || x.of === 'comb' ? 0.42 : 0.78) * k); g.restore(); }
  if (!mini && !busy && drag?.id !== x.id && legal().some((a) => a.kind === 'throw' && a.key.split(':')[1] === x.id)) chevron(p.x, p.y - 58);
  g.globalAlpha = 1;
  const left = end ? end.state.things.find((q) => q.id === x.id)?.n ?? 0 : x.n;
  num(x.n, p.x, p.y, mini ? 24 : 36);
  if (!mini && end && !busy && left !== x.n && x.land == null) num(left ? `→${left}` : '✕', p.x + 50, p.y - 26, 26, left > x.n ? '#9ff0c0' : '#ff96a3', 'left');
  if (!mini && x.left !== null && !R.holders(view, x.id).length && x.land == null) for (let i = 0; i <= x.left; i++) { g.fillStyle = '#cfe0ee'; g.beginPath(); g.arc(p.x - 14 + i * 14, p.y + 52, 4, 0, TAU); g.fill(); }
}
function chevron(x, y) { const u = 4 * Math.sin(time * 5); g.strokeStyle = '#ffb3a1'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - 16, y + u); g.lineTo(x, y - 14 + u); g.lineTo(x + 16, y + u); g.stroke(); }
const TINT = { palm: '#f0cdbd', great: '#e0a99a', seam: '#ffd9e4', sling: '#cfe3b4', hook: '#c9c2dc', vise: '#c08a86', mother: '#ffc7a8', cluster: '#e6d3ff', catcher: '#b9e2e6', whip: '#e7b1c8', mouth: '#e8707f', nursery: '#bfe3a6', tether: '#a9cbe8', fist: '#d08a78', plate: '#efe0c8', itch: '#f2b8a0', every: '#f6e3a8', raw: '#e2566c', scab: '#b98577', breath: '#d6eef0', nerve: '#f5d76e' };
function limb(a, over) {
  let r = P('root' + a.id); const p = P(a.id), on = a.on, w = R.CARDS[a.card].takes ? 40 : 26;
  const front = !on && drag?.id !== a.id || on?.[0] === 'w' || p.y > 640;
  if (front !== over) return;
  if (!front) r = { x: r.x * 0.35 + p.x * 0.65, y: r.y };
  const sway = 26 * Math.sin(time * 1.4 + r.x), y0 = front ? 742 : 690;
  // tapered: a line of circles along a curve
  const c1 = { x: r.x + sway, y: front ? (p.y < 742 ? 850 : 790) : y0 - 160 }, c2 = { x: p.x - sway * 0.6 + (front && p.y < 742 ? (r.x < p.x ? -60 : 60) : 0), y: p.y + (front && p.y > 742 ? -30 : 110) };
  g.strokeStyle = TINT[a.card]; g.lineCap = 'round';
  let px = r.x, py = y0; const N = 26;
  for (const pass of [0, 1]) { px = r.x; py = y0; for (let i = 1; i <= N; i++) { const t = i / N, u = 1 - t, x = u * u * u * r.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * p.x, y = u * u * u * y0 + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * p.y; g.lineWidth = (w * (1 - 0.55 * t)) + (pass ? 0 : 6); g.strokeStyle = pass ? TINT[a.card] : '#40263a'; g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); px = x; py = y; } }
}
function tipOf(a, slips) {
  const q = P(a.id), p = slips ? { x: q.x + 3.5 * Math.sin(time * 34 + q.x), y: q.y + 2.5 * Math.cos(time * 41) } : q, c = R.CARDS[a.card], r = c.takes ? 40 : 32, pw = R.power(view, a), lit = tipFor === a.id || drag?.id === a.id || picked === a.id, up = a.on ? -Math.PI / 2 : Math.PI / 2;
  g.globalAlpha = a.limp ? 0.4 : 1;
  g.lineCap = 'round';
  // fingers: as many as its grip
  const n = Math.min(9, Math.max(1, pw)); for (let i = 0; i < n; i++) { const t = up + (i - (n - 1) / 2) * Math.min(0.55, 2.8 / n), curl = a.on ? 0.35 : 0.12 * Math.sin(time * 2 + i); for (const [lw, col] of [[15, '#40263a'], [9, TINT[a.card]]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(p.x + (r - 6) * Math.cos(t), p.y + (r - 6) * Math.sin(t)); g.quadraticCurveTo(p.x + (r + 14) * Math.cos(t), p.y + (r + 14) * Math.sin(t), p.x + (r + 24) * Math.cos(t + curl), p.y + (r + 24) * Math.sin(t + curl)); g.stroke(); } }
  g.fillStyle = TINT[a.card]; g.strokeStyle = lit ? '#fff' : '#40263a'; g.lineWidth = lit ? 6 : 4; g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.fill(); g.stroke();
  num(pw, p.x, p.y + 1, 36);
  if (!a.on) { num(c.name, p.x, p.y - 56, 25, '#fbeee2'); }
  g.globalAlpha = 1;
}
let tipFor = null, home = new Map(); // where everything belongs in this frame; a hand on its way does not get between the pointer and a thing
function under(x, y) {
  let top = null, near = 1e9;
  const test = (id, r) => { const p = home.get(id) ?? P(id), d = Math.hypot(p.x - x, p.y - y); if (d < r && d / r < near) { near = d / r; top = id; } };
  for (const a of view.arms) test(a.id, 52);
  if (top) return top;
  for (const q of view.things) test(q.id, 56);
  for (const f of view.foes) test(f.id, size(f.id, view) + 14);
  for (let r = 0; r < 5; r++) if (view.wounds[r].n) test('w' + r, 60);
  return top;
}
function tooltip() {
  const t = $('tip'), id = tipFor;
  if (!id || drag || busy) { t.style.display = 'none'; return; }
  let b = '', d = '';
  const a = R.arm(view, id), f = R.foe(view, id), x = R.thing(view, id);
  if (a) { const c = R.CARDS[a.card]; b = `${c.name} ${R.power(view, a)}`; d = [c.text, c.takes ? 'Fills two places.' : ''].filter(Boolean).join(' '); }
  if (f) { b = `${R.FOES[f.kind].name} ${f.hull}`; d = f.pull < 50 ? (R.caught(view, f) ? 'Caught.' : `Caught at grip ${f.pull}.`) : 'Has one of her hands.'; }
  if (x) { b = `${x.name ?? 'Shell'} ${x.n}`; d = x.land != null ? 'Lands this turn.' : x.left !== null && !R.holders(view, x.id).length ? (x.left ? `Drifts off in ${x.left + 1} turns.` : 'Drifts off this turn.') : ''; }
  if (id[0] === 'w') { b = `Wound ${view.wounds[+id[1]].n}`; d = ''; }
  const key = b + d; if (t.dataset.k !== key) { t.dataset.k = key; t.innerHTML = ''; const e = document.createElement('b'); e.textContent = b; t.append(e, d); }
  t.style.display = 'block'; const p = P(id); t.style.left = Math.min(W - 350, p.x + 56) + 'px'; t.style.top = (p.y > 640 ? p.y - 120 : p.y + (f ? size(id, view) + 26 : 58)) + 'px';
}
const LET = 'asdfghjklqwertyuiopzxcvbnm';
const choices = () => (picked ? forId(picked).concat(R.arm(s, picked)?.on ? forId(R.arm(s, picked).on).filter((a) => a.kind === 'throw' || a.kind === 'put') : []).filter((a) => a.kind !== 'drop') : []);
function frame(now) {
  const dt = Math.min(0.05, now / 1000 - time || 0.016); time = now / 1000;
  const at = home = layout(view), ease = 1 - Math.exp(-dt * 13);
  for (const [id, p] of at) { const q = pos.get(id); if (!q) { pos.set(id, id[0] === 'a' && id !== 'all' ? { x: p.x, y: H + 80 } : { ...p }); continue; } if (drag?.id === id) { q.x = mouse.x; q.y = mouse.y; } else { q.x += (p.x - q.x) * ease; q.y += (p.y - q.y) * ease; } if (q.shake) q.shake = Math.max(0, q.shake - dt * 4); }
  for (const id of [...pos.keys()]) if (!at.has(id)) pos.delete(id);
  const o = busy || s.over ? { then: view, end: null } : outlook(), { then: look, end } = o;
  tipFor = drag ? null : under(mouse.x, mouse.y);
  g.save();
  if (shakeAll > 0) { g.translate(Math.sin(time * 80) * 8 * shakeAll, Math.cos(time * 71) * 6 * shakeAll); shakeAll = Math.max(0, shakeAll - dt * 3); }
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#0c1526'); sky.addColorStop(0.6, '#1b3a4d'); sky.addColorStop(1, '#12202f'); g.fillStyle = sky; g.fillRect(-20, -20, W + 40, H + 40);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(220,235,255,${0.15 + 0.35 * ((i * 37) % 10) / 10})`; g.fillRect((i * 397 + time * (2 + i % 5)) % W, (i * 211) % 600, 2 + i % 2, 2 + i % 2); }
  for (const f of view.foes) shots(f, look, end);
  for (const a of view.arms) limb(a, false);
  ship();
  for (let r = 0; r < 5; r++) woundAt(r, look, end);
  // Where what is dragged can go.
  const open = drag ? forId(drag.id) : picked ? choices() : tipFor && !busy && !s.over ? forId(tipFor) : [], dim = drag || picked ? 1 : 0.45;
  for (const a of open) { const [verb, , to] = a.key.split(':'); if (verb === 'drop') continue; const p = spot(verb, to), hot = a.key === o.now, puts = verb === 'put'; g.strokeStyle = hot ? '#fff' : verb === 'throw' || verb === 'grab' && to[0] === 'f' ? '#ffb3a1' : '#a8f0c6'; g.lineWidth = hot ? 8 : 3; g.globalAlpha = hot ? 1 : 0.55 * dim; g.setLineDash(hot ? [] : [10, 10]); g.beginPath(); if (puts) g.roundRect(RIB[+to] - 62, FRONT - 48, 124, 96, 14); else g.arc(p.x, p.y, p.r - (to[0] === 'w' ? 26 : 14), 0, TAU); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
  for (const a of view.arms) limb(a, true);
  for (const x of view.things) if (!fx.some((e) => e.kind === 'fly' && e.id === x.id) && drag?.id !== x.id) drawThing(x, end);
  for (const f of view.foes) if (drag?.id !== f.id) drawFoe(f, end);
  for (const f of view.foes) beads(f, look, end);
  const tired = new Set(end?.events.filter((e) => e.t === 'slip').map((e) => e.arm));
  for (const a of view.arms) tipOf(a, tired.has(a.id));
  if (drag) { const x = R.thing(view, drag.id), f = R.foe(view, drag.id); if (x) drawThing(x, end); if (f) drawFoe(f, end); }
  if (picked) choices().forEach((a, i) => { const [verb, , to] = a.key.split(':'), p = spot(verb, to); num(LET[i].toUpperCase(), p.x - 40, p.y - 40, 34, '#ffe9a8'); });
  if (!busy && !picked) view.arms.forEach((a, i) => { if (!a.on) num(i + 1, P(a.id).x + 40, P(a.id).y + 34, 20, '#9fb8cb'); });
  // Her blood, now and after.
  const after = end ? end.state.blood : view.blood, bx = 150, by = 850; drop(bx - 88, by + 6, 30); num(view.blood, bx - 40, by, 76, '#fff', 'left'); if (!busy && after !== view.blood) num(`→${after}`, bx - 34, by - 66, 44, after < view.blood ? '#ff7485' : '#9ff0c0', 'left');
  // What she would keep.
  const kept = end?.state.over === 'won' ? end.state.kept : R.keeps(look); num('Hers now', 34, 40, 24, '#a9c2d4', 'left');
  kept.forEach((k, i) => { const x = R.thing(look, k.id) ?? end?.state.things.find((q) => q.id === k.id); if (x) drawThing(x, null, { x: 64 + (i % 6) * 62, y: 86 + 54 * Math.floor(i / 6) }); });
  num(`${view.turn}`, W / 2, 28, 26, '#a9c2d4');
  for (const e of fx) {
    e.t += dt; const k = e.t / e.life; if (k < 0) continue; g.globalAlpha = Math.max(0, 1 - k);
    if (e.kind === 'say') num(e.text, e.x, e.y - 50 * k, 44, e.color);
    if (e.kind === 'bit') { g.fillStyle = e.color; g.fillRect(e.x + e.vx * e.t, e.y + e.vy * e.t, 9, 9); }
    if (e.kind === 'drop') { drop(e.x, e.y + 260 * e.t * e.t + 40 * e.t, 9); }
    if (e.kind === 'ring') { g.strokeStyle = '#ffe1cf'; g.lineWidth = 10; g.beginPath(); g.arc(e.x, e.y, 110 - 60 * k, 0, TAU); g.stroke(); }
    if (e.kind === 'beam') { const a = Math.max(0, k * 1.6 - 0.5), b = Math.min(1, k * 1.8), at2 = (t) => [e.a.x + (e.b.x - e.a.x) * t, e.a.y + (e.b.y - e.a.y) * t]; g.globalAlpha = 1; g.strokeStyle = e.color; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(...at2(Math.min(1, a))); g.lineTo(...at2(b)); g.stroke(); }
    if (e.kind === 'fly') { g.globalAlpha = 1; const x = R.thing(view, e.id); const p = { x: e.a.x + (e.b.x - e.a.x) * Math.min(1, k), y: e.a.y + (e.b.y - e.a.y) * Math.min(1, k) }; if (x) { pos.set(e.id, p); drawThing(x, null); } else if (R.foe(view, e.id)) pos.set(e.id, p); }
    g.globalAlpha = 1;
  }
  fx = fx.filter((e) => e.t < e.life);
  g.restore();
  tooltip();
  requestAnimationFrame(frame);
}

// ---- hands on it ----
const where = (e) => { const b = stage.getBoundingClientRect(); return { x: (e.clientX - b.left) * W / b.width, y: (e.clientY - b.top) * H / b.height }; };
cv.addEventListener('pointerdown', (e) => { mouse = where(e); if (busy) { fast = true; return; } if (s.over) return; const id = under(mouse.x, mouse.y); picked = null; if (id && forId(id).length) { drag = { id }; cv.setPointerCapture(e.pointerId); } });
cv.addEventListener('pointermove', (e) => { mouse = where(e); cv.style.cursor = drag ? 'grabbing' : under(mouse.x, mouse.y) && forId(under(mouse.x, mouse.y)).length ? 'grab' : 'default'; });
cv.addEventListener('pointerup', (e) => { mouse = where(e); if (!drag) return; const key = hover(); drag = null; if (key) act(key); if (e.pointerType === 'touch') mouse = { x: -99, y: -99 }; });
cv.addEventListener('pointercancel', () => { drag = null; });
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey) { if (e.key === 'z') undo(); return; }
  if (e.target.tagName === 'SELECT') return;
  if (busy) { fast = true; return; }
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); act('end'); return; }
  if (e.key === 'Escape') { picked = null; return; }
  if (e.key === 'Backspace') { if (picked) act(`drop:${picked}`); else undo(); return; }
  if (/^[1-9]$/.test(e.key)) { const a = s.arms[+e.key - 1]; picked = a && forId(a.id).length ? a.id : null; return; }
  const i = LET.indexOf(e.key.toLowerCase()); if (picked && i >= 0 && choices()[i]) act(choices()[i].key);
});
$('undo').onclick = (e) => { e.currentTarget.blur(); undo(); }; $('end').onclick = (e) => { e.currentTarget.blur(); act('end'); };
for (const [k, f] of Object.entries(R.FIGHTS)) $('fight').add(new Option(f.name, k)); for (const k of Object.keys(R.DECKS)) $('deck').add(new Option(`${k} hands`, k));
const fresh = () => 1 + Math.floor(Math.random() * 1e6);
$('fight').onchange = (e) => { e.target.blur(); begin({ fight: e.target.value, seed: fresh() }); }; $('deck').onchange = (e) => { e.target.blur(); begin({ deck: e.target.value, seed: fresh() }); };
$('again').onclick = (e) => { e.currentTarget.blur(); begin({ seed: fresh() }); }; $('same').onclick = () => begin();
$('next').onclick = () => { const l = Object.keys(R.FIGHTS); begin({ fight: l[(l.indexOf(fight) + 1) % l.length], seed: fresh() }); };
const q = new URLSearchParams(location.search);
fit(); begin({ seed: +(q.get('seed') ?? fresh()), fight: R.FIGHTS[q.get('fight')] ? q.get('fight') : 'pikes', deck: R.DECKS[q.get('deck')] ? q.get('deck') : 'plain' });
window.toy = { get state() { return s; }, get busy() { return busy; }, act, at: (id) => ({ ...P(id) }), spot, R };
requestAnimationFrame(frame);
