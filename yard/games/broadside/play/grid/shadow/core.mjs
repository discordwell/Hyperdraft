// The fight itself: she says where she will be, and what cannot leave it is crushed. Rules only; the state is plain JSON and follows from its seed.
// How she lies, goes and swings is ../rules/board.mjs: 3 by 7, rigid, about her middle. The board has no edge: W by H is the window that goes with her,
// every x and y in the state is counted in it, and [ox, oy] is where it lies. ./rules.mjs hands out places on the board itself.
// t counts cells ahead of her middle, o cells to her starboard. Bays 0, 1, 2 are port bow, middle, stern; 3, 4, 5 the same to starboard.
// What goes out of her bays is ./ships.mjs, who comes at her ./foes.mjs, the numbers of the cards ./cards.mjs.
import { board, long } from '../rules/board.mjs'
import { CARDS, PARTS, plain } from './cards.mjs'
import { aboard, along, bait, bays, budge, busy, carried, clear, dodge, fits, freed, guarded, hang, hangs, hurt, inTube, laneOf, left, load, lose, mines, onward, raid, rails, rel, restand, rounds, run, scraps, settled, shipIn, shutBy, strikes, sidesOf, stilled, trail, awaits, unbolted, unbolts, work, worksOn } from './ships.mjs'
import { FOES, breakOff, cellsOf, come, fid, foe, midOf, moves, settle, sizeOf, spot, theyAim, theyFire, theyGo, tight, trips, wideOf } from './foes.mjs'
import { callable, judge, match, named, seat, them } from './duel.mjs'
import { rule } from './ends/index.mjs'
import { reaps, snaps, sweepsOut } from './arms.mjs'
import { beds } from './asleep.mjs'
import { boundOf } from './starters.mjs'

export { CARDS, PARTS, plain }
export { FOES, bodyOf, cellsOf, fid, inWake, lineOf, midOf, settle, sizeOf, trips, wideOf } from './foes.mjs' // who comes at her is there

export const W = 44, H = 44 // two great ships that have passed each other and turn lie up to thirty apart
export const MIDDLE = [W / 2, H / 2], ROOM = [5, 4] // so far she goes from the middle of the window before it follows
export const RULES = {
  reach: 4, orders: 3, hand: 5, lights: 12, ahead: 2, full: 1, run: 3, told: 2, mass: 3, // mass: so near the dark mass of act 3 pulls. told: so many turns before it comes a foe is seen coming
  seen: true, // when the wheel answers at once, they choose again where to go: only who cannot leave is caught
  armor: { port: 2, starboard: 2, bow: 4, stern: 0 }, ram: 5, ramCost: 1, strips: 1, lasts: 12, twice: 1, hunts: 16, apart: 26, kept: 28, scrape: 2, // a match: ./duel.mjs. strips: so many plates a bow can lose in one turn. twice: the orders it costs to have one ship work twice
  breaks: 1, // 1: a captain with none of his ships out breaks at the wall at half his hull (duel.mjs, alone). 0: he fights on to the last of it
  long: 8, // a fight that has no end of its own lasts so many turns: then they break off
}
/** her: a great ship. front, back: what one is when the rule of an end has broken it in two (ends/halves.mjs, `bound.half`): the front is her four bays before the wall behind the second one and turns about what was her middle, the back is the last two. */
export const B = board({ kind: 'square', w: W, h: H, shapes: { her: long(3, 3, 1), front: long(3, 1, 1), back: long(1, 1, 1) } })
/** From its stern to its bow, in cells ahead of the one it turns about. */
const LONG = { her: [-3, 3], front: [-1, 3], back: [-1, 1] }, SHAPES = Object.keys(LONG)
export const longOf = (s) => LONG[s.bound?.half ?? 'her']
export const D = B.dirs, IN = (x, y) => x >= 0 && y >= 0 && x < W && y < H
export const ROWS = [[3, 2], [1, 0, -1], [-2, -3]], bayAt = (t) => (t >= 2 ? 0 : t >= -1 ? 1 : 2)

const has = (s, part) => s.parts.includes(part)

// ---------------------------------------------------------------- what is told
let log = null
export const listen = (out) => { const was = log; log = out; return was }
export const say = (e) => { log?.push(voice ? other(e) : e) }
/** What is said in his chair is told from hers (./duel.mjs): he is 'him', what he does carries his: 1. */
let voice = 0
export const chants = () => { voice ^= 1 }
const OTHER = { me: 'him', him: 'me' }, other = ({ his, ...e }) => { for (const k of ['id', 'to', 'by']) if (OTHER[e[k]]) e[k] = OTHER[e[k]]; if (e.piece) e.piece = { ...e.piece, mine: !e.piece.mine }; if (!his) e.his = 1; return e }

// ---------------------------------------------------------------- where things are
export const cell = (s, t, o) => { const [dx, dy] = D[s.face]; return [s.x + t * dx - o * dy, s.y + t * dy + o * dx] }
export const her = (s) => ({ shape: s.bound?.half ?? 'her', at: [s.x, s.y], face: s.face })
/** 0 nobody, 1 she, 2 rubble with nobody in it (small ships can go in), 3 the other great ship, 4 a small foe that is a friend, 5 the mass, 10 + i foe i, 40 + i ship i of hers, 55 + i ship i of his, 70 + i torpedo i. A mine is in nobody's way, and a ship in a bay lies on her.
 *  but: the id of whom ships go with that are not in its way, or 'keep' for all that keep a place beside her, 'him' beside him. */
const goesWith = (p, but, hers) => but !== null && (but === 'keep' ? p.on === (hers ? null : 'him') : but === 'him' ? p.on === (hers ? 'him' : null) : p.on === but)
export function grid(s, but = null) {
  const g = lying(s).lies.slice(); for (const c of s.rubble) if (!g[c]) g[c] = 2
  if (s.mass) for (let x = s.mass[0] - 1; x <= s.mass[0] + 1; x++) for (let y = s.mass[1] - 1; y <= s.mass[1] + 1; y++) if (IN(x, y)) g[y * W + x] = 5
  for (let i = 0; i < s.foes.length; i++) { const f = s.foes[i], n = wideOf(f); for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const c = (f.y + b) * W + f.x + a; if (g[c] !== 1) g[c] = 10 + i } }
  for (let i = 0; i < s.torps.length; i++) { const c = s.torps[i].y * W + s.torps[i].x; if (g[c] !== 1 && s.torps[i].kind !== 'mine') g[c] = 70 + i }
  for (let i = 0; i < s.ships.length; i++) { const p = s.ships[i], c = p.y * W + p.x; if (g[c] !== 1 && !goesWith(p, but, 1)) g[c] = 40 + i }
  if (s.him) {
    for (const f of s.mates) for (const [x, y] of cellsOf(f)) if (!g[y * W + x]) g[y * W + x] = 4
    for (let i = 0; i < s.him.ships.length; i++) { const p = s.him.ships[i], c = p.y * W + p.x; if (g[c] !== 1 && !goesWith(p, but, 0)) g[c] = 55 + i }
    for (const c of lying(s.him).nums) g[c] = 3
  }
  return g
}
export const free = (g, x, y, n, me = -1) => { for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { if (!IN(x + a, y + b)) return false; const c = g[(y + b) * W + x + a]; if (c && c !== me) return false } return true }

/** Rubble: blocks of ice and rock on some cells. What is shot ends at it, whoever lies in it, so nobody aims at a small ship in there; it goes in and out at half its pace and stays where it is. Foes go round it. A great ship breaks it. */
export const inRubble = (s, x, y) => s.rubble.length > 0 && s.rubble.includes(y * W + x)
/** The mass of act 3: three by three about `mass`. Nobody breaks it, nobody goes through it, and every shot ends there. */
export const inMass = (s, x, y) => !!s.mass && Math.abs(x - s.mass[0]) <= 1 && Math.abs(y - s.mass[1]) <= 1
export const fromMass = (s, x, y) => Math.max(0, Math.abs(x - s.mass[0]) - 1) + Math.max(0, Math.abs(y - s.mass[1]) - 1)
/** Every shot and every torpedo ends here. */
export const blocked = (s, x, y) => inRubble(s, x, y) || inMass(s, x, y)
/** The cells of rubble `turns` turns on, as things stand. In act 2 it moves: `drift` is the space it goes at the end of every turn. */
export const rubbleIn = (s, turns) => { if (!s.drift || !turns || !s.rubble.length) return s.rubble; const [dx, dy] = s.drift, out = []; for (const n of s.rubble) { const x = n % W + dx * turns, y = Math.floor(n / W) + dy * turns; if (IN(x, y)) out.push(y * W + x) } return out }
/** A flight that has run dry lies there as a block of it. Which it was is only for the eye: `wrecks` [{ n: its cell, kind, mine }], and it goes and breaks as its block does. */
export const wreck = (s, n, kind) => { s.rubble.push(n); s.wrecks = [...(s.wrecks ?? []), { n, kind, mine: !s.chair }] }
const wrecks = (s, dx = 0, dy = 0) => { if (s.wrecks) s.wrecks = s.wrecks.map((w) => ({ ...w, n: IN(w.n % W + dx, Math.floor(w.n / W) + dy) ? w.n + dy * W + dx : -1 })).filter((w) => s.rubble.includes(w.n)) }
/** These cells of it are gone, and whoever hid in them goes along with its great ship again. */
export function breaks(s, gone) { if (!s.rubble.some(gone)) return; s.rubble = s.rubble.filter((n) => !gone(n)); wrecks(s); uncovered(s) }
export const uncovered = (s) => { for (const list of [s, s.him ?? { ships: [] }]) for (const p of list.ships) if (p.on === 'here' && !inRubble(s, p.x, p.y)) list === s ? restand(s, p) : them(s, () => restand(s, p)) }
/** A swing sweeps bow and stern sideways: rubble in the way hits the bay that comes against it, past armor. nums: the cells swept. Straight on, her bow breaks it and she feels nothing. */
export function scrapes(s, nums, by) {
  const met = new Map(); for (const n of nums) if (s.rubble.includes(n)) { const [t] = rel(s, n % W, Math.floor(n / W)), q = (t >= 0) === by > 0 ? 3 : 0; if (!met.has(q)) met.set(q, q + (Math.abs(t) <= 1 ? 1 : t > 0 ? 0 : 2)) }
  for (const [q, b] of met) hitHer(s, ...cell(s, ROWS[b % 3][0], q ? 1 : -1), (s.face + (q ? 3 : 1)) % 4, RULES.scrape, 'rubble', false, true)
  breaks(s, (n) => nums.includes(n))
}

/** So many spaces she goes this turn. still: 2 in the turn of a ram, 1 in the next, when the ship that rammed goes nowhere. grip: so many turns a Grapple is at her yet, and while it holds (gripped) she goes nowhere, and a swing waits. (A Full Burn took it on at first, and a second ram came before a swing of the other could be done: 23 December, after 9 of 28 rams there was no order that saved her.) */
export const pace = (s) => (s.still === 1 || gripped(s) ? 0 : bound(s, s.slide ? CARDS.side.go : s.dash || s.speed))
/** To which side she goes this turn instead of ahead: -1 port, 1 starboard, 0 she does not. `slide` is that, and twice as much when she takes the other great ship along (Sidestep). A swing goes before it. */
export const beam = (s) => (s.slide ? Math.sign(s.slide) : 0)
/** The way she goes this turn, as a face. */
export const bears = (s) => (s.face + beam(s) + 4) % 4
/** What the rule of an end leaves of so many spaces (ends/index.mjs, `bound`), and whether it lets this great ship swing that way. */
export const bound = (s, go) => Math.min(go, s.bound?.go ?? go)
export const swings = (s, by) => s.bound?.by?.includes(by) ?? true
/** The swing that the rule of an end makes a great ship do which orders none (ends/index.mjs, `drags`). */
export const dragged = (s, his, n) => (s.captain?.end && s.him && rule(s).drags?.(s, his, n)) || 0
/** What still holds this great ship in that turn, and the spaces it goes by itself in the n turns after `turn`. */
export const lasting = (s, turn) => (turn >= s.bound?.until ? null : s.bound ?? null)
export const onwards = (s, turn, n) => { const free = s.bound?.until ? Math.min(n, Math.max(0, turn + n + 1 - s.bound.until)) : 0; return free * s.speed + (n - free) * bound(s, s.speed) }
/** This bay sleeps (ends/coldstart.mjs), or it has slept since the fight began (asleep.mjs). */
export const sleeps = (s, b) => typeof s.shut[b] === 'number' || !!s.bound?.asleep?.[b]
/** So many bays on that side of a great ship have slept since the fight began: an armor each. */
const dozing = (q, side) => { const all = q.bound?.asleep; return all ? (side === 'port' ? all.slice(0, 3) : side === 'starboard' ? all.slice(3) : all).reduce((n, on) => n + on, 0) : 0 }
/** A Grapple holds this great ship now. In the turn in which it closes `grip` is one more than the turns it holds: the ship still makes that turn's way, and what is laid then can reach the Grapple before he rams. (Letter 40 of the lead, 23 December, after a stranger was sunk by something they could not answer: with none of her ships out, 13 of 33 holds that cost 3 or more had an answer. Until then it held at once.) Small ones have `hook` for that turn (hooked), and `held` after it. */
export const gripped = (s) => s.grip > 0 && s.grip <= CARDS.grapple.turns
/** Under the upgraded Full Burn a ram does not stop her (duel.mjs, pushed). stuck: under the plain one it does. */
export const drives = (s) => s.dash > 0 && !s.stuck
const SWEEP = new Map() // the cells of a swing from her middle, by face and way
/** What the mass leaves of her way: [the swing, the spaces ahead, or to the side]. She stops before it, and with no room to swing she does not. p: { x, y, face, slide }. */
export function barred(mass, p, by, go) {
  if (!mass) return [by, go]
  const x = mass[0] - p.x, y = mass[1] - p.y
  if (by) {
    const k = p.face * 2 + (by > 0 ? 1 : 0); if (!SWEEP.has(k)) SWEEP.set(k, B.turnsBy({ shape: 'her', at: MIDDLE, face: p.face }, by).enters.map(([a, b]) => [a - MIDDLE[0], b - MIDDLE[1]]))
    return SWEEP.get(k).some(([a, b]) => Math.abs(x - a) <= 1 && Math.abs(y - b) <= 1) ? [0, 0] : [by, go]
  }
  const [dx, dy] = D[bears(p)], [wide, long] = p.slide ? [4, 2] : [2, 4], t = x * dx + y * dy, o = y * dx - x * dy; if (Math.abs(o) <= wide) for (let i = 1; i <= go; i++) if (Math.abs(t - i) <= long) return [0, i - 1]
  return [0, go]
}
/** Within three spaces of the mass a great ship swings to the side where it lies at once, and not a turn later. */
export function quick(s, by) {
  if (!s.mass) return false
  const [t, o] = rel(s, ...s.mass); return o * by > 0 && Math.max(0, Math.abs(t) - 4) + Math.max(0, Math.abs(o) - 2) <= RULES.mass
}
/** Her black: where she lies after this turn, and every cell she sweeps on the way. Worked out once for every place and kept. */
const kept = new Map()
export function course(s, by = gripped(s) ? 0 : s.helm?.in === 1 ? s.helm.by : dragged(s, !!s.chair, 1), go = pace(s)) {
  if (s.mass) [by, go] = barred(s.mass, s, by, go)
  const way = beam(s), k = ((((s.y * W + s.x) * 16 + s.face * 4 + by + 1) * 8 + go) * 3 + (s.bound?.half ? SHAPES.indexOf(s.bound.half) : 0)) * 3 + way + 1
  if (!kept.has(k)) {
    if (kept.size > 6000) kept.clear()
    const p = her(s), swept = new Uint8Array(W * H)
    for (const n of B.nums(p)) swept[n] = 1
    if (by) { const q = B.turnsBy(p, by); for (const n of q.nums) swept[n] = 1; p.face = q.face }
    else for (let i = 0; i < go; i++) { const q = B.goes(p, way), left = B.nums(p); for (const n of q.nums) swept[n] = 1; p.at = q.at; for (const n of left) if (!B.nums(p).includes(n)) swept[n] = 0 }
    const lies = new Uint8Array(W * H), cells = B.cells(p); for (const n of B.nums(p)) lies[n] = 1
    kept.set(k, { x: p.at[0], y: p.at[1], face: p.face, by, swept, lies, box: [Math.min(...cells.map((c) => c[0])), Math.min(...cells.map((c) => c[1])), Math.max(...cells.map((c) => c[0])), Math.max(...cells.map((c) => c[1]))] })
  }
  return kept.get(k)
}

const each = (list) => list.map((q) => q && { ...q })
const one = (s) => ({ ...s, helm: s.helm && { ...s.helm }, bays: each(s.bays), tube: s.tube && { ...s.tube }, guns: s.guns.slice(), shut: s.shut.slice(), shuts: s.shuts.slice(), hand: s.hand.slice(), deck: s.deck.slice(), pile: s.pile.slice(), gone: s.gone.slice(), dead: s.dead.slice(), ships: each(s.ships), ...(s.took && { took: { ...s.took } }) })
export const clone = (s) => ({ ...one(s), foes: each(s.foes), torps: each(s.torps), late: s.late.slice(), wake: s.wake.slice(), rubble: s.rubble.slice(), chains: each(s.chains), ...(s.him && { him: one(s.him), mates: each(s.mates) }) })
export function rnd(s) { s.seed = (s.seed * 1664525 + 1013904223) >>> 0; return s.seed / 4294967296 }
export const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
export function draw(s, n) { for (let i = 0; i < n; i++) { if (!s.deck.length) { s.deck = shuffle(s, s.pile); s.pile = [] } if (!s.deck.length) return; s.hand.push({ uid: `${s.turn}.${i}`, id: s.deck.pop() }) } }
/** Five cards, and every so many turns, from the first on, what a Mine Rack adds to them: it is no card of the deck (part), and goes to no pile. */
export function fill(s) { draw(s, RULES.hand); if (has(s, 'rack') && (s.turn - 1) % PARTS.rack.every === 0) s.hand.push({ uid: `${s.turn}.p`, id: PARTS.rack.card, part: 1 }) }
/** A new hand for the turn. What was not played is spent, and five are drawn; who came aboard and was not sent out again lies there once more, on top of them. stolen: what a Burglar+ took, for no order until it is laid. */
export function deal(s) { const still = s.hand.filter((c) => c.home); s.pile.push(...s.hand.filter((c) => !c.home && !c.part).map((c) => c.id)); s.hand = []; fill(s); still.forEach((c, i) => s.hand.push({ uid: `${s.turn}.h${i}`, id: c.id, ...(c.stolen && { home: 1, free: 1, stolen: 1 }) })) }
/** What her parts have ready when a fight begins: a torpedo or a gun in a bay, which goes to no pile, for it is no card of the deck, or a ship that is out. */
export function ready(s) {
  for (const part of ['patrol', 'escort']) if (has(s, part)) shipIn(s, PARTS[part].ship, berth(s, worksOn(s, part)))
}

/** sits: which of her parts hangs at each of her six bays, where that is known. foes: [the turn at whose end it comes, 0 for there from the start; kind; ahead of her; to her starboard; face against hers]. ground: ./ground.mjs, places as [ahead of her, to her starboard]. captain.brings: ships of his that are out beside him from the start, by their cards. captain.sent: torpedoes of his that are on their way from the start, [card, ahead of her, to her starboard, which way it flies against her face]. captain.loaded: guns that lie loaded in the bays of the side he shows her; like what a part has ready they are no cards of his deck. */
export function newFight(seed, foes, { deck, lights = RULES.lights, parts = [], sits = null, left = lights, taken = [], ground = {}, captain = null, ship = null }) {
  const s = { seed: (seed * 7919 + 13) >>> 0, turn: 1, delay: 2, ox: 4 - MIDDLE[0], oy: 6 - MIDDLE[1], x: MIDDLE[0], y: 0, face: 0, lights: left, lightsMax: lights, parts, speed: RULES.ahead, dash: 0, slide: 0, rung: 0, orders: RULES.orders, crew: RULES.orders, still: 0, helm: null, bound: boundOf(ship, parts), fire: 0, ...(ship && { ship }), // ship: which of STARTERS she has set out in
    bays: Array(6).fill(null), tube: null, guns: Array(6).fill(null), shut: Array(6).fill(null), shuts: Array(6).fill(null), ships: [], gone: [], dead: [], hand: [], deck: [], pile: [], foes: [], torps: [], late: [], wake: [], rubble: [], drift: null, mass: null, chains: [],
    again: 0, rerun: 0, salvo: 0, wait: 0, thrown: null, seam: 0, kept: {}, call: null, seal: 0, aim: 0, aimed: 0, took: {}, worn: 0, many: foes.length > 1 ? 1 : 0, healed: 0, tugged: 0, grip: 0, next: 1, over: null, him: null,
    ...(sits && { sits, works: Object.fromEntries(sits.flatMap((id, bay) => (id && PARTS[id].bay !== undefined ? [[id, bay]] : []))) }) } // works: ships.mjs, worksOn
  for (let i = 0; i < 5; i++) rnd(s)
  s.y = MIDDLE[1] - 2 + Math.floor(rnd(s) * 4)
  const turned = stand(s, foes, ground)
  if (s.bound?.asleep) deck = beds(s, deck)
  s.deck = shuffle(s, deck.slice()); for (const c of taken) if (s.deck.includes(c)) { s.deck.splice(s.deck.indexOf(c), 1); s.deck.push(c) } fill(s) // what was just taken lies in the first hand; a gun that lies in a bay that sleeps does not (it lay in both, and another card was gone: act 1 by hand, 28 December 2026)
  ready(s)
  for (const [t, o] of captain?.laid ?? []) { const [x, y] = cell(s, t, o * turned[0] + turned[1]); s.torps.push({ id: s.next++, kind: 'mine', card: 'mine', mine: 0, x, y, face: s.face, n: CARDS.mine.hits, run: 0, turns: 0, hull: 1 }) } // his, and they lie there before anybody has moved
  if (captain) { seat(s, turned, captain); follow(s); them(s, () => { ready(s); (captain.brings ?? []).forEach((id, i) => shipIn(s, id, berth(s, [2, 5, 0, 3][i]))); const q = rel(s, s.him.x, s.him.y)[1] < 0 ? 0 : 3; (captain.loaded ?? []).forEach((id, i) => { s.bays[q + i] = { card: id, what: 'gun', hull: 1 } }) }); for (const [id, t, o, f] of captain.sent ?? []) { const at = cell(s, t, o * turned[0] + turned[1]), face = (s.face + (turned[0] < 0 && f % 2 ? 4 - f : f)) % 4; them(s, () => freed(s, id, at, face, null)) } rule(s).begins?.(s) } // the window lies about both from the start: he may begin far off, and only there his ships have a place
  spot(s); const g = grid(s), to = course(s); for (const f of s.foes) { moves(s, f, g, to); f.aims = 0 } // nobody has aimed yet on turn one
  settle(s)
  return s
}
/** The rubble and everybody who is there stay together, the captain too: the seed turns port and starboard about and moves the whole by a space, and nothing else. Gives which way about, and by how much. */
function stand(s, foes, { rubble = [], drift = null, mass = null }) {
  const m = rnd(s) < 0.5 ? -1 : 1, a = Math.floor(rnd(s) * 3) - 1
  s.rubble = rubble.map(([t, o]) => cell(s, t, o * m + a)).filter(([x, y]) => IN(x, y)).map(([x, y]) => y * W + x)
  if (drift) { const [dx, dy] = D[s.face], [t, o] = drift; s.drift = [t * dx - o * m * dy, t * dy + o * m * dx] }
  if (mass) s.mass = cell(s, mass[0], mass[1] * m + a)
  for (const [t, kind, x, y, face = 2, shell = 0] of foes) { const o = (m < 0 ? -y - (FOES[kind].wide - 1) : y) + a, f = m < 0 && face % 2 ? 4 - face : face; if (t) s.late.push({ t, kind, shell, from: [x, o, f] }); else s.foes.push(foe(s, kind, s.x + x, s.y + o, f, shell)) }
  return [m, a]
}

export const smallOf = (p) => ({ id: `s${p.id}`, kind: p.kind, n: p.id, at: [p.x, p.y], face: p.face, facing: [...D[p.face]], cells: [[p.x, p.y]], hull: p.hull ?? 1, hullMax: p.hull ?? 1, mine: !!p.mine, big: 1.4, ...(p.card && { card: p.card }) })

// ---------------------------------------------------------------- hits
/** With a Range Finder: so much more this hit of hers on that one brings, by how many have reached it this turn already. */
const spotted = (s, id, by) => { if (!has(s, 'spotter') || by === 'rubble' || /^f/.test(by ?? '') && !CARDS[by]) return 0; const k = `n ${id}`, n = s.took[k] = (s.took[k] ?? 0) + 1; return n >= PARTS.spotter.from ? PARTS.spotter.more : 0 }
/** With a Second Watch: the orders she has not given in the turn that ends, for one turn more. Those that lay there from the turn before are given first, and what is left of them is gone; so no more than her own go over. (Without an end up to eight lay there, more than a hand can use, and 8 of the 9 runs that had it were won: a saving that costs nothing. 28 December 2026.) */
export const spared = (s) => (has(s, 'watch') ? Math.min(s.orders, s.crew) : 0)
/** What reaches a foe in one turn is added up. Its size breaks it; less has done nothing when the turn is over. */
export function reach(s, f, n, by, at = midOf(f)) {
  if (n <= 0 || !s.foes.includes(f)) return; n += spotted(s, fid(f), by)
  if (f.hull !== undefined) { const had = f.hull, dmg = Math.max(0, Math.min(n, had, PARTS.bulkheads.most - f.took)); f.hull -= dmg; f.took += dmg; say({ t: 'hit', by, to: fid(f), dmg, stopped: n - dmg, n, cell: at }); if (!f.hull) gone(s, f, 'destroyed'); return } // half of a great ship: what it has lost stays lost, and it has Bulkheads
  f.took += n; const size = sizeOf(f), took = f.took + (f.kept?.n ?? 0)
  say({ t: 'hit', by, to: fid(f), dmg: took >= size ? size : 0, stopped: 0, n, took, size, cell: at })
  if (took >= size) gone(s, f, 'destroyed')
}
export function gone(s, f, why, more) { s.foes = s.foes.filter((q) => q !== f); s.chains = s.chains.filter((c) => c.by !== f.id); left(s, f); say({ t: 'gone', id: fid(f), at: midOf(f), why, ...more }) }
/** A torpedo or a mine, of either side. */
export function sunk(s, p, why = 'destroyed') { s.torps = s.torps.filter((q) => q !== p); say({ t: 'gone', id: `s${p.id}`, at: [p.x, p.y], why }) }
/** A shot that meets a torpedo: most are gone with the first. */
export function struck(s, p, by) { p.hull = (p.hull ?? 1) - 1; if (p.hull <= 0) sunk(s, p); else say({ t: 'hit', by, to: `s${p.id}`, dmg: 1, stopped: 0, cell: [p.x, p.y] }) }
const SIDES = ['stern', 'port', 'bow', 'starboard']
/** No Time to Weld. What still counts of the turns before: { n, used, lasts }. n: so many hits, all told; used: so much of the armor there is gone; lasts: it goes on for as long as something hits there again in every turn. On a small foe `kept`, on a great ship `kept[side]`. */
const keptAt = (q, side) => q.kept[side] ?? { n: 0, used: 0 }
/** What a turn's hits are when it is over: nothing, for whatever did not break is whole again. But they stay for one more turn when whoever hit has ordered it (seam: 1), and on and on with the + (2). used: what they took of the armor. */
const stays = (kept, n, seam, used = 0) => (n && (seam || kept?.lasts) ? { n: n + (kept?.n ?? 0), used: used + (kept?.used ?? 0), lasts: kept?.lasts || seam > 1 } : null)
/** So it is with whoever the one in this chair has hit. A half of a great ship keeps its losses anyway. Shutters are gone with the turn, so what they stopped has used up nothing, and a plate that a bow has lost for good is not counted twice. */
export function keeps(s) {
  for (const f of s.foes) f.kept = f.hull === undefined ? stays(f.kept, f.took, s.seam) : null
  const h = s.him; if (h) h.kept = Object.fromEntries(SIDES.map((side) => { const n = h.took[side] ?? 0; return [side, stays(h.kept[side], n, s.seam, Math.max(0, n - sealing(h)) - (side === 'bow' ? h.took.plates ?? 0 : 0))] }).filter(([, kept]) => kept))
}
/** The orders that hold for one turn are over. */
export function lapses(s) { s.aimed = s.aim; s.aim = 0; s.seam = 0; s.seal = 0; s.took = {}; s.fire = 0; s.again = 0; s.rerun = 0; s.salvo = 0; s.dash = 0; s.slide = 0; s.stuck = 0; s.rung = 0 }
/** Wait for It, laid by the one in this chair. wait: 1, or 2 with the +, theirs do nothing this turn; -1, theirs do everything twice, and hers too after the +. A new turn begins, and the orders of the last one have lapsed. */
export function dawns(s) {
  const { wait } = s; s.wait = wait > 0 ? -1 : 0; if (wait <= 0) return
  for (const q of [...(s.him ? [s.him] : []), ...(wait > 1 ? [s] : [])]) { q.again = 1; q.rerun = 1; q.salvo = 1 } // salvo: every gun of hers brings twice as much
}
/** The plates on a side of a great ship, whichever of the two it is, in a match. A bow loses them for good (worn).
 *  The owner, 2026-12-23: "successive damage to the front should strip armor." */
export const platesOf = (q, side) => Math.max(0, RULES.armor[side] - (side === 'bow' ? q.worn ?? 0 : 0)) + (has(q, 'plates') && (side === 'port' || side === 'starboard') ? PARTS.plates.armor : 0) + dozing(q, side)
const sealing = (s) => (s.seal ? CARDS.seal.armor : 0)
/** What stands on a side of a great ship before anything is sealed: its plates, what an end gives it, and less what is used up already. */
export const barelyAt = (q, side) => Math.max(0, platesOf(q, side) + (q.bound?.armor ?? 0) - keptAt(q, side).used)
/** What stands on a side of her: in a match always something, and more while her bays are sealed. */
export const armorAt = (s, side) => (s.him ? barelyAt(s, side) : (has(s, 'plates') && (side === 'port' || side === 'starboard') ? PARTS.plates.armor : 0) + dozing(s, side)) + sealing(s)
/** Every loss of hull goes through here: a shot, a torpedo, a mine, a ram. With Bulkheads a turn takes no more than so much. Says what it took. */
export function loses(s, n) { if (has(s, 'bulkheads')) { const had = s.took.hull ?? 0; n = Math.max(0, Math.min(n, PARTS.bulkheads.most - had)); s.took.hull = had + n } if (s.bound?.floor) n = Math.max(0, Math.min(n, s.lights - s.bound.floor)); s.lights -= n; return n }
/** Does this blow cost her bow a plate? before: what had reached it this turn. A sealed ship's shutters lie over the plates: what they stop leaves those whole. The plate is off from the next turn on (./duel.mjs), so what comes in one turn meets the same armor in whatever order it comes. */
function strips(s, before, n) { const over = sealing(s) + dozing(s, 'bow') /* so do the bays that sleep */, plates = platesOf(s, 'bow') - dozing(s, 'bow'), off = s.took.plates ?? 0; if (off >= Math.min(RULES.strips, plates) || before >= over + plates || before + n <= over) return null; s.took.plates = off + 1; return plates - off - 1 }
/** The bay that takes what flies along face `way` onto her cell [x, y]; -1 at her bow and her stern. */
export function bayHit(s, x, y, way) { const [dx, dy] = D[s.face], rel = (way - s.face + 4) % 4; return rel % 2 ? (rel === 1 ? 0 : 3) + bayAt((x - s.x) * dx + (y - s.y) * dy) : -1 }
/** A shot that flies along face `way` and lands on her cell [x, y]: what lies in that bay takes it whole; an empty bay, her bow and her stern cost hull. A bay that was hit is shut next turn. */
export function hitHer(s, x, y, way, n, by, through = false, pierce = false) { // pierce: armor does not stop it
  if (guarded(s, null, n, by)) return; if (s.him) n += spotted(s.him, 'him', by)
  const rel = (way - s.face + 4) % 4, b = bayHit(s, x, y, way), across = b >= 0
  const e = { t: 'hit', by, to: 'me', cell: [x, y], bay: b, dmg: 0, stopped: 0, card: null, lost: false }, c = across ? s.bays[b] : null
  if (s.him || s.seal || has(s, 'plates') || s.bound?.asleep) { // armor: what reaches a side in a turn is added up, and the first of it does nothing
    const side = e.side = SIDES[rel], before = s.took[side] ?? 0, stood = pierce ? 0 : Math.max(0, armorAt(s, side) - before), left = s.him && side === 'bow' ? strips(s, before, n) : null; if (left !== null) e.plate = left /* one is off, so many are left */; s.took[side] = before + n; e.n = n; e.armor = Math.min(n, stood); n -= e.armor; if (s.him && by?.[0] !== 'f' && by !== 'rubble') e.his = 1
    if (n <= 0) { say(e); reached(s, side); return }
  }
  e.dmg = loses(s, !c || has(s, 'bunkers') ? n : through ? Math.max(0, n - c.hull) : 0) // through: what is left of it goes on into her
  if (c) {
    e.card = c.card; e.stopped = n
    if (!has(s, 'crew')) c.hull -= n; e.lost = c.hull <= 0; say(e); if (e.lost) { s.bays[b] = null; if (c.what === 'out') { s.gone.push(c.card); if (CARDS[c.card].great) s.dead.push(c.card) } else if (!c.part) s.pile.push(c.card) }
  } else say(e)
  if (across && !has(s, 'crew') && s.shuts[b] !== 'taken') { s.shuts[b] = 'hit'; say({ t: 'shut', bay: b, why: 'hit' }) }
  if (e.side) reached(s, e.side)
  if (s.lights <= 0 && !s.him) s.over = 'lost'
}
/** The rule of an end hears what has reached a side of him this turn, in all. */
export const reached = (s, side, n = s.took[side] + keptAt(s, side).n) => { snaps(s, side, n); if (s.chair && rule(s).struck) them(s, () => rule(s).struck(s, side, n)) }

// ---------------------------------------------------------------- her orders
/** Where a ship of a bay comes to lie, and a torpedo starts from: beside the bay's foremost gun but one. far: a mine lies so many spaces out. */
export const berth = (s, b, far = 1) => cell(s, ROWS[b % 3][b % 3 === 1 ? 1 : 0], (b < 3 ? -1 : 1) * (1 + far))
/** What it costs to play a card of the hand now. */
export const costs = (s, c) => (c.free ? 0 : CARDS[c.id].cost)
const away = (s, f) => { const hers = B.cells(her(s)); let d = 99; for (const [x, y] of FOES[f.kind] ? cellsOf(f) : [[f.x, f.y]]) for (const [a, b] of hers) d = Math.min(d, Math.abs(a - x) + Math.abs(b - y)); return d }
/** So many spaces from hull to hull, she and the other great ship. */
const between = (s) => { const [ax, ay] = [s.him.x - s.x, s.him.y - s.y]; if (Math.max(Math.abs(ax), Math.abs(ay)) > 12) return 99; const his = B.cells(her(s.him)); let d = 99; for (const [x, y] of B.cells(her(s))) for (const [a, b] of his) d = Math.min(d, Math.abs(a - x) + Math.abs(b - y)); return d }
/** The flights that can be called out of the deck, and then those among the spent: the heaviest first, and never by the order they lie in, for nobody knows that. (23 December: a captain counted on Fighters and Bombers came.) */
const flights = (s) => [s.deck, s.pile].flatMap((l) => l.filter((id) => CARDS[id].fly).sort((a, b) => CARDS[b].cost - CARDS[a].cost || (a < b ? -1 : 1)))
/** Where an order card can go: a foe by its id, 'me', the way she should swing, `w-1` or `w1`, the side to which she should go, `go-1` or `go1`, the side of her out of which things fly, `off` and that side against her face: 0 ahead, 1 starboard, 2 astern, 3 port, and `off` alone for every side, or the way she says he swings, `call-1` or `call1`, or a loaded gun, `gun` and its bay, or all of a side, `guns0` to port and `guns3`. Orders are not counted here. */
export function marksOf(s, id) {
  const K = CARDS[id], now = plain(id)
  if (K.order === 'foe') return [...(s.him && !s.him.grip && between(s) <= K.within && hangs(s) ? ['him'] : []), ...s.foes.filter((f) => FOES[f.kind].go && f.held < K.turns && !f.hook && away(s, f) <= K.within).map(fid), ...(s.him?.ships ?? []).filter((q) => (q.held ?? 0) < K.turns && !q.hook && !inRubble(s, q.x, q.y) && away(s, q) <= K.within).map((q) => `s${q.id}`)]
  if (K.order === 'lanes') { const ways = s.hand.length > 1 ? sidesOf({ way: null }).filter((way) => laneOf(s, way)) : []; return K.every ? (ways.length ? ['off'] : []) : ways.map((way) => `off${way}`) }
  if (K.order === 'beside') return s.slide || s.dash || dragged(s, !!s.chair, 1) || s.still === 1 || gripped(s) ? [] : [-1, 1].map((slide) => ({ ...s, slide })).filter((q) => barred(s.mass, q, 0, pace(q))[1]).map((q) => q.slide).map((by) => `go${by}`)
  if (K.order === 'wheel') return s.helm || s.slide ? [] : ['w-1', 'w1'].filter((w) => swings(s, Number(w.slice(1))))
  if (K.order === 'way') return callable(s, K.more).map((by) => `call${by}`)
  if (K.order === 'gun') { const all = [0, 1, 2, 3, 4, 5].filter((b) => unbolted(s, b)); return K.side ? [0, 3].filter((q) => all.some((b) => b >= q && b < q + 3)).map((q) => `guns${q}`) : all.map((b) => `gun${b}`) }
  if (now === 'scramble') return flights(s).length ? ['me'] : []
  if (now === 'aboard') return s.ships.some((p) => CARDS[p.card].fly && !CARDS[p.card].stays) ? ['me'] : []
  if (now === 'again') return !s.again && s.ships.length ? ['me'] : []
  if (now === 'hitrun') return s.ships.some((p) => strikes(s, p)) ? ['me'] : []
  if (now === 'rerun') return !s.rerun && s.torps.some((p) => p.mine && p.kind === 'torpedo') ? ['me'] : []
  if (now === 'seal') return !s.seal ? ['me'] : []
  if (now === 'wait') return !(s.wait > 0) && (s.foes.length || s.torps.some((p) => !p.mine && p.kind === 'torpedo') || s.him && (s.him.ships.some((p) => p.card !== 'claw') || s.him.bays.some((c) => c?.what === 'gun'))) ? ['me'] : []
  if (now === 'scuttle') return !s.took.blast && s.ships.some((p) => CARDS[p.card].hits && strikes(s, p)) ? ['me'] : []
  if (now === 'seam') return s.seam < K.open ? ['me'] : []
  if (now === 'roll') return sided(s) || K.reloads && s.guns.some(Boolean) ? ['me'] : []
  if (now === 'hold') return !s.aim && !s.fire ? ['me'] : []
  if (now === 'ahead') return !s.dash && !s.slide && (!s.helm || s.helm.card || s.helm.in > 1) && s.still !== 1 && !gripped(s) ? ['me'] : [] // with Swing Now in either order, and with a swing for next turn (the lead, 2026-12-23)
  return []
}
const ACROSS = [3, 4, 5, 0, 1, 2]
/** Do her two sides hold something different? A bay that somebody holds shut counts, and the one the Launch Rail works on; no other part does anything where it hangs. */
const sided = (s) => worksOn(s, 'catapult') >= 0 || [0, 1, 2].some((b) => shutBy(s, b) !== shutBy(s, b + 3) || ['bays', 'guns', 'shuts'].some((k) => JSON.stringify(s[k][b]) !== JSON.stringify(s[k][b + 3])))
/** She rolls: each bay comes to lie across from where it was, with what lies in it, what keeps it shut and the part that hangs there. Whoever of theirs lies along her stays where it is and has the bay that comes there, and a Pod begins anew. */
function rolls(s, K) {
  const over = (list) => ACROSS.map((b) => list[b])
  if (!s.chair) { s.works = Object.fromEntries(s.parts.flatMap((id) => (PARTS[id].bay === undefined ? [] : [[id, ACROSS[worksOn(s, id)]]]))); s.sits = over(s.sits ?? ACROSS.map((_, b) => s.parts[b] ?? null)) } // his are where the table has them
  for (const k of ['bays', 'guns', 'shut', 'shuts']) s[k] = over(s[k])
  if (K.reloads) s.guns.forEach((id, b) => { if (id) { s.bays[b] = { card: id, what: 'gun', hull: 1 }; s.guns[b] = null } })
  them(s, () => { for (const p of s.ships) if (String(p.boards).startsWith('him')) p.boarded = 0 })
  say({ t: 'roll', id: 'me' })
}
/** Card i of the hand on bay b, or at `at`, one of marksOf. far: how many spaces out from the bay a mine is to lie. */
export function lay(s, i, b, at, far = 1) {
  const c = s.hand[i]; if (!c || s.over) return false
  const K = CARDS[c.id], cost = costs(s, c), now = plain(c.id); if (s.orders < cost || (far !== 1 && !(far > 1 && far <= K.far))) return false
  if (K.order ? !marksOf(s, c.id).includes(at) : at === 'bow' ? !inTube(s, c.id) : !(b >= 0 && b < 6 && fits(s, c.id, b))) return false
  s.hand.splice(i, 1); s.orders -= cost; say({ t: 'use', id: c.id })
  if (at === 'bow') { s.tube = { card: c.id, what: K.tube ? 'ball' : 'torpedo', hull: 1 }; if (K.tube) s.gone.push(c.id) /* it hangs there to the end of the fight */; return true }
  if (!K.order) { load(s, c.id, b, c.part, far); return true }
  if (now === 'grapple' && at === 'him') { s.him.grip = K.turns + 1; hang(s, K); say({ t: 'state', id: 'him', is: 'held' }) }
  else if (now === 'grapple' && at[0] === 's') { const q = s.him.ships.find((p) => `s${p.id}` === at); q.hook = { turns: K.turns, draws: K.draws }; say({ t: 'state', id: at, is: 'held' }) }
  else if (now === 'grapple') { const f = s.foes.find((q) => fid(q) === at); f.hook = { turns: K.turns, draws: K.draws }; say({ t: 'state', id: at, is: 'held' }) }
  else if (now === 'over') { s.helm = { by: Number(at.slice(1)), in: 1, card: 1 }; settle(s); say({ t: 'order', is: 'begins', what: 'wheel', by: s.helm.by, in: 1, now: true }) } // they see it, and choose again
  else if (now === 'scramble') for (const id of flights(s).slice(0, K.flights)) { const from = s.deck.includes(id) ? s.deck : s.pile; from.splice(from.lastIndexOf(id), 1); s.hand.push({ uid: `${s.turn}.s${s.next++}`, id, free: K.free ?? 0 }) }
  else if (now === 'aboard') for (const p of s.ships.filter((q) => CARDS[q.card].fly && !CARDS[q.card].stays)) aboard(s, p, null, K.free ?? 0)
  else if (now === 'again') { s.again = 1; for (const p of s.ships) if (p.twice) { p.twice = 0; s.orders += RULES.twice } } // now all of them do, and none rests: the single orders come back
  else if (now === 'call') s.call = { by: Number(at.slice(4)), more: K.more ?? 0 }
  else if (now === 'hitrun') {
    const theirs = () => [...s.foes.map(fid), ...(s.him?.ships ?? []).filter((q) => q.card !== 'claw').map((q) => `s${q.id}`)], had = theirs()
    raid(s); if (s.him) judge(s); else if (!s.foes.length && !s.late.length) s.over = 'won'
    if (K.gives) { const left = theirs(); s.orders += had.filter((id) => !left.includes(id)).length }
  }
  else if (now === 'rerun') s.rerun = 1
  else if (now === 'scuttle') s.took.blast = 1
  else if (now === 'seam') s.seam = K.open
  else if (now === 'wait') { s.wait = K.both ? 2 : 1; settle(s) } // whoever of theirs was about to go stays
  else if (now === 'loose') { const b = Number(at.at(-1)); unbolts(s, K.side ? [b, b + 1, b + 2] : [b]) }
  else if (now === 'jettison') { s.thrown = { way: K.every ? null : Number(at.slice(3)), n: s.hand.length }; s.pile.push(...s.hand.filter((q) => !q.part).map((q) => q.id)); s.hand = [] }
  else if (now === 'seal') s.seal = K.opens ? 2 : 1 // 2: her bays open all the same
  else if (now === 'roll') rolls(s, K)
  else if (now === 'hold') s.aim = K.stays ? 2 : 1 // 2: what fires next turn stays loaded
  else if (now === 'ahead') { s.dash = K.go; s.stuck = K.pushes ? 0 : 1; settle(s); say({ t: 'order', is: 'begins', what: 'speed', by: K.go - s.speed, in: 1, now: true }) }
  else if (now === 'side') { if (s.helm?.in === 1) s.helm.in = 2 /* her swing waits a turn, as under a Grapple: by hand she stood before his bow with this card in the hand and it was grey for her own swing, and so it was in one hand of eight (2026-12-24) */; s.slide = Number(at.slice(2)) * (K.pushes ? 2 : 1); say({ t: 'order', is: 'begins', what: 'side', by: beam(s), in: 1, now: true }) } // nobody chooses again: whoever lies there lies there
  if (now === 'over' || now === 'wait') s.gone.push(c.id); else s.pile.push(c.id) // once a fight
  return true
}
/** The wheel answers one turn later, near the mass at once. Not while she goes full ahead. */
export const canWheel = (s, by) => !s.helm && !s.over && s.orders > 0 && swings(s, by) && !(s.slide && quick(s, by))
export function wheel(s, by) { if (!canWheel(s, by)) return false; if (quick(s, by)) { s.helm = { by, in: 1 }; s.orders--; settle(s); say({ t: 'order', is: 'begins', what: 'wheel', by, in: 1, now: true }); named(s, by); return true } s.helm = { by, in: s.delay }; s.orders--; if (!voice) say({ t: 'order', is: 'given', what: 'wheel', by, in: s.helm.in }); return true } // his is sealed
/** The wheel answers this turn, once a fight. They see the Tugs pull, and choose again where to go. */
export const canPull = (s, by) => swings(s, by) && !gripped(s) && has(s, 'bowTugs') && !s.tugged && !s.helm && !s.dash && !s.slide && !s.over && s.orders >= PARTS.bowTugs.cost
export function pull(s, by) { if (!canPull(s, by)) return false; s.helm = { by, in: 1 }; s.tugged = 1; s.orders -= PARTS.bowTugs.cost; settle(s); say({ t: 'order', is: 'begins', what: 'wheel', by, in: 1, tugs: 1, now: true }); named(s, by); return true }
/** Whether that ship can go a space more or less: with a Throttle, or because it is built so (starters.mjs). */
export const throttles = (h) => h.parts.includes('telegraph') || !!h.bound?.rings
export const canRing = (s, by) => throttles(s) && !s.rung && !s.over && s.speed + by >= PARTS.telegraph.slow && s.speed + by <= PARTS.telegraph.fast
/** From this turn on she goes one space more or less. They hear it, and choose again where to go. */
export function ring(s, by) { if (!canRing(s, by)) return false; s.speed += by; s.rung = 1; settle(s); say({ t: 'order', is: 'begins', what: 'speed', by, in: 1, now: true }); return true }

const gunOn = (s, b) => (s.bays[b]?.what === 'gun' && !sleeps(s, b) ? CARDS[s.bays[b].card] : null)
export const fullSide = (s, q) => [0, 1, 2].every((i) => gunOn(s, q + i))
/** What the gun on bay b brings. 0: there is none. */
export const count = (s, b) => { const K = gunOn(s, b), q = b - (b % 3); return (K ? K.brings + (K.alone && [0, 1, 2].every((i) => q + i === b || !s.bays[q + i]) ? K.alone : 0) + (fullSide(s, q) ? RULES.full : 0) + (s.aimed ? CARDS.hold.adds : 0) : 0) * (s.salvo ? 2 : 1) }
export const canFire = (s) => !s.fire && !s.aim && !s.over && s.orders > 0 && (s.bays.some((c, b) => gunOn(s, b) && !gunOn(s, b).itself) || s.ships.some((p) => awaits(s, p)))
/** A gun that has fired stays in its bay, empty (`guns`). One order loads it again, unless that bay is shut. (The lead, 2026-12-23: when the fleet was out there was nothing left to order.) */
export const canLoad = (s, b) => (out1(s, b) ? !out1(s, b).load : !!s.guns[b] && !s.bays[b] && !s.shut[b] && !sleeps(s, b)) && !s.over && s.orders > 0
/** The gun that is out as a ship by this id (Loose Cannon). b: that id, or a bay. */
const out1 = (s, b) => (typeof b === 'string' ? s.ships.find((p) => `s${p.id}` === b && p.gun) : undefined)
export function reload(s, b) { if (!canLoad(s, b)) return false; s.orders--; const p = out1(s, b); if (p) { p.load = 1; say({ t: 'load', id: b, card: p.gun }); return true } s.bays[b] = { card: s.guns[b], what: 'gun', hull: 1 }; s.guns[b] = null; say({ t: 'load', id: 'me', bay: b, card: s.bays[b].card }); return true }
/** One ship that is out works twice this turn and rests the next: what it does comes together, past armor and past a size, and is not more. Not where they all do (Again), and only for whom there is something to do. (The lead, 2026-12-23: something that is there in every turn, and grows with what she has out.) */
export const canTwice = (s, p) => !!p && !p.twice && !p.rests && !s.again && !s.over && s.orders >= RULES.twice && busy(s, p) && !CARDS[p.card].robs /* it is home after the first time */
export function twice(s, id) { const p = s.ships.find((q) => `s${q.id}` === id); if (!canTwice(s, p)) return false; p.twice = 1; s.orders -= RULES.twice; say({ t: 'state', id, is: 'twice' }); return true }
export function fire(s) { if (!canFire(s)) return false; s.fire = 1; s.orders--; say({ t: 'order', is: 'given', what: 'fire', in: 1 }); return true }

// ---------------------------------------------------------------- END: her ships work, torpedoes run, they fire, they go, she goes and fires, her bays open, they aim
/** weigh: only what the board is worth afterwards, for the players that look ahead: nobody aims, draws or says where they go next. */
export function end(s, weigh = false) {
  if (s.over) return s
  if (s.chair) { them(s, () => end(s, weigh)); return s }
  if (s.him) return match(s, weigh)
  if (s.helm) { s.helm.in--; say({ t: 'order', is: s.helm.in ? 'begins' : 'done', what: 'wheel', by: s.helm.by, in: s.helm.in }) }
  for (let i = 0; i <= rounds(s); i++) work(s, i)
  rails(s); drawn(s); scraps(s); torpedoes(s); mines(s); tight(s)
  theyFire(s)
  if (s.over) return s
  if (s.foes.length || s.late.length) { theyGo(s); sail(s); sweep(s); if (s.over) return s; if (s.foes.length || s.late.length) { moved(s); bays(s) } }
  come(s)
  breakOff(s)
  if (!s.foes.length && !s.late.length) s.over = 'won'
  keeps(s); lapses(s); dawns(s); s.turn++
  s.shut = s.shuts; s.shuts = Array(6).fill(null) // shut: why a bay does not open this turn. shuts: why not next turn
  if (s.over || weigh) return s
  if (!s.healed && s.foes.some((f) => f.took && !f.kept)) s.healed = s.turn // the first turn on which somebody stands there whole again: it is said once
  theyAim(s)
  s.orders = s.crew + spared(s)
  deal(s)
  follow(s); spot(s); settle(s); onward(s)
  return s
}
/** A Grapple that draws: a space nearer to her, as long as there is room. */
export function drawn(s) {
  if (s.him?.wait > 0) return
  if (s.him && gripped(s.him) && s.ships.some((p) => p.draws)) { const dx = s.x - s.him.x, dy = s.y - s.him.y, now = between(s), x = [Math.sign(dx), 0], y = [0, Math.sign(dy)], way = (Math.abs(dx) > Math.abs(dy) ? [x, y] : [y, x]).find(([a, b]) => { if (!a && !b) return false; s.him.x += a; s.him.y += b; const d = between(s); s.him.x -= a; s.him.y -= b; return d > 0 && d < now }); if (way) them(s, () => budge(s, way, 'grapple')) }
  for (const q of s.him?.ships ?? []) if (q.drawn) { q.drawn--; const now = away(s, q), g = grid(s), to = D.map(([dx, dy]) => ({ ...q, x: q.x + dx, y: q.y + dy })).find((r) => IN(r.x, r.y) && !g[r.y * W + r.x] && away(s, r) < now); if (to) { q.x = to.x; q.y = to.y; say({ t: 'shove', id: `s${q.id}`, at: [q.x, q.y], by: 'grapple' }); them(s, () => restand(s, q)) } }
  for (const f of s.foes.slice()) if (f.drawn && s.foes.includes(f)) {
    f.drawn--; const now = away(s, f), g = grid(s, f.id), [x, y] = [f.x, f.y], to = D.map(([dx, dy]) => ({ ...f, x: x + dx, y: y + dy })).filter((q) => free(g, q.x, q.y, wideOf(f), 10 + s.foes.indexOf(f)) && away(s, q) < now)[0]
    if (to) { f.x = to.x; f.y = to.y; if (f.to) f.to = { ...f.to, x: f.x, y: f.y } /* anew: a copy of a fight shares it, and a Grapple that was only tried moved the way of a foe nobody had pulled (25 December 2026) */; say({ t: 'shove', id: fid(f), at: midOf(f), by: 'grapple' }); trail(s, f, x, y); trips(s, f) }
  }
}
export function torpedoes(s) {
  const all = s.torps.filter((q) => q.kind === 'torpedo'); for (let i = 0; i <= Math.max(s.rerun, s.him?.rerun ?? 0); i++) for (const p of all) if (s.torps.includes(p) && !s.over && !((p.mine ? s.him?.wait : s.wait) > 0) && (!i || i <= (p.mine ? s.rerun : s.him?.rerun ?? 0)) && !(p.turns && !s.him && level(s, p))) run(s, p)
}
/** In a fight without a captain: one that can turn, with nobody straight ahead, turns once to the nearest foe that lies level with it and has nothing before it. That takes the rest of its turn: whoever lies there sees it come. */
function level(s, p) {
  const g = grid(s), meets = (face) => { const [dx, dy] = D[face]; for (let i = 1; i <= p.run; i++) { const x = p.x + dx * i, y = p.y + dy * i; if (!IN(x, y)) return 99; const v = g[y * W + x]; if (v) return (p.mine ? (v >= 10 && v < 40) || v === 3 || (v >= 55 && v < 70) : v === 1 || (v >= 40 && v < 55)) ? i : 99 } return 99 }
  if (meets(p.face) < 99) return false
  const [far, face] = [1, 3].map((q) => (p.face + q) % 4).map((q) => [meets(q), q]).sort((a, b) => a[0] - b[0])[0]; if (far === 99) return false
  say({ t: 'turn', id: `s${p.id}`, at: [p.x, p.y], face, by: ((face - p.face + 5) % 4) - 1 }); p.face = face; p.turns--; return true
}

export const none = new Uint8Array(W * H)
const laid = new Map()
export const lying = (s) => {
  const k = ((s.y * W + s.x) * 4 + s.face) * 3 + (s.bound?.half ? SHAPES.indexOf(s.bound.half) : 0); if (laid.has(k)) return laid.get(k)
  const lies = new Uint8Array(W * H), cells = B.cells(her(s)), of = (i, f) => cells.reduce((m, c) => f(m, c[i]), cells[0][i]); const nums = B.nums(her(s)); for (const n of nums) lies[n] = 1
  const at = { x: s.x, y: s.y, face: s.face, swept: none, lies, nums, box: [of(0, Math.min), of(1, Math.min), of(0, Math.max), of(1, Math.max)] }; laid.set(k, at); return at
}

/** Long Sleep (starters.mjs): the gun in a bay that wakes this turn brings one more for each turn that bay has slept. */
const slept = (s, b) => (s.bound?.rested && s.took[`woke${b}`] ? s.turn - 1 : 0)
/** What each of her bays brings as she sets out, and which side is a full one. Once they have fired, what the page says of her bays and of Fire is read here. */
export function gunsOf(s) {
  const brings = s.bays.map((c, b) => (s.him?.wait > 0 || s.took[`gun${b}`] && gunOn(s, b)?.itself ? 0 : count(s, b) + slept(s, b))), full = [fullSide(s, 0), fullSide(s, 3)]
  say({ t: 'brings', n: brings.slice(), full: { port: full[0], starboard: full[1] } }); return { brings, full }
}
/** Under Hold Fire each loaded gun stops one torpedo or small ship that strikes at its side, the nearest gun first, and stays loaded: a torpedo is gone, a Slow one lies there with hull 1 and strikes in the turn after, a ship takes what the gun brings and does not strike. b: the bay it would strike. The bay of the gun that does it, -1 for none; it does it once a turn.
 *  (The lead, 2026-12-23: "Hold Fire does something at once". A bigger Fire next turn alone was laid in 2 of 100 turns.)
 *  A Close Gun does it in every turn, to whoever comes within its spaces. cells: where that one is. far: it shoots from further off than right beside her, and only a Close Gun is faster then.
 *  (The lead, 23 December 2026: "hits the first thing that comes within three", torpedoes and flights too, before they strike. In 60 matches it stood loaded for 216 turns, went off in 33, and let 16 flights lie.) */
export function parry(s, b, cells, far = false) {
  if (b < 0 || s.him?.wait > 0) return -1
  const q = b - (b % 3), near = (i, K) => cells.some(([x, y]) => { const [t, o] = rel(s, x, y); return Math.min(...ROWS[i % 3].map((r) => Math.abs(t - r))) + Math.max(0, Math.abs(o) - 1) <= K.reach })
  const c = [b, q + 1, q, q + 2].find((i) => { const K = gunOn(s, i); return K && !s.took[`gun${i}`] && ((s.aim && !far) || (K.itself && !s.aim && near(i, K))) }); if (c !== undefined) s.took[`gun${c}`] = 1; return c ?? -1
}
/** Is there a gun that hits whoever strikes before the strike? */
export const watches = (s) => !(s.him?.wait > 0) && (s.aim > 0 || s.bays.some((c, b) => gunOn(s, b)?.itself))
/** Gun c does it. at: where the torpedo or the flight is. */
export function parries(s, c, at) {
  const o = c < 3 ? -1 : 1; say({ t: 'gun', id: 'me', side: c < 3 ? 'port' : 'starboard', bay: c, from: cell(s, ROWS[c % 3][1] ?? ROWS[c % 3][0], o), face: (s.face + (c < 3 ? 3 : 1)) % 4, cells: [at], shot: 1, full: false, card: s.bays[c]?.card ?? 'gun' })
}
/** So far out from her middle line the gun on bay b goes off by itself: a Close Gun, and with a Gun Deck every gun. 0: it waits for Fire, as all of them do under Hold Fire. */
const own = (s, b) => { const K = gunOn(s, b); return s.aim ? 0 : K.itself ? farOf(s, K) : has(s, 'gundeck') ? 1 + PARTS.gundeck.reach : 0 }
/** What the gun on bay b does where she lies now, or null: by itself at whoever is near, and then it stays loaded; told to fire, at whoever is further off. */
function shotOf(s, b, n, full) {
  const near = own(s, b), far = s.fire || s.took[`woke${b}`] /* it wakes this turn, and goes off (asleep.mjs) */ ? farOf(s, gunOn(s, b)) : 0
  return (near && look(s, b, n, full, near, true)) || (far > near && look(s, b, n, full, far, s.aimed === 2)) || null
}
/** Every gun that goes off where she lies now, bow bay first: what each does, to be done one after the other. */
export const shoots = (s, { brings, full }) => [0, 3, 1, 4, 2, 5].filter((b) => brings[b] && gunOn(s, b)).map((b) => { const shot = shotOf(s, b, brings[b], full[b < 3 ? 0 : 1]); if (shot) brings[b] = 0; return shot }).filter(Boolean)
/** She goes ahead or swings. Told to fire, every loaded gun goes off at the first thing that comes past, bow bay first. */
function sail(s) {
  const guns = gunsOf(s), p = her(s), by = s.helm && s.helm.in === 0 ? s.helm.by : 0, dark = course(s, by).swept
  const fires = () => { for (const b of [0, 3, 1, 4, 2, 5]) if (guns.brings[b] && gunOn(s, b)) { const shot = shotOf(s, b, guns.brings[b], guns.full[b < 3 ? 0 : 1]); if (shot) { shot(); guns.brings[b] = 0 } } }
  fires()
  const [swings, far] = barred(s.mass, s, by, by ? 0 : pace(s)); if (by ? !swings : far < pace(s)) say({ t: 'held', id: 'me', by: 'mass' })
  if (by && !swings) s.helm = null
  else if (by) { const q = B.turnsBy(p, by), was = B.nums(p); s.face = q.face; s.helm = null; s.took.swung = by; say({ t: 'turn', id: 'me', at: [s.x, s.y], face: s.face, by, pivot: 0 }); under(s, q.nums, dark); scrapes(s, q.nums, by); wake(s, was); settled(s); reaps(s, by); fires() }
  else for (let i = 0; i < far && !s.over; i++) {
    const q = B.goes(p, beam(s)), was = B.nums(p); [s.x, s.y] = p.at = [...q.at]; say(went(s)); under(s, q.nums, dark, true); flanks(s, q.nums); wake(s, was); along(s); meets(s, q.nums); if (!s.slide) reaps(s, 0); fires()
  }
  sweepsOut(s)
}
/** The quarter through which her bow comes in a swing, as far as a Wrecking Ball hangs from it: up to so many spaces from her middle, without her own. q: as she lies before it. astern: the one across from it, through which her stern comes. The ball is as wide as a space, so half a one more is in it: 41 spaces, 12 of them hers. In the order in which it comes to them. */
export function sweeps(q, by, { far, astern } = CARDS.ball) {
  const out = [], to = 3 + far, back = [1, ...(astern ? [-1] : [])]
  for (let t = 0; t <= to; t++) for (let o = 0; o <= to; o++) if (t * t + o * o <= (to + 0.5) ** 2 && !(o <= 1 && t <= 3) && !(t <= 1 && o <= 3)) for (const k of back) { const [x, y] = cell(q, t * k, o * by * k); if (IN(x, y)) out.push([o / (t + o), x, y]) }
  return out.sort((a, b) => a[0] - b[0]).map(([, x, y]) => [x, y])
}
/** A Wrecking Ball hangs at the bow of the ship in this chair, and she has swung: whoever of the others lies in that quarter when everybody has gone is hit, once. Rubble there breaks. A swing that found no room moved nothing. */
export function sweep(s) {
  const by = s.took.swung, K = CARDS[s.tube?.card]; if (!by || !K?.tube || s.over) return
  const cells = sweeps({ ...s, face: (s.face - by + 4) % 4 }, by, K), nums = new Set(cells.map(([x, y]) => y * W + x)), on = (x, y) => nums.has(y * W + x), at = (all) => cells.find(([x, y]) => all.some(([u, v]) => u === x && v === y)) /* the first of them it comes to */
  say({ t: 'sweep', id: 'me', by, cells, ...(K.astern && { astern: 1 }) })
  for (const f of s.foes.slice()) { const c = at(cellsOf(f)); if (c) reach(s, f, K.hits, 'ball', c) }
  if (s.him) them(s, () => {
    for (const p of s.ships.slice()) if (p.card !== 'claw' && on(p.x, p.y)) hurt(s, p, K.hits, 'ball')
    const c = at(B.cells(her(s))); if (c) { const dmg = loses(s, K.hits); say({ t: 'hit', by: 'ball', to: 'me', bay: -1, dmg, n: K.hits, stopped: 0, cell: c, his: 1 }) }
  })
  breaks(s, (n) => nums.has(n))
}
/** She has gone a space. aside: to that side, and not ahead. */
export const went = (s) => ({ t: 'go', id: 'me', at: [s.x, s.y], ...(s.slide && { aside: beam(s) }) })
/** She comes down sideways on rubble: it breaks, and the first of it in a turn hits the bay it meets, as in a swing. */
export function flanks(s, nums) {
  if (!s.slide || s.took.flank) return
  const n = nums.find((c) => s.rubble.includes(c)); if (n === undefined) return
  s.took.flank = 1; hitHer(s, n % W, Math.floor(n / W), (bears(s) + 2) % 4, RULES.scrape, 'rubble', false, true)
}
export function wake(s, was) { const now = B.nums(her(s)); breaks(s, (n) => now.includes(n)); for (const n of was) if (!now.includes(n) && !s.wake.includes(n)) s.wake.push(n) }
/** Out from under her, to the nearest place with room. */
function aside(s, f, on) {
  const g = grid(s), z = wideOf(f), me = 10 + s.foes.indexOf(f); let far = 999, at = null
  for (let x = 0; x <= W - z; x++) for (let y = 0; y <= H - z; y++) { const d = Math.abs(x - f.x) + Math.abs(y - f.y); if (d < far && free(g, x, y, z, me) && !cellsOf({ ...f, x, y }).some(([a, b]) => on(a, b))) { far = d; at = [x, y] } }
  if (at) { [f.x, f.y] = at; say({ t: 'shove', id: fid(f), at: midOf(f), by: 'me' }) }
}
/** A mine goes off under her keel, past any armor. (On the bow, where a great ship meets it, four of its five were stopped: 23 December.) */
function blown(s, p) { if (guarded(s, null, p.n, `s${p.id}`)) return; const n = loses(s, p.n); say({ t: 'hit', by: `s${p.id}`, to: 'me', bay: -1, dmg: n, n: p.n, stopped: 0, cell: [p.x, p.y], ...(s.him && { his: 1 }) }); if (s.lights <= 0 && !s.him) s.over = 'lost' }
/** Torpedoes and mines in the cells she has come over, when whoever goes beside her has gone too: his meet her bow, or the side she goes to, or go off under her, and a Guard Flight beside her stops the first of them as it stops a shot. (In a short fight they cost hull past it until 24 December 2026, and so did every mine.) */
function meets(s, nums) { for (const p of s.torps.slice()) if (nums.includes(p.y * W + p.x)) { if (p.mine) sunk(s, p, 'under') /* it is gone and costs her nothing, and that is seen before it happens (sight.js) */; else { sunk(s, p, 'spent'); if (p.kind === 'mine') blown(s, p); else hitHer(s, p.x, p.y, (bears(s) + 2) % 4, p.n ?? 3, `s${p.id}`) } } }
/** Whatever lies in the cells she comes over. ahead: who keeps a place beside her goes with her in a moment, and `meets` comes after that. */
export function under(s, nums, dark, ahead = false) {
  const on = (x, y) => nums.includes(y * W + x)
  if (s.him) { // what is his and small is crushed
    them(s, () => { for (const p of s.ships.slice()) if (on(p.x, p.y)) { if ((CARDS[p.card].fly || p.on === 'him') && !(p.held && s.him.slide) /* foes.mjs, pins */ && !stilled(s, p)) dodge(s, p, dark); else lose(s, p, 'crushed') } })
    for (const f of s.mates.slice()) if (cellsOf(f).some(([x, y]) => on(x, y))) them(s, () => aside(s, f, on)) // a small foe in his way is pushed aside
  }
  clear(s, on, dark, ahead); if (!ahead) meets(s, nums)
  for (const f of s.foes.slice()) if (cellsOf(f).some(([x, y]) => on(x, y))) {
    if (FOES[f.kind].tough) { aside(s, f, on); if ((has(s, 'ram') || (FOES[f.kind].great && !s.slide)) && !s.took[`ram${f.id}`]) { s.took[`ram${f.id}`] = 1; reach(s, f, has(s, 'ram') ? PARTS.ram.hits : RULES.ram, 'ram') } continue } // once a turn, however many spaces she shoves it on: a Breaker straight ahead took 7 for each and broke (a player's question, 24 December 2026)
    const lights = Math.max(0, Math.min(FOES[f.kind].gives ?? 0, s.lightsMax - s.lights)); s.lights += lights
    gone(s, f, 'crushed', { lights })
  }
}
/** How far from her middle line this gun comes: her side is one space from it. */
export const farOf = (s, K) => 1 + (s.aimed ? CARDS.hold.reach : K.reach ?? RULES.reach) * (s.took?.broadside ? 2 : 1) /* with the last bay that wakes (asleep.mjs) */
/** The gun of one bay looks out along its rows, near to far. The moment anything of theirs is there it goes off at the first thing. A Long Gun goes on through what it breaks; a full side breaks rubble. far1: so far. stays: it is loaded still after it. */
function look(s, b, n, full, far1, stays) {
  const g = grid(s), o = b < 3 ? -1 : 1, side = b < 3 ? 'port' : 'starboard', way = (s.face + (b < 3 ? 3 : 1)) % 4, ends = new Map(), broken = [], card = s.bays[b].card, K = CARDS[card]; let met = null; const more = []
  for (let far = 2; far <= far1; far++) for (const t of ROWS[b % 3]) {
    const [x, y] = cell(s, t, o * far); if (!IN(x, y) || ends.has(t)) continue
    const v = inRubble(s, x, y) ? 2 : g[y * W + x]; if (!v) continue; if (v === 5) { ends.set(t, far); continue } if (v === 2) { if (full) broken.push(y * W + x); else ends.set(t, far); continue } if (v === 4) return null; if (v >= 40 && v < 70) { if (CARDS[(v < 55 ? s.ships[v - 40] : s.him.ships[v - 55]).card].fly && (v < 55 || !K.itself)) continue; if (v < 55) return null } // a ship of hers is in the way: the bay waits. Flights keep clear, his not of a Close Gun of guns
    if (v >= 10 && v < 40 && FOES[s.foes[v - 10].kind].flight && !K.itself) continue // a Flight of theirs too, as the wiki says: a gun went off at it and not at the Gunship behind it (a player's question, 24 December 2026)
    if (v >= 70 && s.torps[v - 70].mine) continue
    const q = v === 3 ? { him: 1, at: [x, y] } : v >= 70 ? { p: s.torps[v - 70], at: [x, y] } : v >= 55 ? { q: s.him.ships[v - 55], at: [x, y] } : { f: s.foes[v - 10], at: [x, y] }, same = (a) => (q.f && a.f === q.f) || (q.q && a.q === q.q) || (q.him && a.him)
    if (!met) met = q; else if (!q.p && K.through && !same(met) && !more.some(same)) more.push(q)
    if (!K.through) ends.set(t, far)
  }
  if (!met) return null
  if (s.him) { const p = them(s, () => bait(s, way, met.q ? [[met.q.x, met.q.y]] : met.him ? B.cells(her(s)) : [])); if (p) { met = { q: p }; more.length = 0 } }
  return () => {
    const cells1 = (t) => { const cells = []; for (let far = 2; far <= (ends.get(t) ?? far1); far++) { const c = cell(s, t, o * far); if (IN(...c)) cells.push(c) } return cells }
    if (K.itself) s.took[`gun${b}`] = 1 // once a turn
    if (s.bays[b]?.card === card && !stays) { if (!s.bays[b].part) s.guns[b] = card; s.bays[b] = null } // what goes off by itself stays loaded, and every gun in the turn after an upgraded Hold Fire. Shot out of its bay in the same moment, it lies among the spent already
    // only the bay that fired: with all six shut, a turn with five cards and three orders had nothing to do in it (23 December)
    if (broken.length) breaks(s, (n) => broken.includes(n))
    for (const t of ROWS[b % 3]) say({ t: 'gun', id: 'me', side, bay: b, from: cell(s, t, o), face: way, cells: cells1(t), shot: Math.max(1, n), full, card })
    for (const q of [met, ...more]) {
      if (q.p) { if (s.torps.includes(q.p)) struck(s, q.p, card); if (s.torps.includes(q.p)) break; continue } // a Slow Torpedo runs on after the first shot, a gun's as well as a Gunship's
      if (q.him) { them(s, () => hitHer(s, ...q.at, way, n, card, !!K.through)); break }
      if (q.q) { them(s, () => hurt(s, q.q, n, card)); if (s.him.ships.includes(q.q)) { if (K.hold) q.q.held = Math.max(q.q.held ?? 0, 2) /* this turn is counted off when it ends, and the next is the one it cannot move in */; break } continue }
      reach(s, q.f, n, card, q.at); if (!s.foes.includes(q.f)) continue
      if (K.hold) { q.f.held = Math.max(q.f.held, 1); say({ t: 'state', id: fid(q.f), is: 'held' }) }
      break // it stops at what it does not break
    }
  }
}
/** The ground at the end of a turn, when everybody has gone and before the bays open. */
export function moved(s) { rule(s).moved?.(s); drifts(s); bends(s) }
/** A torpedo of either side that lies within three spaces of the mass turns a quarter to the side where it lies, once. */
function bends(s) {
  if (s.mass) for (const p of s.torps) if (p.kind === 'torpedo' && !p.bent && fromMass(s, p.x, p.y) <= RULES.mass) {
    const [dx, dy] = D[p.face], by = Math.sign((s.mass[1] - p.y) * dx - (s.mass[0] - p.x) * dy); if (!by) continue // it flies straight at the middle of it
    p.face = (p.face + by + 4) % 4; p.bent = 1; say({ t: 'turn', id: `s${p.id}`, at: [p.x, p.y], face: p.face, by })
  }
}
/** The rubble of act 2 moves, when everybody has gone and before the bays open. At a great ship it breaks. Whoever hides in it goes with it, a small foe before it is moved along, a torpedo it comes over breaks up in it. Whoever goes along with a great ship lets it pass. */
function drifts(s) {
  if (!s.drift || !s.rubble.length) return
  const [dx, dy] = s.drift, hers = lying(s).lies, his = s.him && lying(s.him).lies, was = s.rubble; s.rubble = rubbleIn(s, 1).filter((n) => !hers[n] && !his?.[n]); wrecks(s, dx, dy); say({ t: 'drift', way: [dx, dy] })
  for (const p of s.torps.slice()) if (p.kind === 'torpedo' && inRubble(s, p.x, p.y)) sunk(s, p, 'spent')
  carried(s, was); them(s, () => carried(s, was))
  const push = (f) => { // whoever stands behind it goes first
    const [x, y] = [f.x, f.y], me = 10 + s.foes.indexOf(f), room = () => { const g = grid(s, f.id); for (const n of s.rubble) if (g[n] === 2) g[n] = 0; return free(g, x + dx, y + dy, wideOf(f), me) }
    if (!room()) for (const q of s.foes) if (q !== f && cellsOf({ ...f, x: x + dx, y: y + dy }).some(([a, b]) => cellsOf(q).some(([c, d]) => a === c && b === d))) push(q)
    if (!room()) return
    f.x += dx; f.y += dy; say({ t: 'shove', id: fid(f), at: midOf(f), by: 'rubble' }); trail(s, f, x, y); trips(s, f)
  }
  for (const f of s.foes.slice()) if (s.foes.includes(f) && cellsOf(f).some(([x, y]) => inRubble(s, x, y))) { push(f); const on = cellsOf(f).map(([x, y]) => y * W + x); breaks(s, (n) => on.includes(n)) } // with no room behind it, it stands, and the rubble breaks there
  uncovered(s)
}
const atRim = (q, n) => q.x <= 0 || q.y <= 0 || q.x >= W - n || q.y >= H - n
/** Whoever the rim has put on top of somebody lies beside them, as near as there is room, and so does whoever lies where a captain is pulled to. (22 December: far astern two Freighters lay in the same place. 23 December: The Salvo lay on his own Corvette.) */
function apart(s) {
  const g = lying(s).lies.slice(), all = [...s.foes, ...s.ships, ...(s.him?.ships ?? [])]; if (s.him) lying(s.him).lies.forEach((n, c) => { if (n) g[c] = 1 }); if (s.mass) for (let c = 0; c < g.length; c++) if (inMass(s, c % W, Math.floor(c / W))) g[c] = 1
  for (const q of all) {
    const z = FOES[q.kind]?.wide ?? 1; let far = 999, at = [q.x, q.y]; if (!free(g, q.x, q.y, z)) for (let x = 0; x <= W - z; x++) for (let y = 0; y <= H - z; y++) { const d = Math.abs(x - q.x) + Math.abs(y - q.y); if (d < far && free(g, x, y, z)) { far = d; at = [x, y] } }
    [q.x, q.y] = at; for (let a = 0; a < z; a++) for (let b = 0; b < z; b++) g[(q.y + b) * W + q.x + a] = 1
  }
}
/** The window follows her. What is so far behind that it falls out of it is lost, a foe comes along at its rim, and so does a ship of hers. */
export function follow(s) {
  const h = s.him, one = (a, mid, room) => (Math.abs(a - mid) > room ? mid - a : 0)
  if (h) { // only a captain who stays: with any other the match is over by then. Whoever lies where he comes to lie makes room
    const [x, y] = [Math.max(s.x - RULES.kept, Math.min(s.x + RULES.kept, h.x)), Math.max(s.y - RULES.kept, Math.min(s.y + RULES.kept, h.y))]; if (x !== h.x || y !== h.y) { h.x = x; h.y = y; if (B.cells(her(h)).some(([a, b]) => inMass(s, a, b))) s.mass = null /* he cannot lie on it */; apart(s) }
  }
  const two = (a, b, n) => (Math.min(a, b) < 9 || Math.max(a, b) > n - 10 ? (n >> 1) - ((a + b) >> 1) : 0), dx = h ? two(s.x, h.x, W) : one(s.x, MIDDLE[0], ROOM[0]), dy = h ? two(s.y, h.y, H) : one(s.y, MIDDLE[1], ROOM[1]); if (!dx && !dy) return
  const put = (q, n = 1) => ({ ...q, x: Math.max(0, Math.min(W - n, q.x + dx)), y: Math.max(0, Math.min(H - n, q.y + dy)) }), in1 = (q) => IN(q.x + dx, q.y + dy)
  s.ox -= dx; s.oy -= dy; s.x += dx; s.y += dy; s.foes = s.foes.map((f) => put(f, wideOf(f))); s.late = s.late.map((q) => (q.from ? q : put(q, FOES[q.kind].wide)))
  s.torps = s.torps.filter(in1).map((p) => put(p)); s.ships = s.ships.map((p) => ({ ...put(p), left: null })); if (h) { h.x += dx; h.y += dy; h.ships = h.ships.map((p) => ({ ...put(p), left: null })) } s.chains = s.chains.map((c) => ({ ...c, mid: [c.mid[0] + dx, c.mid[1] + dy], cells: c.cells.map(([x, y]) => [x + dx, y + dy]).filter(([x, y]) => IN(x, y)) }))
  if (s.foes.some((f) => FOES[f.kind].go && atRim(f, wideOf(f))) || [...s.ships, ...(s.him?.ships ?? [])].some((p) => atRim(p, 1))) apart(s)
  const goes = (list) => list.map((n) => ({ x: n % W, y: Math.floor(n / W) })).filter(in1).map(({ x, y }) => (y + dy) * W + x + dx)
  s.wake = goes(s.wake); s.rubble = goes(s.rubble); if (s.mass) s.mass = [s.mass[0] + dx, s.mass[1] + dy]; if (s.rubble.length) for (const f of s.foes) for (const [x, y] of cellsOf(f)) s.rubble = s.rubble.filter((n) => n !== y * W + x) // whoever came along at the rim
  wrecks(s, dx, dy)
  uncovered(s)
}
