// Her Shadow, the fight itself: she says where she will be, and what cannot leave it is crushed. Rules only; the state is plain JSON and follows from its seed.
// How she lies, goes and swings is ../rules/board.mjs: 3 by 7, rigid, about her middle. The board has no edge: W by H is the window that goes with her,
// every x and y in the state is counted in it, and [ox, oy] is where it lies. ./rules.mjs hands out places on the board itself.
// t counts cells ahead of her middle, o cells to her starboard. Bays 0, 1, 2 are port bow, middle, stern; 3, 4, 5 the same to starboard.
import { board, long } from '../rules/board.mjs'

export const W = 32, H = 28
const MIDDLE = [W / 2, H / 2], ROOM = [5, 4] // so far she goes from the middle of the window before it follows
export const RULES = {
  reach: 4, orders: 2, hand: 4, keep: false, lights: 12, ahead: 2, full: 2, run: 3, told: 2, // told: so many turns before it comes a foe is seen coming
  tugs: true, // in steam every card that is no small ship goes out as a Tug
  seen: true, // when the Anchor falls, they choose again where to go: only who cannot leave is caught
  leaves: 1, dark: 4, creep: 2, // with so many lights or fewer she can put them out, once a fight: one bold thing is left when she is going down (a fresh player, 2026-12-22: 'slowly drowning'). creep: so far the foes get in the dark. When they stood still, a player that turned the wheel blindly waited for 4 lights and won the last fight 93 times of 100
  wake: true, // a foe that fires out of her wake fires past every card: whoever stays in one place opens the ice all around her
  alone: 8, // so many turns the last big ship stays by itself, or several that have nothing left to throw; then they break off. A bay full of what never fires could not hurt it, and it could not hurt her: 1 fight in 400 never ended (22 December)
}
export const B = board({ kind: 'square', w: W, h: H, shapes: { her: long(3, 3, 1) } })
const D = B.dirs, IN = (x, y) => x >= 0 && y >= 0 && x < W && y < H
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
/** count: what it brings when it goes off. No count: it never fires. */
export const CARDS = { // Anchor, Fighters and Bombers go out once a fight: what works without a gun or a place must not come back (a deck of Bombers won without one)
  charge: { count: () => 1 },
  double: { count: () => 2 },
  breath: { count: (s, c) => 1 + c.waited },
  hands: { count: (s, c, b) => s.bays.filter((q, i) => q && i !== b).length },
  echo: { copies: 1, count: (s, c, b) => { const q = b % 3 && s.bays[b - 1]; return q && CARDS[q.card].count ? CARDS[q.card].count(s, q, b - 1) + 1 : 1 } },
  roll: { free: 1, breaks: 1, count: (s, c, b) => (fullSide(s, b - (b % 3)) ? 2 : 0) }, // breaks: a full side with it that is told to fire breaks loose ice that comes down on her: `tight`. With that the plan opens the first wall on 75 to 85 of 100 Hard roads and not on 65, and the other two stand where they stood, at 82 and 73 (23 December). For any full side it made the road easy for everybody: 93 of 100. it fills a side for nothing, so whatever stands in a full side is worth more beside it: that makes the plan (22 December: for an order and with 3 it helped no card of its plan)
  escort: { count: (s) => 3 * ships(s) },
  gust: { count: () => 1, pushes: 3 },
  hook: { count: () => 1, holds: 2, itself: 1 }, // it waits for no Fire, and there is no steam after it: laid with the wheel put over, she comes down next turn on whoever it holds. As a gun that holds what it does not break it held somebody in 15 of 100 fights (22 December)
  shutter: { takes: 2 },
  deep: { holds: 1 }, // while it stands on a bay: when she crushes a foe, nobody moves next turn; for two turns two of them won 80 of the last fights and not 43 (22 December) (the lead, 2026-12-22: a card that makes the crushing bigger and not safer)
  petition: { now: 1, idle: 1 }, // it does nothing but lie in a hand, in steam too: somebody aboard has written (../../run/README.md)
  anchor: { now: 1 }, winch: { now: 1, pulls: 2, holds: 2 }, // done at once, and no bay holds them
  tug: { ship: 1, free: 1, holds: 1 }, fighters: { ship: 1 }, bombers: { ship: 1 }, torpedo: { ship: 1 },
  // Nine for the road (23 December): a plan had two or three cards for five offers, and none was an old one.
  cold: { count: () => 2, cools: 1 }, // no steam after a Fire in which it went off. Counting 1 it gave nothing
  lids: { count: (s, c, b) => CARDS.lids.base + CARDS.lids.each * onSide(s, b), base: 2, each: 2, hides: 1 }, // each: what comes because of it is hit harder. Without that a deck with it won 89 of 100 and paid more than the same deck without (92); with 1 it won 92, with 2 it wins 96 (the lead, 2026-12-23: a card a road offers for a plan and that weakens it is a trap nobody can see). a Freighter comes at her emptier side, and takes this one for empty. Before it a Slow Match: a full side that went off by itself, one for no order, or all its bays loaded at once made her lose more, for nobody comes to a full side
  watches: { now: 1, draws: 3 }, // once a fight: next turn so many cards more, and nothing costs an order. This turn, with three cards left in the hand, it gave nothing. Cards drawn at once would let Undo look into the draw pile
  mine: { ship: 1, free: 1, lies: 4 }, // it lies on the ice, they do not see it, and whoever ends its way on it is hit
  powder: { ship: 1, free: 1, rides: 1, bites: 4 }, // a Tug, and whoever hits it is hit
  every: { now: 1, sends: 'tug' }, // once a fight a Tug lies beside every bay. A bay that let small ships go out for no order had too few of them to let out
  water: { count: () => 2, open: 3 }, // so much more at a foe that lies in open water: after a swing her own wake lies beside her
  swing: { count: () => 1, veers: 4 }, // it waits for her when she swings, and goes off by itself when she has
  frost: { now: 1, closes: 1 }, // once a fight nobody moves or fires for a turn
}

/** The drilled card: a card of its own beside the first, that can do one thing the first cannot (the lead, 2026-12-22: never only a larger number). `of`: the card it is in everything else. */
const drill = (id, more) => { CARDS[`${id}2`] = { ...CARDS[id], of: id, ...more } }
drill('charge', { free: 1 }) // for no order. On a bay in steam it did its new thing in one fight of three (22 December)
drill('double', { back: 1 }) // once it has fired it is on top of the draw pile. Through everything in its way it found nobody behind the first in 60 fights, and going off at whoever knocks it out came once in eight (22 December)
drill('shutter', { mends: 1 }) // whole again when the turn is over. Holding what comes out of open water it did nothing in 60 fights (22 December)
drill('gust', { itself: 1 }) // it waits for no Fire
drill('hook', { tows: 1 }) // what it holds comes along beside her, so the wheel can be put over afterwards
drill('tug', { side: 1 }) // takes the next hit for any bay of its side
drill('fighters', { also: 'chaser' })
drill('torpedo', { turns: 1 }) // once, to a foe it comes level with
drill('bombers', { again: 1 }) // to the spent cards, when they have hit
drill('hands', { count: (s, c, b) => CARDS.hands.count(s, c, b) + ships(s) })
drill('breath', { bends: 1 }) // a hit takes only what it has waited, if it has waited
drill('roll', { stays: 1 })
drill('escort', { tug: 1 }) // it has fired, and lies beside its bay as a Tug
drill('echo', { count: (s, c, b) => { const q = most(s, b); return q < 0 ? 1 : one(s, q) + 1 }, any: 1 })
drill('winch', { stops: 1 }) // whom it pulls can neither move nor fire for two turns
drill('deep', { swings: 1 }) // when she swings as well
drill('cold', { steams: 1 }) // it can be laid in steam too
drill('lids', { early: 1 }) // and when she is told to fire, that side goes off before they do
drill('watches', { easy: 1 }) // nor does anything cost an order this turn
drill('mine', { holds: 2 })
drill('powder', { side: 1 }) // for any bay of its side
drill('every', { sends: 'powder' }) // and they are Powder Tugs
drill('water', { alone: 1 }) // it goes off by itself at whoever lies in open water
drill('swing', { stays: 1 })
drill('frost', { quick: 1 }) // and the wheel answers at once
const ships = (s) => s.boats.length + s.torps.filter((p) => p.mine).length + s.tugs.filter(Boolean).length
/** What the card on bay b brings by itself, and the bay that brings most beside b: -1 when there is none. */
const one = (s, b) => CARDS[s.bays[b].card].count(s, s.bays[b], b), most = (s, b) => [0, 1, 2, 3, 4, 5].filter((q) => q !== b && s.bays[q] && CARDS[s.bays[q].card].count && !CARDS[s.bays[q].card].copies).sort((x, y) => one(s, y) - one(s, x))[0] ?? -1
/** Which card it is, drilled or not. */
export const plain = (id) => CARDS[id]?.of ?? id
const drilled = (id) => say({ t: 'drilled', id }) // it did just now what the first card cannot: read by count.mjs, and by nobody else

/** What can be bolted on for a voyage. Each gives something and takes something. telegraph and bowTugs are new ways to move. */
export const PARTS = {
  telegraph: { slow: 1, fast: 3 }, // an order changes how far she goes by one space, at once. One turn late like the wheel it was rung once in five fights, and nobody won more with it (22 December)
  bowTugs: {}, // once a fight she swings this turn, for one order. For both, in any turn, a fresh player used it once in a voyage, on the turn they lost (2026-12-22). It comes down on somebody nearly every time, though they see it; when they do not, it wins far more than any other part
  breech: { full: 2 }, // in a full side the middle bay counts so much more, once it is doubled. 1 more in any turn "asked nothing of me" (a fresh player, 2026-12-22)
  grapnels: {}, // what a full side hits and does not break cannot fire next turn. For any gun it was the best part for every deck. Holding it "seemed to repeat what Hook does", and won far more than any other part (22 December)
}
const has = (s, part) => s.parts.includes(part)

// ---------------------------------------------------------------- what is told
let log = null
export const listen = (out) => { log = out }
const say = (e) => { log?.push(e) }

// ---------------------------------------------------------------- where things are
export const cell = (s, t, o) => { const [dx, dy] = D[s.face]; return [s.x + t * dx - o * dy, s.y + t * dy + o * dx] }
const her = (s) => ({ shape: 'her', at: [s.x, s.y], face: s.face })
export const fid = (f) => `f${f.id}`
const wideOf = (f) => FOES[f.kind].wide
export const cellsOf = (f) => (wideOf(f) === 1 ? [[f.x, f.y]] : [[f.x, f.y], [f.x + 1, f.y], [f.x, f.y + 1], [f.x + 1, f.y + 1]])
const midOf = (f) => { const k = (wideOf(f) - 1) / 2; return [f.x + k, f.y + k] }
/** 0 nobody, 1 she, 2 a ridge, 10 + i foe i, 40 + i small ship i of hers, 70 + i torpedo i */
export function grid(s) {
  const g = lying(s).lies.slice(); for (const c of s.ridge) if (!g[c]) g[c] = 2
  for (let i = 0; i < s.foes.length; i++) { const f = s.foes[i], n = wideOf(f); for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const c = (f.y + b) * W + f.x + a; if (g[c] !== 1) g[c] = 10 + i } }
  for (let i = 0; i < s.torps.length; i++) { const c = s.torps[i].y * W + s.torps[i].x; if (g[c] !== 1 && s.torps[i].kind !== 'mine') g[c] = 70 + i } // a Mine is in nobody's way
  for (let i = 0; i < s.boats.length; i++) { const c = s.boats[i].y * W + s.boats[i].x; if (g[c] !== 1) g[c] = 40 + i }
  return g
}
const free = (g, x, y, n, me = -1) => { for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { if (!IN(x + a, y + b)) return false; const c = g[(y + b) * W + x + a]; if (c && c !== me) return false } return true }

/** Her shadow: where she lies after this turn, and every cell she sweeps on the way. Worked out once for every place and kept. */
const kept = new Map()
export function course(s, by = s.helm?.in === 1 ? s.helm.by : 0, go = s.speed) {
  const k = ((s.y * W + s.x) * 16 + s.face * 4 + by + 1) * 4 + go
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

export const clone = (s) => ({ ...s, helm: s.helm && { ...s.helm }, bays: s.bays.map((c) => c && { ...c }), tugs: s.tugs.map((c) => c && { ...c }), hand: s.hand.slice(), deck: s.deck.slice(), pile: s.pile.slice(),
  foes: s.foes.map((f) => ({ ...f })), boats: s.boats.map((f) => ({ ...f })), torps: s.torps.map((f) => ({ ...f })), late: s.late.slice(), wake: s.wake.slice(), ridge: s.ridge.slice(), chains: s.chains.map((c) => ({ ...c })) })
export function rnd(s) { s.seed = (s.seed * 1664525 + 1013904223) >>> 0; return s.seed / 4294967296 }
export const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
function draw(s, n) { for (let i = 0; i < n; i++) { if (!s.deck.length) { s.deck = shuffle(s, s.pile); s.pile = [] } if (!s.deck.length) return; s.hand.push({ uid: `${s.turn}.${i}`, id: s.deck.pop() }) } }

/** foes: [0, kind, x, y, face], there from the start, the seed moves each a little; or [the turn at whose end it comes, kind, ahead of her, to her starboard, face against hers]. */
export function newFight(seed, foes, { deck, lights = RULES.lights, parts = [], left = lights, taken = [], place = null }) {
  const s = { seed: (seed * 7919 + 13) >>> 0, turn: 1, delay: 2, ox: -8, oy: -8, x: 12, y: 0, face: 0, lights: left, lightsMax: lights, parts, speed: RULES.ahead, rung: 0, orders: RULES.orders, easy: 0, more: 0, quick: 0, cool: 0, helm: null, anchored: 0, fire: 0, steam: 0, bays: Array(6).fill(null), tugs: Array(6).fill(null),
    hand: [], deck: [], pile: [], foes: [], boats: [], torps: [], late: [], wake: [], ridge: [], chains: [], strung: parts.length ? -1 : 0, alone: 0, big: 0, many: foes.length > 1 ? 1 : 0, warned: 0, healed: 0, dark: 0, low: left <= RULES.dark ? 1 : 0, tugged: 0, next: 1, over: null }
  for (let i = 0; i < 5; i++) rnd(s)
  s.y = 12 + Math.floor(rnd(s) * 4)
  if (place) stand(s, foes, place)
  else for (const [t, kind, x, y, face] of foes) {
    const a = Math.floor(rnd(s) * 3) - 1
    if (t) s.late.push({ t, kind, from: [x, y + a, face] }); else s.foes.push(foe(s, kind, x - s.ox, y + a - s.oy, face))
  }
  s.deck = shuffle(s, deck.slice()); for (const c of taken) { s.deck.splice(s.deck.indexOf(c), 1); s.deck.push(c) } draw(s, RULES.hand) // what was just taken lies in the first hand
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
const foe = (s, kind, x, y, face) => ({ id: s.next++, kind, x, y, face, held: 0, pulled: 0, aims: 0, count: s.next % 2, took: 0, had: 0, thrown: 0, wait: 0, to: null })
/** Its next shot is ice: past every card and every Tug. */
export const throwsIce = (f) => !!FOES[f.kind].ice && f.thrown < FOES[f.kind].throws
/** What must reach it this turn. They fire before she does, so what it throws now is gone from it by then. */
export const sizeOf = (f, soon = 0) => FOES[f.kind].size - (FOES[f.kind].load ?? 1) * Math.min(FOES[f.kind].throws ?? 0, f.thrown + soon)
/** It has nothing left to throw: an empty Laden Freighter, and an Icebreaker, which never throws. */
const spent = (f) => f.kind === 'icebreaker' || (FOES[f.kind].ice && f.thrown >= FOES[f.kind].throws)
export const bodyOf = (f) => ({ id: fid(f), kind: f.kind, n: f.id, at: midOf(f), face: f.face, facing: [...D[f.face]], cells: cellsOf(f), hull: sizeOf(f, f.aims && FOES[f.kind].ice ? 1 : 0), hullMax: FOES[f.kind].size, throws: !!f.aims && !!FOES[f.kind].ice && sizeOf(f) > sizeOf(f, 1), big: f.kind === 'laden' ? 3.5 : FOES[f.kind].wide === 2 ? 3.1 : 2.1 })
export const smallOf = (p) => ({ id: `s${p.id}`, kind: p.kind, n: p.id, at: [p.x, p.y], face: p.face, facing: [...D[p.face]], cells: [[p.x, p.y]], hull: 1, hullMax: 1, mine: !!p.mine, big: 1.4 })

// ---------------------------------------------------------------- hits
/** What stood on a bay or lay beside one goes to the spent cards. lent: another card brought it, and that one goes there. */
const back = (s, c) => { if (!c.lent) s.pile.push(c.card) }
/** What reaches a foe in one turn is added up. Its size wrecks it; less has done nothing when the turn is over. */
function reach(s, f, n, by, at = midOf(f)) {
  if (n <= 0 || !s.foes.includes(f)) return
  f.took += n; const size = sizeOf(f)
  say({ t: 'hit', by, to: fid(f), dmg: f.took >= size ? size : 0, stopped: 0, n, took: f.took, size, cell: at })
  if (f.took >= size) gone(s, f, 'destroyed')
}
function gone(s, f, why, more) { s.foes = s.foes.filter((q) => q !== f); s.chains = s.chains.filter((c) => c.by !== f.id); say({ t: 'gone', id: fid(f), at: midOf(f), why, ...more }) }
function sunk(s, p, why = 'destroyed') { // a small ship of hers, or a torpedo
  const list = p.kind === 'bombers' ? 'boats' : 'torps'; s[list] = s[list].filter((q) => q !== p)
  say({ t: 'gone', id: `s${p.id}`, at: [p.x, p.y], why })
}
/** A shot that flies along face `way` and lands on her cell [x, y]: at bow or stern it costs lights, on a bay the card there takes it whole. */
function hitHer(s, x, y, way, n, by, { clears = 0, through = 0, ice = 0 } = {}) {
  const [dx, dy] = D[s.face], t = (x - s.x) * dx + (y - s.y) * dy, rel = (way - s.face + 4) % 4, across = rel % 2 === 1, b = across ? (rel === 1 ? 0 : 3) + bayAt(t) : -1
  const e = { t: 'hit', by, to: 'me', cell: [x, y], bay: b, dmg: 0, stopped: 0, card: null, lost: false, past: ice ? 'ice' : through && across ? 'wake' : null } // past: what let it by whatever lies there
  const near = b - (b % 3), tb = !across || ice ? -1 : s.tugs[b] ? b : [0, 1, 2].map((i) => near + i).find((q) => s.tugs[q] && CARDS[s.tugs[q].card].side) ?? -1
  if (tb >= 0) { const q = s.tugs[tb]; if (tb !== b) { e.tug = tb; drilled(q.card) } q.holds--; e.past = null; e.card = 'tug'; e.of = q.card; e.stopped = n; if (q.holds <= 0) { s.tugs[tb] = null; back(s, q); e.lost = true } say(e)
    const f = CARDS[q.card].bites && s.foes.find((r) => fid(r) === by); if (f) { drilled(q.card); reach(s, f, CARDS[q.card].bites, 'powder') }
    return
  }
  if (across && s.bays[b] && !through) {
    e.card = s.bays[b].card; e.stopped = n
    if (clears) { e.side = [0, 1, 2].map((i) => b - (b % 3) + i).filter((q) => s.bays[q]); for (const q of e.side) { back(s, s.bays[q]); s.bays[q] = null } e.lost = true }
    else if (CARDS[e.card].bends && s.bays[b].waited) { s.bays[b].waited = 0; e.bends = true; drilled(e.card) }
    else if (--s.bays[b].takes <= 0) { back(s, s.bays[b]); s.bays[b] = null; e.lost = true }
    say(e); return
  }
  s.lights -= n; e.dmg = n; say(e); if (s.lights <= 0) s.over = 'lost'
}

// ---------------------------------------------------------------- her orders
export const isShip = (id) => !!CARDS[id].ship
/** What a card is this turn: in steam no bay takes one, and whatever is no small ship goes out as a Tug. */
export const asNow = (s, id) => (s.steam && RULES.tugs && !isShip(id) && !CARDS[id].idle && !CARDS[id].steams ? 'tug' : id)
/** Where the small ship of a bay starts, or its torpedo: beside the bay's foremost gun but one. */
export const berth = (s, b) => cell(s, ROWS[b % 3][b % 3 === 1 ? 1 : 0], b < 3 ? -2 : 2)
export function canLay(s, id, b, g) { // g: the grid of s, for who has it already; only what starts beside her reads it
  const now = plain(asNow(s, id))
  if (now === 'tug' || now === 'powder') return !s.tugs[b]
  if (CARDS[now].now) return false
  if (now === 'bombers' || now === 'torpedo') { const [x, y] = berth(s, b); return IN(x, y) && !(g ?? grid(s))[y * W + x] }
  if (now === 'mine') { const [x, y] = berth(s, b); return IN(x, y) && !(g ?? grid(s))[y * W + x] && !s.torps.some((p) => p.x === x && p.y === y) }
  return now !== 'fighters' && !s.bays[b] && (!s.steam || !!CARDS[id].steams)
}
/** What Fighters bring to a foe: 1, and a Line Boat is gone by it. Two turns of three they lay grey in the hand of a fresh player at the wall, for want of a Line Boat (2026-12-23). */
export const flown = (id, f) => (f.kind === CARDS[id].also ? FOES[f.kind].size : 1)
/** Where a card can go that goes on no bay: a foe or a torpedo by its id, or the way she should swing, `w-1` or `w1`. */
export function marksOf(s, id) {
  const now = plain(asNow(s, id))
  if (now === 'fighters') return [...s.foes.map(fid), ...s.torps.filter((p) => !p.mine).map((p) => `s${p.id}`)]
  if (now === 'anchor') return s.helm || s.fire ? [] : ['w-1', 'w1']
  if (now === 'frost') return s.foes.some((f) => FOES[f.kind].go || f.aims) ? ['me'] : []
  if (now === 'watches') return s.more ? [] : ['me']
  if (now === 'every') return s.tugs.every(Boolean) ? [] : ['me']
  if (now === 'winch') return s.foes.filter((f) => !f.pulled && FOES[f.kind].go && (near(s, f) || hauls(s, f).length)).map(fid) // who lies at her rail already is only held (a fresh player, 2026-12-23: it was refused in the very moment the card is for)
  return []
}
/** It lies at her rail. */
export const near = (s, f) => { const hers = B.cells(her(s)); return cellsOf(f).some(([x, y]) => hers.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) === 1)) }
/** The places the Winch pulls a foe through: straight toward her, the longer way first. */
function hauls(s, f) {
  const z = wideOf(f), g = grid(s), me = 10 + s.foes.indexOf(f), cells = B.cells(her(s)), xs = cells.map((c) => c[0]), ys = cells.map((c) => c[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), out = []
  let { x, y } = f
  for (let i = 0; i < CARDS.winch.pulls; i++) {
    const gx = x > x1 ? x1 - x : x + z - 1 < x0 ? x0 - (x + z - 1) : 0, gy = y > y1 ? y1 - y : y + z - 1 < y0 ? y0 - (y + z - 1) : 0
    const to = [[gx, 0], [0, gy]].sort((a, b) => Math.abs(b[0] + b[1]) - Math.abs(a[0] + a[1])).filter(([a, b]) => a || b).map(([a, b]) => [x + Math.sign(a), y + Math.sign(b)]).find(([a, b]) => free(g, a, b, z, me)); if (!to) break
    [x, y] = to; out.push(to)
  }
  return out
}
/** What it costs to lay a card now: a card that costs nothing costs an order like any other once steam makes a Tug of it. */
export const costs = (s, id) => { const now = asNow(s, id); return s.easy || (now === id && CARDS[id].free) ? 0 : 1 }
export const helmCosts = (s) => (s.easy ? 0 : 1)
export const fireCosts = (s) => (s.easy ? 0 : 1)
/** Card i of the hand on bay b, or at `at`, one of marksOf. */
export function lay(s, i, b, at) {
  const c = s.hand[i], as = c && asNow(s, c.id), now = c && plain(as); if (!c || s.over) return false
  const cost = costs(s, c.id); if (s.orders < cost) return false
  if (now === 'anchor') {
    if (!marksOf(s, c.id).includes(at)) return false
    s.helm = { by: Number(at.slice(1)), in: 1 }; s.anchored = 1; say({ t: 'use', id: now }); say({ t: 'order', is: 'begins', what: 'wheel', by: s.helm.by, in: 1 }); if (RULES.seen) settle(s) // they see it fall, and run
  } else if (now === 'winch') {
    if (!marksOf(s, c.id).includes(at)) return false
    const f = s.foes.find((q) => fid(q) === at); say({ t: 'use', id: now }); for (const [x, y] of hauls(s, f)) { f.x = x; f.y = y; say({ t: 'shove', id: at, at: midOf(f), by: now }) }
    if (CARDS[as].stops) { f.aims = 0; f.hush = 1; drilled(as) }
    f.pulled = 1; f.held = Math.max(f.held, CARDS.winch.holds); f.to = f.to && { ...f.to, x: f.x, y: f.y, face: f.face }; s.pile.push(c.id)
  } else if (now === 'frost') {
    if (!marksOf(s, c.id).length) return false
    say({ t: 'use', id: now }); drilled(as)
    for (const f of s.foes) if (FOES[f.kind].go) { f.held = Math.max(f.held, 1); f.to = f.to && { ...f.to, x: f.x, y: f.y, face: f.face }; f.aims = 0; say({ t: 'state', id: fid(f), is: 'held' }) } else f.aims = 0
    if (CARDS[as].quick) { s.quick = 1; if (s.helm) s.helm.in = 1 }
  } else if (now === 'watches') {
    say({ t: 'use', id: now }); drilled(as); s.more = CARDS[as].draws; if (CARDS[as].easy) s.easy = 1
  } else if (now === 'every') {
    if (!marksOf(s, c.id).length) return false
    say({ t: 'use', id: now }); drilled(as); for (let q = 0; q < 6; q++) if (!s.tugs[q]) { s.tugs[q] = { id: s.next++, holds: CARDS.tug.holds, card: CARDS[as].sends, lent: 1 }; say({ t: 'new', piece: tugOf(s, q) }) }
  } else if (now === 'fighters') {
    const f = s.foes.find((q) => fid(q) === at), p = s.torps.find((q) => `s${q.id}` === at && !q.mine); if (!f && !p) return false
    say({ t: 'use', id: now }); if (f && f.kind === CARDS[as].also) drilled(as); if (f) reach(s, f, flown(as, f), 'fighters'); else sunk(s, p); won(s)
  } else {
    if (!canLay(s, c.id, b)) return false
    say({ t: 'use', id: now })
    if (now === 'tug' || now === 'powder') { s.tugs[b] = { id: s.next++, holds: CARDS.tug.holds, card: c.id }; say({ t: 'new', piece: tugOf(s, b) }) }
    else if (now === 'bombers' || now === 'torpedo' || now === 'mine') {
      const [x, y] = berth(s, b), p = { id: s.next++, kind: now, x, y, face: (s.face + (b < 3 ? 3 : 1)) % 4, mine: 1, card: c.id, turns: CARDS[c.id].turns }
      if (now === 'bombers') s.boats.push(p); else { s.pile.push(c.id); s.torps.push(p) }
      say({ t: 'new', piece: smallOf(p) })
    } else { if (CARDS[c.id].of === 'charge') drilled(c.id); s.bays[b] = { card: c.id, takes: CARDS[c.id].takes ?? 1, waited: 0 } }
  }
  s.hand.splice(i, 1); s.orders -= cost; return true
}
export const tugOf = (s, b) => { const [x, y] = cell(s, ROWS[b % 3][b % 3 === 1 ? 1 : 0], b < 3 ? -1 : 1), face = (s.face + (b < 3 ? 3 : 1)) % 4; return { id: `s${s.tugs[b].id}`, kind: 'tug', n: s.tugs[b].id, at: [x, y], face, facing: [...D[face]], cells: [[x, y]], hull: s.tugs[b].holds, hullMax: CARDS.tug.holds, mine: true, rides: true } }
export function wheel(s, by) { const cost = helmCosts(s); if (s.helm || s.orders < cost || s.over) return false; const now = s.dark === 1 || !!s.quick; s.helm = { by, in: now ? 1 : s.delay }; s.orders -= cost; if (now) settle(s); say({ t: 'order', is: now ? 'begins' : 'given', what: 'wheel', by, in: s.helm.in, now }); return true }
/** The wheel answers this turn, once a fight. They see the Tugs pull, and choose again where to go. */
export const canPull = (s) => has(s, 'bowTugs') && !s.tugged && !s.helm && !s.over && s.orders > 0
export function pull(s, by) { if (!canPull(s)) return false; s.helm = { by, in: 1 }; s.tugged = 1; s.orders--; if (RULES.seen) settle(s); say({ t: 'order', is: 'begins', what: 'wheel', by, in: 1, tugs: 1, now: true }); return true }
/** Lights out: this turn nobody finds her. No foe fires, none gets further than `creep`, and the wheel answers at once: whoever had not ordered it a turn before got nothing from the dark (22 December). They hear her swing and choose again. */
export const canHide = (s) => !s.dark && !s.over && s.orders > 0 && s.lights <= RULES.dark && s.foes.length > 0
export function hide(s) { if (!canHide(s)) return false; s.dark = 1; s.orders--; s.lights = Math.min(s.lights, RULES.leaves); if (s.helm) s.helm.in = 1; for (const f of s.foes) f.aims = 0; settle(s); say({ t: 'order', is: 'begins', what: 'dark', in: 1 }); return true }
export const canRing = (s, by) => has(s, 'telegraph') && !s.rung && !s.over && s.orders > 0 && s.speed + by >= PARTS.telegraph.slow && s.speed + by <= PARTS.telegraph.fast
/** From this turn on she goes one space more or less. They hear it, and choose again where to go. */
export function ring(s, by) { if (!canRing(s, by)) return false; s.speed += by; s.rung = 1; s.orders--; if (RULES.seen) settle(s); say({ t: 'order', is: 'begins', what: 'speed', by, in: 1, now: true }); return true }
export const canFire = (s) => !s.fire && !s.anchored && s.bays.some((c, b) => count(s, b) && !CARDS[c.card].itself)
export function fire(s) { const cost = fireCosts(s); if (!canFire(s) || s.orders < cost || s.over) return false; s.fire = 1; s.orders -= cost; const [port, starboard] = [0, 3].map((q) => [0, 1, 2].filter((i) => count(s, q + i)).length); say({ t: 'order', is: 'given', what: 'fire', side: port > starboard ? 'port' : 'starboard', in: 1 }); return true } // side: whose people answer. A full side to port was told to fire, and "The starboard pipes" spoke (my own road on a phone, 2026-12-23)
export const fullSide = (s, q) => !!(s.bays[q] && s.bays[q + 1] && s.bays[q + 2])
/** How many foes lie before the bays of b's side, as far as her guns reach. */
const onSide = (s, b) => { const q = b < 3 ? 0 : 3, o = b < 3 ? -1 : 1, met = new Set(); for (const f of s.foes) for (const [x, y] of cellsOf(f)) for (let far = 2; far < 2 + RULES.reach; far++) for (const r of ROWS) for (const t of r) { const c = cell(s, t, o * far); if (c[0] === x && c[1] === y) met.add(f) } return met.size }
/** What bay b counts. 0: it does not fire, and its card stays (a Long Roll with no full side, All Hands alone). */
export const count = (s, b) => { const n = s.bays[b] && CARDS[s.bays[b].card].count?.(s, s.bays[b], b); return n ? n * (fullSide(s, b - (b % 3)) ? RULES.full : 1) + (b % 3 === 1 && has(s, 'breech') && fullSide(s, b - 1) ? PARTS.breech.full : 0) : 0 }

/** One Freighter is left, or a Laden one that is empty, nobody is due, and no hit of it can sink her: it turns away and the fight is won. (A fresh player, 2026-12-23, of the last three turns of two fights: "one lone Freighter, no danger, and I still had to wait for steam and load again". The rule is Full Side's.) many: a fight that began with one is fought to its end. */
const decided = (s) => { const [f] = s.foes; return s.many && s.foes.length === 1 && !s.late.length && (FOES[f.kind].as ?? f.kind) === 'freighter' && sizeOf(f) === 4 && s.lights > FOES[f.kind].hits }

// ---------------------------------------------------------------- END: her small ships, torpedoes, they fire, they go, she goes and fires, they aim
/** weigh: only what the board is worth afterwards, for the players that look ahead: nobody aims, draws or says where they go next. */
export function end(s, weigh = false) {
  if (s.over) return s
  if (s.helm) { s.helm.in--; say({ t: 'order', is: s.helm.in ? 'begins' : 'done', what: 'wheel', by: s.helm.by, in: s.helm.in }) }
  bombers(s); torpedoes(s); tight(s); early(s)
  for (const f of s.foes.slice()) if (!s.over && s.foes.includes(f)) shoot(s, f)
  if (s.over) return s
  if (s.foes.length || s.late.length) { theyGo(s); sail(s); if (s.over) return s }
  come(s)
  if (s.leave || decided(s)) { for (const f of s.foes) say({ t: 'gone', id: fid(f), at: midOf(f), why: 'left' }); s.foes = []; s.chains = [] } // what they had laid goes with them (22 December: on a turn that was won the ice still lay there in red)
  const large = s.foes.filter((f) => FOES[f.kind].size >= 4 && (FOES[f.kind].go || f.thrown < FOES[f.kind].throws)), big = large.length // a Depot Ship that has thrown its ice holds nobody here
  s.alone = s.late.length || !(big === 1 || large.every(spent)) ? 0 : big === s.big ? s.alone + 1 : 1
  s.big = big
  s.leave = !s.late.length && s.foes.length && (!big || s.alone > RULES.alone) ? 1 : 0 // nobody big is left: the small ones fire once more and break off (the lead, 2026-12-22: no long tail once a fight is decided)
  won(s); if (s.over) { s.turn++; return s }
  const steam = s.fire === 2 && !s.cool ? 1 : 0; s.cool = 0; s.easy = s.more ? 1 : 0; s.quick = 0; if (weigh) { s.steam = steam; s.turn++; return s }
  if (s.dark) s.dark = 2
  s.anchored = 0; if (!s.healed && s.foes.some((f) => f.took)) s.healed = s.turn + 1 // the first turn on which somebody stands there whole again: it is said once
  for (const f of s.foes) if (FOES[f.kind].opens) for (const [x, y] of cellsOf(f)) if (!s.wake.includes(y * W + x)) s.wake.push(y * W + x)
  const g = grid(s); for (const f of s.foes) { f.had = f.took; f.took = 0; f.pulled = 0; if (f.tow) f.tow--; aim(s, f, g); f.wait = Math.max(0, f.wait - 1) }
  if (!s.helm) { const f = s.foes.find((q) => FOES[q.kind].chain && !q.held && !q.wait && q.thrown < (FOES[q.kind].throws ?? 99)); if (f) { across(s, f); f.thrown++; f.wait = FOES[f.kind].chain; for (const q of s.foes) if (q !== f && FOES[q.kind].chain) q.wait = Math.max(q.wait, FOES[q.kind].apart ?? 0) } } // never while she is swinging: then no order gets her out in time
  s.steam = steam; s.fire = 0; s.rung = 0; s.turn++
  s.orders = RULES.orders
  for (const c of s.bays) if (c) { c.waited++; if (CARDS[c.card].mends && c.takes < CARDS[c.card].takes) { c.takes = CARDS[c.card].takes; drilled(c.card) } }
  if (!RULES.keep) { s.pile.push(...s.hand.map((c) => c.id)); s.hand = [] } draw(s, RULES.hand - s.hand.length + s.more); s.more = 0; follow(s); spot(s); settle(s)
  if (s.loose?.every && !s.leave && (s.turn - 1) % s.loose.every === 0) loosen(s)
  if (!s.low && s.lights <= RULES.dark) s.low = s.turn // the first turn on which she can put her lights out
  if (!s.warned && !s.steam && s.foes.some((f) => f.aims && inWake(s, f)) && !s.foes.some((f) => f.aims && throwsIce(f))) s.warned = s.turn // the first turn on which her wake matters, and a Tug is all that helps: no Tug stops ice
  return s
}
function won(s) { if (!s.over && !s.foes.length && !s.late.length) s.over = 'won' }

function bombers(s) { // 4 spaces a turn to the biggest foe; beside it they hit it for 2
  for (const p of s.boats.slice()) {
    const f = s.foes.slice().sort((a, b) => sizeOf(b) - sizeOf(a) || a.id - b.id)[0]; if (!f) return
    const away = (x, y) => Math.min(...cellsOf(f).map(([a, b]) => Math.abs(a - x) + Math.abs(b - y))); let k = 0
    for (; k < 4 && away(p.x, p.y) > 1; k++) {
      const g = grid(s), to = D.map(([dx, dy], face) => ({ x: p.x + dx, y: p.y + dy, face })).filter((q) => free(g, q.x, q.y, 1)).sort((a, b) => away(a.x, a.y) - away(b.x, b.y))[0]
      if (!to || away(to.x, to.y) >= away(p.x, p.y)) break
      Object.assign(p, to); say({ t: 'go', id: `s${p.id}`, at: [p.x, p.y] })
    }
    if (away(p.x, p.y) <= 1) { say({ t: 'shot', id: `s${p.id}`, cells: [], at: midOf(f) }); reach(s, f, 2, 'bombers'); sunk(s, p, 'left'); if (CARDS[p.card]?.again) { s.pile.push(p.card); drilled(p.card) } }
  }
}
function torpedoes(s) {
  for (const p of s.torps.filter((q) => q.kind === 'torpedo')) for (let i = 0; i < RULES.run && s.torps.includes(p) && !s.over; i++) {
    if (p.turns && level(s, p)) break // that takes the rest of its turn: whoever lies there sees it come
    const [dx, dy] = D[p.face], x = p.x + dx, y = p.y + dy; if (!IN(x, y)) { sunk(s, p, 'left'); break }
    const v = grid(s)[y * W + x]; if (!v) { p.x = x; p.y = y; say({ t: 'go', id: `s${p.id}`, at: [x, y] }); continue }
    if (v === 2) { sunk(s, p, 'spent'); break } // it breaks up on a ridge
    say({ t: 'held', id: `s${p.id}`, by: v === 1 ? 'me' : v < 40 ? fid(s.foes[v - 10]) : `s${(v < 70 ? s.boats[v - 40] : s.torps[v - 70]).id}` })
    if (v === 1) hitHer(s, x, y, p.face, 3, p.mine ? 'torpedo' : `s${p.id}`)
    else if (v < 40) reach(s, s.foes[v - 10], 4, 'torpedo', [x, y])
    else sunk(s, v < 70 ? s.boats[v - 40] : s.torps[v - 70])
    sunk(s, p, 'spent')
  }
}
/** A drilled Torpedo with nobody straight ahead turns once, to the nearest foe that lies level with it and has nothing before it. */
function level(s, p) {
  const g = grid(s), meets = (face) => { const [dx, dy] = D[face]; for (let i = 1; i <= RULES.run; i++) { const x = p.x + dx * i, y = p.y + dy * i; if (!IN(x, y)) return 99; const v = g[y * W + x]; if (v) return v >= 10 && v < 40 ? i : 99 } return 99 }
  if (meets(p.face) < 99) return false
  const [far, face] = [1, 3].map((q) => (p.face + q) % 4).map((q) => [meets(q), q]).sort((a, b) => a[0] - b[0])[0]; if (far === 99) return false
  say({ t: 'turn', id: `s${p.id}`, at: [p.x, p.y], face, by: ((face - p.face + 5) % 4) - 1 }); p.face = face; p.turns = 0; drilled(p.card); return true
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
function tight(s) {
  for (const c of s.chains.slice()) if (!--c.in) {
    s.chains = s.chains.filter((q) => q !== c); const lies = B.nums(her(s)), at = c.cells.find(([x, y]) => lies.includes(y * W + x)); if (s.dark === 1) continue
    // The moment of whoever lays a full side: the ice is told three turns ahead, so the side is kept for the turn in which it lands (the lead, 2026-12-23: "a moment nobody else has"). It costs the Fire, steam and all, though no foe comes past.
    const side = at && s.fire && c.kind === 'ice' ? [0, 3].find((q) => fullSide(s, q) && s.bays.slice(q, q + 3).some((b) => CARDS[b.card].breaks)) : undefined, broke = side !== undefined
    say({ t: 'shot', id: `f${c.by}`, cells: [], at: at ?? c.mid, falls: `c${c.by}.${s.turn + 1}` }); if (!at) continue
    if (broke) { s.fire = 2; say({ t: 'hit', by: `f${c.by}`, to: 'me', cell: at, bay: -1, dmg: 0, stopped: c.n, card: null, lost: false, past: 'falls', broke: side ? 'starboard' : 'port' }); continue }
    const { n } = c; s.lights -= n; say({ t: 'hit', by: `f${c.by}`, to: 'me', cell: at, bay: -1, dmg: n, stopped: 0, card: null, lost: false, past: 'falls' }); if (s.lights <= 0) { s.over = 'lost'; return }
  }
}
function shoot(s, f) {
  const K = FOES[f.kind]; if (!f.aims) return
  if (K.sends) { // a torpedo out of its front
    const g = grid(s), [dx, dy] = D[f.face], [mx, my] = midOf(f), at = [Math.round(mx + 1.5 * dx + (dx ? 0 : (s.x > mx ? 0.5 : -0.5))), Math.round(my + 1.5 * dy + (dy ? 0 : (s.y > my ? 0.5 : -0.5)))]
    if (IN(...at) && !g[at[1] * W + at[0]]) { const p = { id: s.next++, kind: 'torpedo', x: at[0], y: at[1], face: f.face }; s.torps.push(p); say({ t: 'new', piece: smallOf(p) }) }
    return
  }
  if (f.kind === 'toll') { // your small ships first
    const near = [...s.boats.map((p) => ({ p, d: Math.abs(p.x - f.x) + Math.abs(p.y - f.y) })), ...s.tugs.map((q, b) => { if (!q) return null; const [x, y] = tugOf(s, b).at; return { b, d: Math.abs(x - f.x) + Math.abs(y - f.y) } })].filter((q) => q && q.d <= 4).sort((a, b) => a.d - b.d)[0]
    if (near?.p) { say({ t: 'shot', id: fid(f), cells: [], at: [near.p.x, near.p.y] }); sunk(s, near.p); return }
    if (near) { const { at } = tugOf(s, near.b); say({ t: 'shot', id: fid(f), cells: [], at }); hitHer(s, ...at, (s.face + (near.b < 3 ? 1 : 3)) % 4, 1, fid(f)); return }
  }
  const ice = K.throws && f.thrown++ < K.throws ? K.ice : 0
  let lines = lineOf(f, grid(s)); if (!K.both && lines.length > 1) lines = [lines.sort((a, b) => (b.v > 2 || b.v === 1 ? 100 - b.far : 0) - (a.v > 2 || a.v === 1 ? 100 - a.far : 0))[0]]
  const through = RULES.wake && inWake(s, f)
  for (const { v, x, y, cells } of lines) {
    say({ t: 'shot', id: fid(f), cells, at: v ? [x, y] : null })
    if (v === 1) hitHer(s, x, y, f.face, ice || K.hits, fid(f), { clears: K.clears, through: through || ice, ice })
    else if (v >= 70) { const p = s.torps[v - 70]; if (p) sunk(s, p) } else if (v >= 40) { const p = s.boats[v - 40]; if (p) sunk(s, p) } else if (v >= 10) reach(s, s.foes[v - 10], K.hits, fid(f), [x, y])
    if (s.over) return
  }
}

/** Whoever has come to lie on a Mine of hers sets it off. */
function trips(s, f) {
  for (const p of s.torps.filter((q) => q.kind === 'mine')) if (s.foes.includes(f) && cellsOf(f).some(([x, y]) => x === p.x && y === p.y)) {
    const K = CARDS[p.card]; drilled(p.card); sunk(s, p, 'spent'); reach(s, f, K.lies, 'mine', [p.x, p.y]); if (K.holds && s.foes.includes(f)) { f.held = Math.max(f.held, K.holds); say({ t: 'state', id: fid(f), is: 'held' }) }
  }
}
/** They go where they said when the turn began. Is the place taken by now, then to the nearest free one. */
function theyGo(s) {
  let g = null
  for (const f of s.foes.slice()) {
    const K = FOES[f.kind], z = K.wide, to = f.to; f.to = null; if (!to) continue
    if (f.held) { f.held--; f.count = to.count; continue }
    g ??= grid(s); const me = 10 + s.foes.indexOf(f); let at = [to.x, to.y]
    if (!free(g, ...at, z, me)) {
      let best = 99; at = [f.x, f.y]
      for (let x = Math.max(0, f.x - K.go); x <= Math.min(W - z, f.x + K.go); x++) for (let y = Math.max(0, f.y - K.go); y <= Math.min(H - z, f.y + K.go); y++) {
        const far = Math.abs(x - f.x) + Math.abs(y - f.y), d = Math.abs(x - to.x) + Math.abs(y - to.y) + far * 0.01 + (course(s, s.helm?.in === 0 ? s.helm.by : 0, s.speed).swept[y * W + x] ? 20 : 0)
        if (far <= K.go && d < best && (f.kind !== 'ferry' || (D[f.face][0] ? y === f.y : x === f.x)) && free(g, x, y, z, me)) { best = d; at = [x, y] }
      }
    }
    if (at[0] !== f.x || at[1] !== f.y) { [f.x, f.y] = at; g = null; say({ t: 'go', id: fid(f), at: midOf(f) }); trips(s, f); if (!s.foes.includes(f)) continue }
    if (to.face !== f.face) { const by = ((to.face - f.face + 5) % 4) - 1; f.face = to.face; say({ t: 'turn', id: fid(f), at: midOf(f), face: f.face, by }) }
    f.count = to.count
  }
}
/** Everybody says now where they go at the end of this turn, one after the other. It holds whatever is laid afterwards. */
export function settle(s) { const c = clone(s), g = grid(c), to = course(c); c.foes.forEach((f, i) => { if (f.pulled) f.count = (f.count + 1) % FOES[f.kind].every; else moves(c, f, g, to); s.foes[i].to = { x: f.x, y: f.y, face: f.face, count: f.count } }) }
/** Turns towards her where it stands, when she has come to rest: along that line it fires at the next END. */
function aim(s, f, g = grid(s)) {
  const K = FOES[f.kind], fires = K.every === 1 || f.count === 1, was = f.face
  if (f.kind !== 'ferry') { const c = { ...f, held: 1 }; moves(s, c, g, { ...course(s, 0), ...lying(s) }, 10 + s.foes.indexOf(f)); f.face = c.face }
  if (f.face !== was) say({ t: 'turn', id: fid(f), at: midOf(f), face: f.face, by: ((f.face - was + 5) % 4) - 1 })
  f.aims = fires && !f.hush ? 1 : 0; f.quiet = fires && f.hush ? 1 : 0; f.hush = 0; if (f.quiet && throwsIce(f)) f.thrown++ /* what it would have thrown goes overboard: else it stayed full for ever */; if (f.quiet) say({ t: 'state', id: fid(f), is: 'quiet' })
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
  const K = FOES[f.kind], z = K.wide, go = f.held ? 0 : s.dark === 1 ? Math.min(RULES.creep, K.go) : K.go, [hx, hy] = D[to.face], [x0, y0, x1, y1] = to.box
  let danger = K.tough ? none : to.swept; if (s.torps.length && go) { danger = danger.slice(); for (const p of s.torps) if (p.kind !== 'mine') for (let k = 0; k <= RULES.run; k++) { const x = p.x + D[p.face][0] * k, y = p.y + D[p.face][1] * k; if (IN(x, y)) danger[y * W + x] = 1 } }
  const n = (q) => { let k = 0; for (let b = q; b < q + 3; b++) if (s.bays[b]) { if (CARDS[s.bays[b].card].hides) return 0; k++ } return k }, port = n(0), starboard = n(3)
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

/** What her bays bring as they stand, and whose shot each one is: an Echo fires as the card it copies. */
function loaded(s) {
  const full = [fullSide(s, 0), fullSide(s, 3)], brings = s.bays.map((c, b) => count(s, b)), like = s.bays.map((c, b) => { let q = c?.card, k = b; if (q && CARDS[q].any) return s.bays[most(s, b)]?.card; while (q && CARDS[q].copies && !CARDS[q].any && k % 3) q = s.bays[--k]?.card; return q })
  return { full, brings, like, more: s.bays.map((c, b) => brings[b] && CARDS[c.card].of && CARDS[c.card].count(s, c, b) > CARDS[CARDS[c.card].of].count(s, c, b)) }
}
/** Every bay that `may` goes off at the first thing that comes past, bow bay first. 'alone': only at whoever lies in open water. */
function guns(s, { full, brings, like, more }, may) {
  let g = null, card, how
  for (const b of [0, 3, 1, 4, 2, 5]) if ((card = s.bays[b]?.card) && brings[b] && (how = may(b, CARDS[card])) && look(s, b, brings[b], CARDS[like[b]] ?? {}, full[b < 3 ? 0 : 1], g ??= grid(s), how === 'alone')) { g = null; brings[b] = 0; if (more[b]) drilled(card) }
}
/** Told to fire, a side with drilled Closed Lids goes off before they do. */
function early(s) {
  const side = [0, 3].map((q) => !!s.fire && s.bays.slice(q, q + 3).some((c) => c && CARDS[c.card].early)); if (!side.some(Boolean)) return
  guns(s, loaded(s), (b) => side[b < 3 ? 0 : 1]); if (s.fire === 2) drilled('lids2')
}
/** She goes: two ahead or one swing. Told to fire, every loaded bay goes off at the first thing that comes past, bow bay first. */
function sail(s) {
  const all = loaded(s), { full, brings } = all, p = { shape: 'her', at: [s.x, s.y], face: s.face }, by = s.helm && s.helm.in === 0 ? s.helm.by : 0
  say({ t: 'brings', n: brings.slice(), full: { port: full[0], starboard: full[1] } }) // once they have fired: what the page says of her bays and of Fire is read here
  let swung = false
  const fires = () => guns(s, all, (b, K) => (K.veers && by ? swung : s.fire || K.itself || (K.alone && 'alone')))
  fires()
  if (by) { const q = B.turnsBy(p, by), was = B.nums(p); s.face = q.face; s.helm = null; say({ t: 'turn', id: 'me', at: [s.x, s.y], face: s.face, by, pivot: 0 }); under(s, q.nums, true); wake(s, was); swung = true; s.bays.forEach((c, b) => { if (c && CARDS[c.card].veers && brings[b]) brings[b] += (CARDS[c.card].veers - 1) * (full[b < 3 ? 0 : 1] ? RULES.full : 1) }); fires() }
  else for (let i = 0; i < s.speed && !s.over; i++) {
    const q = B.goes(p), was = B.nums(p); [s.x, s.y] = p.at = [...q.at]; say({ t: 'go', id: 'me', at: [s.x, s.y] }); under(s, q.nums); wake(s, was); tow(s); fires()
  }
}
/** What a drilled Hook holds comes along a space with her, as long as there is room. */
function tow(s) { for (const f of s.foes) if (f.tow) { const g = grid(s), [dx, dy] = D[s.face]; if (free(g, f.x + dx, f.y + dy, wideOf(f), 10 + s.foes.indexOf(f))) { f.x += dx; f.y += dy; say({ t: 'shove', id: fid(f), at: midOf(f), by: 'hook' }); drilled('hook2') } } }
function wake(s, was) { const now = B.nums(her(s)); if (s.ridge.length) s.ridge = s.ridge.filter((n) => !now.includes(n)); for (const n of was) if (!now.includes(n) && !s.wake.includes(n)) s.wake.push(n) }
/** Out from under her, to the nearest place with room. */
function aside(s, f, on) {
  const g = grid(s), z = wideOf(f), me = 10 + s.foes.indexOf(f); let far = 999, at = null
  for (let x = 0; x <= W - z; x++) for (let y = 0; y <= H - z; y++) { const d = Math.abs(x - f.x) + Math.abs(y - f.y); if (d < far && free(g, x, y, z, me) && !cellsOf({ ...f, x, y }).some(([a, b]) => on(a, b))) { far = d; at = [x, y] } }
  if (at) { [f.x, f.y] = at; say({ t: 'shove', id: fid(f), at: midOf(f), by: 'me' }) }
}
/** Whatever lies in the cells she comes over. */
function under(s, nums, swings = false) {
  const on = (x, y) => nums.includes(y * W + x), sings = swings && s.bays.find((c) => c && CARDS[c.card].swings)
  if (sings) { const all = s.foes.filter((q) => FOES[q.kind].go && !cellsOf(q).some(([x, y]) => on(x, y))); if (all.length) drilled(sings.card); for (const q of all) { q.held = Math.max(q.held, CARDS.deep.holds); say({ t: 'state', id: fid(q), is: 'held' }) } }
  for (const p of s.torps.slice()) if (on(p.x, p.y)) { if (p.kind === 'mine') { sunk(s, p, 'left'); continue } say({ t: 'hit', by: `s${p.id}`, to: 'me', dmg: 3, stopped: 0, cell: [p.x, p.y] }); sunk(s, p, 'spent'); s.lights -= 3; if (s.lights <= 0) s.over = 'lost' }
  const low = s.bays.some((c) => c && plain(c.card) === 'deep') && CARDS.deep
  for (const f of s.foes.slice()) if (cellsOf(f).some(([x, y]) => on(x, y))) {
    if (FOES[f.kind].tough) { aside(s, f, on); continue }
    const near = low ? s.foes.filter((q) => q !== f && FOES[q.kind].go) : []
    for (const q of near) q.held = Math.max(q.held, low.holds)
    const lights = Math.max(0, Math.min(FOES[f.kind].gives ?? 0, s.lightsMax - s.lights)); s.lights += lights // its ice goes into her boilers
    gone(s, f, 'crushed', { lights, ...(low && { wide: true, held: near.map((q) => ({ id: fid(q), at: midOf(q) })) }) }); for (const q of near) say({ t: 'state', id: fid(q), is: 'held' })
  }
  for (const p of s.boats) if (on(p.x, p.y)) { const g = grid(s); for (let r = 1; r < 9; r++) { const to = D.map(([dx, dy]) => [p.x + dx * r, p.y + dy * r]).find(([x, y]) => IN(x, y) && !g[y * W + x]); if (to) { [p.x, p.y] = to; say({ t: 'shove', id: `s${p.id}`, at: to, by: 'me' }); break } } }
}
/** One bay looks out along its rows, near to far. The moment anything of theirs is there it goes off: at the first thing, or in a full side at all of them. */
function look(s, b, n, C, full, g, alone = false) {
  const o = b < 3 ? -1 : 1, side = b < 3 ? 'port' : 'starboard', way = (s.face + (b < 3 ? 3 : 1)) % 4, met = [], torps = [], ends = new Map(), broken = []
  for (let far = 2; far < 2 + RULES.reach; far++) for (const t of ROWS[b % 3]) {
    const [x, y] = cell(s, t, o * far); if (!IN(x, y) || ends.has(t)) continue
    const v = g[y * W + x]; if (!v) continue; if (v === 2) { if (full) broken.push(y * W + x); else ends.set(t, far); continue } if (v >= 40 && v < 70) return false // a small ship of hers is in the way: the bay waits
    if (v >= 70) { if (!s.torps[v - 70].mine) { torps.push(s.torps[v - 70]); ends.set(t, far) } continue }
    const f = s.foes[v - 10]; if (!met.some((q) => q.f === f)) { if (full || !met.length) met.push({ f, at: [x, y] }) } if (!full) ends.set(t, far)
  }
  if (alone && !met.some((q) => inWake(s, q.f))) return false
  if (!met.length && !torps.length) return false
  const card = s.bays[b].card, K = CARDS[card]; if (s.fire) s.fire = 2; if (K.cools) { s.cool = 1; if (s.fire) drilled(card) } if ((K.veers && n >= K.veers) || (K.hides && !K.of)) drilled(card)
  if (K.of === 'gust') drilled(card); const it = s.bays[b]; if (K.stays) drilled(card); else { s.bays[b] = null; if (K.tug && !s.tugs[b]) { s.tugs[b] = { id: s.next++, holds: CARDS.tug.holds, card }; drilled(card) } else if (K.back) { s.deck.push(card); drilled(card) } else back(s, it) }
  if (broken.length) s.ridge = s.ridge.filter((n) => !broken.includes(n))
  for (const t of ROWS[b % 3]) { const cells = []; for (let far = 2; far <= (ends.get(t) ?? 1 + RULES.reach); far++) { const c = cell(s, t, o * far); if (IN(...c)) cells.push(c) } say({ t: 'gun', id: 'me', side, bay: b, from: cell(s, t, o), face: way, cells, shot: Math.max(1, n), full, card, past: !!s.tugs[b] && !K.tug }) }
  if (K.tug && s.tugs[b]?.card === card) say({ t: 'new', piece: tugOf(s, b) })
  for (const p of torps) sunk(s, p)
  for (const { f, at } of met) {
    const wet = C.open && inWake(s, f); if (wet) drilled(card); reach(s, f, n + (wet ? C.open * (full ? RULES.full : 1) : 0), card, at); if (!s.foes.includes(f)) continue
    if (C.pushes) push(s, f, way, C.pushes); if (!s.foes.includes(f)) continue
    if (has(s, 'grapnels') && full) f.hush = 1
    if (C.holds) { f.held = Math.max(f.held, C.holds); if (C.tows) f.tow = C.holds + 1; say({ t: 'state', id: fid(f), is: 'held' }) }
  }
  won(s); return true
}
function push(s, f, way, n) { // each space it cannot go counts one more, for it and for the friend it is pushed against
  const [dx, dy] = D[way], z = wideOf(f)
  for (; n > 0; n--) {
    const g = grid(s), me = 10 + s.foes.indexOf(f); if (free(g, f.x + dx, f.y + dy, z, me)) { f.x += dx; f.y += dy; say({ t: 'shove', id: fid(f), at: midOf(f), by: 'gust' }); continue }
    const other = cellsOf(f).map(([x, y]) => (IN(x + dx, y + dy) ? g[(y + dy) * W + x + dx] : 0)).find((v) => v >= 10 && v < 40 && v !== me), q = other && s.foes[other - 10]
    say({ t: 'crash', id: fid(f) }); reach(s, f, n, 'gust'); if (q) reach(s, q, n, 'gust'); return
  }
}
/** Where a foe that is still to come will come up: seen from her as she lies when it is told. */
function spotted(s, { t, kind, from: [a, o, r] }) { const n = FOES[kind].wide, [x, y] = cell(s, a, o); return { t, kind, x: Math.max(0, Math.min(W - n, x)), y: Math.max(0, Math.min(H - n, y)), face: (s.face + r) % 4 } }
function spot(s) { s.late = s.late.map((q) => (q.from && q.t - s.turn < RULES.told ? spotted(s, q) : q)) }
/** The window follows her. What is so far behind that it falls out of it is lost, a foe comes along at its rim. */
function follow(s) {
  const dx = Math.abs(s.x - MIDDLE[0]) > ROOM[0] ? MIDDLE[0] - s.x : 0, dy = Math.abs(s.y - MIDDLE[1]) > ROOM[1] ? MIDDLE[1] - s.y : 0; if (!dx && !dy) return
  const put = (q, n = 1) => ({ ...q, x: Math.max(0, Math.min(W - n, q.x + dx)), y: Math.max(0, Math.min(H - n, q.y + dy)) }), in1 = (q) => IN(q.x + dx, q.y + dy)
  s.ox -= dx; s.oy -= dy; s.x += dx; s.y += dy; s.foes = s.foes.map((f) => put(f, wideOf(f))); s.late = s.late.map((q) => (q.from ? q : put(q, FOES[q.kind].wide)))
  s.torps = s.torps.filter(in1).map((p) => put(p)); s.boats = s.boats.map((p) => put(p)); s.chains = s.chains.map((c) => ({ ...c, mid: [c.mid[0] + dx, c.mid[1] + dy], cells: c.cells.map(([x, y]) => [x + dx, y + dy]).filter(([x, y]) => IN(x, y)) }))
  const goes = (list) => list.map((n) => ({ x: n % W, y: Math.floor(n / W) })).filter(in1).map(({ x, y }) => (y + dy) * W + x + dx)
  s.wake = goes(s.wake); s.ridge = goes(s.ridge); if (s.ridge.length) for (const f of s.foes) for (const [x, y] of cellsOf(f)) s.ridge = s.ridge.filter((n) => n !== y * W + x) // whoever came along at the rim
}
function come(s) { // who is due comes on; when something lies there, as near to it as there is room
  for (const q of s.late.slice()) if (q.t <= s.turn || !s.foes.length) {
    const p = q.from ? spotted(s, q) : q, g = grid(s), z = FOES[q.kind].wide; let x = 0, y = 0, far = 999; for (let a = 0; a <= W - z; a++) for (let b = 0; b <= H - z; b++) { const d = Math.abs(a - p.x) + Math.abs(b - p.y); if (d < far && free(g, a, b, z)) { far = d; x = a; y = b } }
    s.late = s.late.filter((r) => r !== q); const f = foe(s, q.kind, x, y, p.face); f.count = 0; s.foes.push(f); say({ t: 'new', piece: bodyOf(f), due: 1 })
  }
}
