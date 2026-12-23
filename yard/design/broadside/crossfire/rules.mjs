// Crossfire: all of the rules. No page, no imports. State is plain JSON.
//
// The board is W by H hexes, pointy top, odd rows half a hex to the right. A heading is 0..5, clockwise from east (y grows downward).
// An order is a string read letter by letter: F one hex ahead, L and R one point (60 degrees) to port or starboard. It is given to a HULL,
// so a ship that is pushed or turned before it moves carries it out from there.
export const meta = { id: 'crossfire', title: 'Crossfire', heart: 'Their fire is drawn in space and hits whatever is in it: leave it, turn your strong side to it, or put a foe there.' }

// ---------------------------------------------------------------- the board
export const W = 11, H = 7, N = W * H
const S3 = Math.sqrt(3)
export const px = (c) => [S3 * (c % W + 0.5 * ((c / W | 0) & 1)), 1.5 * (c / W | 0)]
export const DIRV = [0, 1, 2, 3, 4, 5].map((h) => [Math.cos(h * Math.PI / 3), Math.sin(h * Math.PI / 3)])
const ax = (c) => { const r = c / W | 0; return [c % W - ((r - (r & 1)) >> 1), r] }
const cellAt = (q, r) => { const col = q + ((r - (r & 1)) >> 1); return r < 0 || r >= H || col < 0 || col >= W ? -1 : r * W + col }
const DQ = [1, 0, -1, -1, 0, 1], DR = [0, 1, 1, 0, -1, -1]
export const NB = new Int16Array(N * 6), DIST = new Uint8Array(N * N)
const ANG = new Float32Array(N * N)                     // the bearing from a to b, in degrees
const SIDE = new Uint8Array(N * 6 * N)                  // which side of a hull at a, heading h, faces b: 0 bow, 1 starboard, 2 stern, 3 port
const ARC = new Uint8Array(N * 6 * N)                   // which guns of that hull bear on b: 1 starboard, 3 port, 4 dead ahead, 0 none
for (let a = 0; a < N; a++) {
  const [q, r] = ax(a), [x, y] = px(a)
  for (let d = 0; d < 6; d++) NB[a * 6 + d] = cellAt(q + DQ[d], r + DR[d])
  for (let b = 0; b < N; b++) {
    const [q2, r2] = ax(b), dq = q2 - q, dr = r2 - r, [x2, y2] = px(b)
    DIST[a * N + b] = (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2
    const g = ANG[a * N + b] = a === b ? 0 : (Math.atan2(y2 - y, x2 - x) * 180 / Math.PI + 360) % 360
    for (let h = 0; h < 6; h++) {
      const t = (g - 60 * h + 720.001) % 360
      SIDE[(a * 6 + h) * N + b] = t < 29.9 || t > 330.1 ? 0 : t < 150.1 ? 1 : t < 209.9 ? 2 : 3
      ARC[(a * 6 + h) * N + b] = a === b ? 0 : t < 0.1 || t > 359.9 ? 4 : t > 59.9 && t < 120.1 ? 1 : t > 239.9 && t < 300.1 ? 3 : 0
    }
  }
}
export const sideOf = (c, h, from) => SIDE[(c * 6 + h) * N + from]
export const arcOf = (c, h, to) => ARC[(c * 6 + h) * N + to]
export const dist = (a, b) => DIST[a * N + b]
export const MULT = [0.5, 1, 2, 1]
export const SIDES = ['bow', 'starboard', 'stern', 'port']
const sideOfDir = (h, d) => [0, 1, 1, 2, 3, 3][(d - h + 6) % 6]   // the side that faces along direction d

// ---------------------------------------------------------------- numbers
export const HEALTH = 40, POWER = 3, HAND = 5, STEPS = 1, BUMP = 4, REACH = 3, HEAT = 3

// A foe: hp, the lengths of run it can choose, how many turns it can make on the way, its guns, and one wish.
const TURRET = { t: 'track', n: 8, d: 12 }
export const FOES = {
  dart: { name: 'Dart', hp: 12, runs: [1, 2, 3], turns: 2, guns: [{ t: 'lane', n: 8, d: 11 }], wish: 'Runs fast. Wants you dead ahead.', near: 2, far: 5 },
  slab: { name: 'Slab', hp: 23, runs: [1, 2], turns: 1, guns: [{ t: 'sides', n: 3, d: 10 }], wish: 'Slow, turns late. Wants you on either side.', near: 1, far: 3 },
  bell: { name: 'Bell', hp: 18, runs: [1, 2], turns: 2, guns: [{ t: 'ring', n: 2, d: 11 }], wish: 'Rings at two hexes. Close in, it is harmless.', near: 2, far: 2 },
  lobber: { name: 'Lobber', hp: 15, runs: [0, 1], turns: 3, guns: [{ t: 'blast', n: 5, d: 10 }], wish: 'Barely moves. Throws ahead of its bow.', near: 2, far: 4 },
  tracker: { name: 'Tracker', hp: 16, runs: [1, 2], turns: 2, guns: [{ t: 'track', n: 7, d: 10 }], wish: 'Its line follows you. Something must stand in it.', near: 3, far: 5 },
  bull: { name: 'Bull', hp: 23, runs: [3], turns: 2, when: 'early', guns: [], ram: 12, wish: 'Turns, then runs straight at you.', near: 1, far: 4 },
  tender: { name: 'Tender', hp: 18, runs: [1, 2], turns: 2, guns: [{ t: 'mend', n: 1, d: 5 }], wish: 'Mends whatever is beside it. You too.', near: 3, far: 6 },
  torp: { name: 'Torpedo', hp: 1, small: true, runs: [3], turns: 0, guns: [], ram: 10, wish: 'Runs straight until it hits something.', near: 0, far: 9 },
  dread: { name: 'Dreadnought', hp: 70, heavy: true, runs: [1, 2], turns: 2, wish: 'Too heavy to push. A salvo each turn.', near: 1, far: 4,
    guns: [[{ t: 'sides', n: 3, d: 12 }, TURRET], [{ t: 'sides', n: 3, d: 12 }, { t: 'launch', n: 1, d: 10 }, TURRET], [{ t: 'wide', n: 9, d: 20 }, TURRET]], runsOf: [[1, 2], [1, 2], [0, 1]] },
}

export const FIGHTS = [
  { id: 'first', name: 'Three strays', what: 'A Dart, a Slab and a Lobber; a Bell on turn 3' },
  { id: 'hard', name: 'The net', what: 'Five at once; a second Tracker comes on turn 3' },
  { id: 'boss', name: 'The Dreadnought', what: 'One great ship, a Dart and a Bull; then a Tender, a Tracker, one more Dart' },
]
const SETUP = {
  first: { you: [2, 3], foes: ['dart', 'slab', 'lobber'], later: [[3, 'bell']], rocks: 3 },
  hard: { you: [2, 3], foes: ['slab', 'dart', 'bell', 'tracker', 'lobber'], later: [[3, 'tracker']], rocks: 4 },
  boss: { you: [2, 3], foes: ['dread', 'dart', 'bull'], later: [[3, 'tender'], [5, 'tracker'], [8, 'dart']], rocks: 3 },
}

// ---------------------------------------------------------------- orders and shapes
// Every order of n hexes with up to k turns. late: the turns come last; early: first; any: anywhere.
function ordersFor(n, k, when) {
  const out = []
  const go = (o, f, k) => { if (!f) out.push(o); if (f) go(o + 'F', f - 1, k); if (k && !(when === 'late' && f) && !(when === 'early' && f < n)) for (const x of 'LR') if (!(o && 'LR'.includes(o.at(-1)) && o.at(-1) !== x)) go(o + x, f, k - 1) }
  go('', n, k)
  return out
}
// What the free step can come to (a ship that never went ahead coasts one at the end), and what power adds.
const SAILS = ['F', 'LF', 'RF'], DEAR = ['FF', 'LFF', 'RFF', 'LLF', 'RRF', 'FLF', 'FRF']
const STUCK = ['', 'L', 'R', 'LF', 'RF', 'LL', 'RR']
// Where a kind of foe can go from a place and heading: one order for each end, the shortest. bad: what it does only when nothing better is open.
const goes = new Map()
function options(k, w, c0, h0) {
  const key = k + w + '.' + (c0 * 6 + h0)
  let out = goes.get(key)
  if (out) return out
  out = []
  const K = FOES[k], seen = new Set()
  const add = (o, bad) => {
    let c = c0, h = h0; const way = []
    for (const x of o) { if (x !== 'F') h = (h + (x === 'L' ? 5 : 1)) % 6; else { c = NB[c * 6 + h]; if (c < 0) return; way.push(c) } }
    const e = way.join() + '.' + h
    if (!seen.has(e)) { seen.add(e); out.push({ o, c, h, way, bad }) }
  }
  for (const n of (K.runsOf ? K.runsOf[w] : K.runs)) for (const o of ordersFor(n, K.turns, K.when)) add(o, 0)
  for (const o of STUCK) add(o, 3)
  goes.set(key, out)
  return out
}

// The hexes a straight line from a to b crosses, b included; along an edge it takes the one to its right.
const lines = new Map()
function lineTo(a, b) {
  const key = a * N + b
  let out = lines.get(key)
  if (out) return out
  out = []
  const [x, y] = px(a), [x2, y2] = px(b), n = dist(a, b), ex = -(y2 - y) * 1e-4, ey = (x2 - x) * 1e-4
  for (let i = 1; i <= n; i++) {
    const u = x + (x2 - x) * i / n + ex, v = y + (y2 - y) * i / n + ey
    let best = -1, bd = 9
    for (let c = 0; c < N; c++) { const [p, q] = px(c), d = (p - u) ** 2 + (q - v) ** 2; if (d < bd) { bd = d; best = c } }
    out.push(best)
  }
  lines.set(key, out)
  return out
}
const cache = new Map()
function area(g, r, c, h) {
  const key = g.t + g.n + '.' + r + '.' + (c * 6 + h)
  let out = cache.get(key)
  if (out) return out
  out = []
  if (g.t === 'sides') { for (let b = 0; b < N; b++) if (dist(c, b) <= g.n && (arcOf(c, h, b) & 1)) out.push(b) }
  else if (g.t === 'ring') { for (let b = 0; b < N; b++) if (dist(c, b) === g.n) out.push(b) }
  else if (g.t === 'mend') { for (let b = 0; b < N; b++) if (dist(c, b) === 1) out.push(b) }
  else if (g.t === 'blast') {
    const [q, s] = ax(c), mq = q + DQ[h] * r, mr = s + DR[h] * r
    for (let b = 0; b < N; b++) { const [bq, br] = ax(b), dq = bq - mq, dr = br - mr; if (b !== c && (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2 <= 1) out.push(b) }
  } else if (g.t === 'launch') { for (const d of [5, 1]) { const b = NB[c * 6 + (h + d) % 6]; if (b >= 0) out.push(b) } }
  cache.set(key, out)
  return out
}
const lane = (s, c, h, n, stop, self, out) => {
  for (let i = 0; i < n; i++) {
    c = NB[c * 6 + h]
    if (c < 0 || s.rocks.includes(c)) return out
    out.push(c)
    if (stop && c !== self && occupied(s, c)) return out
  }
  return out
}
// What a foe fires this turn: one gun, or a salvo of several.
export const gunsOf = (f) => { const g = FOES[f.k].guns[f.w]; return !g ? NONE : Array.isArray(g) ? g : [g] }
const NONE = [], HARMS = { lane: 1, sides: 1, ring: 1, blast: 1, wide: 1 }     // shapes that lie on the board; a line that follows you does not
// Every hex one of its guns sweeps if it fires from c, heading h, with the board as it stands.
export function sweepGun(s, f, g, c = f.c, h = f.h) {
  if (g.t === 'lane') return lane(s, c, h, g.n, true, f.c, [])
  if (g.t === 'track') { const out = []; if (dist(c, s.you.c) <= g.n) for (const b of lineTo(c, s.you.c)) { if (s.rocks.includes(b)) break; out.push(b); if (b !== f.c && occupied(s, b)) break } return out }
  if (g.t === 'wide') { const out = lane(s, c, h, g.n, false, -1, []); for (const d of [5, 1]) { const b = NB[c * 6 + (h + d) % 6]; if (b >= 0 && !s.rocks.includes(b)) { out.push(b); lane(s, b, h, g.n - 1, false, -1, out) } } return out }
  return area(g, f.r, c, h)
}
// The hexes on the board its fire will cover.
export function sweep(s, f, c = f.c, h = f.h) { const G = gunsOf(f); let out = NONE; for (const g of G) if (HARMS[g.t]) { const l = sweepGun(s, f, g, c, h); out = out.length ? [...out, ...l] : l } return out }
const occupied = (s, c) => s.you.c === c || s.wrecks.includes(c) || s.foes.some((f) => f.c === c)
const foeAt = (s, c) => { for (const f of s.foes) if (f.c === c) return f; return null }
const byId = (s, i) => { for (const f of s.foes) if (f.i === i) return f; return null }
const free = (s, c) => c >= 0 && !s.rocks.includes(c) && !occupied(s, c)

// ---------------------------------------------------------------- chance
const rnd = (s) => { s.rng = (s.rng + 0x6d2b79f5) | 0; let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

// ---------------------------------------------------------------- harm
const has = (s, a) => s.arts.includes(a)
// The last ship strikes her flag: won when no more than one is left and none is coming. The great ship never does.
function over_(s) {
  if (s.you.hp <= 0) return 'lost'
  if (s.later.length) return null
  let n = 0
  for (const f of s.foes) if (!FOES[f.k].small) { if (FOES[f.k].heavy) return null; n++ }
  return n <= 1 ? 'won' : null
}

// by: 'you', a foe's number, or null. Returns what was dealt.
function hurt(s, ev, who, base, side, by, how) {
  if (who === 'you') {
    const y = s.you, n = Math.floor(base * MULT[side]), stopped = Math.min(y.sh[side], n)
    y.sh[side] -= stopped; y.hp -= n - stopped
    ev.push({ e: 'hurt', who, n: n - stopped, stopped, side, by, how, base, hp: y.hp, sh: y.sh[side] })
    if (stopped && s.up.mirror && s.up.mirror[side] && typeof by === 'number') {
      const f = byId(s, by)
      if (f) { ev.push({ e: 'back', who: by, n: stopped, from: side }); hurt(s, ev, f, stopped * s.up.mirror[side], sideOf(f.c, f.h, y.c), 'you', 'back') }
    }
    return n
  }
  const f = who
  if (f.hp <= 0) return 0
  const cross = typeof by === 'number' && by !== f.i
  const n = Math.floor((base + (cross ? s.up.feud : 0)) * MULT[side])
  f.hp -= n
  ev.push({ e: 'hurt', who: f.i, n, stopped: 0, side, by, how, base: base + (cross ? s.up.feud : 0), hp: Math.max(0, f.hp), cross })
  if (cross && !FOES[f.k].small) {
    s.up.crossed++
    if (s.up.grudge) s.up.feud += 2 * s.up.grudge
    if (has(s, 'nest') && s.up.crossed === 1) { s.up.next++; s.up.nextPower++ }
    if (s.up.looters) { if (s.mine) draw(s, ev, s.up.looters); else s.up.next += s.up.looters }
  }
  if (f.hp <= 0) die(s, ev, f)
  return n
}
function die(s, ev, f) {
  s.foes.splice(s.foes.indexOf(f), 1)
  const w = !FOES[f.k].small
  if (w) s.wrecks.push(f.c)
  ev.push({ e: 'die', who: f.i, c: f.c, wreck: w })
}
const explode = (s, ev, t, other, side) => { s.foes.splice(s.foes.indexOf(t), 1); ev.push({ e: 'die', who: t.i, c: t.c, wreck: false, boom: true }); if (other) hurt(s, ev, other, FOES.torp.ram, side, t.i, 'torp') }

// ---------------------------------------------------------------- moving
// who: 'you' or a foe. A ship moves one hex along d (its heading, unless something pushes it). True when it got there.
function shift(s, ev, who, d, sailing) {
  const you = who === 'you', m = you ? s.you : who, c = NB[m.c * 6 + d]
  if (c >= 0 && !s.rocks.includes(c)) {
    if (!occupied(s, c)) {
      m.c = c
      ev.push({ e: 'go', who: you ? 'you' : m.i, c, h: m.h, pushed: !sailing })
      const i = s.mines.indexOf(c)
      if (i >= 0) { s.mines.splice(i, 1); ev.push({ e: 'mine', c }); hurt(s, ev, who, 10, 1, null, 'mine') }
      return you || m.hp > 0
    }
  }
  const mySide = sideOfDir(m.h, d), wi = s.wrecks.indexOf(c), them = c === s.you.c ? 'you' : c < 0 ? null : foeAt(s, c)
  ev.push({ e: 'bump', who: you ? 'you' : m.i, at: c, d, from: m.c })
  if (!you && m.k === 'torp') { explode(s, ev, m, them, them ? sideOfDir(them === 'you' ? s.you.h : them.h, (d + 3) % 6) : 0); if (wi >= 0) s.wrecks.splice(wi, 1); return false }
  if (them && them !== 'you' && them.k === 'torp') { explode(s, ev, them, who, mySide); return false }
  if (wi >= 0) { s.wrecks.splice(wi, 1); ev.push({ e: 'crush', c }) }
  let give = !you && sailing && FOES[m.k].ram || BUMP
  if (you && sailing) { if (has(s, 'figurehead')) give += 4; if (s.ram) give += s.ram.extra }
  const mine = you ? 'you' : m.i
  if (them) {
    const o = them === 'you' ? s.you : them, side = sideOfDir(o.h, (d + 3) % 6)
    hurt(s, ev, them, give, side, mine, 'bump')
    if (!(you && sailing && has(s, 'figurehead'))) hurt(s, ev, who, BUMP, mySide, them === 'you' ? 'you' : them.i, 'bump')
    if (sailing && (them === 'you' || them.hp > 0) && !(them !== 'you' && FOES[them.k].heavy)) {
      const to = NB[o.c * 6 + d]
      if (you && s.ram && s.ram.drive) { while ((you ? s.you.hp > 0 : true) && them.hp > 0 && shift(s, ev, them, d, false)); }
      else if (free(s, to)) shift(s, ev, them, d, false)
    }
  } else hurt(s, ev, who, BUMP, mySide, null, 'bump')
  return false
}
function turn(s, ev, who, by) {
  const you = who === 'you', m = you ? s.you : who
  m.h = (m.h + by + 6) % 6
  ev.push({ e: 'turn', who: you ? 'you' : m.i, h: m.h, by })
  if (you) {
    if (s.up.top) for (const side of [1, 3]) {
      let best = null
      for (const f of s.foes) if (dist(m.c, f.c) <= reach(s) && arcOf(m.c, m.h, f.c) === side && (!best || dist(m.c, f.c) < dist(m.c, best.c))) best = f
      if (best) shoot(s, ev, best, 3 * s.up.top, 'top')
    }
  }
}
function sail(s, ev, who, order) {
  for (const o of order) {
    if (who !== 'you' && who.hp <= 0) return
    if (o === 'F') { if (who === 'you') s.sailed = true; if (!shift(s, ev, who, who === 'you' ? s.you.h : who.h, true)) return } else turn(s, ev, who, o === 'L' ? -1 : 1)
    if (who === 'you' && s.pass) for (const f of [...s.foes]) if (!s.pass.done.includes(f.i) && dist(s.you.c, f.c) === 1) { s.pass.done.push(f.i); ev.push({ e: 'gun', to: f.c, side: arcOf(s.you.c, s.you.h, f.c) || 1 }); hurt(s, ev, f, s.pass.d + s.up.gun, sideOf(f.c, f.h, s.you.c), 'you', 'gun') }
  }
}
const push = (s, ev, f, d, n) => { for (let i = 0; i < n && f.hp > 0; i++) if (!shift(s, ev, f, d, false)) return }

// ---------------------------------------------------------------- your guns
export const reach = (s) => REACH + (has(s, 'glass') ? 1 : 0)
function shoot(s, ev, f, base, how = 'gun') {
  const y = s.you, side = arcOf(y.c, y.h, f.c)
  if (s.up.drill && side !== 4 && s.up.last && s.up.last !== side) { s.up.gun += 2 * s.up.drill; ev.push({ e: 'grow', what: 'gun', n: s.up.gun }) }
  if (side !== 4) s.up.last = side
  ev.push({ e: 'gun', to: f.c, side, how })
  let d = base + s.up.gun
  if (has(s, 'carriages') && side !== 4 && !s.up.fired[side]) d += 3
  if (side !== 4) s.up.fired[side] = 1
  hurt(s, ev, f, d, sideOf(f.c, f.h, y.c), 'you', how)
}
function gunCard(s, ev, t, base, after) {
  const f = byId(s, t.foe)
  const side = arcOf(s.you.c, s.you.h, f.c)
  shoot(s, ev, f, base)
  if (after && f.hp > 0) after(f)
  if (s.up.echo) {
    s.up.echo--
    const o = nearestOn(s, side === 1 ? 3 : 1)
    if (o) { shoot(s, ev, o, base); if (after && o.hp > 0) after(o) }
  }
}
function nearestOn(s, side) { let b = null; for (const f of s.foes) if (arcOf(s.you.c, s.you.h, f.c) === side && dist(s.you.c, f.c) <= reach(s) && (!b || dist(s.you.c, f.c) < dist(s.you.c, b.c) || (dist(s.you.c, f.c) === dist(s.you.c, b.c) && f.hp < b.hp))) b = f; return b }

// ---------------------------------------------------------------- cards
// at: where a dragged card or ship lands for this choice, in hex units. The page snaps to the nearest.
const at = (c, h, k = 0) => { const [x, y] = px(c); return h == null ? [x, y] : [x + DIRV[h % 6][0] * k, y + DIRV[h % 6][1] * k] }
// ABEAM: on either side of your ship, within reach (3). Everything you aim at a ship bears only there.
const abeam = (s, f, r = reach(s)) => dist(s.you.c, f.c) <= r && (arcOf(s.you.c, s.you.h, f.c) & 1) > 0
const onFoes = (s, ok) => s.foes.filter(ok).map((f) => ({ k: 'f' + f.i, t: { foe: f.i }, at: at(f.c) }))
const beam = (ok = () => true, r) => (s) => onFoes(s, (f) => abeam(s, f, r) && ok(f, s))
const within = (r, ok = () => true) => (s) => onFoes(s, (f) => dist(s.you.c, f.c) <= r && ok(f, s))
const onSides = (s) => [0, 1, 2, 3].map((i) => ({ k: SIDES[i], t: { side: i }, at: at(s.you.c, s.you.h + [0, 1.5, 3, 4.5][i] - (i & 1 ? 0.5 : 0), 1.1).map((v, j) => i & 1 ? px(s.you.c)[j] + 1.1 * (j ? Math.sin((s.you.h * 60 + (i === 1 ? 90 : -90)) * Math.PI / 180) : Math.cos((s.you.h * 60 + (i === 1 ? 90 : -90)) * Math.PI / 180)) : v) }))
const twoWays = (s) => s.foes.filter((f) => abeam(s, f)).flatMap((f) => [-1, 1].map((d) => ({ k: 'f' + f.i + (d < 0 ? 'L' : 'R'), t: { foe: f.i, d }, at: (() => { const a = (f.h * 60 + d * 60) * Math.PI / 180, [x, y] = px(f.c); return [x + 0.55 * Math.cos(a), y + 0.55 * Math.sin(a)] })() })))
const awayDirs = (s, f, flip) => { const g = ANG[s.you.c * N + f.c] + (flip ? 180 : 0); return [0, 1, 2, 3, 4, 5].filter((d) => { const t = Math.abs((g - 60 * d + 540) % 360 - 180); return t <= 30.1 }) }
const pushes = (s) => s.foes.filter((f) => abeam(s, f) && !FOES[f.k].heavy).flatMap((f) => awayDirs(s, f).map((d) => ({ k: 'f' + f.i + 'd' + d, t: { foe: f.i, d }, at: at(f.c, d, 0.6) })))
const self = (s) => [{ k: '', t: {}, at: at(s.you.c) }]
// Every end within n steps: the shortest order to each place and heading. An order stops where it bumps into a ship or a wreck;
// orders that would only hit rock or rim are left out.
export function ends(s, n = s.steps + Math.min(s.en, 1)) {
  const out = [], seen = new Set([s.you.c * 6 + s.you.h])
  let front = [{ o: '', c: s.you.c, h: s.you.h }]
  for (let i = 0; i < n; i++) {
    const next = []
    for (const p of front) for (const x of 'FLR') {
      const o = p.o + x
      let { c, h } = p
      if (x === 'F') {
        c = NB[c * 6 + h]
        if (c < 0 || s.rocks.includes(c)) continue
        if (occupied(s, c)) { const k = 'r' + p.c + '.' + h; if (!seen.has(k)) { seen.add(k); out.push({ k: o, t: { order: o }, c: p.c, h, ram: c, at: at(c, h + 3, 0.35) }) } continue }
      } else h = (h + (x === 'L' ? 5 : 1)) % 6
      const k = c * 6 + h
      if (seen.has(k)) continue
      seen.add(k)
      out.push({ k: o, t: { order: o }, c, h, at: at(c, h, 0.56) }); next.push({ o, c, h })
    }
    front = next
  }
  return out
}
const sail3 = (s) => ends(s, 3)
const goodEnds = (n, ram) => (s, l) => cut(l, n, (x) => (x.ram != null ? (ram ? 4 : 0) : 0) - danger(s, x.c) * 2 + s.foes.reduce((k, f) => k + (dist(x.c, f.c) <= 3 && (arcOf(x.c, x.h, f.c) & 1) ? MULT[sideOf(f.c, f.h, x.c)] : 0), 0))
const cut = (list, n, rank) => list.length <= n ? list : list.map((x) => [rank(x), x]).sort((a, b) => b[0] - a[0]).slice(0, n).map((x) => x[1])
let dKey = null; const dMap = new Uint8Array(N)
const danger = (s, c) => { if (dKey !== s) { dKey = s; dMap.fill(0); for (const f of s.foes) { const g = ghost(s, f); for (const b of sweep(s, f, g.c, g.h)) dMap[b]++; if (FOES[f.k].ram) for (const b of g.way) dMap[b]++ } } return dMap[c] }
const spots = (r) => (s) => { const out = []; for (let c = 0; c < N; c++) if (dist(s.you.c, c) <= r && free(s, c) && !s.mines.includes(c)) out.push({ k: 'c' + c, t: { c }, at: at(c) }); return out }

export const CARDS = {
  // ---- starter
  broadside: { name: 'Broadside', cost: 1, build: 'starter', text: '8 to a ship abeam.', job: 'the plain gun', to: beam(), do: (s, ev, t) => gunCard(s, ev, t, 8) },
  screen: { name: 'Screen', cost: 1, build: 'starter', text: 'Shield 8 on one side.', job: 'the plain shield: it guards one side only', to: onSides, do: (s, ev, t) => shield(s, ev, t.side, 8) },
  shove: { name: 'Shove', cost: 1, build: 'starter', text: 'Push a ship abeam 2 hexes away.', job: 'moves a foe off its course', to: pushes, do: (s, ev, t) => push(s, ev, byId(s, t.foe), t.d, 2 + bitts(s)) },
  swing: { name: 'Swing', cost: 0, build: 'starter', text: 'Turn a ship abeam one point.', job: 'turns a foe: another side to you, another course, another lane', to: twoWays, do: (s, ev, t) => turn(s, ev, byId(s, t.foe), t.d) },
  ahead: { name: 'Full ahead', cost: 1, build: 'starter', text: 'Sail 3.', job: 'three steps for the price of one', moves: true, to: sail3, few: goodEnds(12), do: (s, ev, t) => sail(s, ev, 'you', t.order) },
  // ---- strings: make them do it to each other
  tow: { name: 'Tow', cost: 1, build: 'strings', text: 'Pull a ship abeam, even 5 away, until it lies beside you.', job: 'brings a far foe in, through whatever lies between', to: (s) => s.foes.filter((f) => abeam(s, f, 5) && dist(s.you.c, f.c) > 1 && !FOES[f.k].heavy).flatMap((f) => awayDirs(s, f, true).map((d) => ({ k: 'f' + f.i + 'd' + d, t: { foe: f.i, d }, at: at(f.c, d, 0.6) }))),
    do: (s, ev, t) => { const f = byId(s, t.foe); let d = t.d; for (let i = 0; i < 5 && f.hp > 0 && dist(s.you.c, f.c) > 1; i++) { if (!shift(s, ev, f, d, false)) break; if (dist(s.you.c, f.c) > 1) { const a = awayDirs(s, f, true); if (!a.includes(d)) d = a[0] } } } },
  about: { name: 'Hard about', cost: 1, build: 'strings', text: 'Turn a ship abeam right round.', job: 'a stern where a bow was, and its whole order sent back', to: beam(), do: (s, ev, t) => { const f = byId(s, t.foe); turn(s, ev, f, 3) } },
  anchor: { name: 'Drag anchor', cost: 0, build: 'strings', text: 'A ship abeam does not move this turn.', job: 'its fire comes from where it is now', to: beam((f) => !f.hold && f.o), do: (s, ev, t) => { byId(s, t.foe).hold = 1; ev.push({ e: 'hold', who: t.foe }) } },
  trade: { name: 'Trade places', cost: 1, build: 'strings', text: 'Change places with a ship abeam.', job: 'the foe takes the fire meant for you', moves: true, to: beam((f) => !FOES[f.k].heavy), do: (s, ev, t) => { const f = byId(s, t.foe), c = f.c; f.c = s.you.c; s.you.c = c; ev.push({ e: 'trade', who: t.foe, c: f.c, you: c }) } },
  trigger: { name: 'Itchy finger', cost: 1, build: 'strings', text: 'A ship abeam fires now, from where it is.', job: 'spends a foe’s fire at the moment you choose', to: beam((f) => !f.spent && FOES[f.k].guns.length > 0), do: (s, ev, t) => { const f = byId(s, t.foe); fire(s, ev, f); f.spent = 1 } },
  blood: { name: 'Bad blood', cost: 1, build: 'strings', lasting: true, text: 'Each time a foe hurts a foe, foes hurt foes for 2 more.', job: 'the growth of Strings', to: self, do: (s) => { s.up.grudge++ } },
  looters: { name: 'Looters', cost: 1, build: 'strings', lasting: true, text: 'Each time a foe hurts a foe, draw a card.', job: 'the fuel of Strings: crossfire becomes cards', to: self, do: (s) => { s.up.looters++ } },
  flare: { name: 'Flare', cost: 1, build: 'strings', once: true, text: 'All foes aim anew, at where you are now.', job: 'you give all their orders at once; then be gone', to: self, do: (s, ev) => { ev.push({ e: 'flare', c: s.you.c }); plan(s, s.you.c); ev.push({ e: 'orders' }) } },
  // ---- guns: turn yourself, use both sides
  both: { name: 'Both sides', cost: 2, build: 'guns', text: '8 to every ship abeam.', job: 'pays for lying between them', to: (s) => beam()(s).length ? self(s) : [], do: (s, ev) => { const all = s.foes.filter((f) => abeam(s, f)).sort((a, b) => arcOf(s.you.c, s.you.h, a.c) - arcOf(s.you.c, s.you.h, b.c)); const again = s.up.echo ? 2 : 1; if (s.up.echo) s.up.echo--; for (let i = 0; i < again; i++) for (const f of all) if (f.hp > 0) shoot(s, ev, f, 8) } },
  drill: { name: 'Gun drill', cost: 1, build: 'guns', lasting: true, text: 'Each time you fire the other side than last, your guns do 2 more.', job: 'the growth of Guns: keep changing sides', to: self, do: (s) => { s.up.drill++ } },
  come: { name: 'Come about', cost: 0, build: 'guns', text: 'Turn your ship as far as you like, even right round.', job: 'the other side bears, at once', moves: true, to: (s) => [1, 2, 3, 4, 5, 6].map((d) => ({ k: 't' + d, t: { d }, at: at(s.you.c, s.you.h + d, 1) })), do: (s, ev, t) => { const n = t.d === 6 ? 6 : t.d <= 3 ? t.d : 6 - t.d; for (let i = 0; i < n; i++) turn(s, ev, 'you', t.d <= 3 || t.d === 6 ? 1 : -1) } },
  pass: { name: 'Running fire', cost: 1, build: 'guns', moves: true, text: 'Sail 3. 5 to each ship you pass beside.', job: 'the way itself is the attack', to: sail3, few: goodEnds(10), do: (s, ev, t) => { s.pass = { d: 5, done: [] }; sail(s, ev, 'you', t.order); delete s.pass } },
  snap: { name: 'Snap shot', cost: 0, build: 'guns', text: '4 to a ship abeam, hull to hull. Draw a card.', job: 'free, but only from beside', to: beam(undefined, 1), do: (s, ev, t) => { gunCard(s, ev, t, 4); draw(s, ev, 1) } },
  echo: { name: 'Second crew', cost: 0, build: 'guns', text: 'The next gun card also fires from the other side.', job: 'doubles one gun card, if both sides have a mark', to: self, do: (s) => { s.up.echo++ } },
  top: { name: 'Rolling fire', cost: 2, build: 'guns', lasting: true, text: 'Each point you turn, each side fires 3 at the nearest ship abeam.', job: 'every point you turn is a shot', to: self, do: (s) => { s.up.top++ } },
  // ---- prow: a bow that never opens
  keel: { name: 'Iron bow', cost: 2, build: 'prow', lasting: true, text: 'The shield on your bow does not fade.', job: 'the growth of Prow: the bow only thickens', to: self, do: (s) => { s.up.keel = 1 } },
  ram: { name: 'Ram', cost: 1, build: 'prow', moves: true, text: 'Sail 3. The ship you hit also takes your bow shield.', job: 'turns the bow shield into the blow', to: sail3, few: goodEnds(10, 1), do: (s, ev, t) => { s.ram = { extra: s.you.sh[0] }; sail(s, ev, 'you', t.order); delete s.ram } },
  brace: { name: 'Brace', cost: 1, build: 'prow', text: 'Shield 4 on your bow, 4 more for each foe set to hit you.', job: 'the more of them aim at you, the thicker', to: self, do: (s, ev) => shield(s, ev, 0, 4 + 4 * aimed(s)) },
  face: { name: 'Face them', cost: 0, build: 'prow', moves: true, text: 'Turn your bow to a ship. Shield 3 on it.', job: 'points the strong side, however far round', to: within(9), do: (s, ev, t) => { const f = byId(s, t.foe), g = ANG[s.you.c * N + f.c]; let d = Math.round(g / 60) % 6, n = (d - s.you.h + 6) % 6; for (let i = 0; i < (n <= 3 ? n : 6 - n); i++) turn(s, ev, 'you', n <= 3 ? 1 : -1); shield(s, ev, 0, 3) } },
  weld: { name: 'Weld', cost: 1, build: 'prow', text: 'Double the shield on your bow.', job: 'multiplies what is there', to: (s) => s.you.sh[0] ? self(s) : [], do: (s, ev) => shield(s, ev, 0, s.you.sh[0]) },
  loose: { name: 'Let it fly', cost: 1, build: 'prow', text: 'Your bow shield flies at the first ship ahead, within 5.', job: 'spends the shield as one far shot', to: (s) => { const f = firstAhead(s, 5); return f && s.you.sh[0] ? [{ k: 'f' + f.i, t: { foe: f.i }, at: at(f.c) }] : [] }, do: (s, ev, t) => { const f = byId(s, t.foe), n = s.you.sh[0]; s.you.sh[0] = 0; ev.push({ e: 'gun', to: f.c, side: 4, how: 'prow' }); hurt(s, ev, f, n, sideOf(f.c, f.h, s.you.c), 'you', 'gun') } },
  // ---- bridges
  chain: { name: 'Chain shot', cost: 1, build: 'bridge', text: '4 to a ship abeam, and turn it one point.', job: 'guns and strings: the shot that turns', to: twoWays, do: (s, ev, t) => gunCard(s, ev, t, 4, (f) => turn(s, ev, f, t.d)) },
  plough: { name: 'Plough on', cost: 1, build: 'bridge', moves: true, text: 'Sail 3. The ship you hit slides until something stops it.', job: 'prow and strings: a foe as a battering ram', to: sail3, few: goodEnds(10, 1), do: (s, ev, t) => { s.ram = { extra: 0, drive: 1 }; sail(s, ev, 'you', t.order); delete s.ram } },
  mirror: { name: 'Mirror', cost: 1, build: 'bridge', text: 'Shield 7 on one side. What it stops flies back.', job: 'prow and strings: their fire as your gun', to: onSides, do: (s, ev, t) => { shield(s, ev, t.side, 7); s.up.mirror = s.up.mirror || [0, 0, 0, 0]; s.up.mirror[t.side]++ } },
  ports: { name: 'Open ports', cost: 1, build: 'bridge', text: '3 to a ship abeam, plus all your shield on that side.', job: 'prow and guns: a shield as a broadside', to: beam(), do: (s, ev, t) => { const f = byId(s, t.foe), side = arcOf(s.you.c, s.you.h, f.c), n = s.you.sh[side]; s.you.sh[side] = 0; gunCard(s, ev, t, 3 + n) } },
  hulk: { name: 'Old hulk', cost: 1, build: 'bridge', text: 'Put a wreck within 2 of you. It stops one shot.', job: 'a wall where you want one: it blocks lanes and stops ships', to: spots(2), few: (s, l) => cut(l, 8, (x) => danger(s, x.t.c) * 2 - dist(s.you.c, x.t.c)), do: (s, ev, t) => { s.wrecks.push(t.c); ev.push({ e: 'hulk', c: t.c }) } },
  mine: { name: 'Mine', cost: 1, build: 'bridge', text: 'Lay a mine within 3. It does 10 to the first ship there.', job: 'pays for reading their courses', to: spots(3), few: (s, l) => { const w = new Set(s.foes.flatMap((f) => ghost(s, f).way)); return cut(l, 8, (x) => (w.has(x.t.c) ? 5 : 0) - dist(s.you.c, x.t.c) * 0.1) }, do: (s, ev, t) => { s.mines.push(t.c); ev.push({ e: 'lay', c: t.c }) } },
}
const bitts = (s) => has(s, 'bitts') ? 1 : 0
const shield = (s, ev, side, n) => { s.you.sh[side] += n; ev.push({ e: 'shield', side, n, now: s.you.sh[side] }) }
const firstAhead = (s, n) => { let c = s.you.c; for (let i = 0; i < n; i++) { c = NB[c * 6 + s.you.h]; if (c < 0 || s.rocks.includes(c) || s.wrecks.includes(c)) return null; const f = foeAt(s, c); if (f) return f } return null }
const draw = (s, ev, n) => { let k = 0; for (; k < n && s.hand.length < 10; k++) { if (!s.draw.length) { if (!s.disc.length) break; s.draw = shuffle(s, s.disc); s.disc = [] } s.hand.push(s.draw.pop()) } if (k) ev.push({ e: 'draw', n: k }) }

export const DECKS = {
  starter: ['broadside', 'broadside', 'broadside', 'broadside', 'screen', 'screen', 'screen', 'shove', 'swing', 'ahead'],
  strings: { cards: ['broadside', 'mine', 'screen', 'shove', 'swing', 'tow', 'about', 'anchor', 'trade', 'trigger', 'trigger', 'blood', 'looters', 'flare', 'chain'], artifacts: ['nest', 'bitts'] },
  guns: { cards: ['broadside', 'broadside', 'screen', 'hulk', 'swing', 'both', 'both', 'drill', 'come', 'come', 'pass', 'snap', 'echo', 'top', 'chain'], artifacts: ['carriages', 'glass'] },
  prow: { cards: ['broadside', 'screen', 'screen', 'ahead', 'keel', 'ram', 'ram', 'brace', 'brace', 'face', 'weld', 'loose', 'plough', 'mirror', 'ports'], artifacts: ['figurehead', 'wheel'] },
}
export const ARTIFACTS = {
  nest: { name: 'Crow’s nest', text: 'The first time a foe hurts a foe each turn, next turn you draw 1 more and have 1 more power.' },
  bitts: { name: 'Towing bitts', text: 'Ships you push go one hex further.' },
  carriages: { name: 'Greased carriages', text: 'The first shot from each side each turn does 3 more.' },
  glass: { name: 'Long glass', text: 'Abeam reaches one hex further.' },
  figurehead: { name: 'Figurehead', text: 'When you sail into a ship it takes 4 more and you take nothing.' },
  wheel: { name: 'Double wheel', text: 'One more free step each turn.' },
}

// ---------------------------------------------------------------- foes
// Where a foe's order takes it if nothing is in the way but what stands there now.
export function ghost(s, f) {
  let c = f.c, h = f.h; const way = []
  if (!f.hold) for (const o of f.o) {
    if (o !== 'F') { h = (h + (o === 'L' ? 5 : 1)) % 6; continue }
    const n = NB[c * 6 + h]
    if (n < 0 || s.rocks.includes(n) || (n !== s.you.c && n !== f.c && occupied(s, n))) break
    c = n; way.push(c)
  }
  return { c, h, way }
}
const weights = new Float64Array(N), cover = new Int8Array(N), then = new Int8Array(N), block = new Int8Array(N)
const COVERED = 0.25, LEAD = 3, FRIEND = 4
const AIMS = [2, 3, 4, 5], ZERO = [0]
// Every foe picks its order for the coming turn: the end from which its shape covers most of where you can be (hexes another foe covers already
// count a quarter; the hex you are heading for never does, and counts most: they lead you), clear of its friends if it can. They choose one after another, twice round, so the second time each knows what the others do.
// bait: they all want one hex, and no longer look who else is there.
function plan(s, bait) {
  weights.fill(0); cover.fill(0); then.fill(0)
  let goal
  if (bait != null) { goal = bait; weights[bait] = 9 } else {
    for (const [list, w] of [[SAILS, 1], [DEAR, 0.4]]) for (const o of list) {
      let c = s.you.c, h = s.you.h
      for (const x of o) { if (x !== 'F') h = (h + (x === 'L' ? 5 : 1)) % 6; else { const n = NB[c * 6 + h]; if (n < 0 || s.rocks.includes(n)) break; c = n } }
      if (!weights[c]) weights[c] = w
    }
    const n = NB[s.you.c * 6 + s.you.h]; goal = n >= 0 && !s.rocks.includes(n) ? n : s.you.c
    weights[goal] += LEAD
  }
  const F = s.foes, was = F.map((f) => [f.c, f.h]), swept = F.map(() => null)
  for (const f of F) then[f.c] = 1
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < F.length; i++) {
    const f = F[i], K = FOES[f.k], [c0, h0] = was[i]
    if (f.k === 'torp') { f.o = 'FFF'; continue }
    if (f.k === 'dread' && bait == null) f.w = (s.turn - 1) % 3
    const G = gunsOf(f), aims = G[0]?.t === 'blast' ? AIMS : ZERO
    then[f.c]--
    if (swept[i]) for (const b of swept[i]) cover[b]--
    f.c = c0; f.h = h0
    let best = null, bs = -1e9
    block.fill(0)
    for (const b of s.rocks) block[b] = 1
    for (const b of s.wrecks) block[b] = 1
    if (!K.ram) block[s.you.c] = 1
    for (let j = 0; j < F.length; j++) if (j !== i) block[j < i ? F[j].c : was[j][0]] = 1
    look: for (const m of options(f.k, f.w, c0, h0)) {
      let path = 0
      for (const n of m.way) { if (block[n]) continue look; if (K.ram) path += weights[n] * (cover[n] && n !== goal ? COVERED : 1) }
      const { c, h } = m, dd = dist(c, goal), on = NB[c * 6 + h]
      let v0 = path - m.bad - 1.2 * (dd < K.near ? K.near - dd : dd > K.far ? dd - K.far : 0)
      if (on < 0 || s.rocks.includes(on)) v0 -= 1.5                                     // never nose to a wall
      if (dd > K.far) v0 -= Math.abs((ANG[c * N + goal] - 60 * h + 540) % 360 - 180) / 60   // and when far off, come round
      if (bait == null && cover[c]) v0 -= FRIEND
      for (const r of aims) {
        let v = v0 + rnd(s)
        f.r = r
        for (const g of G) {
          if (g.t === 'launch') v += 4 - Math.abs(dd - 3)
          else if (g.t === 'track') { if (dd <= g.n) { v += 3; for (const b of lineTo(c, goal)) if (b !== goal && (then[b] || block[b])) v -= 3 } if (bait == null) for (const o of F) if (o !== f && dist(o.c, c) < 2) v -= 1 }
          else if (g.t === 'mend') { for (const b of area(g, r, c, h)) if (then[b]) for (const o of F) if (o !== f && o.c === b) v += Math.min(6, FOES[o.k].hp - o.hp) }
          else for (const b of sweepGun(s, f, g, c, h)) { v += weights[b] * (cover[b] && b !== goal ? COVERED : 1); if (then[b] && bait == null) v -= FRIEND }
        }
        if (v > bs) { bs = v; best = [m.o, r, c, h] }
      }
    }
    f.o = best[0]; f.r = best[1]
    swept[i] = K.ram ? ghost(s, f).way : sweep(s, f, best[2], best[3])
    f.c = best[2]; f.h = best[3]
    then[f.c]++
    if (swept[i]) for (const b of swept[i]) cover[b]++
  }
  F.forEach((f, i) => { [f.c, f.h] = was[i] })
}
function fire(s, ev, f) {
  const was = ev.length, extra = f.z || 0, G = gunsOf(f)
  for (const g of G) { shootGun(s, ev, f, g, extra); if (f.hp <= 0) return }
  // A gun that hits no ship is hotter next turn; one that hits is cold again.
  if (G.length && G[0].t !== 'mend') f.z = ev.some((e, i) => i >= was && e.e === 'hurt' && e.by === f.i) ? 0 : extra + HEAT
}
function shootGun(s, ev, f, g, extra) {
  const cells = [...sweepGun(s, f, g)]
  ev.push({ e: 'fire', who: f.i, t: g.t, d: g.d + extra, cells, c: f.c, h: f.h })
  if (g.t === 'launch') { for (const c of cells) if (free(s, c)) { const to = Math.round(ANG[c * N + s.you.c] / 60) % 6, t = { i: s.next++, k: 'torp', c, h: to, hp: 1, o: 'FFF', w: 0, r: 0 }; s.foes.push(t); ev.push({ e: 'arrive', who: t.i, k: t.k, c, h: to }) } return }
  for (const c of cells) {
    if (g.t === 'mend') {
      if (c === s.you.c) { const n = Math.min(g.d, s.you.max - s.you.hp); s.you.hp += n; ev.push({ e: 'mend', who: 'you', n, hp: s.you.hp }) } else { const o = foeAt(s, c); if (o && !FOES[o.k].small) { const n = Math.min(g.d, FOES[o.k].hp - o.hp); if (n > 0) { o.hp += n; ev.push({ e: 'mend', who: o.i, n, hp: o.hp }) } } }
      continue
    }
    const w = s.wrecks.indexOf(c)
    if (w >= 0) { s.wrecks.splice(w, 1); ev.push({ e: 'crush', c }); continue }
    if (c === s.you.c) hurt(s, ev, 'you', g.d + extra, sideOf(c, s.you.h, f.c), f.i, 'gun')
    else { const o = foeAt(s, c); if (o && o !== f) { if (o.k === 'torp') { o.hp = 0; explode(s, ev, o, null) } else hurt(s, ev, o, g.d + extra, sideOf(c, o.h, f.c), f.i, 'gun') } }
    if (f.hp <= 0) return
  }
}
// How many foes' fire would be on you if the turn ended now.
export function aimed(s) {
  const q = copy(s), ev = []
  foesAct(q, ev)
  return new Set(ev.filter((e) => e.e === 'hurt' && e.who === 'you' && typeof e.by === 'number').map((e) => e.by)).size
}
function foesAct(s, ev) {
  s.mine = false
  if (!s.sailed) sail(s, ev, 'you', 'F')
  if (over_(s)) return
  for (const f of [...s.foes]) { if (f.hp > 0 && s.foes.includes(f) && !f.hold) { sail(s, ev, f, f.o); if (over_(s)) return } }
  for (const f of [...s.foes]) { if (f.hp > 0 && s.foes.includes(f) && !f.spent && f.k !== 'torp') { fire(s, ev, f); if (over_(s)) return } }
}

// ---------------------------------------------------------------- the interface
export function start({ seed = 1, fight = 'first', deck = DECKS.starter, health: hp = HEALTH }) {
  const F = SETUP[fight], cards = Array.isArray(deck) ? deck : deck.cards, arts = Array.isArray(deck) ? [] : [...(deck.artifacts || [])]
  const s = { rng: (seed * 2654435761) | 0, fight, turn: 1, you: { c: 0, h: 0, hp, max: Math.max(hp, HEALTH), sh: [0, 0, 0, 0] }, en: POWER, steps: STEPS + (arts.includes('wheel') ? 1 : 0), sailed: false, mine: true, next: 1, foesMax: 0,
    hand: [], draw: [], disc: [], foes: [], later: [], rocks: [], wrecks: [], mines: [], arts,
    up: { grudge: 0, feud: 0, looters: 0, drill: 0, gun: 0, last: 0, fired: {}, top: 0, echo: 0, keel: 0, crossed: 0, next: 0, nextPower: 0 } }
  const pick = (n) => Math.floor(rnd(s) * n)
  s.draw = shuffle(s, [...cards])
  draw(s, [], HAND)
  // The board is laid again until steering alone gets out of the first turn unhurt.
  for (let tries = 0; tries < 60; tries++) {
    s.rocks = []; s.foes = []; s.later = []; s.next = 1
    s.you.c = (2 + pick(3)) * W + 1 + pick(2)
    s.you.h = [0, 0, 1, 5][pick(4)]
    const open = (lo, hi, gap) => { for (let t = 0; ; t++) { const c = pick(H) * W + lo + pick(hi - lo + 1); if (free(s, c) && dist(c, s.you.c) >= gap && (t > 40 || s.foes.every((f) => dist(f.c, c) > 1))) return c } }
    for (let i = 0; i < F.rocks; i++) for (;;) { const c = (1 + pick(H - 2)) * W + 3 + pick(5); if (dist(c, s.you.c) > 2 && s.rocks.every((r) => dist(r, c) > 1)) { s.rocks.push(c); break } }
    for (const k of F.foes) { const c = open(5, W - 1, 4); s.foes.push({ i: s.next++, k, c, h: [3, 3, 2, 4][pick(4)], hp: FOES[k].hp, o: '', w: 0, r: 0 }) }
    for (const [t, k] of F.later) s.later.push({ t, k, c: pick(H) * W + (t % 2 ? 0 : W - 1) })
    plan(s)
    if (forecast(s).health >= hp || ends(s, STEPS + POWER).some((e) => forecast(step(s, { kind: 'move', t: e.t }).state).health >= hp)) break
  }
  s.foesMax = [...s.foes, ...s.later].reduce((n, f) => n + FOES[f.k].hp, 0)
  return s
}
export function copy(s) {
  return { ...s, you: { ...s.you, sh: [...s.you.sh] }, hand: [...s.hand], draw: [...s.draw], disc: [...s.disc], foes: s.foes.map((f) => ({ ...f })), later: s.later.map((f) => ({ ...f })), rocks: s.rocks, wrecks: [...s.wrecks], mines: [...s.mines], up: { ...s.up, fired: { ...s.up.fired }, ...(s.up.mirror ? { mirror: [...s.up.mirror] } : {}) } }
}
const END = { key: 'end', kind: 'end', moves: false, text: 'End the turn' }
// every: all the places, for the page; otherwise a fair sample.
export function legal(s, every = false) {
  if (over_(s)) return []
  const out = [END]
  for (const e of ends(s, s.steps + (every ? s.en : Math.min(1, s.en)))) out.push({ key: 'sail:' + e.k, kind: 'move', moves: true, t: e.t, at: e.at, c: e.c, h: e.h, ram: e.ram, cost: Math.max(0, e.k.length - s.steps), text: 'Sail ' + e.k })
  for (const id of new Set(s.hand)) {
    const C = CARDS[id]
    if (C.cost > s.en) continue
    let l = C.to(s)
    if (!every && C.few) l = C.few(s, l)
    for (const x of l) out.push({ key: id + ':' + x.k, kind: 'card', card: id, moves: !!C.moves, t: x.t, at: x.at, c: x.c, h: x.h, ram: x.ram, text: C.name })
  }
  return out
}
export function step(s0, a) {
  const s = copy(s0), ev = []
  if (a.kind === 'end') { endTurn(s, ev); return { state: s, events: ev } }
  if (a.kind === 'move') { const n = a.t.order.length, free = Math.min(n, s.steps); s.steps -= free; s.en -= n - free; sail(s, ev, 'you', a.t.order) }
  else {
    const C = CARDS[a.card]
    s.en -= C.cost; s.hand.splice(s.hand.indexOf(a.card), 1)
    ev.push({ e: 'play', card: a.card })
    C.do(s, ev, a.t)
    if (!C.lasting && !C.once) s.disc.push(a.card)
  }
  return { state: s, events: ev }
}
function endTurn(s, ev) {
  ev.push({ e: 'foes' })
  foesAct(s, ev)
  if (over_(s)) return
  s.turn++; s.mine = true
  const due = s.later.filter((l) => l.t <= s.turn || !s.foes.some((f) => !FOES[f.k].small))
  if (due.length) {
    s.later = s.later.filter((l) => !due.includes(l))
    for (const l of due) { let c = l.c, best = 99; if (!free(s, c)) for (let b = 0; b < N; b++) if (free(s, b) && dist(b, l.c) < best) { best = dist(b, l.c); c = b } const f = { i: s.next++, k: l.k, c, h: c % W < W / 2 ? 0 : 3, hp: FOES[l.k].hp, o: '', w: 0, r: 0 }; s.foes.push(f); ev.push({ e: 'arrive', who: f.i, k: f.k, c, h: f.h }) }
  }
  for (const f of s.foes) { delete f.hold; delete f.spent }
  s.you.sh = [s.up.keel ? s.you.sh[0] : 0, 0, 0, 0]
  s.steps = STEPS + (has(s, 'wheel') ? 1 : 0); s.sailed = false
  s.en = POWER + s.up.nextPower
  s.disc.push(...s.hand); s.hand = []
  const more = s.up.next
  s.up.next = 0; s.up.nextPower = 0; s.up.crossed = 0; s.up.fired = {}; s.up.echo = 0; delete s.up.mirror
  plan(s)
  ev.push({ e: 'orders' })
  draw(s, ev, HAND + more)
}
export const over = over_
export const health = (s) => ({ you: Math.max(0, s.you.hp), youMax: s.you.max, foes: [...s.foes, ...s.later].reduce((n, f) => n + (FOES[f.k].small ? 0 : f.hp ?? FOES[f.k].hp), 0), foesMax: s.foesMax })
export function forecast(s) {
  const { state: q, events } = step(s, END), cutAt = events.findIndex((e) => e.e === 'orders')
  const ev = cutAt < 0 ? events : events.slice(0, cutAt)
  return { health: Math.max(0, q.you.hp), you: { x: px(q.you.c)[0], y: px(q.you.c)[1], heading: q.you.h, c: q.you.c }, foes: q.foes.map((f) => ({ id: f.i, k: f.k, health: f.hp, x: px(f.c)[0], y: px(f.c)[1], heading: f.h, c: f.c })), over: over_(q), events: ev }
}
export function guess(s, seed) {
  const q = copy(s)
  q.rng = (seed * 40503 + 77) | 0
  q.draw.sort(); shuffle(q, q.draw)
  return q
}
// Points of your health. Position counts twice: how much of the shown fire you can still get out of, and whether your guns bear on something soft.
export function value(s) {
  const y = s.you, n = s.foes.length
  let v = y.hp
  for (const f of s.foes) if (!FOES[f.k].small) v -= 3 + f.hp * 0.45
  for (const f of s.later) v -= 3 + FOES[f.k].hp * 0.45
  const u = s.up, far = Math.min(1, n / 3)
  v += u.grudge * 5 * far + u.looters * 5 * far + Math.min(20, u.feud) * 0.8 * far + u.drill * 5 + Math.min(20, u.gun) * 0.9 + u.top * 6 + (u.keel ? 6 : 0) + (u.next + u.nextPower * 1.5) * 1.2
  if (u.keel) v += Math.min(60, y.sh[0]) * 0.35
  // the shown fire, laid on the board once
  threat.fill(0)
  for (const f of s.foes) {
    const g = ghost(s, f), z = f.z || 0
    if (FOES[f.k].ram) for (const c of g.way) threat[c] += FOES[f.k].ram
    for (const G of gunsOf(f)) if (HARMS[G.t]) for (const c of sweepGun(s, f, G, g.c, g.h)) threat[c] += G.d + z
  }
  let least = 1e9, coast = 0, arc = 0
  for (const o of SAILS) {
    let c = y.c, h = y.h, ok = true
    for (const x of o) { if (x !== 'F') h = (h + (x === 'L' ? 5 : 1)) % 6; else { const b = NB[c * 6 + h]; if (b < 0 || s.rocks.includes(b)) { ok = false; break } c = b } }
    const t = ok ? threat[c] : 6 + threat[c]
    if (o === 'F') coast = t
    if (t < least) least = t
    if (ok && arc < 3) for (const f of s.foes) if (dist(c, f.c) <= 3 && (arcOf(c, h, f.c) & 1)) arc = Math.max(arc, MULT[sideOf(f.c, f.h, c)] * 1.5)
  }
  for (const f of s.foes) if (dist(y.c, f.c) <= 3 && (arcOf(y.c, y.h, f.c) & 1)) arc += MULT[sideOf(f.c, f.h, y.c)]
  return v - least * 0.6 - coast * 0.12 + Math.min(5, arc)
}
const threat = new Float64Array(N)
// The plan of a turn as a player would say it.
export function shape(s, line) {
  const words = [], hit = {}
  let sailed = ''
  for (const a of line) {
    if (a.kind === 'end') break
    const o = a.t && a.t.order
    if (o) { if (!o.includes('F')) { words.push('turn ' + (o[0] === 'L' ? 'port' : 'starboard') + (o.length > 1 ? ' hard' : '')); continue } const l = o.includes('L') ? 'port' : o.includes('R') ? 'starboard' : 'ahead'; words.push((a.card ? CARDS[a.card].name + ' ' : 'sail ') + l + (o.replace(/[LR]/g, '').length > 1 ? ' far' : '')); sailed = '+'; continue }
    const f = a.t.foe != null ? s.foes.find((x) => x.i === a.t.foe) : null
    const w = CARDS[a.card].name.toLowerCase() + (a.t.side != null ? ' ' + SIDES[a.t.side] : '') + (f ? ' ' + FOES[f.k].name : '')
    hit[w] = (hit[w] || 0) + 1
    if (hit[w] === 1) words.push(w)
  }
  return words.join(', ') || 'coast'
}

// ---------------------------------------------------------------- the board as text, for playing by hand
export function text(s) {
  const g = Array.from({ length: H }, () => Array(W).fill('  . ')), put = (c, t) => { if (c >= 0) g[c / W | 0][c % W] = t.padEnd(4) }
  const A = ['>', '\\', '/', '<', '`', "'"]
  for (const r of s.rocks) put(r, ' ## '); for (const r of s.wrecks) put(r, ' xx '); for (const r of s.mines) put(r, ' ** ')
  const f = forecast(s)
  for (const x of s.foes) put(x.c, ' ' + x.k[0].toUpperCase() + x.i + A[x.h])
  put(s.you.c, ' @' + A[s.you.h])
  const T = `turn ${s.turn}  you ${s.you.hp}/${s.you.max} sh ${s.you.sh}  power ${s.en}  hand ${s.hand.join(' ')}  steps ${s.steps}\n` + g.map((r, i) => (i & 1 ? '  ' : '') + r.join('')).join('\n')
  return T + '\n' + s.foes.map((x) => { const q = ghost(s, x); return `${x.k}${x.i} hp ${x.hp} at ${x.c % W},${x.c / W | 0} order "${x.o}" -> ${q.c % W},${q.c / W | 0} h${q.h} sweeps ${sweep(s, x, q.c, q.h).map((c) => c % W + ',' + (c / W | 0)).join(' ')}` }).join('\n') + `\nif you end now: ${s.you.hp} -> ${f.health}; ` + f.events.filter((e) => e.e === 'hurt').map((e) => `${e.by}>${e.who} ${e.n}${e.stopped ? '(' + e.stopped + ' stopped)' : ''} ${SIDES[e.side]}`).join('; ')
}
