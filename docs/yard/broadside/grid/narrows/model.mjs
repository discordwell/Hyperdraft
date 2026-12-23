// STUDENT DRIVER on squares, small ships first ("The Jam"). No page. State is plain JSON; the same seed gives the same fight.
// The street runs to the right and is seven lanes wide (y 0 at the top). x grows up the street.
// She is 3 wide and 5 long in the middle of it, everything else is one space. She lies along the street (h 0), or for one turn
// across it: h 1, her left side looks up the street and her right side back; h 3, the other way about.
export const D = [[1, 0], [0, 1], [-1, 0], [0, -1]]
export const LANES = 7, FULL = 3, FAR = 8, HEAR = 4      // lanes; cards that fill a side; how far we see; how far a driver's honk goes
export const SHIPS = {                                // mine: how far it goes, how much it takes, its one verb
  guard: { name: 'Crossing Guard', go: 4, hp: 2 },               // stands in the way; one honk a turn does nothing to it
  scooter: { name: 'Scooter', go: 7, hp: 1, verb: 'catch', quick: true }, // takes orders the turn it is sent; catches a torpedo
  tug: { name: 'Little Tug', go: 5, hp: 1, verb: 'shove' },      // shoves what it stops beside 2 spaces straight away
  maid: { name: 'Meter Maid', go: 5, hp: 1, verb: 'hold' },      // what it stops beside can not move while it stays
  torpedo: { name: 'Torpedo', go: 1, hp: 1, verb: 'run' },       // waits beside her; ordered off, it runs straight on, 3 spaces a turn, into the first thing
}
export const FOES = {                                 // all want to get in front of you. One hit from her and any of them is gone
  courier: { dmg: 1, go: 5, every: 1 },
  rig: { dmg: 2, go: 3, every: 2, all: true },                   // every second turn; empties a whole side
  tail: { dmg: 1, go: 5, every: 1, stays: 'behind' },            // bumper to bumper behind you
  bus: { dmg: 0, go: 4, every: 2, lets: 'kid', stays: 'level' }, // stays level with your middle; lets a kid out every second turn
  kid: { dmg: 1, go: 6, every: 1, weaves: true },
  paper: { dmg: 0, go: 4, every: 2, lets: 'torp', gap: 6 },      // once ahead, a torpedo down the lane every second turn
  weaver: { dmg: 1, go: 5, every: 1, weaves: true },             // goes round what is in its way
}
export const LINEUPS = {                              // turn, driver, lane (0 to 6), and where along the street, from her middle (-8 if not said)
  rush: [[1, 'courier', 0, -4], [1, 'courier', 3, -7], [2, 'courier', 1], [2, 'rig', 5], [3, 'courier', 2], [3, 'courier', 6], [3, 'courier', 4], [4, 'rig', 1], [4, 'courier', 5], [5, 'weaver', 3], [5, 'courier', 0]],
  school: [[1, 'bus', 0, -6], [1, 'courier', 5, -5], [2, 'bus', 6], [2, 'courier', 3], [3, 'rig', 1], [3, 'courier', 4], [4, 'tail', 2], [5, 'courier', 5]],
  slow: [[1, 'rig', 3, 6], [1, 'courier', 1, -5], [2, 'courier', 2, 8], [2, 'courier', 5], [3, 'paper', 4, 8], [3, 'courier', 3], [4, 'courier', 3, 8], [4, 'weaver', 1], [5, 'rig', 6]],
}
export const MAD = 5                                  // held up: every turn a driver can not get on, its honk grows by one
export const RUSH = 10                                // rush hour: from this turn on the street fills up, two Couriers, then three, then four
export const DECK = ['guard', 'guard', 'guard', 'scooter', 'scooter', 'tug', 'maid', 'beep', 'beep', 'beep', 'torpedo', 'look']

const rnd = (s) => { s.r = (Math.imul(s.r, 1664525) + 1013904223) >>> 0; return s.r / 4294967296 }
export const clone = (s) => ({ ...s, her: { ...s.her }, L: s.L.slice(), R: s.R.slice(), hand: s.hand.slice(), draw: s.draw.slice(), gone: s.gone.slice(),
  foes: s.foes.map((f) => ({ ...f })), mine: s.mine.map((m) => ({ ...m })), torps: s.torps.map((t) => ({ ...t })) })
export const rel = (h, x, y) => { const F = D[h.h], R = D[(h.h + 1) % 4], a = x - h.x, b = y - h.y; return [a * F[0] + b * F[1], a * R[0] + b * R[1]] }
export const abs = (h, f, r) => { const F = D[h.h], R = D[(h.h + 1) % 4]; return [h.x + f * F[0] + r * R[0], h.y + f * F[1] + r * R[1]] }
export const box = (h) => h.h % 2 ? [h.x - 1, h.x + 1, h.y - 2, h.y + 2] : [h.x - 2, h.x + 2, h.y - 1, h.y + 1]
export const inHer = (h, x, y) => { const X = Math.abs(x - h.x), Y = Math.abs(y - h.y); return h.h % 2 ? X <= 1 && Y <= 2 : X <= 2 && Y <= 1 }
export const laneOf = (f, r) => Math.abs(r) <= 1 ? (f > 2 ? 'front' : f < -2 ? 'back' : 'her') : Math.abs(f) <= 2 ? (r > 1 ? 'R' : 'L') : 'corner'
export const where = (s, o) => laneOf(...rel(s.her, o.x, o.y))
const find = (a, x, y) => { for (const o of a) if (o.x === x && o.y === y && !(o.hp <= 0)) return o; return null }
export const thing = (s, x, y) => find(s.foes, x, y) || find(s.mine, x, y) || find(s.torps, x, y)
export const street = (y) => y >= 0 && y < LANES
export const open = (s, x, y) => street(y) && !inHer(s.her, x, y) && !thing(s, x, y)
const say = (s, ...a) => { if (s.log) s.log.push(a.join(' ')) }

export function line(s, x, y, d, far = 11) {          // the first thing in a line from (x, y) going d
  for (let i = 1; i <= far; i++) {
    const a = x + D[d][0] * i, b = y + D[d][1] * i; if (!street(b)) return null
    if (inHer(s.her, a, b)) return { her: true, x: a, y: b, n: i }
    const o = thing(s, a, b); if (o) return { o, x: a, y: b, n: i }
  }
  return null
}
function hurtHer(s, n, d, who, all) {                      // d: the way the hit travels
  const side = ['back', 'L', 'front', 'R'][(d - s.her.h + 4) % 4], g = side === 'L' ? s.L : side === 'R' ? s.R : null
  let c = 0; if (g && g.length) { do { s.gone.push(g.pop()); c++ } while (all && g.length); n = 0 }   // a loaded card takes one whole hit
  s.her.hull -= n; s.lost += n; s.knocked += c
  say(s, `${who} hits her ${side}: ${c} cards, ${n} hull`)
}
function hurt(s, o, n, who) {
  if (o.kind && !o.my) s.dealt += Math.min(n, o.hp)
  o.hp -= n; say(s, `${who} hits ${o.kind || 'torpedo'}${o.id} for ${n}${o.hp <= 0 ? ', gone' : ''}`)
}
function sweep(s) { for (const m of s.mine) if (m.hp <= 0) s.gone.push(m.kind); s.mine = s.mine.filter((m) => m.hp > 0); s.foes = s.foes.filter((f) => f.hp > 0); s.torps = s.torps.filter((t) => t.hp > 0) }

export function start(lineup, seed, deck = DECK) {
  const s = { lineup, flip: seed % 2, t: 0, r: (seed * 7919 + 13) >>> 0, id: 1, her: { x: 0, y: 3, h: 0, hull: 8 }, now: 0, next: 0, load: 1, L: [], R: [], bellL: false, bellR: false,
    hand: [], draw: deck.slice(), gone: [], foes: [], mine: [], torps: [], free: 1, lost: 0, dealt: 0, knocked: 0, over: null }
  arrive(s, 1); s.draw.splice(s.draw.indexOf('guard'), 1); s.hand.push('guard'); begin(s, 4); return s
}
export const due = (s, t) => t >= RUSH ? [0, 5, 2, 6, 1, 4, 3].slice(0, t - RUSH + 2).map((y) => [t, 'courier', (y + t) % LANES]) : LINEUPS[s.lineup].filter((a) => a[0] === t)
function arrive(s, t) {
  for (const [, kind, lane, X] of due(s, t)) {
    let x = s.her.x + (X ?? -FAR), y = s.flip ? LANES - 1 - lane : lane; for (let i = 0; !open(s, x, y) && i < 9; i++) x--
    s.foes.push({ id: s.id++, kind, x, y, hp: 1, mad: 0, cd: FOES[kind].every - 1, d: -1 })
  }
}
export const coming = (s) => LINEUPS[s.lineup].filter((a) => a[0] > s.t).length      // still to come
function draw(s, n) { while (n-- > 0) { if (!s.draw.length) { s.draw = s.gone; s.gone = [] } if (!s.draw.length) return; s.hand.push(s.draw.splice(Math.floor(rnd(s) * s.draw.length), 1)[0]) } }
function begin(s, n = 5) {                            // a turn begins: bells, aims, five cards
  s.t++; s.free = 1; s.load = 1; s.bellL = s.L.length >= FULL; s.bellR = s.R.length >= FULL
  for (const m of s.mine) { m.ready = true; m.hp = SHIPS[m.kind].hp }
  for (const f of s.foes) aim(s, f)
  draw(s, n)
}
function aim(s, f) {                                  // where it honks this turn; it does so even if the line has changed
  const k = FOES[f.kind]; f.d = -1; if (f.cd > 0 || k.lets === 'kid') return
  const b = box(s.her), front = find(s.mine, f.x + 1, f.y)
  if (front && k.dmg && f.x <= b[1]) { f.d = 0; return }        // stopped by one of mine: that is what it honks at
  const l = where(s, f); if (l === 'corner' || l === 'her' || (l === 'back' && k.stays !== 'behind')) return   // from behind nobody can hurt her but a Tailgater
  const d = (s.her.h + { front: 2, back: 0, L: 1, R: 3 }[l]) % 4
  if (k.lets === 'torp') { if (d === 2) f.d = d; return }
  const t = line(s, f.x, f.y, d, HEAR); if (t && (t.her || t.o.my)) f.d = d
}

// ---- the end of a turn: 1 your full side, 2 drivers, 3 torpedoes, 4 she goes ahead, 5 drivers move
export function end(s0, log) {
  const s = clone(s0); s.log = log; if (s.hand.length) { s.gone.push(...s.hand); s.hand = [] }
  for (const side of ['L', 'R']) if (s['bell' + side]) {
    say(s, `HONK ${side}`)
    for (const a of [s.foes, s.mine, s.torps]) for (const o of a) if (where(s, o) === side && Math.abs(o.x - s.her.x) <= FAR) hurt(s, o, 9, 'the full side')
    s.gone.push(...s[side]); s[side] = []
  }
  sweep(s)
  for (const f of s.foes) {
    const k = FOES[f.kind]; if (f.hp <= 0 || f.stall) continue
    if (f.cd > 0) { f.cd--; continue }
    if (k.lets === 'kid') { f.cd = k.every - 1; for (const d of [0, 1, 3, 2]) { const x = f.x + D[d][0], y = f.y + D[d][1]; if (open(s, x, y)) { s.foes.push({ id: s.id++, kind: 'kid', x, y, hp: 1, mad: 0, cd: 0, d: -1 }); break } } continue }
    if (f.d < 0) continue
    f.cd = k.every - 1
    if (k.lets === 'torp') { const x = f.x + D[f.d][0], y = f.y + D[f.d][1]; if (open(s, x, y)) s.torps.push({ id: s.id++, x, y, d: f.d, hp: 1, fresh: true }); continue }
    const t = line(s, f.x, f.y, f.d, HEAR); if (t) t.her ? hurtHer(s, k.dmg + f.mad, f.d, f.kind + f.id, k.all) : hurt(s, t.o, k.dmg + f.mad, f.kind + f.id)
  }
  sweep(s)
  for (const t of s.torps) { if (t.fresh) t.fresh = false; else run(s, t, 3) }
  sweep(s); ahead(s); sweep(s)
  if (!coming(s) && s.foes.length <= 1 && s.her.hull > 0) { if (s.foes.length) say(s, `${s.foes[0].kind} is the last one and drives off`); s.over = 'won'; delete s.log; return s }
  arrive(s, s.t + 1)
  const soon = path(s)
  const madder = (f) => { f.mad = Math.min(MAD, f.mad + 1) }
  for (const f of s.foes.slice().sort((a, b) => b.x - a.x)) {   // the one furthest up the street moves first
    if (f.stall) { f.stall = false; madder(f); continue }
    if (s.mine.some((m) => m.holds === f.id)) continue
    drive(s, f); if (heldUp(s, f)) madder(f)
    if (!find(s.mine, f.x + 1, f.y)) aside(s, f, soon)          // with a ship of yours right in front of it, it can not get off the paint
  }
  s.over = s.her.hull <= 0 ? 'towed' : s.t >= 20 ? 'late' : null
  s.now = s.next; s.next = 0
  if (!s.over) begin(s)
  delete s.log; return s
}
function run(s, t, n) {
  for (let i = 0; i < n; i++) {
    const x = t.x + D[t.d][0], y = t.y + D[t.d][1]
    if (!street(y)) { t.hp = 0; return }
    if (inHer(s.her, x, y)) { t.hp = 0; return hurtHer(s, 2, t.d, 'torpedo') }
    const o = thing(s, x, y); if (o) { t.hp = 0; return hurt(s, o, 3, 'torpedo') }
    t.x = x; t.y = y
  }
  if (Math.abs(t.x - s.her.x) > FAR + 2) t.hp = 0
}
function under(s) {                                   // what she goes over is gone; a torpedo hits her
  for (const f of s.foes) if (f.hp > 0 && inHer(s.her, f.x, f.y)) hurt(s, f, 9, 'her bow')
  for (const t of s.torps) if (t.hp > 0 && inHer(s.her, t.x, t.y)) { t.hp = 0; hurtHer(s, 2, (s.her.h + 2) % 4, 'torpedo') }
}
function ahead(s) {                                   // along the street she goes two spaces on; lying across it she comes round again
  const h = s.her, x0 = h.x
  if (h.h) s.now = h.h === 1 ? -1 : 1
  else for (let i = 0; i < 2; i++) { h.x++; under(s) }
  if (s.now) { h.h = (h.h + s.now + 4) % 4; under(s) }
  sweep(s)
  for (const m of s.mine) if (!m.holds) m.x += h.x - x0         // small ships stay level with her, each in its own lane
  const placed = []
  for (const m of s.mine.slice().sort((a, b) => b.x - a.x)) {   // and get out of her way, and out of each other's
    const free = (x, y) => street(y) && !inHer(h, x, y) && !find(s.foes, x, y) && !find(s.torps, x, y) && !find(placed, x, y)
    if (!free(m.x, m.y)) { let best = null; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const q = Math.abs(a) * 1.1 + Math.abs(b); if ((!best || q < best[2]) && free(m.x + a, m.y + b)) best = [m.x + a, m.y + b, q] } if (best) { m.x = best[0]; m.y = best[1] } }
    placed.push(m)
  }
  for (const m of s.mine) if (Math.abs(m.x - h.x) > FAR) m.hp = 0 // left behind
}
// the paint: what the next END will hit, by her way, a full side or a torpedo. A driver beside a free space without paint steps off
export function path(s) {
  const cells = new Set(), full = s.L.length >= FULL || s.R.length >= FULL
  if (full) for (let x = s.her.x - FAR; x <= s.her.x + FAR; x++) for (let y = 0; y < LANES; y++) { const l = laneOf(...rel(s.her, x, y)); if ((l === 'L' && s.L.length >= FULL) || (l === 'R' && s.R.length >= FULL)) cells.add(x * 99 + y) }
  const h = { ...s.her }, put = () => { const b = box(h); for (let x = b[0]; x <= b[1]; x++) for (let y = b[2]; y <= b[3]; y++) cells.add(x * 99 + y) }
  if (!h.h) for (let i = 0; i < 2; i++) { h.x++; put() }
  if (s.next || h.h) { h.h = h.h ? 0 : 1; put() }
  for (const t of s.torps) for (let i = 1; i <= 3; i++) cells.add((t.x + D[t.d][0] * i) * 99 + t.y + D[t.d][1] * i)
  return cells
}
// it can not get on: something is right in front of it, and she counts too
function heldUp(s, f) {
  const b = box(s.her), k = FOES[f.kind].stays
  if (k === 'level') return false
  if (k === 'behind') return f.y >= b[2] && f.y <= b[3] && f.x < b[0] && !open(s, f.x + 1, f.y)
  return f.x <= b[1] && !open(s, f.x + 1, f.y)
}
function aside(s, f, soon) {                          // one space, no more
  if (soon.has(f.x * 99 + f.y)) for (const [a, b] of D) if (!soon.has((f.x + a) * 99 + f.y + b) && open(s, f.x + a, f.y + b)) { f.x += a; f.y += b; return }
}
// ---- where a driver goes. Up its own lane; stops behind what is in the way; once past you it cuts in and stays ahead.
function drive(s, f) {
  const k = FOES[f.kind], b = box(s.her), gap = k.gap || 3
  for (let i = 0; i < k.go; i++) {
    const past = f.x > b[1]
    if (k.stays === 'level') { const g = Math.sign(s.her.x - f.x); if (g && open(s, f.x + g, f.y)) f.x += g; else break; continue }
    if (k.stays === 'behind') {                       // comes up behind you and stays there
      const lined = f.y >= b[2] && f.y <= b[3]
      if (!lined && f.x < b[0]) { const y = f.y + (f.y < b[2] ? 1 : -1); if (open(s, f.x, y)) { f.y = y; continue } }
      if (f.x < b[0] - 1 && open(s, f.x + 1, f.y)) f.x++; else if (f.x >= b[0] && !lined && open(s, f.x - 1, f.y)) f.x--; else break
      continue
    }
    if (!past || f.x < b[1] + gap) {
      if (open(s, f.x + 1, f.y)) { f.x++; continue }
      if (!past && inHer(s.her, f.x + 1, f.y)) {      // stuck behind her: one lane over, towards the nearer side, and that is its move
        const up = f.y - b[2] < b[3] - f.y || (f.y - b[2] === b[3] - f.y && f.id % 2), o = [up ? -1 : 1, up ? 1 : -1].map((d) => f.y + d).filter((y) => open(s, f.x, y)); if (o.length) f.y = o[0]; break
      }
      if (k.weaves || past) { const o = [-1, 1].map((d) => f.y + d).filter((y) => open(s, f.x, y) && (past || open(s, f.x + 1, y))); if (o.length) { f.y = o.length > 1 && Math.abs(o[1] - s.her.y) < Math.abs(o[0] - s.her.y) ? o[1] : o[0]; continue } }
      break
    }
    if (f.y < b[2] && open(s, f.x, f.y + 1)) f.y++
    else if (f.y > b[3] && open(s, f.x, f.y - 1)) f.y--
    else if (f.x > b[1] + gap && open(s, f.x - 1, f.y)) f.x--
    else break
  }
}

// ---- what you can do. One card a turn goes to her: into a side, or to the wheel. One order a turn goes to a small ship.
export function reach(s, m) {
  const seen = new Set([m.x * 99 + m.y]), q = [[m.x, m.y, 0]]
  for (let i = 0; i < q.length; i++) { const [x, y, n] = q[i]; if (n < SHIPS[m.kind].go) for (const [a, b] of D) { const X = x + a, Y = y + b, key = X * 99 + Y; if (!seen.has(key) && open(s, X, Y)) { seen.add(key); q.push([X, Y, n + 1]) } } }
  return q
}
export function act(s0, a, log) {
  const s = clone(s0); s.log = log
  let card = null; if (a.i !== undefined) card = s.hand.splice(a.i, 1)[0]
  if (a.k === 'load') { s[a.side].push(card); s.load-- }
  else if (a.k === 'wheel') { s.next = a.dir; s.gone.push(card); s.load-- }
  else if (a.k === 'send') s.mine.push({ id: s.id++, my: true, kind: card, x: a.x, y: a.y, hp: SHIPS[card].hp, ready: !!SHIPS[card].quick })
  else if (a.k === 'beep') { s.gone.push(card); const t = line(s, a.x, a.y, a.d, FAR); if (t && t.o && !t.o.my) { t.o.stall = true; say(s, `${t.o.kind}${t.o.id} stalls`) } }
  else if (a.k === 'look') { draw(s, 2); s.gone.push(card) }
  else if (a.k === 'order') {
    s.free--
    const m = s.mine.find((o) => o.id === a.id); m.x = a.x; m.y = a.y; m.ready = false; delete m.holds
    const o = a.on && [...s.foes, ...s.torps, ...s.mine].find((o) => o.id === a.on), v = SHIPS[m.kind].verb
    if (v === 'run' && a.d !== undefined) { s.mine = s.mine.filter((q) => q !== m); s.gone.push('torpedo'); s.torps.push({ id: m.id, x: m.x, y: m.y, d: a.d, hp: 1, my: true }) }
    if (o && v === 'catch') hurt(s, o, 1, 'scooter')
    if (o && v === 'hold') m.holds = o.id
    if (o && v === 'shove') { const dx = o.x - m.x, dy = o.y - m.y; for (let i = 0; i < 2; i++) { const x = o.x + dx, y = o.y + dy, w = thing(s, x, y); if (w || inHer(s.her, x, y) || !street(y)) break; o.x = x; o.y = y } }
    sweep(s)
  }
  delete s.log; return s
}
const edge = (s) => { const c = []; for (let f = -2; f <= 2; f++) c.push([f, 2, 1], [f, -2, 3]); for (let r = -1; r <= 1; r++) c.push([3, r, 0], [-3, r, 2]); return c.map(([f, r, d]) => [...abs(s.her, f, r), (s.her.h + d) % 4]) }
const WORTH = { dud: 0, look: 1, beep: 2, torpedo: 3, scooter: 4, tug: 5, maid: 5, guard: 6 }
// the sensible acts, not all: the cheapest card is the one that is given away
export function acts(s) {
  const out = [], kinds = [...new Set(s.hand)].sort((a, b) => WORTH[a] - WORTH[b]), near = edge(s), b = box(s.her)
  const shots = []; for (const f of s.foes) if (f.d >= 0 && FOES[f.kind].dmg) { const t = line(s, f.x, f.y, f.d, HEAR); if (t && t.her) shots.push([f, t]) }
  const blocks = (f, t, x, y) => f.d % 2 ? x === f.x && (y - f.y) * D[f.d][1] > 0 && (t.y - y) * D[f.d][1] > 0 : y === f.y && (x - f.x) * D[f.d][0] > 0 && (t.x - x) * D[f.d][0] > 0
  // spaces that stop a lane: right in front of a driver that has not got past, or level with her front
  const stops = []; for (const f of s.foes) if (!FOES[f.kind].stays && f.x <= b[1]) { stops.push([f.x + 1, f.y], [Math.max(f.x + 1, b[1] + 1), f.y]) }
  for (const c of kinds.slice(0, 2)) {
    const i = s.hand.indexOf(c)
    if (s.load && s.L.length < FULL) out.push({ k: 'load', i, side: 'L' }); if (s.load && s.R.length < FULL) out.push({ k: 'load', i, side: 'R' })
    if (s.load && !s.next && !s.now && c === kinds[0]) for (const dir of [1, -1]) out.push({ k: 'wheel', i, dir })
  }
  for (const c of kinds) {
    const i = s.hand.indexOf(c)
    if (SHIPS[c]) { for (const [x, y] of near) if (open(s, x, y) && (shots.some(([f, t]) => blocks(f, t, x, y)) || stops.some((p) => p[0] === x && p[1] === y) || (x === b[1] + 1 && y === s.her.y) || (y === s.her.y + 2 && x === b[1]) || (c === 'torpedo' && s.foes.some((f) => f.x === x || f.y === y)))) out.push({ k: 'send', i, x, y }) }
    else if (c === 'beep') { for (const [x, y, d] of near.slice(0, 10)) { const X = x - D[d][0], Y = y - D[d][1], t = line(s, X, Y, d, FAR); if (t && t.o && FOES[t.o.kind] && !t.o.stall) out.push({ k: 'beep', i, x: X, y: Y, d }) } }
    else if (c === 'look') out.push({ k: c, i })      // any other card does nothing by itself: it can only be loaded, or go to the wheel
  }
  if (s.free > 0) for (const m of s.mine) if (m.ready) {
    const can = reach(s, m), v = SHIPS[m.kind].verb, base = { k: 'order', id: m.id }
    for (const [f, t] of shots) { const c = can.find(([x, y, n]) => n && blocks(f, t, x, y)); if (c) out.push({ ...base, x: c[0], y: c[1] }) }
    if (m.kind === 'guard') for (const p of stops) { if (can.some(([x, y, n]) => n && x === p[0] && y === p[1])) out.push({ ...base, x: p[0], y: p[1] }) }
    if (v === 'run') { for (const [x, y] of can) for (let d = 0; d < 4; d++) { const t = line({ ...s, mine: s.mine.filter((q) => q !== m) }, x, y, d, 6); if (t && t.o && FOES[t.o.kind]) out.push({ ...base, x, y, d }) } continue }
    if (v) for (const o of [...(v === 'catch' ? [] : s.foes), ...(v === 'hold' ? [] : s.torps.filter((t) => !t.my))]) { let got = 0; for (const [x, y] of can) if (Math.abs(x - o.x) + Math.abs(y - o.y) === 1 && (v === 'shove' || !got)) { got++; out.push({ ...base, x, y, on: o.id }) } }
    const l = where(s, m); if ((l === 'L' && s.bellL) || (l === 'R' && s.bellR)) { const c = can.find(([x, y]) => { const q = laneOf(...rel(s.her, x, y)); return !((q === 'L' && s.bellL) || (q === 'R' && s.bellR)) }); if (c) out.push({ ...base, x: c[0], y: c[1] }) }
  }
  return out
}

// ---- the board as text, for a hand that plays it
export function show(s) {
  const G = { courier: 'C', rig: 'B', bus: 'U', kid: 'k', paper: 'P', tail: 'T', weaver: 'W' }, M = { guard: 'g', scooter: 's', tug: 't', maid: 'm', torpedo: 'o' }, rows = []
  for (let y = 0; y < LANES; y++) {
    let r = String(y).padStart(3) + ' '
    for (let x = s.her.x - FAR - 1; x <= s.her.x + FAR + 1; x++) { const f = find(s.foes, x, y), m = find(s.mine, x, y), t = find(s.torps, x, y); r += (f ? G[f.kind] : m ? M[m.kind] : t ? '*' : inHer(s.her, x, y) ? (x === s.her.x + 2 * D[s.her.h][0] && y === s.her.y + 2 * D[s.her.h][1] ? '>v<^'[s.her.h] : '#') : '.') + ' ' }
    rows.push(r)
  }
  const foes = s.foes.map((f) => `${f.kind}${f.id}@${f.x - s.her.x},${f.y} ${f.mad ? 'mad' + f.mad + ' ' : ''}${f.stall ? 'STALLED ' : ''}${f.d >= 0 ? 'honks ' + ['right', 'down', 'left', 'up'][f.d] : f.cd ? 'loading' : '-'}`).join('; ')
  return `turn ${s.t}  hull ${s.her.hull}  she lies ${['along', 'across, left side up the street, right side back', '', 'across, left side back, right side up the street'][s.her.h]}${s.now ? ', swings across at END, ' + (s.now > 0 ? 'right side back' : 'left side back') : ''} | L ${s.L.length}${s.bellL ? ' BELL' : ''} R ${s.R.length}${s.bellR ? ' BELL' : ''} | hand ${s.hand.join(' ')} | x${s.her.x} is the middle\n${rows.join('\n')}\n${foes}\nmine ${s.mine.map((m) => `${m.kind}${m.id}@${m.x - s.her.x},${m.y}${m.holds ? ' holds ' + m.holds : ''}${m.ready ? '' : ' (new)'}`).join('; ')}`
}
