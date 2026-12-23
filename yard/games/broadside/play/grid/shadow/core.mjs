// The fight itself: she says where she will be, and what cannot leave it is crushed. Rules only; the state is plain JSON and follows from its seed.
// How she lies, goes and swings is ../rules/board.mjs: 3 by 7, rigid, about her middle. The board has no edge: W by H is the window that goes with her,
// every x and y in the state is counted in it, and [ox, oy] is where it lies. ./rules.mjs hands out places on the board itself.
// t counts cells ahead of her middle, o cells to her starboard. Bays 0, 1, 2 are port bow, middle, stern; 3, 4, 5 the same to starboard.
// What goes out of her bays is ./ships.mjs, the numbers of the cards ./cards.mjs.
import { board, long } from '../rules/board.mjs'
import { CARDS, PARTS, plain } from './cards.mjs'
import { along, bays, clear, fits, hurt, left, load, run, settled, trail, work } from './ships.mjs'
export { CARDS, PARTS, plain }

export const W = 32, H = 28
const MIDDLE = [W / 2, H / 2], ROOM = [5, 4] // so far she goes from the middle of the window before it follows
export const RULES = {
  reach: 4, orders: 3, hand: 5, lights: 12, ahead: 2, full: 2, run: 3, told: 2, // told: so many turns before it comes a foe is seen coming
  seen: true, // when the wheel answers at once, they choose again where to go: only who cannot leave is caught
  alone: 8, // so many turns the last big ship stays by itself, or several that have nothing left to throw; then they break off. A bay full of what never fires could not hurt it, and it could not hurt her: 1 fight in 400 never ended (22 December)
}
export const B = board({ kind: 'square', w: W, h: H, shapes: { her: long(3, 3, 1) } })
export const D = B.dirs, IN = (x, y) => x >= 0 && y >= 0 && x < W && y < H
export const ROWS = [[3, 2], [1, 0, -1], [-2, -3]], bayAt = (t) => (t >= 2 ? 0 : t >= -1 ? 1 : 2)

/** chain: every so many turns something comes down where she would lie, told so many turns before, for so many lights: from one ferry's side to the other's (far), or only at her bow. apart: so long the next foe waits with its own. It asks for the wheel two turns early, and no card answers it (the lead, 2026-12-22).
    size: what must reach it in one turn; less does nothing. wide: 2 by 2. go: spaces a turn. hits: lights, or a card. every: turns between its shots. worth: for the players. */
export const FOES = {
  toll: { size: 1, wide: 1, go: 4, hits: 2, reach: 3, every: 2, worth: 5 },
  chaser: { size: 3, wide: 1, go: 3, hits: 3, reach: 3, every: 2, worth: 12 }, // 3 and not 4: it keeps up straight on, and a swing leaves it at her side for its next shot, where a card takes it. With 4 it cost three times as many lights, and a fresh player called it a tax (22 December)
  freighter: { size: 4, wide: 2, go: 3, hits: 4, reach: 3, every: 2, worth: 25 },
  ferry: { size: 5, wide: 2, go: 3, hits: 6, reach: 6, every: 2, clears: 1, worth: 30, along: 3, chain: 4, told: 3, far: 9, lands: 6, apart: 1 }, // along: beside her on a line that runs her way it can never hit her, and such fights stood still; so far off it lays its chain anew (2026-12-22)
  laden: { size: 10, wide: 2, go: 3, hits: 4, reach: 3, every: 2, worth: 40, as: 'freighter', throws: 3, load: 2, ice: 4, gives: 3 }, // gives: lights that come back when she crushes it (the lead, 2026-12-22). the same, full of ice, and that is what it throws: 2 less after each time it fires, three times, and then it is a Freighter like any other (the lead, 2026-12-22: a fight may not stand still). No card and no Tug stops the ice, or waiting costs nothing and every deck wins alike
  icebreaker: { size: 6, wide: 2, go: 3, hits: 4, reach: 3, every: 2, worth: 40, as: 'freighter', tough: 1, opens: 1 }, // tough: she cannot crush it and only shoves it aside, so it runs from nothing and does not mind which side is loaded. opens: it lies in open water, like her wake, and leaves it behind: a card took every one of its shots, and nobody had to shoot it. Its size asks for a full side: every fight ended by crushing, and a gun plan never came to its shot (a fresh player, 2026-12-22)
  depot: { size: 10, wide: 2, go: 0, hits: 3, reach: 99, every: 4, sends: 1, worth: 40, load: 2, throws: 3, chain: 2, told: 3, far: 1, lands: 6, apart: 1, gives: 1 }, // gives: a fresh player only kept clear until it left, with all 12, and never had to get on top of it (the lead, 2026-12-22). 3 brought 6 voyages more of 100 home, 1 brings 2 once its ice is thrown and nobody else big is left, it breaks off with the small ones: alone it stayed for ever, and a fight against it did not end (22 December)
}
const has = (s, part) => s.parts.includes(part)

// ---------------------------------------------------------------- what is told
let log = null
export const listen = (out) => { const was = log; log = out; return was }
export const say = (e) => { log?.push(e) }

// ---------------------------------------------------------------- where things are
export const cell = (s, t, o) => { const [dx, dy] = D[s.face]; return [s.x + t * dx - o * dy, s.y + t * dy + o * dx] }
const her = (s) => ({ shape: 'her', at: [s.x, s.y], face: s.face })
export const fid = (f) => `f${f.id}`
export const wideOf = (f) => FOES[f.kind].wide
export const cellsOf = (f) => (wideOf(f) === 1 ? [[f.x, f.y]] : [[f.x, f.y], [f.x + 1, f.y], [f.x, f.y + 1], [f.x + 1, f.y + 1]])
export const midOf = (f) => { const k = (wideOf(f) - 1) / 2; return [f.x + k, f.y + k] }
/** 0 nobody, 1 she, 2 a ridge, 10 + i foe i, 40 + i ship i of hers, 70 + i torpedo i. A mine is in nobody's way, and a ship in a bay lies on her.
 *  but: the id of a foe whose ships go with it and are not in its way, or 'keep' for all that keep a place beside her. */
export function grid(s, but = null) {
  const g = lying(s).lies.slice(); for (const c of s.ridge) if (!g[c]) g[c] = 2
  for (let i = 0; i < s.foes.length; i++) { const f = s.foes[i], n = wideOf(f); for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const c = (f.y + b) * W + f.x + a; if (g[c] !== 1) g[c] = 10 + i } }
  for (let i = 0; i < s.torps.length; i++) { const c = s.torps[i].y * W + s.torps[i].x; if (g[c] !== 1 && s.torps[i].kind !== 'mine') g[c] = 70 + i }
  for (let i = 0; i < s.ships.length; i++) { const p = s.ships[i], c = p.y * W + p.x; if (p.bay === null && g[c] !== 1 && (but === null || (but === 'keep' ? p.on !== null : p.on !== but))) g[c] = 40 + i }
  return g
}
export const free = (g, x, y, n, me = -1) => { for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { if (!IN(x + a, y + b)) return false; const c = g[(y + b) * W + x + a]; if (c && c !== me) return false } return true }

/** So many spaces she goes this turn. */
export const pace = (s) => s.dash || s.speed
/** Her black: where she lies after this turn, and every cell she sweeps on the way. Worked out once for every place and kept. */
const kept = new Map()
export function course(s, by = s.helm?.in === 1 ? s.helm.by : 0, go = pace(s)) {
  const k = ((s.y * W + s.x) * 16 + s.face * 4 + by + 1) * 8 + go
  if (!kept.has(k)) {
    const p = her(s), swept = new Uint8Array(W * H)
    for (const n of B.nums(p)) swept[n] = 1
    if (by) { const q = B.turnsBy(p, by); for (const n of q.nums) swept[n] = 1; p.face = q.face }
    else for (let i = 0; i < go; i++) { const q = B.goes(p), left = B.nums(p); for (const n of q.nums) swept[n] = 1; p.at = q.at; for (const n of left) if (!B.nums(p).includes(n)) swept[n] = 0 }
    const lies = new Uint8Array(W * H), cells = B.cells(p); for (const n of B.nums(p)) lies[n] = 1
    kept.set(k, { x: p.at[0], y: p.at[1], face: p.face, by, swept, lies, box: [Math.min(...cells.map((c) => c[0])), Math.min(...cells.map((c) => c[1])), Math.max(...cells.map((c) => c[0])), Math.max(...cells.map((c) => c[1]))] })
  }
  return kept.get(k)
}

const each = (list) => list.map((q) => q && { ...q })
export const clone = (s) => ({ ...s, helm: s.helm && { ...s.helm }, bays: each(s.bays), shut: s.shut.slice(), hand: s.hand.slice(), deck: s.deck.slice(), pile: s.pile.slice(), home: s.home.slice(), gone: s.gone.slice(), dead: s.dead.slice(),
  foes: each(s.foes), ships: each(s.ships), torps: each(s.torps), late: s.late.slice(), wake: s.wake.slice(), ridge: s.ridge.slice(), chains: each(s.chains) })
export function rnd(s) { s.seed = (s.seed * 1664525 + 1013904223) >>> 0; return s.seed / 4294967296 }
export const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
function draw(s, n) { for (let i = 0; i < n; i++) { if (!s.deck.length) { s.deck = shuffle(s, s.pile); s.pile = [] } if (!s.deck.length) return; s.hand.push({ uid: `${s.turn}.${i}`, id: s.deck.pop() }) } }
const handOf = (s) => (has(s, 'deck2') ? PARTS.deck2.hand : RULES.hand)

/** foes: [0, kind, x, y, face], there from the start, the seed moves each a little; or [the turn at whose end it comes, kind, ahead of her, to her starboard, face against hers]. */
export function newFight(seed, foes, { deck, lights = RULES.lights, parts = [], left = lights, taken = [], place = null }) {
  const s = { seed: (seed * 7919 + 13) >>> 0, turn: 1, delay: 2, ox: -8, oy: -8, x: 12, y: 0, face: 0, lights: left, lightsMax: lights, parts, speed: RULES.ahead, dash: 0, rung: 0, orders: RULES.orders, helm: null, fire: 0, steam: 0,
    bays: Array(6).fill(null), shut: Array(6).fill(0), ships: [], home: [], gone: [], dead: [], hand: [], deck: [], pile: [], foes: [], torps: [], late: [], wake: [], ridge: [], chains: [],
    again: 0, rerun: 0, strung: parts.length ? -1 : 0, alone: 0, big: 0, many: foes.length > 1 ? 1 : 0, healed: 0, tugged: 0, next: 1, over: null }
  for (let i = 0; i < 5; i++) rnd(s)
  s.y = 12 + Math.floor(rnd(s) * 4)
  if (place) stand(s, foes, place)
  else for (const [t, kind, x, y, face] of foes) {
    const a = Math.floor(rnd(s) * 3) - 1
    if (t) s.late.push({ t, kind, from: [x, y + a, face] }); else s.foes.push(foe(s, kind, x - s.ox, y + a - s.oy, face))
  }
  s.deck = shuffle(s, deck.slice()); for (const c of taken) { s.deck.splice(s.deck.indexOf(c), 1); s.deck.push(c) } draw(s, handOf(s)) // what was just taken lies in the first hand
  spot(s); const g = grid(s), to = course(s); for (const f of s.foes) { moves(s, f, g, to); f.aims = 0 } // nobody has aimed yet on turn one
  settle(s)
  return s
}
/** A place on the road: its ice and everybody on it are told from her, [ahead, to her starboard], and stay together: the seed only turns port and starboard about and moves the whole by a space. place: { ridge, open, falls }: open is water that lies open from the start, like her wake. falls: { on, by, every }: `loosen`, on turn one and every so many turns after it. */
function stand(s, foes, { ridge = [], open = [], falls }) {
  const m = rnd(s) < 0.5 ? -1 : 1, a = Math.floor(rnd(s) * 3) - 1, put = (list) => list.map(([t, o]) => cell(s, t, o * m + a)).filter(([x, y]) => IN(x, y)).map(([x, y]) => y * W + x)
  s.ridge = put(ridge); s.wake = put(open)
  if (falls) { s.loose = falls; loosen(s) }
  for (const [t, kind, x, y, face, fast] of foes) { const o = (m < 0 ? -y - (FOES[kind].wide - 1) : y) + a, f = m < 0 && face % 2 ? 4 - face : face; if (t) s.late.push({ t, kind, from: [x, o, f] }); else s.foes.push({ ...foe(s, kind, s.x + x, s.y + o, f), held: fast ? 99 : 0 }) } // fast: in the ice, and never moves
}
const foe = (s, kind, x, y, face) => ({ id: s.next++, kind, x, y, face, held: 0, slow: 0, aims: 0, count: s.next % 2, took: 0, had: 0, thrown: 0, wait: 0, to: null })
/** Its next shot is ice: past every card and every Tug. */
export const throwsIce = (f) => !!FOES[f.kind].ice && f.thrown < FOES[f.kind].throws
/** What must reach it this turn. They fire before she does, so what it throws now is gone from it by then. */
export const sizeOf = (f, soon = 0) => FOES[f.kind].size - (FOES[f.kind].load ?? 1) * Math.min(FOES[f.kind].throws ?? 0, f.thrown + soon)
/** It has nothing left to throw: an empty Laden Freighter, and an Icebreaker, which never throws. */
const spent = (f) => f.kind === 'icebreaker' || (FOES[f.kind].ice && f.thrown >= FOES[f.kind].throws)
export const bodyOf = (f) => ({ id: fid(f), kind: f.kind, n: f.id, at: midOf(f), face: f.face, facing: [...D[f.face]], cells: cellsOf(f), hull: sizeOf(f, f.aims && FOES[f.kind].ice ? 1 : 0), hullMax: FOES[f.kind].size, throws: !!f.aims && !!FOES[f.kind].ice && sizeOf(f) > sizeOf(f, 1), big: f.kind === 'laden' ? 3.5 : FOES[f.kind].wide === 2 ? 3.1 : 2.1 })
export const smallOf = (p) => ({ id: `s${p.id}`, kind: p.kind, n: p.id, at: [p.x, p.y], face: p.face, facing: [...D[p.face]], cells: [[p.x, p.y]], hull: p.hull ?? 1, hullMax: p.hull ?? 1, mine: !!p.mine, big: 1.4 })

// ---------------------------------------------------------------- hits
/** What reaches a foe in one turn is added up. Its size breaks it; less has done nothing when the turn is over. */
export function reach(s, f, n, by, at = midOf(f)) {
  if (n <= 0 || !s.foes.includes(f)) return
  f.took += n; const size = sizeOf(f)
  say({ t: 'hit', by, to: fid(f), dmg: f.took >= size ? size : 0, stopped: 0, n, took: f.took, size, cell: at })
  if (f.took >= size) gone(s, f, 'destroyed')
}
export function gone(s, f, why, more) { s.foes = s.foes.filter((q) => q !== f); s.chains = s.chains.filter((c) => c.by !== f.id); left(s, f); say({ t: 'gone', id: fid(f), at: midOf(f), why, ...more }) }
/** A torpedo or a mine, of either side. */
export function sunk(s, p, why = 'destroyed') { s.torps = s.torps.filter((q) => q !== p); say({ t: 'gone', id: `s${p.id}`, at: [p.x, p.y], why }) }
/** A shot that flies along face `way` and lands on her cell [x, y]: what lies in that bay takes it whole; an empty bay, her bow and her stern cost hull. A bay that was hit is shut next turn. */
export function hitHer(s, x, y, way, n, by, { ice = 0 } = {}) {
  const [dx, dy] = D[s.face], t = (x - s.x) * dx + (y - s.y) * dy, rel = (way - s.face + 4) % 4, across = rel % 2 === 1, b = across ? (rel === 1 ? 0 : 3) + bayAt(t) : -1
  const e = { t: 'hit', by, to: 'me', cell: [x, y], bay: b, dmg: 0, stopped: 0, card: null, lost: false, past: ice ? 'ice' : null }, c = across && !ice ? s.bays[b] : null // past: what let it by whatever lies there
  if (rel === 2 && has(s, 'ram')) n *= 2
  if (!c || has(s, 'bunkers')) { e.dmg = n; s.lights -= n }
  if (c) {
    e.card = c.card; e.stopped = n
    if (c.what === 'home') { const p = s.ships.find((q) => q.id === c.ship); e.lost = p.hull <= n; say(e); hurt(s, p, n, by) }
    else { c.hull -= n; e.lost = c.hull <= 0; say(e); if (e.lost) { s.bays[b] = null; if (c.what === 'out') { s.gone.push(c.card); if (CARDS[c.card].great) s.dead.push(c.card) } else if (!c.part) s.pile.push(c.card) } }
  } else say(e)
  if (across && !has(s, 'crew')) { s.shut[b] = 2; say({ t: 'shut', bay: b, why: 'hit' }) }
  if (s.lights <= 0) s.over = 'lost'
}

// ---------------------------------------------------------------- her orders
/** Where a ship of a bay comes to lie, and a torpedo starts from: beside the bay's foremost gun but one. */
export const berth = (s, b) => cell(s, ROWS[b % 3][b % 3 === 1 ? 1 : 0], b < 3 ? -2 : 2)
/** What it costs to play a card of the hand now. */
export const costs = (s, c) => (c.free ? 0 : CARDS[c.id].cost)
const away = (s, f) => { const hers = B.cells(her(s)); let d = 99; for (const [x, y] of cellsOf(f)) for (const [a, b] of hers) d = Math.min(d, Math.abs(a - x) + Math.abs(b - y)); return d }
const flights = (s) => [...s.deck].reverse().concat(s.pile).filter((id) => CARDS[id].fly)
/** Where an order card can go: a foe by its id, 'me', or the way she should swing, `w-1` or `w1`. Orders are not counted here. */
export function marksOf(s, id) {
  const K = CARDS[id], now = plain(id)
  if (K.order === 'foe') return s.foes.filter((f) => FOES[f.kind].go && f.held < K.turns && away(s, f) <= K.within).map(fid)
  if (K.order === 'wheel') return s.helm ? [] : ['w-1', 'w1']
  if (now === 'scramble') return flights(s).length ? ['me'] : []
  if (now === 'aboard') return s.ships.some((p) => CARDS[p.card].fly && !CARDS[p.card].stays) ? ['me'] : []
  if (now === 'again') return !s.again && s.ships.some((p) => p.bay === null) ? ['me'] : []
  if (now === 'rerun') return !s.rerun && s.torps.some((p) => p.mine && p.kind === 'torpedo') ? ['me'] : []
  if (now === 'ahead') return !s.dash && !s.helm ? ['me'] : []
  return []
}
/** Card i of the hand on bay b, or at `at`, one of marksOf. */
export function lay(s, i, b, at) {
  const c = s.hand[i]; if (!c || s.over) return false
  const K = CARDS[c.id], cost = costs(s, c), now = plain(c.id); if (s.orders < cost) return false
  if (K.order ? !marksOf(s, c.id).includes(at) : !(b >= 0 && b < 6 && fits(s, c.id, b))) return false
  s.hand.splice(i, 1); s.orders -= cost; say({ t: 'use', id: c.id })
  if (!K.order) { load(s, c.id, b); return true }
  if (now === 'grapple') { const f = s.foes.find((q) => fid(q) === at); f.held = Math.max(f.held, K.turns); if (K.draws) f.drawn = K.turns; if (f.to) f.to = { ...f.to, x: f.x, y: f.y, face: f.face }; say({ t: 'state', id: at, is: 'held' }) }
  else if (now === 'over') { s.helm = { by: Number(at.slice(1)), in: 1 }; settle(s); say({ t: 'order', is: 'begins', what: 'wheel', by: s.helm.by, in: 1, now: true }) } // they see it, and choose again
  else if (now === 'scramble') for (const id of flights(s).slice(0, K.flights)) { const from = s.deck.includes(id) ? s.deck : s.pile; from.splice(from.lastIndexOf(id), 1); s.hand.push({ uid: `${s.turn}.s${s.next++}`, id, free: K.free ?? 0 }) }
  else if (now === 'aboard') { for (const p of s.ships.filter((q) => CARDS[q.card].fly && !CARDS[q.card].stays)) { s.ships = s.ships.filter((q) => q !== p); if (p.bay !== null) s.bays[p.bay] = null; s.hand.push({ uid: `${s.turn}.s${s.next++}`, id: p.card, free: K.free ?? 0 }); say({ t: 'home', id: `s${p.id}`, bay: p.bay, card: p.card }); say({ t: 'gone', id: `s${p.id}`, at: [p.x, p.y], why: 'home' }) } }
  else if (now === 'again') s.again = 1
  else if (now === 'rerun') s.rerun = 1
  else if (now === 'ahead') { s.dash = K.go; s.stuck = K.wheel ? 0 : 1; settle(s); say({ t: 'order', is: 'begins', what: 'speed', by: K.go - s.speed, in: 1, now: true }) }
  if (now === 'over') s.gone.push(c.id); else s.pile.push(c.id) // once a fight
  return true
}
/** The wheel answers one turn later. Not while she goes full ahead. */
export const canWheel = (s) => !s.helm && !s.stuck && !s.over && s.orders > 0
export function wheel(s, by) { if (!canWheel(s)) return false; s.helm = { by, in: s.delay }; s.orders--; say({ t: 'order', is: 'given', what: 'wheel', by, in: s.helm.in }); return true }
/** The wheel answers this turn, once a fight, for all her orders. They see the Tugs pull, and choose again where to go. */
export const canPull = (s) => has(s, 'bowTugs') && !s.tugged && !s.helm && !s.dash && !s.over && s.orders >= RULES.orders
export function pull(s, by) { if (!canPull(s)) return false; s.helm = { by, in: 1 }; s.tugged = 1; s.orders = 0; settle(s); say({ t: 'order', is: 'begins', what: 'wheel', by, in: 1, tugs: 1, now: true }); return true }
export const canRing = (s, by) => has(s, 'telegraph') && !s.rung && !s.dash && !s.over && s.orders > 0 && s.speed + by >= PARTS.telegraph.slow && s.speed + by <= PARTS.telegraph.fast
/** From this turn on she goes one space more or less. They hear it, and choose again where to go. */
export function ring(s, by) { if (!canRing(s, by)) return false; s.speed += by; s.rung = 1; s.orders--; settle(s); say({ t: 'order', is: 'begins', what: 'speed', by, in: 1, now: true }); return true }

const gunOn = (s, b) => (s.bays[b]?.what === 'gun' ? CARDS[s.bays[b].card] : null)
export const fullSide = (s, q) => [0, 1, 2].every((i) => gunOn(s, q + i))
/** What the gun on bay b brings. 0: there is none. */
export const count = (s, b) => { const K = gunOn(s, b), q = b - (b % 3); return K ? (K.brings + (K.alone && [0, 1, 2].every((i) => q + i === b || !s.bays[q + i]) ? K.alone : 0)) * (fullSide(s, q) ? RULES.full : 1) : 0 }
export const canFire = (s) => !s.fire && !s.over && s.orders > 0 && s.bays.some((c, b) => gunOn(s, b) && !gunOn(s, b).itself)
export function fire(s) { if (!canFire(s)) return false; s.fire = 1; s.orders--; say({ t: 'order', is: 'given', what: 'fire', in: 1 }); return true }

/** One Freighter is left, or a Laden one that is empty, nobody is due, and no hit of it can sink her: it turns away and the fight is won. (A fresh player, 2026-12-23, of the last three turns of two fights: "one lone Freighter, no danger, and I still had to wait for steam and load again". The rule is Full Side's.) many: a fight that began with one is fought to its end. */
const decided = (s) => { const [f] = s.foes; return s.many && s.foes.length === 1 && !s.late.length && (FOES[f.kind].as ?? f.kind) === 'freighter' && sizeOf(f) === 4 && s.lights > FOES[f.kind].hits }

// ---------------------------------------------------------------- END: her ships work, torpedoes run, they fire, they go, she goes and fires, her bays open, they aim
/** weigh: only what the board is worth afterwards, for the players that look ahead: nobody aims, draws or says where they go next. */
export function end(s, weigh = false) {
  if (s.over) return s
  if (s.helm) { s.helm.in--; say({ t: 'order', is: s.helm.in ? 'begins' : 'done', what: 'wheel', by: s.helm.by, in: s.helm.in }) }
  for (let i = 0; i <= s.again; i++) work(s)
  drawn(s); torpedoes(s); tight(s)
  for (const f of s.foes.slice()) if (!s.over && s.foes.includes(f)) shoot(s, f)
  if (s.over) return s
  if (s.foes.length || s.late.length) { theyGo(s); sail(s); if (s.over) return s; if (s.foes.length || s.late.length) bays(s) }
  come(s)
  if (s.leave || decided(s)) { for (const f of s.foes.slice()) gone(s, f, 'left'); s.chains = [] } // what they had laid goes with them (22 December: on a turn that was won the ice still lay there in red)
  const large = s.foes.filter((f) => FOES[f.kind].size >= 4 && (FOES[f.kind].go || f.thrown < FOES[f.kind].throws)), big = large.length // a Depot Ship that has thrown its ice holds nobody here
  s.alone = s.late.length || !(big === 1 || large.every(spent)) ? 0 : big === s.big ? s.alone + 1 : 1
  s.big = big
  s.leave = !s.late.length && s.foes.length && (!big || s.alone > RULES.alone) ? 1 : 0 // nobody big is left: the small ones fire once more and break off (the lead, 2026-12-22: no long tail once a fight is decided)
  if (!s.foes.length && !s.late.length) s.over = 'won'
  s.steam = s.fire === 2 ? 1 : 0; s.fire = 0; s.again = 0; s.rerun = 0; s.dash = 0; s.stuck = 0; s.rung = 0; s.turn++
  for (let b = 0; b < 6; b++) if (s.shut[b]) s.shut[b]--
  if (s.over || weigh) return s
  if (!s.healed && s.foes.some((f) => f.took)) s.healed = s.turn // the first turn on which somebody stands there whole again: it is said once
  const g = grid(s); for (const f of s.foes) { f.had = f.took; f.took = 0; f.slow = 0; aim(s, f, g); f.wait = Math.max(0, f.wait - 1) }
  if (!s.helm) { const f = s.foes.find((q) => FOES[q.kind].chain && !q.held && !q.wait && q.thrown < (FOES[q.kind].throws ?? 99)); if (f) { across(s, f); f.thrown++; f.wait = FOES[f.kind].chain; for (const q of s.foes) if (q !== f && FOES[q.kind].chain) q.wait = Math.max(q.wait, FOES[q.kind].apart ?? 0) } } // never while she is swinging: then no order gets her out in time
  s.orders = RULES.orders
  s.pile.push(...s.hand.map((c) => c.id)); s.hand = []; draw(s, handOf(s)); s.home.forEach((id, i) => s.hand.push({ uid: `${s.turn}.h${i}`, id })); s.home = [] // who has come aboard lies in the hand on top of it
  follow(s); spot(s); settle(s)
  if (s.loose?.every && !s.leave && (s.turn - 1) % s.loose.every === 0) loosen(s)
  return s
}
/** A Grapple that draws: a space nearer to her, as long as there is room. */
function drawn(s) {
  for (const f of s.foes.slice()) if (f.drawn && s.foes.includes(f)) {
    f.drawn--; const now = away(s, f), g = grid(s, f.id), [x, y] = [f.x, f.y], to = D.map(([dx, dy]) => ({ ...f, x: x + dx, y: y + dy })).filter((q) => free(g, q.x, q.y, wideOf(f), 10 + s.foes.indexOf(f)) && away(s, q) < now)[0]
    if (to) { f.x = to.x; f.y = to.y; if (f.to) { f.to.x = f.x; f.to.y = f.y } say({ t: 'shove', id: fid(f), at: midOf(f), by: 'grapple' }); trail(s, f, x, y); trips(s, f) }
  }
}
function torpedoes(s) {
  const all = s.torps.filter((q) => q.kind === 'torpedo'); for (let i = 0; i <= s.rerun; i++) for (const p of all) if (s.torps.includes(p) && !s.over && (!i || p.mine) && !(p.turns && level(s, p))) run(s, p)
}
/** One that can turn, with nobody straight ahead, turns once to the nearest foe that lies level with it and has nothing before it. That takes the rest of its turn: whoever lies there sees it come. */
function level(s, p) {
  const g = grid(s), meets = (face) => { const [dx, dy] = D[face]; for (let i = 1; i <= p.run; i++) { const x = p.x + dx * i, y = p.y + dy * i; if (!IN(x, y)) return 99; const v = g[y * W + x]; if (v) return v >= 10 && v < 40 ? i : 99 } return 99 }
  if (meets(p.face) < 99) return false
  const [far, face] = [1, 3].map((q) => (p.face + q) % 4).map((q) => [meets(q), q]).sort((a, b) => a[0] - b[0])[0]; if (far === 99) return false
  say({ t: 'turn', id: `s${p.id}`, at: [p.x, p.y], face, by: ((face - p.face + 5) % 4) - 1 }); p.face = face; p.turns = 0; return true
}
/** The first thing in the line out of its front, row by row: [what the grid holds there, x, y, how far, the cells up to it]. */
export function lineOf(f, g, far = FOES[f.kind].reach) {
  const z = wideOf(f), [dx, dy] = D[f.face], out = []
  for (let r = 0; r < z; r++) {
    let x = f.x + (dx > 0 ? z - 1 : 0) + (dx ? 0 : r), y = f.y + (dy > 0 ? z - 1 : 0) + (dy ? 0 : r); const cells = []; let v = 0
    for (let i = 1; i <= far && !v; i++) { x += dx; y += dy; if (!IN(x, y)) break; cells.push([x, y]); v = g[y * W + x] }
    out.push({ v, x, y, far: cells.length, cells })
  }
  return out
}
export const inWake = (s, f) => cellsOf(f).some(([x, y]) => s.wake.includes(y * W + x))
/** A chain across her way, told three turns ahead where her bow will be: no card takes it, only the wheel gets her out, or whoever laid it is gone by then. */
function across(s, f) {
  const K = FOES[f.kind], c = clone(s), a = course(c), to = course({ ...c, x: a.x, y: a.y, face: a.face }), [dx, dy] = D[to.face], cells = []
  for (const t of [2, 3]) for (let o = -K.far; o <= K.far; o++) { const x = to.x + t * dx - o * dy, y = to.y + t * dy + o * dx; if (IN(x, y)) cells.push([x, y]) }
  s.chains.push({ by: f.id, kind: f.kind, in: K.told, n: K.lands, cells, mid: [to.x + 3 * dx, to.y + 3 * dy] }); if (!s.strung) s.strung = s.turn
}
/** Loose ice, told two turns before it comes down: `on` districts where she lies by then if she goes straight on, `by` where she lies if the wheel goes over now. No card stops it. So one of the two is paid, and which one can be chosen (the lead, 2026-12-23: a first blow that can be chosen and not prevented). */
function loosen(s) {
  const a = course(s), at = { ...s, x: a.x, y: a.y, face: a.face }, side = [-3, -2, 2, 3]
  for (const [by, n, rows, across] of [[-1, s.loose.on, [s.speed + 2, s.speed + 3], [-1, 0, 1]], [-2, s.loose.by, [-1, 0, 1], side]]) if (n) { const cells = rows.flatMap((t) => across.map((o) => cell(at, t, o))); s.chains.push({ by, kind: 'ice', in: 3, n, cells, mid: cells[1] }) }
}
/** What was told turns ago comes down: on her, and on whatever small ship lies there. */
function tight(s) {
  for (const c of s.chains.slice()) if (!--c.in) {
    s.chains = s.chains.filter((q) => q !== c); const lies = B.nums(her(s)), at = c.cells.find(([x, y]) => lies.includes(y * W + x))
    say({ t: 'shot', id: `f${c.by}`, cells: [], at: at ?? c.mid, falls: `c${c.by}.${s.turn + 1}` })
    for (const p of s.ships.slice()) if (p.bay === null && c.cells.some(([x, y]) => x === p.x && y === p.y)) hurt(s, p, c.n, `f${c.by}`)
    if (!at) continue
    const { n } = c; s.lights -= n; say({ t: 'hit', by: `f${c.by}`, to: 'me', cell: at, bay: -1, dmg: n, stopped: 0, card: null, lost: false, past: 'falls' }); if (s.lights <= 0) { s.over = 'lost'; return }
  }
}
function shoot(s, f) {
  const K = FOES[f.kind]; if (!f.aims) return
  if (K.sends) { // a torpedo out of its front
    const g = grid(s), [dx, dy] = D[f.face], [mx, my] = midOf(f), at = [Math.round(mx + 1.5 * dx + (dx ? 0 : (s.x > mx ? 0.5 : -0.5))), Math.round(my + 1.5 * dy + (dy ? 0 : (s.y > my ? 0.5 : -0.5)))]
    if (IN(...at) && !g[at[1] * W + at[0]]) { const p = { id: s.next++, kind: 'torpedo', x: at[0], y: at[1], face: f.face, n: 3, run: RULES.run }; s.torps.push(p); say({ t: 'new', piece: smallOf(p) }) }
    return
  }
  if (f.kind === 'toll') { // your small ships first
    const p = s.ships.filter((q) => q.bay === null && Math.abs(q.x - f.x) + Math.abs(q.y - f.y) <= 4).sort((a, b) => Math.abs(a.x - f.x) + Math.abs(a.y - f.y) - Math.abs(b.x - f.x) - Math.abs(b.y - f.y))[0]
    if (p) { say({ t: 'shot', id: fid(f), cells: [], at: [p.x, p.y] }); hurt(s, p, 1, fid(f)); return }
  }
  const ice = K.throws && f.thrown++ < K.throws ? K.ice : 0
  let lines = lineOf(f, grid(s)); if (!K.both && lines.length > 1) lines = [lines.sort((a, b) => (b.v > 2 || b.v === 1 ? 100 - b.far : 0) - (a.v > 2 || a.v === 1 ? 100 - a.far : 0))[0]]
  for (const { v, x, y, cells } of lines) {
    say({ t: 'shot', id: fid(f), cells, at: v ? [x, y] : null })
    if (v === 1) hitHer(s, x, y, f.face, ice || K.hits, fid(f), { ice })
    else if (v >= 70) { const p = s.torps[v - 70]; if (p) sunk(s, p) } else if (v >= 40) { const p = s.ships[v - 40]; if (p) hurt(s, p, ice || K.hits, fid(f)) } else if (v >= 10) reach(s, s.foes[v - 10], K.hits, fid(f), [x, y])
    if (s.over) return
  }
}


/** Whoever has come to lie on a mine sets it off. */
export function trips(s, f) {
  for (const p of s.torps.filter((q) => q.kind === 'mine')) if (s.foes.includes(f) && s.torps.includes(p) && cellsOf(f).some(([x, y]) => x === p.x && y === p.y)) {
    const K = CARDS[p.card ?? 'mine']; sunk(s, p, 'spent'); reach(s, f, p.n, 'mine', [p.x, p.y]); if (K.holds && s.foes.includes(f)) { f.held = Math.max(f.held, K.holds); say({ t: 'state', id: fid(f), is: 'held' }) }
  }
}
/** The places foe f can get to in `go` spaces, itself among them: only where a way is free, so ships of hers can box it in. A flight goes over everything. */
function ways(s, f, g, go) {
  const z = wideOf(f), me = 10 + s.foes.indexOf(f), line = [[f.x, f.y, 0]], seen = new Set([f.y * W + f.x]), over = FOES[f.kind].flight, along = f.kind === 'ferry' ? f.face % 2 : -1
  for (const [x, y, k] of line) if (k < go) D.forEach(([dx, dy], d) => { const a = x + dx, b = y + dy, n = b * W + a; if (seen.has(n) || !IN(a, b) || !IN(a + z - 1, b + z - 1) || (along >= 0 && d % 2 !== along) || (!over && !free(g, a, b, z, me))) return; seen.add(n); line.push([a, b, k + 1]) })
  return over ? line.filter(([x, y]) => free(g, x, y, z, me)) : line
}
/** They go where they said when the turn began. Is the place taken by now, or no way there free, then to the nearest place they can get to. */
function theyGo(s) {
  let g = null
  for (const f of s.foes.slice()) {
    const K = FOES[f.kind], to = f.to; f.to = null; if (!to || !s.foes.includes(f)) continue
    if (f.held) { f.held--; f.count = to.count; continue }
    const go = Math.max(0, K.go - (f.slow ?? 0)), hers = s.ships.some((p) => p.on === f.id), dark = course(s, s.helm?.in === 0 ? s.helm.by : 0).swept, [x0, y0] = [f.x, f.y]; if (!hers) g ??= grid(s)
    let best = 999, at = [f.x, f.y]
    for (const [x, y, far] of ways(s, f, hers ? grid(s, f.id) : g, go)) { const d = Math.abs(x - to.x) + Math.abs(y - to.y), v = d + far * 0.01 + (d && dark[y * W + x] ? 20 : 0); if (v < best) { best = v; at = [x, y] } }
    if (at[0] !== f.x || at[1] !== f.y) { [f.x, f.y] = at; g = null; say({ t: 'go', id: fid(f), at: midOf(f) }); trail(s, f, x0, y0); trips(s, f); if (!s.foes.includes(f)) continue }
    if (to.face !== f.face) { const by = ((to.face - f.face + 5) % 4) - 1; f.face = to.face; say({ t: 'turn', id: fid(f), at: midOf(f), face: f.face, by }) }
    f.count = to.count
  }
}
/** Everybody says now where they go at the end of this turn, one after the other. It holds whatever is laid afterwards. */
export function settle(s) { const c = clone(s), g = grid(c), to = course(c); c.foes.forEach((f, i) => { for (const p of c.ships) if (p.on === f.id) g[p.y * W + p.x] = 0; moves(c, f, g, to); s.foes[i].to = { x: f.x, y: f.y, face: f.face, count: f.count } }) }
/** Turns towards her where it stands, when she has come to rest: along that line it fires at the next END. */
function aim(s, f, g = grid(s)) {
  const K = FOES[f.kind], fires = K.every === 1 || f.count === 1, was = f.face
  if (f.kind !== 'ferry') { const c = { ...f, held: 1 }; moves(s, c, g, { ...course(s, 0), ...lying(s) }, 10 + s.foes.indexOf(f)); f.face = c.face }
  if (f.face !== was) say({ t: 'turn', id: fid(f), at: midOf(f), face: f.face, by: ((f.face - was + 5) % 4) - 1 })
  f.aims = fires ? 1 : 0
}
const none = new Uint8Array(W * H)
const laid = new Map(), lying = (s) => {
  const k = (s.y * W + s.x) * 4 + s.face; if (laid.has(k)) return laid.get(k)
  const lies = new Uint8Array(W * H), cells = B.cells(her(s)), of = (i, f) => cells.reduce((m, c) => f(m, c[i]), cells[0][i]); for (const n of B.nums(her(s))) lies[n] = 1
  const at = { x: s.x, y: s.y, face: s.face, swept: none, lies, box: [of(0, Math.min), of(1, Math.min), of(0, Math.max), of(1, Math.max)] }; laid.set(k, at); return at
}

const SEEN = new Uint8Array(W * H), LINE = new Int16Array(W * H)
/** Where foe f goes when she comes to lie at `to`: out of her shadow, and each kind to what it wants. Writes the place into f and into the grid. */
function moves(s, f, g, to, me = 10 + s.foes.indexOf(f)) {
  const K = FOES[f.kind], z = K.wide, go = f.held ? 0 : K.go, [hx, hy] = D[to.face], [x0, y0, x1, y1] = to.box
  let danger = K.tough ? none : to.swept; if (s.torps.length && go) { danger = danger.slice(); for (const p of s.torps) if (p.kind !== 'mine') for (let k = 0; k <= (p.run ?? RULES.run); k++) { const x = p.x + D[p.face][0] * k, y = p.y + D[p.face][1] * k; if (IN(x, y)) danger[y * W + x] = 1 } }
  const n = (q) => { let k = 0; for (let b = q; b < q + 3; b++) if (s.bays[b]) k++; return k }, port = n(0), starboard = n(3)
  SEEN.fill(0); let end = 0, best = -1e9, bx = f.x, by = f.y, bf = f.face
  const push = (x, y, k) => { SEEN[y * W + x] = k + 1; LINE[end++] = y * W + x }; push(f.x, f.y, 0)
  if (f.kind === 'ferry') { for (const way of [1, -1]) for (let k = 1; k <= go; k++) { const x = f.x + D[f.face][0] * k * way, y = f.y + D[f.face][1] * k * way; if (!free(g, x, y, z, me)) break; push(x, y, k) } }
  else for (let q = 0; q < end; q++) { const c = LINE[q], k = SEEN[c]; if (k > go) break; const x = c % W, y = (c - x) / W; for (const [dx, dy] of D) { const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a + z > W || b + z > H || SEEN[b * W + a] || !free(g, a, b, z, me)) continue; push(a, b, k) } }
  const loose = f.kind === 'ferry' && !f.held && Math.abs(D[f.face][0] ? f.y - to.y : f.x - to.x) > ((f.face - to.face) % 2 ? K.reach + 2 : K.along) ? 1 : 0 // its chain cannot bring it to where it hits her: it lays it anew, toward her
  for (let q = 0; q < end; q++) {
    const c = LINE[q], k = SEEN[c] - 1, x = c % W, y = (c - x) / W; let bad = 0; for (let a = 0; a < z; a++) for (let b = 0; b < z; b++) bad += danger[(y + b) * W + x + a]
    const mx = x + (z - 1) / 2, my = y + (z - 1) / 2, t = (mx - to.x) * hx + (my - to.y) * hy, o = -(mx - to.x) * hy + (my - to.y) * hx, far = Math.abs(mx - to.x) + Math.abs(my - to.y)
    let base = -bad * 40 - k * 0.1
    if (f.kind === 'toll') base -= far; else if (f.kind === 'chaser') base -= (Math.abs(t + 4) + Math.abs(o)) * 1.5; else if ((K.as ?? f.kind) === 'freighter') base -= Math.abs(Math.abs(o) - 2.5) * 2 + Math.abs(t); else if (f.kind === 'depot') base += Math.min(9, far) * 0.5
    if (base + 31 <= best) continue
    for (let d = 0; d < 4; d++) {
      if (f.kind === 'ferry' && (d - f.face + 4) % 2 !== loose) continue // it runs on its chain, forward or back
      const [dx, dy] = D[d]; let v = base - d * 0.001, hit = 0, fx = 0, fy = 0
      const row = dx ? y <= y1 && y + z - 1 >= y0 : x <= x1 && x + z - 1 >= x0, gap = d === 0 ? x0 - (x + z - 1) : d === 1 ? y0 - (y + z - 1) : d === 2 ? x - x1 : y - y1
      if (row && gap >= 1 && gap <= K.reach) for (let r = 0; r < z; r++) { const px = x + (dx > 0 ? z - 1 : 0) + (dx ? 0 : r), py = y + (dy > 0 ? z - 1 : 0) + (dy ? 0 : r)
        for (let i = 1; i <= gap; i++) { const e = (py + dy * i) * W + px + dx * i; if (i === gap) { if (to.lies[e]) { hit++; fx = px + dx * i; fy = py + dy * i } break } const w = g[e]; if (w === 2 || (w >= 10 && w !== me && !(w >= 40 && w < 70))) break } }
      const rel = (d - to.face + 4) % 4, side = rel & 1
      if (f.kind === 'toll') { if (hit && side) v += 20 + (s.bays[(rel === 1 ? 0 : 3) + bayAt((fx - to.x) * hx + (fy - to.y) * hy)] ? 10 : 0); else if (hit) v += 12 }
      else if (f.kind === 'chaser') { if (hit) v += rel === 0 ? 30 : 8 }
      else if ((K.as ?? f.kind) === 'freighter') { if (hit && side) v += 20 - (K.tough ? 0 : o < 0 ? port : starboard) * 3 + hit * 4 }
      else if (f.kind === 'ferry') { if (hit) v += 30 - gap; else { const on = (to.x - mx) * dx + (to.y - my) * dy, off = Math.abs((to.x - mx) * dy) + Math.abs((to.y - my) * dx); v -= off + (on < 0 ? 12 : 0) + Math.abs(on) * 0.3 } }
      else if (hit) v += 20 - (side ? 0 : 6)
      if (v > best) { best = v; bx = x; by = y; bf = d }
    }
  }
  if (bx !== f.x || by !== f.y) { for (let a = 0; a < z; a++) for (let b = 0; b < z; b++) g[(f.y + b) * W + f.x + a] = 0; f.x = bx; f.y = by; for (let a = 0; a < z; a++) for (let b = 0; b < z; b++) g[(by + b) * W + bx + a] = me }
  f.face = bf; f.count = (f.count + 1) % K.every
}

/** She goes ahead or swings. Told to fire, every loaded gun goes off at the first thing that comes past, bow bay first. */
function sail(s) {
  const brings = s.bays.map((c, b) => count(s, b)), full = [fullSide(s, 0), fullSide(s, 3)], p = her(s), by = s.helm && s.helm.in === 0 ? s.helm.by : 0, dark = course(s, by).swept
  say({ t: 'brings', n: brings.slice(), full: { port: full[0], starboard: full[1] } }) // once they have fired: what the page says of her bays and of Fire is read here
  const fires = () => { for (const b of [0, 3, 1, 4, 2, 5]) if (brings[b] && gunOn(s, b) && (s.fire || gunOn(s, b).itself) && look(s, b, brings[b], full[b < 3 ? 0 : 1])) brings[b] = 0 }
  fires()
  if (by) { const q = B.turnsBy(p, by), was = B.nums(p); s.face = q.face; s.helm = null; say({ t: 'turn', id: 'me', at: [s.x, s.y], face: s.face, by, pivot: 0 }); under(s, q.nums, dark); wake(s, was); settled(s); fires() }
  else for (let i = 0, go = pace(s); i < go && !s.over; i++) {
    const q = B.goes(p), was = B.nums(p); [s.x, s.y] = p.at = [...q.at]; say({ t: 'go', id: 'me', at: [s.x, s.y] }); under(s, q.nums, dark, true); wake(s, was); along(s); fires()
  }
}
function wake(s, was) { const now = B.nums(her(s)); if (s.ridge.length) s.ridge = s.ridge.filter((n) => !now.includes(n)); for (const n of was) if (!now.includes(n) && !s.wake.includes(n)) s.wake.push(n) }
/** Out from under her, to the nearest place with room. */
function aside(s, f, on) {
  const g = grid(s), z = wideOf(f), me = 10 + s.foes.indexOf(f); let far = 999, at = null
  for (let x = 0; x <= W - z; x++) for (let y = 0; y <= H - z; y++) { const d = Math.abs(x - f.x) + Math.abs(y - f.y); if (d < far && free(g, x, y, z, me) && !cellsOf({ ...f, x, y }).some(([a, b]) => on(a, b))) { far = d; at = [x, y] } }
  if (at) { [f.x, f.y] = at; say({ t: 'shove', id: fid(f), at: midOf(f), by: 'me' }) }
}
/** Whatever lies in the cells she comes over. ahead: who keeps a place beside her goes with her in a moment. */
function under(s, nums, dark, ahead = false) {
  const on = (x, y) => nums.includes(y * W + x)
  for (const p of s.torps.slice()) if (on(p.x, p.y)) { if (p.mine || p.kind === 'mine') { sunk(s, p, 'left'); continue } const n = p.n ?? 3; say({ t: 'hit', by: `s${p.id}`, to: 'me', dmg: n, stopped: 0, cell: [p.x, p.y] }); sunk(s, p, 'spent'); s.lights -= n; if (s.lights <= 0) s.over = 'lost' }
  clear(s, on, dark, ahead)
  for (const f of s.foes.slice()) if (cellsOf(f).some(([x, y]) => on(x, y))) {
    if (FOES[f.kind].tough) { aside(s, f, on); if (has(s, 'ram')) reach(s, f, PARTS.ram.hits, 'ram'); continue }
    const lights = Math.max(0, Math.min(FOES[f.kind].gives ?? 0, s.lightsMax - s.lights)); s.lights += lights
    gone(s, f, 'crushed', { lights })
  }
}
/** The gun of one bay looks out along its rows, near to far. The moment anything of theirs is there it goes off at the first thing. A Long Gun goes on through what it breaks; a full side breaks ridges. */
function look(s, b, n, full) {
  const g = grid(s), o = b < 3 ? -1 : 1, side = b < 3 ? 'port' : 'starboard', way = (s.face + (b < 3 ? 3 : 1)) % 4, ends = new Map(), broken = [], card = s.bays[b].card, K = CARDS[card], far1 = 1 + (K.reach ?? (K.itself ? 1 : RULES.reach)); let met = null; const more = []
  for (let far = 2; far <= far1; far++) for (const t of ROWS[b % 3]) {
    const [x, y] = cell(s, t, o * far); if (!IN(x, y) || ends.has(t)) continue
    const v = g[y * W + x]; if (!v) continue; if (v === 2) { if (full) broken.push(y * W + x); else ends.set(t, far); continue } if (v >= 40 && v < 70) return false // a ship of hers is in the way: the bay waits
    if (v >= 70 && s.torps[v - 70].mine) continue
    const q = v >= 70 ? { p: s.torps[v - 70], at: [x, y] } : { f: s.foes[v - 10], at: [x, y] }
    if (!met) met = q; else if (q.f && q.f !== met.f && K.through && !more.some((r) => r.f === q.f)) more.push(q)
    if (!K.through) ends.set(t, far)
  }
  if (!met) return false
  if (s.fire) s.fire = 2
  s.bays[b] = null; s.pile.push(card)
  if (broken.length) s.ridge = s.ridge.filter((n) => !broken.includes(n))
  for (const t of ROWS[b % 3]) { const cells = []; for (let far = 2; far <= (ends.get(t) ?? far1); far++) { const c = cell(s, t, o * far); if (IN(...c)) cells.push(c) } say({ t: 'gun', id: 'me', side, bay: b, from: cell(s, t, o), face: way, cells, shot: Math.max(1, n), full, card }) }
  for (const q of [met, ...more]) {
    if (q.p) { sunk(s, q.p); continue }
    reach(s, q.f, n, card, q.at); if (!s.foes.includes(q.f)) continue
    if (K.hold) { q.f.held = Math.max(q.f.held, 1); say({ t: 'state', id: fid(q.f), is: 'held' }) }
    break // it stops at what it does not break
  }
  return true
}
/** Where a foe that is still to come will come up: seen from her as she lies when it is told. */
function spotted(s, { t, kind, from: [a, o, r] }) { const n = FOES[kind].wide, [x, y] = cell(s, a, o); return { t, kind, x: Math.max(0, Math.min(W - n, x)), y: Math.max(0, Math.min(H - n, y)), face: (s.face + r) % 4 } }
function spot(s) { s.late = s.late.map((q) => (q.from && q.t - s.turn < RULES.told ? spotted(s, q) : q)) }
/** The window follows her. What is so far behind that it falls out of it is lost, a foe comes along at its rim, and so does a ship of hers. */
function follow(s) {
  const dx = Math.abs(s.x - MIDDLE[0]) > ROOM[0] ? MIDDLE[0] - s.x : 0, dy = Math.abs(s.y - MIDDLE[1]) > ROOM[1] ? MIDDLE[1] - s.y : 0; if (!dx && !dy) return
  const put = (q, n = 1) => ({ ...q, x: Math.max(0, Math.min(W - n, q.x + dx)), y: Math.max(0, Math.min(H - n, q.y + dy)) }), in1 = (q) => IN(q.x + dx, q.y + dy)
  s.ox -= dx; s.oy -= dy; s.x += dx; s.y += dy; s.foes = s.foes.map((f) => put(f, wideOf(f))); s.late = s.late.map((q) => (q.from ? q : put(q, FOES[q.kind].wide)))
  s.torps = s.torps.filter(in1).map((p) => put(p)); s.ships = s.ships.map((p) => ({ ...put(p), left: null })); s.chains = s.chains.map((c) => ({ ...c, mid: [c.mid[0] + dx, c.mid[1] + dy], cells: c.cells.map(([x, y]) => [x + dx, y + dy]).filter(([x, y]) => IN(x, y)) }))
  const goes = (list) => list.map((n) => ({ x: n % W, y: Math.floor(n / W) })).filter(in1).map(({ x, y }) => (y + dy) * W + x + dx)
  s.wake = goes(s.wake); s.ridge = goes(s.ridge); if (s.ridge.length) for (const f of s.foes) for (const [x, y] of cellsOf(f)) s.ridge = s.ridge.filter((n) => n !== y * W + x) // whoever came along at the rim
}
function come(s) { // who is due comes on; when something lies there, as near to it as there is room
  for (const q of s.late.slice()) if (q.t <= s.turn || !s.foes.length) {
    const p = q.from ? spotted(s, q) : q, g = grid(s), z = FOES[q.kind].wide; let x = 0, y = 0, far = 999; for (let a = 0; a <= W - z; a++) for (let b = 0; b <= H - z; b++) { const d = Math.abs(a - p.x) + Math.abs(b - p.y); if (d < far && free(g, a, b, z)) { far = d; x = a; y = b } }
    s.late = s.late.filter((r) => r !== q); const f = foe(s, q.kind, x, y, p.face); f.count = 0; s.foes.push(f); say({ t: 'new', piece: bodyOf(f), due: 1 })
  }
}
