// A small set of rules to try the players on until the ships stand in ../shadow/core.mjs: ships that go out and stay, sizes that add up in a turn, her black.
// It is no game and no page reads it. Names and state are as in core.mjs, so that a player written against this one plays that one.
import { board, long } from '../rules/board.mjs'

export const W = 44, H = 40, B = board({ kind: 'square', w: W, h: H, shapes: { her: long(3, 3, 1) } })
const D = B.dirs, IN = (x, y) => x >= 0 && y >= 0 && x < W && y < H
export const ROWS = [[3, 2], [1, 0, -1], [-2, -3]], bayAt = (t) => (t >= 2 ? 0 : t >= -1 ? 1 : 2)
export const RULES = { orders: 3, hand: 5, lights: 12, ahead: 2, reach: 4, out: 5, full: 2 }
export const FOES = {
  flight: { size: 1, wide: 1, go: 5, hits: 1, reach: 1, every: 1, worth: 7 },
  boat: { size: 2, wide: 1, go: 4, hits: 4, reach: 9, every: 2, sends: 1, worth: 12 },
  chaser: { size: 3, wide: 1, go: 3, hits: 3, reach: 3, every: 2, worth: 14 },
  gunboat: { size: 4, wide: 2, go: 3, hits: 4, reach: 3, every: 2, worth: 20 },
  monitor: { size: 6, wide: 2, go: 2, hits: 6, reach: 7, every: 3, worth: 26 },
  breaker: { size: 8, wide: 2, go: 2, hits: 4, reach: 1, every: 1, tough: 1, worth: 32 },
}
export const CARDS = {
  fighters: { ship: 1, go: 6, hull: 1, works: 1, fuel: 3, quick: 1 }, bombers: { ship: 1, go: 4, hull: 1, works: 4, once: 1, fuel: 4 },
  corvette: { ship: 1, go: 3, hull: 2, works: 2 }, tug: { ship: 1, go: 4, hull: 1, shoves: 2 }, boarding: { ship: 1, go: 4, hull: 1, takes: 2 },
  frigate: { ship: 1, cost: 2, go: 2, hull: 4, works: 3, holds: 1 }, torpedo: { torp: 4, run: 3 }, slow: { torp: 8, run: 2 }, gun: { gun: 2 }, long: { gun: 4, cost: 2 }, grapple: { now: 1, holds: 2 },
}
export const DECKS = { first: ['fighters', 'fighters', 'corvette', 'corvette', 'tug', 'torpedo', 'torpedo', 'torpedo', 'gun', 'gun', 'gun', 'boarding'] }
export const LINEUPS = {
  gun: [[0, 'gunboat', 11, 3], [0, 'chaser', -7, -4], [2, 'gunboat', 9, -4]], lane: [[0, 'boat', 9, 6], [0, 'gunboat', 11, -3], [2, 'boat', 8, -6], [3, 'chaser', -7, 2]],
  down: [[0, 'monitor', 12, 2], [0, 'flight', 9, -5], [2, 'gunboat', 9, 4], [3, 'flight', 8, 5]], wall: [[0, 'breaker', 11, 2], [0, 'boat', 8, -6], [3, 'gunboat', 9, -4]],
}
const costs = (s, id) => CARDS[id].cost ?? 1
export const fid = (f) => `f${f.id}`, cell = (s, t, o) => { const [dx, dy] = D[s.face]; return [s.x + t * dx - o * dy, s.y + t * dy + o * dx] }
const her = (s) => ({ shape: 'her', at: [s.x, s.y], face: s.face }), wideOf = (f) => FOES[f.kind].wide
export const cellsOf = (f) => (wideOf(f) === 1 ? [[f.x, f.y]] : [[f.x, f.y], [f.x + 1, f.y], [f.x, f.y + 1], [f.x + 1, f.y + 1]])
export const sizeOf = (f) => FOES[f.kind].size
export const clone = (s) => ({ ...s, helm: s.helm && { ...s.helm }, bays: s.bays.map((c) => c && { ...c }), hand: s.hand.slice(), deck: s.deck.slice(), pile: s.pile.slice(), foes: s.foes.map((f) => ({ ...f })), ships: s.ships.map((p) => ({ ...p })), torps: s.torps.map((p) => ({ ...p })), late: s.late.slice() })
const rnd = (s) => { s.seed = (s.seed * 1664525 + 1013904223) >>> 0; return s.seed / 4294967296 }
export const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

/** 0 nobody, 1 she, 10 + i foe i, 40 + i ship i, 70 + i torpedo i. */
export function grid(s) {
  const g = new Uint8Array(W * H); for (const n of B.nums(her(s))) g[n] = 1
  s.foes.forEach((f, i) => { for (const [x, y] of cellsOf(f)) if (!g[y * W + x]) g[y * W + x] = 10 + i })
  s.ships.forEach((p, i) => { if (!g[p.y * W + p.x]) g[p.y * W + p.x] = 40 + i }); s.torps.forEach((p, i) => { if (!g[p.y * W + p.x]) g[p.y * W + p.x] = 70 + i }); return g
}
const free = (g, x, y, z, me = -1) => { for (let a = 0; a < z; a++) for (let b = 0; b < z; b++) { if (!IN(x + a, y + b)) return false; const c = g[(y + b) * W + x + a]; if (c && c !== me) return false } return true }
const kept = new Map()
/** Where she lies after this turn, and every cell she comes over on the way. */
export function course(s, by = s.helm?.in === 1 ? s.helm.by : 0) {
  const k = ((s.y * W + s.x) * 4 + s.face) * 3 + by + 1; if (kept.has(k)) return kept.get(k)
  const p = her(s), swept = new Uint8Array(W * H), was = new Set(B.nums(p)); for (const n of was) swept[n] = 1
  if (by) { const q = B.turnsBy(p, by); for (const n of q.nums) swept[n] = 1; p.face = q.face } else for (let i = 0; i < RULES.ahead; i++) { const q = B.goes(p); for (const n of q.nums) swept[n] = 1; p.at = [...q.at] }
  const lies = new Uint8Array(W * H); for (const n of B.nums(p)) lies[n] = 1
  const at = { x: p.at[0], y: p.at[1], face: p.face, by, swept, lies }; kept.set(k, at); return at
}
export function start(seed, lineup, difficulty = 'hard', { deck = DECKS.first, lights = RULES.lights } = {}) {
  const s = { seed: (seed * 7919 + 13) >>> 0, turn: 1, x: 14, y: 20, face: 0, lights, lightsMax: lights, orders: RULES.orders, helm: null, fire: 0, steam: 0, bays: Array(6).fill(null), hand: [], deck: [], pile: [], foes: [], ships: [], torps: [], late: [], next: 1, over: null, home: [] }
  for (let i = 0; i < 5; i++) rnd(s); const m = rnd(s) < 0.5 ? -1 : 1
  for (const [t, kind, a, o] of LINEUPS[lineup]) { const b = o * m + Math.floor(rnd(s) * 3) - 1; if (t) s.late.push({ t, kind, a, o: b }); else s.foes.push(foe(s, kind, ...cell(s, a, b))) }
  s.deck = shuffle(s, deck.slice()); draw(s); settle(s); return s
}
const foe = (s, kind, x, y) => ({ id: s.next++, kind, x, y, face: 2, took: 0, aims: 0, count: s.next % 2, held: 0, taken: 0, to: null })
function draw(s) { for (let i = 0; i < RULES.hand; i++) { if (!s.deck.length) { s.deck = shuffle(s, s.pile); s.pile = [] } if (!s.deck.length) break; s.hand.push({ uid: `${s.turn}.${i}`, id: s.deck.pop() }) } s.home.forEach((id, i) => s.hand.push({ uid: `${s.turn}.h${i}`, id })); s.home = [] }
const gap = (p, f) => Math.min(...cellsOf(f).map(([x, y]) => Math.abs(x - p.x) + Math.abs(y - p.y)))
/** The free place beside a foe that is nearest to [x, y], no further than `far` from it. */
function seat(s, f, x, y, far, g = grid(s), me = -1) {
  let best = 99, at = null; const z = wideOf(f)
  for (let i = 0; i < z; i++) for (const [a, b] of [[f.x + i, f.y - 1], [f.x + i, f.y + z], [f.x - 1, f.y + i], [f.x + z, f.y + i]]) { const d = Math.abs(a - x) + Math.abs(b - y); if (d < best && d <= far && free(g, a, b, 1, me)) { best = d; at = [a, b] } }
  return at
}
/** One key, done to s itself. false: it cannot be done. */
export function act(s, key) {
  if (s.over) return false; const [what, a, b] = key.split(':')
  if (what === 'end') { end(s); return true }
  if (what === 'wheel') { if (s.helm || !s.orders) return false; s.helm = { by: +a, in: 2 }; s.orders--; return true }
  if (what === 'fire') { if (s.fire || !s.orders || !s.bays.some((c) => c && CARDS[c.card].gun)) return false; s.fire = 1; s.orders--; return true }
  if (what === 'send') {
    const i = s.ships.findIndex((p) => `s${p.id}` === a), p = s.ships[i]; if (!p || p.sent) return false
    if (b[0] === 'b') { const q = +b[1]; if (s.bays[q] || s.steam || Math.min(...ROWS[q % 3].map((t) => { const [x, y] = cell(s, t, q < 3 ? -2 : 2); return Math.abs(x - p.x) + Math.abs(y - p.y) })) > CARDS[p.kind].go) return false; s.bays[q] = { card: p.kind, comes: p.id }; p.home = q; p.sent = 1; p.on = null; return true }
    const g = grid(s), me = 40 + i
    if (b[0] === 'f') { const f = s.foes.find((q) => fid(q) === b), at = f && seat(s, f, p.x, p.y, CARDS[p.kind].go, g, me); if (!at) return false; [p.x, p.y] = at; p.on = f.id; p.sent = 1; p.stays = 0; return true }
    if (b[0] === 's') { const t = s.torps.find((q) => `s${q.id}` === b); if (!t || p.kind !== 'fighters' || Math.abs(t.x - p.x) + Math.abs(t.y - p.y) > CARDS[p.kind].go) return false; s.torps = s.torps.filter((q) => q !== t); p.x = t.x; p.y = t.y; p.sent = 1; p.on = null; return true }
    const [x, y] = b.slice(1).split(',').map(Number); if (Math.abs(x - p.x) + Math.abs(y - p.y) > CARDS[p.kind].go || !free(g, x, y, 1, me)) return false; p.x = x; p.y = y; p.on = s.foes.find((f) => gap(p, f) === 1)?.id ?? null; p.sent = 1; return true
  }
  const i = s.hand.findIndex((c) => c.uid === a), c = s.hand[i], K = c && CARDS[c.id]; if (!K || s.orders < costs(s, c.id)) return false
  if (K.now) { const f = s.foes.find((q) => fid(q) === b); if (!f || f.held) return false; const h = B.cells(her(s)); if (Math.min(...cellsOf(f).flatMap(([x, y]) => h.map(([u, v]) => Math.abs(x - u) + Math.abs(y - v)))) > 3) return false; f.held = K.holds; f.to = null; s.pile.push(c.id) }
  else { const q = +b; if (s.bays[q] || s.steam || (K.ship && s.ships.length + s.bays.filter((r) => r && !r.comes && CARDS[r.card].ship).length >= RULES.out)) return false
    if (K.quick) { const at = [2, 3, 4].map((o) => cell(s, ROWS[q % 3][0], q < 3 ? -o : o)).find(([x, y]) => free(grid(s), x, y, 1)); if (!at) return false; s.ships.push(ship(s, c.id, at)) } else s.bays[q] = { card: c.id } }
  s.hand.splice(i, 1); s.orders -= costs(s, c.id); return true
}
const ship = (s, kind, [x, y]) => ({ id: s.next++, kind, x, y, hull: CARDS[kind].hull, fuel: CARDS[kind].fuel ?? 99, on: null, sent: 0, load: 1, with: 0, stays: 0, home: -1 })
export const step = (from, key) => { const s = clone(from); if (!act(s, key)) throw new Error(`cannot ${key}`); return { state: s, events: [] } }
export const over = (s) => s.over

const gone = (s, f, why) => { s.foes = s.foes.filter((q) => q !== f); s.tally?.push(why) }
const reach = (s, f, n, by) => { if (n <= 0 || !s.foes.includes(f)) return; f.took += n; if (f.took >= sizeOf(f)) gone(s, f, by) }
const hurt = (s, p, n) => { p.hull -= n; if (p.hull <= 0) { s.ships = s.ships.filter((q) => q !== p); if (p.home >= 0) s.bays[p.home] = null } }
function hitHer(s, x, y, way, n) {
  const [dx, dy] = D[s.face], t = (x - s.x) * dx + (y - s.y) * dy, rel = (way - s.face + 4) % 4, b = rel % 2 ? (rel === 1 ? 0 : 3) + bayAt(t) : -1, c = s.bays[b]
  if (c) { if (c.comes) hurt(s, s.ships.find((p) => p.id === c.comes), n); else if (!CARDS[c.card].ship) s.pile.push(c.card); s.bays[b] = null; return }
  s.lights -= n; if (s.lights <= 0) s.over = 'lost'
}
function shove(s, f, dx, dy, n) { const z = wideOf(f); for (; n > 0; n--) { const g = grid(s); if (!free(g, f.x + dx, f.y + dy, z, 10 + s.foes.indexOf(f))) break; f.x += dx; f.y += dy } f.to = null }
function end(s) {
  if (s.helm) s.helm.in--
  for (const p of s.ships.slice()) if (s.ships.includes(p) && p.home < 0) { // they work: with the foe they are with, else with whoever is beside them
    const K = CARDS[p.kind], f = s.foes.find((q) => q.id === p.on && gap(p, q) <= 1) ?? s.foes.filter((q) => gap(p, q) === 1).sort((a, b) => sizeOf(a) - a.took - sizeOf(b) + b.took)[0]; if (!f) { p.with = 0; continue }
    if (K.works && p.load) { if (K.once) p.load = 0; if (K.holds) { f.held = Math.max(f.held, 1); f.to = null } reach(s, f, K.works, 'ships') }
    if (K.shoves) { const z = wideOf(f), dx = p.x < f.x ? 1 : p.x >= f.x + z ? -1 : 0, dy = dx ? 0 : p.y < f.y ? 1 : -1; shove(s, f, dx, dy, sizeOf(f) >= 8 ? 1 : K.shoves) }
    if (K.takes && sizeOf(f) <= 6 && ++p.with >= K.takes) gone(s, f, 'ships')
  }
  for (const p of s.torps.slice()) for (let i = 0; i < p.run && s.torps.includes(p) && !s.over; i++) {
    const x = p.x + D[p.face][0], y = p.y + D[p.face][1]; if (!IN(x, y)) { s.torps = s.torps.filter((q) => q !== p); break } const v = grid(s)[y * W + x]; if (!v) { p.x = x; p.y = y; continue }
    s.torps = s.torps.filter((q) => q !== p); if (v === 1) hitHer(s, x, y, p.face, p.n); else if (v < 40) reach(s, s.foes[v - 10], p.n, 'torpedoes'); else if (v < 70) hurt(s, s.ships[v - 40], p.n); else s.torps = s.torps.filter((q) => q.x !== x || q.y !== y)
  }
  for (const f of s.foes.slice()) if (f.aims && !s.over && s.foes.includes(f)) {
    const K = FOES[f.kind]
    if (f.kind === 'flight') { const p = s.ships.filter((q) => gap(q, f) <= 1)[0]; if (p) { hurt(s, p, 1); continue } }
    if (K.sends) { const [dx, dy] = D[f.face], g = grid(s); if (free(g, f.x + dx, f.y + dy, 1)) s.torps.push({ id: s.next++, x: f.x + dx, y: f.y + dy, face: f.face, n: K.hits, run: 3, mine: 0 }); continue }
    const l = lineOf(f, grid(s)); if (l.v === 1) hitHer(s, l.x, l.y, f.face, K.hits); else if (l.v >= 70) s.torps.splice(l.v - 70, 1); else if (l.v >= 40) hurt(s, s.ships[l.v - 40], K.hits); else if (l.v >= 10) reach(s, s.foes[l.v - 10], K.hits, 'theirs')
  }
  if (s.over) return
  for (const f of s.foes) { const to = f.to; f.to = null; if (f.held) { f.held--; continue } if (to && free(grid(s), to.x, to.y, wideOf(f), 10 + s.foes.indexOf(f))) { f.x = to.x; f.y = to.y } if (to) { f.face = to.face; f.count = to.count } }
  const was = { x: s.x, y: s.y }; sail(s); if (s.over) return
  for (const p of s.ships) { // where they lie now
    const f = s.foes.find((q) => q.id === p.on), g = grid(s), me = 40 + s.ships.indexOf(p)
    if (f) { const at = seat(s, f, p.x, p.y, 99, g, me); if (at) [p.x, p.y] = at } else { p.on = null; if (p.home < 0) { const x = p.x + s.x - was.x, y = p.y + s.y - was.y; if (free(g, x, y, 1, me)) { p.x = x; p.y = y } } }
    for (let r = 1; r < 9 && g[p.y * W + p.x] === 1; r++) { const at = D.map(([dx, dy]) => [p.x + dx * r, p.y + dy * r]).find(([x, y]) => IN(x, y) && !g[y * W + x]); if (at) { [p.x, p.y] = at } }
  }
  for (const p of s.ships.slice()) { p.sent = 0; if (p.home >= 0) { s.home.push(p.kind); s.bays[p.home] = null; s.ships = s.ships.filter((q) => q !== p) } else if (--p.fuel <= 0) s.ships = s.ships.filter((q) => q !== p) }
  s.bays.forEach((c, b) => { if (!c || CARDS[c.card].gun) return; const g = grid(s), at = [2, 3, 4].map((o) => cell(s, ROWS[b % 3][b % 3 === 1 ? 1 : 0], b < 3 ? -o : o)).find(([x, y]) => free(g, x, y, 1)); if (!at) return; s.bays[b] = null
    if (CARDS[c.card].ship) s.ships.push(ship(s, c.card, at)); else { s.torps.push({ id: s.next++, x: at[0], y: at[1], face: (s.face + (b < 3 ? 3 : 1)) % 4, n: CARDS[c.card].torp, run: CARDS[c.card].run, mine: 1 }); s.pile.push(c.card) } })
  for (const q of s.late.slice()) if (q.t <= s.turn || !s.foes.length) { const g = grid(s), z = FOES[q.kind].wide; let [x, y] = cell(s, q.a, q.o); for (let r = 0; r < 12; r++) { const at = [[0, r], [r, 0], [0, -r], [-r, 0]].map(([a, b]) => [Math.max(0, Math.min(W - z, x + a)), Math.max(0, Math.min(H - z, y + b))]).find(([a, b]) => free(g, a, b, z)); if (at) { [x, y] = at; break } } s.late = s.late.filter((r) => r !== q); s.foes.push(foe(s, q.kind, x, y)) }
  if (!s.foes.length && !s.late.length) { s.over = 'won'; s.turn++; return }
  s.steam = s.fire === 2 ? 1 : 0; s.fire = 0; s.turn++; s.orders = RULES.orders; s.pile.push(...s.hand.map((c) => c.id)); s.hand = []; draw(s); follow(s)
  const g = grid(s); for (const f of s.foes) { f.had = f.took; f.took = 0; aim(s, f, g) } settle(s)
}
export function lineOf(f, g, far = FOES[f.kind].reach) { // the first thing in the line out of its front
  const z = wideOf(f), [dx, dy] = D[f.face]; let best = { v: 0, cells: [], far: 99 }
  for (let r = 0; r < z; r++) { let x = f.x + (dx > 0 ? z - 1 : 0) + (dx ? 0 : r), y = f.y + (dy > 0 ? z - 1 : 0) + (dy ? 0 : r); const cells = []; for (let i = 1; i <= far; i++) { x += dx; y += dy; if (!IN(x, y)) break; cells.push([x, y]); const v = g[y * W + x]; if (v) { if (i < best.far) best = { v, x, y, cells, far: i }; break } } if (!best.cells.length) best.cells = cells }
  return best
}
function sail(s) {
  const guns = () => { if (s.fire) for (let b = 0; b < 6; b++) { const c = s.bays[b], n = c && CARDS[c.card].gun; if (!n) continue; const o = b < 3 ? -1 : 1, g = grid(s), q = b - (b % 3), full = [0, 1, 2].every((i) => s.bays[q + i] && CARDS[s.bays[q + i].card].gun) || c.full
    out: for (let far = 2; far < 2 + RULES.reach; far++) for (const t of ROWS[b % 3]) { const [x, y] = cell(s, t, o * far), v = IN(x, y) ? g[y * W + x] : 0; if (v >= 40 && v < 70) break out; if (v >= 10 && v < 40) { if (full) for (let i = 0; i < 3; i++) if (s.bays[q + i]) s.bays[q + i].full = 1; s.fire = 2; s.bays[b] = null; s.pile.push(c.card); reach(s, s.foes[v - 10], n * (full ? RULES.full : 1), 'guns'); break out } } } }
  const over1 = (nums) => { for (const f of s.foes.slice()) if (cellsOf(f).some(([x, y]) => nums.includes(y * W + x))) { if (!FOES[f.kind].tough) { gone(s, f, 'crushed'); continue } const g = grid(s), z = wideOf(f); out: for (let r = 1; r < 9; r++) for (const [dx, dy] of D) if (free(g, f.x + dx * r, f.y + dy * r, z, 10 + s.foes.indexOf(f)) && !cellsOf({ ...f, x: f.x + dx * r, y: f.y + dy * r }).some(([x, y]) => nums.includes(y * W + x))) { f.x += dx * r; f.y += dy * r; break out } } s.torps = s.torps.filter((p) => { if (!nums.includes(p.y * W + p.x)) return true; if (!p.mine) { s.lights -= p.n; if (s.lights <= 0) s.over = 'lost' } return false }) }
  guns(); if (s.helm && s.helm.in === 0) { const q = B.turnsBy(her(s), s.helm.by); s.face = q.face; s.helm = null; over1(q.nums); guns() } else for (let i = 0; i < RULES.ahead && !s.over; i++) { const q = B.goes(her(s)); [s.x, s.y] = q.at; over1(q.nums); guns() }
}
/** Where foe f goes when she comes to lie at `to`: out of her black, and each kind to what it wants. */
function wants(s, f, g, to, go) {
  const K = FOES[f.kind], z = K.wide, me = 10 + s.foes.indexOf(f), [hx, hy] = D[to.face]; let best = -1e9, at = null
  for (let x = f.x - go; x <= f.x + go; x++) for (let y = f.y - go + Math.abs(x - f.x); y <= f.y + go - Math.abs(x - f.x); y++) {
    if (!free(g, x, y, z, me)) continue; let v = -0.1 * (Math.abs(x - f.x) + Math.abs(y - f.y)); if (!K.tough) for (const [a, b] of cellsOf({ ...f, x, y })) if (to.swept[b * W + a]) v -= 40
    const mx = x + (z - 1) / 2 - to.x, my = y + (z - 1) / 2 - to.y, t = mx * hx + my * hy, o = -mx * hy + my * hx, near = Math.abs(mx) + Math.abs(my)
    if (f.kind === 'flight') { const p = s.ships.length ? Math.min(...s.ships.map((q) => Math.abs(q.x - x) + Math.abs(q.y - y))) : near; v -= p * 2 } else if (f.kind === 'chaser') v -= (Math.abs(t + 5) + Math.abs(o)) * 1.5; else if (f.kind === 'gunboat') v -= Math.abs(Math.abs(o) - 2.5) * 2 + Math.abs(t)
    else if (f.kind === 'monitor') v -= Math.abs(near - 8) + Math.min(Math.abs(t), Math.abs(o)) * 2; else if (f.kind === 'boat') v -= Math.abs(Math.abs(o) - 6) * 2 + Math.abs(t); else v -= near * 2
    if (v > best) { best = v; at = [x, y] }
  }
  return at ?? [f.x, f.y]
}
const toward = (f, s) => { const z = wideOf(f), x = s.x - f.x - (z - 1) / 2, y = s.y - f.y - (z - 1) / 2, along = D[s.face][0] ? Math.abs(x) <= 3.5 : Math.abs(y) <= 3.5; return (D[s.face][0] ? along : !along) ? (y > 0 ? 1 : 3) : x > 0 ? 0 : 2 }
function settle(s) { const g = grid(s), to = course(s); for (const f of s.foes) { const [x, y] = f.held ? [f.x, f.y] : wants(s, f, g, to, FOES[f.kind].go), z = wideOf(f), me = 10 + s.foes.indexOf(f); for (const [a, b] of cellsOf(f)) g[b * W + a] = 0; f.to = { x, y, face: f.face, count: (f.count + 1) % FOES[f.kind].every }; for (let a = 0; a < z; a++) for (let b = 0; b < z; b++) g[(y + b) * W + x + a] = me } }
function aim(s, f, g) { f.face = toward(f, s); const K = FOES[f.kind]; f.aims = K.every === 1 || f.count === 1 ? 1 : 0; if (f.aims && f.kind !== 'flight' && !K.sends) { const l = lineOf(f, g); if (!l.v) f.aims = 0 } }
function follow(s) { const dx = s.x < 13 || s.x > W - 14 ? W / 2 - s.x : 0, dy = s.y < 13 || s.y > H - 14 ? H / 2 - s.y : 0; if (!dx && !dy) return; s.x += dx; s.y += dy; for (const l of [s.foes, s.ships, s.torps]) for (const p of l) { const z = p.took === undefined ? 1 : wideOf(p); p.x = Math.max(0, Math.min(W - z, p.x + dx)); p.y = Math.max(0, Math.min(H - z, p.y + dy)) } }
// ------------------------------------------------ what the players ask beside the rules themselves: as in game.mjs
export const shipOf = (kind) => CARDS[kind], gunOf = (id) => CARDS[id]?.gun ?? 0, isShip = (id) => !!CARDS[id]?.ship
export const lays = (s, c) => { const K = CARDS[c.id]; return K.now ? s.foes.map((f) => `card:${c.uid}:${fid(f)}`) : [0, 1, 2, 3, 4, 5].filter((b) => !s.bays[b]).map((b) => `card:${c.uid}:${b}`) }
export const helms = (s) => (s.helm || s.orders < 1 ? [''] : ['', 'wheel:-1', 'wheel:1'])
