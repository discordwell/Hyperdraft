// Full Side, the fight itself: a loaded gun is a creature. Rules only, in HER frame: f cells ahead of her middle, l cells to her right.
// She takes |f| <= 3 and |l| <= 1. Gun g (0 the foremost, 4 the last) of side L or R looks along row f = 2 - g; her bow and her stern have none.
// The others keep up with her, so only a swing changes who is where. State is plain JSON, and everything follows from its seed.
// rules.mjs puts this on the shared board. What happens is told to `log` as the events the table reads, in cells of the board.
import { SQUARE } from '../board/cells.js'

export const SIZE = 13, MID = 6, NEAR = 4, FAR = 6 // everybody stands off at four cells or more, because she sweeps three when she swings
export const RULES = { orders: 3, hand: 5, hull: 12 }
/** needs: the shot that wrecks it; a weaker one does nothing at all. load: turns between its shots. most: the lights one hit of it can cost her, all guns open. Where each goes: plan(). */
export const FOES = {
  toll: { needs: 1, load: 2, shot: 'one', most: 2 }, // to the nearest open gun
  fireboat: { needs: 4, load: 3, shot: 'two', most: 4 }, // keeps to its side and its row, whatever she does
  pilot: { needs: 3, load: 3, shot: 'rake', most: 5 }, // behind her fuller side; its shot runs up all five guns
  breaker: { needs: 5, load: 0, shot: 'crash', blow: 2, most: 6, wide: 1 }, // picks her emptier side and comes on, one cell a turn
  // On Hard only, one or two in each fight, and each there or told from the first turn. A side comes to 5 by itself; 8 has to be built over two turns, and the wheel given before.
  // (The lead, 2026-12-22: "By something in each fight that has to be answered two turns early, said at the start of the fight, and by foes that ask for the wheel". Counted: README.md.)
  laden: { needs: 8, load: 0, shot: 'crash', blow: 3, most: 9, wide: 1, big: 1.3 }, // a Freighter with its holds full
  gunbarge: { needs: 8, load: 3, shot: 'through', most: 5, wide: 1 }, // keeps ahead of her, and is beside her for one turn after a swing
  torpedoer: { needs: 3, load: 3, shot: 'torpedo', most: 6 }, // far out on her emptier side
  // At the end of the Harbor (the lead, 2026-12-22: "tugs with lines on her, toll boats, fire boats, the chain across the mouth. The Harbormaster is right and nobody is wicked"). Whoever breaks the chain is through, and the others let her go.
  powder: { needs: 4, load: 3, shot: 'two', most: 4, lobs: 1 }, // off her bow or her quarter, where no gun reaches it, its first shot goes over whoever lies between; then it comes beside her. (The lead, 2026-12-23: "somebody who fires at the end of the first or second turn from where she cannot reach them yet, and says so, so that the question is which blow to take and not whether")
  // Two that share its place and whose first blow is no shot. (The lead, 2026-12-23: "the same boat every time becomes furniture. Let two or three kinds share that work, each asking its own question … takes one order from next turn, or shuts one gun for two turns, and says so")
  inspect: { needs: 3, load: 2, shot: 'board', most: 0, lobs: 1 }, water: { needs: 4, load: 3, shot: 'ice', most: 0, lobs: 1 },
  tug: { needs: 3, load: 0, shot: 'line', most: 0 }, // beside her, on her emptier side: while its line is on her the wheel does not answer
  chain: { needs: 12, load: 3, shot: 'chain', blow: 3, gives: 2, most: 3, wide: 1 }, // ahead, and beside her for one turn after a swing. Each time she comes up against it it is `gives` smaller, so that it ends for the weakest deck too
}
/** free: when it costs no order. Orders are scarce here and cards are not, so that is what makes a card bold.
 *  count: what a card adds to its side's number. A gun that shoots hits for the whole number of its side. open: it stops no hit, so the hit costs lights too.
 *  waits: at the end of a turn, does it grow? flew: Fighters were out in that turn; they are gone by then.
 *  The cards of one plan ask for each other: Held Breath and Hard Over for one side, Bombers for the other small ships, Grit for the Trapdoors. (The lead, 2026-12-22: "Where one card is good in every deck, tie it to a kind". Counted: README.md.)
 *  Every reward is meant to be strong in its place and worse than a Charge out of it, so that a card can be passed (the owner, 2026-12-22: "adding a card that's kind of mid is a cost"). How far that holds, counted: README.md. */
/** A drilled card is a card of its own, `breath*`, and still a Held Breath to whoever asks for one: base('breath*') is 'breath'. */
export const base = (id) => id.replace('*', '')
const sideOf = (s, c) => ['L', 'R'].find((S) => s.guns[S].includes(c))
/** How many guns with `id` lie on the side where c lies. */
const withIt = (s, c, id) => { const S = sideOf(s, c); return S ? s.guns[S].filter((q) => q && base(q.card) === id).length : 0 }
const filled = (s, S) => (S ? s.guns[S].filter(Boolean).length : 0)
/** What the others on its side count; two Whole Weights do not count each other. */
const rest = (s, c) => { const S = sideOf(s, c); return S ? s.guns[S].reduce((n, q) => n + (q?.ready && base(q.card) !== 'weight' ? value(s, q) : 0), 0) : 0 }
/** Was a card knocked out in the gun where c lies, or within k guns of it? */
const gapBy = (s, c, k) => { const S = sideOf(s, c); return S && GUNS.some((g) => Math.abs(g - s.guns[S].indexOf(c)) <= k && s.gaps?.[S + g]) }
export const CARDS = {
  shell: { count: () => 1, shoots: 1 },
  shutter: { count: () => 1, holds: 2 },
  double: { count: (s, c) => (s.came ? (withIt(s, c, 'breath') ? 4 : 2) : 1), shoots: 1, free: (s) => !!s.helm }, // Hard Over, the card for the wheel: the order is given before the need. When it paid at once, a player who only looks at this turn won 4 in 10 hard fights, now 2 to 3 (2026-12-22, README.md)
  breath: { count: (s, c) => Math.min(7, 1 + 2 * c.waited), waits: (s, c, flew) => flew || withIt(s, c, 'double'), shoots: 1, open: 1 }, // it grew by 1 a turn anywhere, and helped every deck (the lead, 2026-12-22: "Do not weaken it by a number. If it asks for its own kind more plainly …")
  lamp: { count: (s) => 2 * ships(s), calls: 1, free: (s) => away(s) > 0 }, // Roll Call: it counts whoever is out, and when its side fires, everybody who is away comes home (the lead, 2026-12-22). Until 21:30 it counted nothing, and won no more than no card in the boats' own decks: README.md. Then it is out for the fight: a call that came again and again kept fights going for ever, and won none
  grudge: { count: (s) => Math.min(5, s.lost) + 2 * s.sprung, shoots: 1 },
  trap: { count: () => 0, bites: 5, free: (s, S, g) => (S ? [[S, g]] : ['L', 'R'].flatMap((T) => GUNS.map((h) => [T, h])).filter(([T, h]) => !s.guns[T][h] && !s.open[T + h])).some(([T, h]) => inLane(s, T, h)[0]?.side === 'foe') }, // free where a foe stands, so that the Winch, which brings one there, and the wheel go with it
  barge: { ship: 1, free: () => true }, fighters: { ship: 1, price: (s) => (s.out.some((c) => base(c) === 'fighters') ? 2 : 1) }, bombers: { ship: 1 }, torpedo: { ship: 1 }, tow: { now: 1, free: () => true },
  // The road's more cards (the lead, 2026-12-22: "they ask for their own kind and say so, and none is wanted by every deck"). Counted: README.md, "The road's cards".
  // One Great Side: a side that is full, and what it does when it fires
  allfive: { count: (s, c) => (filled(s, sideOf(s, c)) >= 5 ? 3 : 1), shoots: 1 },
  follow: { count: () => 1, shoots: 1, free: (s, S) => (S ? [S] : ['L', 'R']).some((T) => filled(s, T) >= 3 && GUNS.some((g) => !s.guns[T][g] && !s.open[T + g])) },
  runon: { count: () => 1, shoots: 1, keeps: 1 }, // keeps: its shot loses nothing in what it wrecks
  reload: { count: () => 1, shoots: 1, reload: 1 }, // when its side fires, those guns are open for a card at once
  weight: { count: (s, c) => rest(s, c), shoots: 1, once: 1 },
  // The Boats: who is out
  castoff: { now: 1, all: 1, free: () => true },
  convoy: { count: (s) => 1 + ships(s), shoots: 1 },
  spotter: { ship: 1, free: () => true }, empty: { ship: 1 }, allboats: { now: 1, once: 1 },
  // Give It Back: what is hit, and what is knocked out
  plate: { count: (s, c) => 1 + 2 * (c.took ?? 0), shoots: 1, holds: 3 },
  putback: { now: 1, all: 1, raise: 1, free: () => true },
  gap: { count: (s, c) => (gapBy(s, c, 0) ? 3 : 1), shoots: 1 },
  word: { count: () => 1, shoots: 1, word: 1 }, // knocked out, it fires as it goes
  reckon: { count: (s) => 1 + 3 * (s.fell ?? 0), shoots: 1, quick: 1 }, // it can fire in the turn it is laid: laid before, it was as often knocked out as it paid
  pays: { now: 1, all: 1, once: 1 },
  petition: { now: 1 }, // it does nothing but lie in a hand: somebody aboard has written (../../run/README.md)
}
/** Drilled, on the road: what multiplies is another, a count, a reach or a condition gone, and never only a number (the lead, 2026-12-22). Counted: README.md, "The drilled cards". */
const DRILLED = {
  shell: { count: (s, c) => { const S = sideOf(s, c), g = S && s.guns[S].indexOf(c); return 1 + (S ? [g - 1, g + 1].filter((k) => s.guns[S][k] && base(s.guns[S][k].card) === 'shell').length : 0) } }, // a Charge beside it
  shutter: { whole: 1 }, // the whole shot that hits it, and the guns beside it nothing
  double: { count: (s, c) => (s.came || c.swung ? (withIt(s, c, 'breath') ? 4 : 2) : 1) }, // it keeps what the swing gave it until it fires
  breath: { early: 1 }, // it grows from the turn it is laid. (For each Hard Over and not only for one, it gave nothing: two on one side are seldom)
  lamp: { again: 1 }, // not once a fight. (Counting the lost ones as well gave nothing: few are)
  grudge: { count: (s) => s.lost + s.dark + 2 * s.sprung }, // the districts lost in this fight as well, and no end
  trap: { pair: 1 }, // the foe nearest to that one as well. (Counted 2026-12-22, README.md: off before the shot it was five times any other drilled card, and nothing at 3)
  barge: { past: 1 }, // her shots pass over it
  fighters: { price: undefined, returns: 1 }, // they come home from whatever they took
  bombers: { due: 1 }, // this turn and not the next. (At any foe, faced by a gun or not, they gave nothing: a gun does that)
  torpedo: { through: 1 }, // what is left of its hit runs on
  tow: { round: 1 }, // one ahead or astern comes round to a side
  allfive: { count: (s, c) => (filled(s, sideOf(s, c)) >= 4 ? 3 : 1) },
  follow: { quick: 1 }, // and can fire this turn
  runon: { keeps: 2 }, // every shot of its side
  reload: { more: 1 }, // and an order
  weight: { once: 0 },
  castoff: { long: 1 }, // next turn too
  convoy: { count: (s) => 1 + away(s) }, // or lost in this fight
  spotter: { on: 1 }, // it goes on to the next one
  empty: { returns: 1 },
  allboats: { once: 0 },
  plate: { kin: 1 }, // for each hit on its side
  putback: { raise: 2 },
  gap: { count: (s, c) => (gapBy(s, c, 1) ? 3 : 1) }, // or beside one
  word: { word: 2 }, // its whole side fires
  reckon: { count: (s) => 1 + 3 * ((s.fell ?? 0) + (s.fellB ?? 0)) }, // two turns
  pays: { first: 1 }, // before the shot
}
for (const [id, more] of Object.entries(DRILLED)) CARDS[`${id}*`] = { ...CARDS[id], ...more }
/** Six Charges, two Shutters, and four that each ask something: Held Breath waits, Hard Over is for the wheel, Fighters are spent, and the Winch brings a foe before a gun.
 *  (The lead, 2026-12-22: "a first deck that a card player would call a deck"; then, after a fresh player found that "most hands looked alike": "Try six and one more card with a question".) */
export const START = [...Array(6).fill('shell'), 'shutter', 'shutter', 'breath', 'double', 'fighters', 'tow']
/** Where each part sits on a voyage: its row, 0 at the bow. guns: it is for the two guns of that row; over: those fire over that end of her. */
export const SEAT = { battery: { row: 0, guns: 1, over: 1 }, ironbow: { row: 0 }, doors: { row: 0 }, magazine: { row: 1, guns: 1 }, mast: { row: 1 }, passage: { row: 2, guns: 1 }, gallery: { row: 2 }, bench: { row: 2 }, anchor: { row: 3 }, fires: { row: 3 }, deck: { row: 4 }, boatyard: { row: 4, guns: 1 } }
/** Each part gives something and takes something away (the lead, 2026-12-22: "a small one helps, a great one changes how the deck is played. Each takes something away"). What it takes: DEAR, a hit there costs one district more; and in the words of the others. */
const DEAR = ['battery'], has = (s, id) => s.parts.includes(id)
const flies = (s) => has(s, 'deck') && s.turn % 5 === 3
/** How many cards she draws: a Workshop takes one on the first turn, and so do the Fighters that stand ready on a Flight Deck. */
const draws = (s) => RULES.hand - (has(s, 'bench') && s.turn === 1) - flies(s)
export const GUNS = [0, 1, 2, 3, 4], other = { L: 'R', R: 'L' }, OUT = { L: -1, R: 1 }

// ---------------------------------------------------------------- what is told
let log = null
export const listen = (out) => { log = out }
const say = (e) => { log?.push(e) }
export const cell = (s, f, l) => { const [a, b] = SQUARE.dirs[s.face], [c, d] = SQUARE.dirs[(s.face + 1) % 4]; return [MID + f * a + l * c, MID + f * b + l * d] }
export const gunCell = (s, S, g) => cell(s, 2 - g, OUT[S])
const at = (s, p) => cell(s, p.f, p.l)

// ---------------------------------------------------------------- who is where
const wide = (p) => FOES[p.kind]?.wide ?? 0 // a wide one shows three cells to whichever side it is on
export const zone = (p) => (Math.abs(p.f) <= 2 && Math.abs(p.l) >= 2 ? (p.l < 0 ? 'L' : 'R') : Math.abs(p.l) <= 1 ? (p.f > 0 ? 'front' : 'back') : 'corner')
const beside = (z) => z === 'L' || z === 'R'
/** How far out it is: 4 is where they stand off, 6 the edge of the board. */
export const ring = (p) => { const z = zone(p); return beside(z) ? Math.abs(p.l) : z === 'corner' ? 99 : Math.abs(p.f) }
const flank = (f, l) => Math.abs(l) >= Math.abs(f) // which way a wide one lies in a corner of the board does not matter; beside her it lies along her
const over = (p, f, l) => (flank(p.f, p.l) ? p.l === l && Math.abs(p.f - f) <= wide(p) : p.f === f && Math.abs(p.l - l) <= wide(p))
export const cellsOf = (p) => { const w = wide(p); return w ? [0, 1, -1].map((k) => (flank(p.f, p.l) ? [p.f + k, p.l] : [p.f, p.l + k])) : [[p.f, p.l]] }
const taken = (s, me, f, l) => { const w = wide(me), along = flank(f, l); return s.pieces.some((q) => { if (q !== me) for (let k = -w; k <= w; k++) if (over(q, along ? f + k : f, along ? l : l + k)) return true; return false }) }
/** The place it wants, or the nearest one further out in the same row, or in the rows beside it; on a side that is full, the same across from there. (With two large ones more on Hard, a third Freighter was set down upon the second, 2026-12-22.) */
const room = (s, p, f, l) => (f === p.f && l === p.l && s.pieces.includes(p) ? [f, l] : null) ?? near(s, p, f, l) ?? near(s, p, -f, -l) ?? [f, l]
function near(s, p, f, l) {
  const side = flank(f, l), out = side ? Math.abs(l) : Math.abs(f), to = Math.sign(side ? l : f) || 1, row = side ? f : l
  for (const d of [0, 1, -1, 2, -2, 3, -3]) for (let r = out; r <= FAR; r++) { const k = row + d, [a, b] = side ? [k, r * to] : [r * to, k]; if (!taken(s, p, a, b)) return [a, b] }
}
const foes = (s) => s.pieces.filter((p) => p.side === 'foe')
const apart = (p, q) => Math.hypot(p.f - q.f, p.l - q.l)
/** It does not shoot, it comes on and runs into her: a Freighter, or a laden one. */
export const rams = (p) => FOES[p?.kind]?.shot === 'crash'
export const ships = (s) => s.pieces.filter((p) => p.kind === 'barge').length + s.pieces.reduce((n, p) => n + !!p.fighters + !!p.bombers + !!p.spotter, 0) // small ships of hers that are out
const heavyLast = (s) => foes(s).sort((a, b) => wide(a) - wide(b) || a.id - b.id)

const copyGun = (c) => c && { ...c }
export const clone = (s) => ({ ...s, ice: { ...s.ice }, hand: s.hand.slice(), deck: s.deck.slice(), pile: s.pile.slice(), back: s.back.slice(), out: s.out.slice(), open: { ...s.open }, helm: s.helm && { ...s.helm }, guns: { L: s.guns.L.map(copyGun), R: s.guns.R.map(copyGun) }, pieces: s.pieces.map((p) => ({ ...p })), late: s.late.slice(), fallen: s.fallen?.slice() ?? [], gaps: { ...s.gaps } })
export function rnd(s) { s.seed = (s.seed * 1664525 + 1013904223) >>> 0; return s.seed / 4294967296 }
export const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
/** No two cards of a turn have the same uid. (Found 2026-12-23: it was the length of the hand, and a card drawn in the middle of a turn, by the Boat Yard or Boats Away, got the uid of one that lay there: a press on one played the other.) */
const uid = (s, id) => { if (s.dealtOn !== s.turn) { s.dealtOn = s.turn; s.dealt = 0 } return { uid: `${s.turn}.${s.dealt++}`, id } }
export function draw(s, n) { while (n-- > 0) { if (!s.deck.length) { s.deck = shuffle(s, s.pile); s.pile = [] } if (!s.deck.length) return; s.hand.push(uid(s, s.deck.pop())) } }

/** lineup: [the turn at whose end it comes (0: there from the start), kind, f, l, turns until its first shot, 1: on her emptier side]; the seed mirrors it and moves it by a gun or so. hard: a loaded gun stops 1 of a hit, not all of it. */
export function newFight(seed, lineup, { deck = START, parts = [], hull = RULES.hull, hard = 0, taken = [], heavy = 0 } = {}) {
  const s = { seed: (seed * 7919 + 13) >>> 0, turn: 1, delay: parts.includes('anchor') ? 1 : 2, face: 3, hull, hullMax: hull, hard, orders: RULES.orders, hand: [], deck: [], pile: [], back: [], out: [], guns: { L: Array(5).fill(null), R: Array(5).fill(null) }, parts: Array.from({ length: 5 }, (_, i) => parts[i] ?? null), open: {}, helm: null, pieces: [], late: [], next: 1, lost: 0, dark: 0, sprung: 0, fallen: [], gaps: {}, fell: 0, fellB: 0, over: null } // in this fight: cards knocked out, and districts gone dark
  s.deck = shuffle(s, deck.slice()); for (const id of taken) s.deck.push(...s.deck.splice(s.deck.indexOf(id), 1)) // what she has just been given is in her first hand
  if (heavy) s.heavy = heavy
  const mirror = rnd(s) < 0.5 ? -1 : 1
  for (const [t, kind, f, l, wait, quiet] of lineup) {
    const jf = Math.abs(f) < 3 && !FOES[kind].wide && kind !== 'torpedoer' ? Math.max(-2, Math.min(2, f + Math.floor(rnd(s) * 3) - 1)) : f
    if (t) s.late.push({ t, kind, f: jf, l: l * mirror, wait, quiet }); else come(s, kind, jf, l * mirror, wait ?? 1 + ((s.next - 1) % 2))
  }
  if (parts.includes('boatyard')) for (const l of [-2, 2]) s.pieces.push({ id: s.next++, kind: 'barge', card: 'barge', side: 'mine', f: -2, l, needs: 2 }) // one made fast on each side, at gun 5. (Small ships for no order, and never lost, gave nothing: one in seven of her cards is one. README.md, 2026-12-23)
  plans(s); draw(s, draws(s)); fly(s)
  return s
}
/** Flight Deck: every fifth turn, from the third, Fighters stand on it. They cost an order like others. (2026-12-23: from the first turn on they took the first blow of every fight, and The Boats came through 90 of 100 roads, 78 without.) They are the deck's own, and go to no pile.
 *  (Counted 2026-12-22 on Hard, the last fight won of 100: every turn 89 against 32 without a part, every second turn 80 against 51, every third 80 against 20, every fourth 67 against 18, every fifth 46. When the deck only brought ships home, it did nothing in 100 of 100 fights with the first deck. That the two guns beside it held no cards changed little, 80 and 84, and is gone.) */
const fly = (s) => { if (flies(s)) s.hand.push({ uid: `${s.turn}d`, id: 'fighters', own: 1 }) }
function come(s, kind, f, l, wait, quiet) {
  const p = { id: s.next++, kind, side: 'foe', f, l, needs: FOES[kind].needs + (kind === 'chain' ? 0 : Math.min(s.heavy ?? 0, FOES[kind].needs)), wait, home: l < 0 ? -1 : 1, to: null, ...(quiet ? { quiet } : {}) };
  [p.f, p.l] = room(s, p, f, l); if (kind === 'fireboat') p.row = Math.max(-1, Math.min(2, p.f))
  s.pieces.push(p); say({ t: 'new', piece: bodyOf(s, p) })
}
/** Which way it looks, on the board: at her, or the way it runs. */
export function faceOf(s, p) {
  const z = zone(p), rel = p.df || p.dl ? (p.df > 0 ? 0 : p.df < 0 ? 2 : p.dl > 0 ? 1 : 3) : p.kind === 'barge' ? 0 : flank(p.f, p.l) ? (p.l > 0 ? 3 : 1) : p.f > 0 ? 2 : 0
  return (s.face + (z === 'corner' && !p.df && !p.dl ? 0 : rel)) % 4
}
export const bodyOf = (s, p) => { const face = faceOf(s, p); return { id: name(p), kind: p.kind, n: p.id, at: at(s, p), face, facing: [...SQUARE.dirs[face]], cells: cellsOf(p).map(([f, l]) => cell(s, f, l)), hull: size(s, p), hullMax: Math.max(p.needs, FOES[p.kind]?.needs ?? (p.kind === 'barge' ? 2 : 1)), mine: p.side === 'mine', ...(FOES[p.kind]?.big ? { big: FOES[p.kind].big } : {}) } }
export const name = (p) => `${p.side === 'foe' ? 'f' : 's'}${p.id}`

/** Who lies before gun g of side S, the nearest first. Her shots pass over her own Torpedo: sent out past a loaded gun, it was wrecked by the side it had come from (2026-12-22). */
const beam = (s, S, g) => s.pieces.filter((p) => zone(p) === S && Math.abs(p.f - 2 + g) <= wide(p) && !(p.side === 'mine' && (p.kind === 'torpedo' || CARDS[p.card]?.past))).sort((a, b) => Math.abs(a.l) - Math.abs(b.l))
/** End Guns: their two guns fire out over that end of her when nobody is beside them.
 *  (Counted 2026-12-22 on Hard: while they never fired sideways they were used in 65 of 100 last fights and won none more than no part at all.) */
const overBow = (s, S, g) => s.parts[g] === 'battery' && !beam(s, S, g).length
/** What a gun looks at, nearest first. */
export function inLane(s, S, g) {
  if (overBow(s, S, g)) { const z = g === 0 ? 'front' : 'back'; return s.pieces.filter((p) => zone(p) === z && Math.abs(p.l - OUT[S]) <= wide(p)).sort((a, b) => ring(a) - ring(b)) }
  return beam(s, S, g)
}
/** The cells a gun's shot flies over, and which way. */
function lane(s, S, g) {
  const end = overBow(s, S, g), to = g === 0 ? 1 : -1
  return { from: gunCell(s, S, g), face: (s.face + (end ? (g === 0 ? 0 : 2) : S === 'L' ? 3 : 1)) % 4, cells: Array.from({ length: end ? FAR - 3 : FAR - 1 }, (_, i) => (end ? cell(s, (4 + i) * to, OUT[S]) : cell(s, 2 - g, (2 + i) * OUT[S]))) }
}
/** The shot that wrecks it: with a Spotter on it, less by one for each small ship out. */
export const size = (s, p) => (p.spotter ? Math.max(1, p.needs - ships(s)) : p.needs)
const watched = (s, p) => ['L', 'R'].some((S) => GUNS.some((g) => inLane(s, S, g)[0] === p))

// ---------------------------------------------------------------- hits
const home = (s, card, shot) => (shot ? s.out : s.parts.includes('deck') ? s.back : s.pile).push(card) // what is shot down is out for this fight
function gone(s, p, why = 'destroyed') {
  s.pieces = s.pieces.filter((q) => q !== p); say({ t: 'gone', id: name(p), at: at(s, p), why }); if (p.kind === 'chain') s.through = 1
  if (p.fighters === 1) home(s, p.flies); if (p.bombers) home(s, p.bombs); if (p.spotter) spotOn(s, p); if (p.kind === 'barge') home(s, p.card, why === 'destroyed')
}
/** Its foe is gone: a Spotter comes home, a drilled one goes on to the foe nearest to that one. */
function spotOn(s, p) { const next = CARDS[p.spotter].on && nearest(s, p).find((q) => q.kind !== 'torpedo' && q.needs > 1 && !q.spotter); if (next) next.spotter = p.spotter; else home(s, p.spotter) }
const nearest = (s, p) => foes(s).filter((q) => q !== p).sort((a, b) => apart(a, p) - apart(b, p) || a.id - b.id)
/** Gives back what is left of the shot. Power against toughness, and no damage stays. */
function hit(s, p, n, by, cell_ = at(s, p)) {
  const tell = (dmg, stopped = 0) => say({ t: 'hit', by, to: name(p), dmg, stopped, cell: cell_, shot: n })
  if (p.side !== 'foe') { tell(1); if (--p.needs > 0) return 0; gone(s, p); return n - 1 }
  const need = size(s, p); if (n < need) { tell(0, n); return 0 }
  tell(need); gone(s, p); return n - need
}
/** A loaded gun takes the hit whole and its card is out for this fight; an open one lets it into her hull.
 *  On Hard a loaded gun stops 1 of it, and the rest costs lights. (2026-12-22: when loaded guns stopped everything, a perfect turn cost nothing, and somebody who had never seen the game won a whole voyage on Hard with all 12 lights. "You're going to take damage", and the play is in how little of it.) */
function hitGun(s, S, g, n, by, who) {
  if (g < 0 || g > 4 || s.over) return
  const c = S && s.guns[S][g], into = !c || s.parts[g] === 'magazine' || CARDS[c.card].open, where = S ? gunCell(s, S, g) : cell(s, 2 - g, 0)
  const shut = c && has(s, 'doors') && !!(s.guns[S][g - 1] || s.guns[S][g + 1]) // Blast Doors: beside another loaded gun. (Counted 2026-12-23, README.md, "What the others are worth": at every loaded gun they halved what a fight costs, and hitting back alone gave nothing.)
  let through = into ? n : s.hard && !shut ? n - 1 : 0; if (through && S && (DEAR.includes(s.parts[g]) || (!c && has(s, 'doors')))) through++; s.hull -= through; s.dark += through
  let lost = null
  if (c) for (const q of s.guns[S]) if (q === c || (q && CARDS[q.card].kin)) q.took = (q.took ?? 0) + 1
  if (c && --c.holds <= 0) { lost = c.card; s.guns[S][g] = null; s.out.push(lost); s.fallen.push(lost); s.gaps[S + g] = 1; s.lost++; if (CARDS[c.card].bites) s.sprung++ }
  say({ t: 'hit', by, to: 'me', dmg: through, stopped: n - through, cell: where, card: c?.card ?? null, lost: !!lost })
  if (s.hull <= 0) { s.over = 'lost'; return }
  if (lost && CARDS[lost].bites && who && s.pieces.includes(who)) {
    for (const p of [who, ...nearest(s, who).slice(0, CARDS[lost].pair ?? 0)]) hit(s, p, CARDS[lost].bites, 'trap')
  }
  else if (shut && who && s.pieces.includes(who)) hit(s, who, DOORS, 'trap')
  if (lost && CARDS[lost].word) { const n = count(s, S) + 1; salvo(s, S, [[S, g, c], ...(CARDS[lost].word > 1 ? firing(s, S) : [])], n) }
}
/** Everybody Pays: whoever hits her this turn is hit for 5; with the drilled one before its shot. Says whether it is still there. */
const PAYS = 5, DOORS = 5, LONG = 3, GALLERY = 4, MAST = 3, BOW = 5
function pay(s, p, before) { if (s.pays && !!CARDS[s.pays].first === before && !s.over && s.pieces.includes(p)) hit(s, p, PAYS, 'trap'); return s.pieces.includes(p) }

// ---------------------------------------------------------------- her turn: three orders, and a side fires when she likes
export const value = (s, c) => CARDS[c.card].count(s, c) + (has(s, 'magazine') && [s.guns.L, s.guns.R].some((l) => l[SEAT.magazine.row] === c) ? 1 : 0)
export const count = (s, S) => s.guns[S].reduce((n, c) => n + (c?.ready ? value(s, c) : 0), 0)

/** Fighters have something to take from it. A Freighter does not shoot, it comes on. */
export const shoots = (p) => p.side === 'foe' && !['crash', 'line', 'chain'].includes(FOES[p.kind]?.shot)
/** A Tug's line is on her. */
export const line_ = (p) => p.kind === 'tug' && p.wait === 0 && beside(zone(p))
const tied = (s) => s.pieces.some(line_)
/** Costs no order: a small ship that has just been called home, or a card whose own words say so: in gun g of side S, or anywhere. */
export const free = (s, c, S, g) => !!(c.free || (CARDS[c.id].ship && s.cast >= s.turn) || CARDS[c.id].free?.(s, S, g))
/** What it costs: an order, or none; Fighters two, once some are lost. (Counted 2026-12-22: a second Fighters brought home 22 voyages of 100 more, far above every other card, now 12, and the first deck, which has one, wins what it did. The lead: "A card that is always right is no choice", "rather by what it asks than by a smaller number".) */
export const price = (s, c, S, g) => (free(s, c, S, g) ? 0 : CARDS[c.id].price?.(s) ?? 1)
/** A drilled Winch brings one ahead or astern round to a side: -5 to port, 5 to starboard. */
export const ROUND = 5
/** i: which card of the hand. A gun card into gun g of side S; a barge beside that gun; fighters and bombers onto x; a torpedo out past gun g of side S; a tow of x along by g, or round to a side. */
export function lay(s, i, S, g, x) {
  const card = s.hand[i]?.id, C = CARDS[card], what = card && base(card)
  const { free: many, own } = s.hand[i] ?? {}, costs = card && price(s, s.hand[i], S, g)
  if (!card || s.orders < costs || s.over) return false
  const t = x !== undefined && s.pieces.find((p) => p.id === x), spent = () => (C.once ? s.out : s.pile).push(card)
  if (C.all) { // it goes to nobody: it is done
    if (C.raise) { if (!s.fallen.length) return false; for (const id of s.fallen.splice(-C.raise)) { s.out.splice(s.out.lastIndexOf(id), 1); s.hand.push({ uid: `${s.turn}r${s.next++}`, id }) } }
    else if (what === 'castoff') { s.cast = s.turn + (C.long ?? 0); draw(s, ships(s)) }
    else if (what === 'pays') s.pays = card
    else return false
    say({ t: 'use', id: card }); spent()
  } else if (what === 'empty' || what === 'allboats') {
    const n = what === 'empty' ? 1 + 2 * ships(s) : 3 * ships(s); // at 3 and 1 for each it was worth more in the other plans' decks than in this one (2026-12-23)
    if (!t || t.side !== 'foe' || t.kind === 'torpedo' || !n) return false
    say({ t: 'use', id: card }); say({ t: 'shot', id: 'me', cells: [], at: at(s, t) }); hit(s, t, n, 'bombers'); if (what === 'empty') home(s, card, !C.returns); else spent()
    won(s)
  } else if (what === 'spotter') {
    if (!t || t.side !== 'foe' || t.kind === 'torpedo' || t.spotter || t.needs < 2) return false
    say({ t: 'use', id: card }); t.spotter = card
  } else if (what === 'tow') {
    if (!t || t.side !== 'foe' || t.kind === 'chain') return false
    const z = zone(t), round = C.round && Math.abs(g) === ROUND && t.kind !== 'torpedo' && (z === 'front' || z === 'back'), [f, l] = round ? [(2 - wide(t)) * (z === 'front' ? 1 : -1), Math.sign(g) * NEAR] : [t.f + g, t.l]
    if ((!round && (!beside(z) || !g || Math.abs(g) > 2 || Math.abs(f) > 2)) || taken(s, t, f, l)) return false
    t.f = f; t.l = l; if (t.kind === 'fireboat') { t.row = f; if (round) t.home = Math.sign(l); t.to = [f, t.home * NEAR] } else if (round && rams(t)) plan(s, t)
    say({ t: 'use', id: card }); say({ t: 'shove', id: name(t), at: at(s, t), by: 'tow' }); s.pile.push(card)
  } else if (what === 'fighters') {
    if (!t || !shoots(t) || t.fighters) return false
    say({ t: 'use', id: card }); if (t.kind === 'torpedo') { say({ t: 'hit', by: card, to: name(t), dmg: 1, stopped: 0, cell: at(s, t) }); gone(s, t); if (!own) home(s, card) } else { t.fighters = own ? 2 : 1; t.flies = card }
  } else if (what === 'bombers') {
    if (!t || t.side !== 'foe' || t.kind === 'torpedo' || t.bombers || watched(s, t)) return false // only where no gun of hers can look
    say({ t: 'use', id: card }); t.bombers = 1; t.bombs = card; t.due = C.due ?? 2
  } else if (what === 'torpedo') {
    // It is as good as the side behind it, and 1 more: with the number of ready guns alone it was used in 34 of 100 fights and cost 4 voyages of 100, now in 73, and gives 14. (2026-12-22: it hit for 5 whatever stood ready, and one of them in twelve cards won 71 of 100 hard fights for a player who only looks at this turn; now none.)
    const f = 2 - g, l = 2 * OUT[S], hits = count(s, S) + 1
    if (!s.guns[S].some((c) => c?.ready) || s.pieces.some((q) => over(q, f, l))) return false
    s.pieces.push({ id: s.next++, kind: 'torpedo', side: 'mine', f, l, df: 0, dl: OUT[S], needs: 1, fresh: 1, hits, ...(C.through ? { through: 1 } : {}) }); say({ t: 'use', id: card }); say({ t: 'new', piece: bodyOf(s, s.pieces.at(-1)) }); s.pile.push(card)
  } else if (what === 'barge') {
    const p = { id: s.next, kind: 'barge', card, side: 'mine', f: 2 - g, l: 2 * OUT[S], needs: 2 }
    if (taken(s, p, p.f, p.l)) return false
    s.next++; s.pieces.push(p); say({ t: 'use', id: card }); say({ t: 'new', piece: bodyOf(s, p) })
  } else {
    if (!S || s.guns[S][g] || s.open[S + g]) return false
    s.guns[S][g] = { card, ready: s.parts[g] === 'magazine' || !!C.quick, holds: C.holds ?? 1, waited: 0 }; say({ t: 'use', id: card })
  }
  if (many > 1) s.hand[i] = { ...s.hand[i], free: many - 1 }; else s.hand.splice(i, 1)
  s.orders -= costs
  return true
}

/** For so many turns a gun that a Water Boat has hit is shut: no card goes in, and the one that lies there does not fire. */
const ICED = 2
/** The guns across her that fire with this side, through a Cross Passage. */
const across = (s, S) => s.parts.map((p, g) => { const c = s.guns[other[S]][g]; return p === 'passage' && c?.ready && CARDS[c.card].shoots && [other[S], g, c] }).filter(Boolean)
/** How strong each shot is if this side fires now; 0 if it cannot: a card that only counts does not fire by itself. */
export function strength(s, S) {
  const n = firing(s, S).length, long = has(s, 'gallery'); if (!n || (long && s.guns[S].filter((c) => c?.ready).length < LONG)) return 0
  return Math.max(1, count(s, S) + across(s, S).reduce((k, [, , c]) => k + value(s, c), 0) + (long ? GALLERY : 0) + (has(s, 'mast') ? (ships(s) > 0 ? MAST : -1) : 0))
}
export const fires = (s, S) => strength(s, S) > 0
/** Small ships of hers that are away: out on the board, or lost in this fight. */
const SMALL = ['barge', 'fighters', 'bombers', 'spotter', 'empty']
export const away = (s) => s.out.filter((c) => SMALL.includes(base(c))).length + s.pieces.reduce((n, p) => n + (p.kind === 'barge') + (p.fighters === 1) + !!p.bombers + !!p.spotter, 0)
/** Whom a side calls home before it fires, by the kind of their card: whoever is out on the board, when it has a Roll Call that is ready. */
export const calls = (s, S) => (s.guns[S].some((c) => c?.ready && CARDS[c.card].calls) ? ['bombers', 'fighters', 'spotter', 'barge'].filter((k) => s.pieces.some((p) => (k === 'barge' ? p.kind === k : k === 'fighters' ? p.fighters === 1 : p[k]))) : [])
/** All of them come back to the hand, and cost no order this turn. (Counted 2026-12-22: orders are scarce here and cards are not. When each still cost one, the card did nothing for The Boats.) */
function callHome(s) {
  const back = (id) => { const c = s.hand.find((q) => q.id === id && q.free && !q.own); if (c) s.hand[s.hand.indexOf(c)] = { ...c, free: c.free + 1 }; else s.hand.push({ uid: `${s.turn}h${s.next++}`, id, free: 1 }) } // one card for all of a kind: ten cards in a hand cannot be read
  for (const p of s.pieces.slice()) {
    if (p.kind === 'barge') { s.pieces = s.pieces.filter((q) => q !== p); say({ t: 'gone', id: name(p), at: at(s, p), why: 'home' }); back(p.card) }
    if (p.fighters === 1) { p.fighters = 0; back(p.flies) }
    if (p.bombers) { p.bombers = 0; back(p.bombs) }
    if (p.spotter) { back(p.spotter); p.spotter = 0 }
  }
  for (const c of s.out) if (SMALL.includes(base(c))) back(c)
  s.out = s.out.filter((c) => !SMALL.includes(base(c)))
}
const firing = (s, S) => s.guns[S].map((c, g) => c?.ready && CARDS[c.card].shoots && [S, g, c]).filter(Boolean)
/** These guns fire, each as strong as n, and stand open; what a wreck leaves of a shot flies on. How many it hit. */
function salvo(s, S, crew, n) {
  let hits = 0
  const all = crew.some(([T, , c]) => T === S && CARDS[c.card].keeps > 1)
  for (const [T, g, c] of crew) {
    if (s.guns[T][g] === c) { s.guns[T][g] = null; (CARDS[c.card].once ? s.out : s.pile).push(c.card); s.open[T + g] = 1 } // one that has just been knocked out is out already
    let left = n
    const { from, face, cells } = lane(s, T, g), met = [], keeps = CARDS[c.card].keeps || (all && T === S)
    for (const p of inLane(s, T, g)) if (left > 0 && s.pieces.includes(p)) {
      const k = Math.abs(beside(zone(p)) ? p.l : p.f) - (beside(zone(p)) ? 2 : 4); met.push([p, left, cells[k]])
      if (p.side !== 'foe') left = p.needs > 1 ? 0 : left - 1; else if (left < size(s, p)) left = 0; else if (!keeps) left -= size(s, p)
    }
    const far = left > 0 ? cells.length : Math.max(0, cells.findIndex((q) => String(q) === String(met.at(-1)?.[2]))) + 1
    say({ t: 'gun', id: 'me', side: S === 'L' ? 'port' : 'starboard', gun: g, from, face, cells: cells.slice(0, far), shot: n })
    for (const [p, k, where] of met) { hits++; hit(s, p, k, c.card, where) }
  }
  return hits
}
/** Every ready gun of the side fires, bow first, each as strong as the whole side; what a wreck leaves of a shot flies on. Then those guns stand open; a card that does not fire has counted, and stays.
 *  (The design's model spends that one too. Counted 2026-12-22: the dull ones win as little as before, NEXT 12 of 42 and not 5, and the three toys keep one rule.) */
export function fire(s, S) {
  const guns = s.guns[S]
  if (s.over || !fires(s, S)) return false
  const n = strength(s, S)
  guns.forEach((c, g) => { if (c?.ready && CARDS[c.card].calls) { guns[g] = null; (CARDS[c.card].again ? s.pile : s.out).push(c.card); s.open[S + g] = 1; callHome(s) } }) // first, so that a Tug is out of the way of the shots
  const crew = firing(s, S).concat(across(s, S)), hands = crew.map(([T, , c]) => T === S && CARDS[c.card]).filter((C) => C.reload), hits = salvo(s, S, crew, n)
  if (hands.length) { for (const [T, g] of crew) if (T === S) delete s.open[T + g]; s.orders += hands.filter((C) => C.more).length } // Quick Hands: those guns take a card at once
  say({ t: 'side', id: 'me', side: S === 'L' ? 'port' : 'starboard', by: 'guns', hits, shot: n, all: crew.length >= 5 })
  won(s)
  return true
}

/** Second Engine: she draws ahead, at once. What is beside her falls back n guns along her; past her stern nobody can shoot at her until it is beside her again. */
function slide(s, n) {
  for (const p of s.pieces.slice().sort((a, b) => a.f - b.f)) if (beside(zone(p)) && p.kind !== 'barge' && p.kind !== 'chain') { const [f, l] = room(s, p, p.f - n, p.l); p.f = f; p.l = l; if (p.kind === 'fireboat') p.row = Math.max(-1, Math.min(2, f)); say({ t: 'go', id: name(p), at: at(s, p) }) }
}
/** With an Anchor the wheel costs no order. (Counted 2026-12-22 on Hard: when it only answered at once, it won 13 last fights of 100 more than no part; now 22.) */
export const helmFree = (s) => s.parts.includes('anchor')
/** What the wheel costs in orders: a Boat Yard takes one more. (With a card fewer each turn as its price, whoever sails The Boats came through 54 of 100 roads with it and 67 without: README.md, 2026-12-23.) */
export const wheelCosts = (s) => (helmFree(s) ? 0 : has(s, 'boatyard') ? 2 : 1)
/** After that swing the anchor is hauled in, and for so many turns the wheel does not answer. (The lead, 2026-12-23: "a great deed, not a habit". When it cost nothing, 96 of 100 roads through the Harbor on Hard, with no part 73.) */
const HAUL = 2
/** She swings at the end of the next turn; with an Anchor at the end of this one. how 'fires': the Second Engine, at once, once a turn.
 *  (The lead, 2026-12-22: "A part must change what she does in the very next fight". Counted: an Anchor that was good for once a fight and shook every loaded card was used in 1 of 100 fights, now in all; an engine that drew ahead only after the shots in 11, now in 80.) */
export function wheel(s, by, how) {
  const costs = how ? 1 : wheelCosts(s)
  if (s.over || s.orders < costs) return false
  if (how === 'fires') { if (!s.parts.includes('fires') || s.ran === s.turn) return false; s.ran = s.turn; s.orders--; say({ t: 'order', is: 'done', what: 'ahead' }); slide(s, 2); return true }
  if (s.helm || s.haul) return false
  s.helm = { by, in: s.delay }
  s.orders -= costs
  say({ t: 'order', is: 'given', what: 'wheel', by, in: s.delay })
  return true
}
/** The last one alone turns away and the fight is won. It stays while it is astern of her, where she has no guns, and while one hit of it could sink her within two turns.
 *  (The lead, 2026-12-22, when somebody waited two turns for a Freighter that could do nothing: "A fight is over when nothing can change any more". Counted: README.md.) */
export const last = (s) => { const left = foes(s).filter((p) => p.kind !== 'torpedo'); return !s.over && !s.late.length && left.length === 1 ? left[0] : null }
const soon = (p) => (!rams(p) ? p.wait : beside(zone(p)) ? ring(p) - NEAR : 9) // at which END it strikes, 0 the next one; her bow turns a Freighter off
const stays = (s, p) => zone(p) === 'back' || p.kind === 'chain' || (s.hull <= FOES[p.kind].most && soon(p) < 2) // (The lead, 2026-12-22, when somebody with one light left loaded for two turns against a Freighter far out: "Can the last one alone turn away sooner?")
/** The end of a fight that is won. A Workshop has a district at work again for every two cards that were knocked out. (Counted 2026-12-23: such a card back in the hand was worth less than nothing, and back in its gun next to nothing: README.md, "What the others are worth".) */
const wins = (s) => { s.over = 'won'; const back = has(s, 'bench') ? Math.min(s.lost >> 1, s.hullMax - s.hull) : 0; if (back > 0) { s.hull += back; say({ t: 'mend', n: back }) } }
function won(s) {
  if (s.through) { wins(s); return }
  if (s.over || s.late.length) return
  const p = last(s); if (p ? stays(s, p) : foes(s).some((q) => q.kind !== 'torpedo')) return
  if (p) { const side = flank(p.f, p.l); say({ t: 'turn', id: name(p), at: at(s, p), face: (faceOf(s, p) + 2) % 4, by: 2, pivot: 0 }); say({ t: 'go', id: name(p), at: cell(s, side ? p.f : p.f + 2 * Math.sign(p.f), side ? p.l + 2 * Math.sign(p.l) : p.l) }); gone(s, p, 'left') }
  wins(s)
}

// ---------------------------------------------------------------- END: they shoot, bombs fall, they go, torpedoes run, she swings
/** Who shoots at this END and at which guns. Whatever is in line with her shoots; S is null for the bridge, between the two sides. */
export function shots(s) {
  return s.pieces.filter((p) => p.side === 'foe' && p.wait === 0 && FOES[p.kind] && !['crash', 'line'].includes(FOES[p.kind].shot) && !hides(s, p)).map((p) => {
    const z = zone(p), shot = FOES[p.kind].shot, e = z === 'front' ? 0 : 4
    const does = (hits) => (shot === 'board' ? { p, z, hits: [], board: 1 } : shot === 'ice' ? { p, z, hits: [], ice: hits } : { p, z, hits })
    if (z === 'corner') return FOES[p.kind].lobs && !p.near ? does((p.f > 0 ? [0, 1] : [4, 3]).map((g) => [p.l < 0 ? 'L' : 'R', g])) : null // the two guns nearest to it
    if (shot === 'chain') return z === 'front' ? { p, z, hits: [[null, 0]] } : null
    if (shot === 'rake') return z === 'back' && p.l ? { p, z, hits: [4, 3, 2, 1, 0].map((g) => [p.l < 0 ? 'L' : 'R', g]) } : null
    if (shot === 'torpedo') return { p, z, hits: [], torpedo: 1 }
    if (shot === 'through' && !beside(z)) return { p, z, hits: GUNS.map((g) => [null, g]) } // from end to end of her, a light in each of five places
    const two = shot === 'two' || shot === 'ice'
    if (beside(z)) { const g = 2 - p.f; return does(two ? [[z, g], [z, g + (g < 4 ? 1 : -1)]] : [[z, g]]) }
    return does(two ? [['L', e], ['R', e]] : [[p.l < 0 ? 'L' : p.l > 0 ? 'R' : null, e]])
  }).filter(Boolean)
}
/** It waits behind a Freighter, and does not shoot. */
export const hides = (s, p) => beside(zone(p)) && rams(between(s, p))
const between = (s, p) => { const z = zone(p); return s.pieces.filter((q) => q !== p && zone(q) === z && over(q, beside(z) ? p.f : q.f, beside(z) ? q.l : p.l) && ring(q) < ring(p)).sort((a, b) => ring(a) - ring(b))[0] }
/** From where it is to the edge of her hull, cell by cell. */
const line = (s, p) => { const z = zone(p), out = []; for (let r = ring(p) - 1; r > (beside(z) ? 1 : 3); r--) out.push(beside(z) ? cell(s, p.f, r * Math.sign(p.l)) : cell(s, r * Math.sign(p.f), p.l)); return out }

function shoot(s, { p, z, hits, torpedo, board, ice }) {
  p.wait = FOES[p.kind].load
  const by = name(p)
  if (p.fighters) { const safe = CARDS[p.flies].returns; if (p.fighters === 1) home(s, p.flies, !safe); p.fighters = 0; say({ t: 'shot', id: by, cells: [], at: at(s, p) }); say({ t: 'hit', by, to: 'fighters', dmg: 0, stopped: 0, cell: at(s, p), card: 'fighters', lost: !safe }); return }
  if (torpedo) {
    const [df, dl] = { L: [0, 1], R: [0, -1], front: [-1, 0], back: [1, 0] }[z], t = { id: s.next++, kind: 'torpedo', side: 'foe', f: p.f + df, l: p.l + dl, df, dl, needs: 1, wait: 1, to: null, fresh: 1 }
    const q = s.pieces.find((o) => over(o, t.f, t.l))
    if (q) { say({ t: 'shot', id: by, cells: [at(s, t)], at: at(s, t) }); hit(s, q, 3, by); return }
    s.pieces.push(t); say({ t: 'new', piece: bodyOf(s, t) }); return
  }
  const lobs = z === 'corner', b = p.kind !== 'chain' && !lobs && between(s, p), cells = lobs ? [1, 2].map((k) => cell(s, p.f - k * Math.sign(p.f), p.l - k * Math.sign(p.l))) : line(s, p); if (lobs) p.near = 1
  if (b) { const c = beside(z) ? cell(s, p.f, b.l) : cell(s, b.f, p.l); say({ t: 'shot', id: by, cells: cells.slice(0, 1 + cells.findIndex((q) => String(q) === String(c))), at: c }); if (!board && !ice) hit(s, b, 3, by, c); return }
  if (board) { s.fewer = 1; say({ t: 'shot', id: by, cells, at: cell(s, z === 'front' ? 3 : z === 'back' ? -3 : Math.max(-2, Math.min(2, p.f)), beside(z) || z === 'corner' ? Math.sign(p.l) : 0) }); say({ t: 'board', id: by }); return }
  if (ice) { const on = ice.map(([S, g]) => gunCell(s, S, g)); say({ t: 'shot', id: by, cells: [...cells, ...on], at: on.at(-1) }); for (const [i, [S, g]] of ice.entries()) { s.ice[S + g] = ICED + 1; say({ t: 'ice', id: by, cell: on[i] }) } return }
  if (!pay(s, p, true)) return
  const on = hits.map(([S, g]) => (S ? gunCell(s, S, g) : cell(s, 2 - g, 0)))
  if (shotOf(p) === 'rake') cells.push(cell(s, -3, p.l)); else if (!beside(z) && !lobs) cells.push(cell(s, 3 * Math.sign(p.f), p.l))
  say({ t: 'shot', id: by, cells: [...cells, ...on], at: on.at(-1), ...(shotOf(p) === 'through' && z === 'front' ? { falls: `${by}.${s.turn}` } : {}) })
  for (const [i, [S, g]] of whole(s, hits).entries()) hitGun(s, S, g, (shotOf(p) === 'chain' ? FOES.chain.blow : shotOf(p) === 'rake' || (shotOf(p) === 'through' && !S) ? 1 : 2) + (!i && z === 'front' && has(s, 'ironbow')), by, p) // the last is the Iron Bow's price
  if (p.kind === 'chain') p.needs = Math.max(1, p.needs - FOES.chain.gives)
  pay(s, p, false)
}
const shotOf = (p) => FOES[p.kind].shot
/** A drilled Shutter takes the whole shot that hits it. */
const whole = (s, hits) => { const on = hits.find(([S, g]) => S && CARDS[s.guns[S][g]?.card]?.whole && s.parts[g] !== 'magazine'); return on ? [on] : hits }

/** Behind a Freighter that comes on, in one of its three rows: there Toll Boats and Torpedo Boats of its side wait until it is gone, and hold their fire. So her shots have a row worth waiting for.
 *  Not in the design. Counted 2026-12-22 in Behind each other: a shot goes through two foes in 17 of 24 fights with One Great Side (6 of 12 before), in 11 of 24 with Give It Back (2 of 12), in 3 of 24 with the boats. */
function lee(s, p) {
  for (const b of foes(s)) if (rams(b) && beside(zone(b)) && ring(b) > NEAR && zone(b) === zone(p)) {
    const l = Math.sign(b.l) * ring(b), rows = [0, 1, -1].map((f) => [f, l]).filter(([f, k]) => !s.pieces.some((q) => q !== p && q !== b && q.to && q.to[0] === f && q.to[1] === k)).sort((x, y) => Math.abs(x[0] - p.f) - Math.abs(y[0] - p.f))
    if (rows.length) return rows[0]
  }
}
/** Where it goes at END, said when the turn begins: one rule each, and each reads her guns as they are then. */
export function plan(s, p) {
  if (p.kind === 'torpedo') return
  const n = (S) => s.guns[S].filter(Boolean).length, emptier = n('L') < n('R') ? -1 : n('R') < n('L') ? 1 : p.l < 0 ? -1 : 1, mine = p.l < 0 ? 'L' : 'R'
  const behind = (p.kind === 'toll' || p.kind === 'torpedoer') && lee(s, p)
  if (behind) { p.to = behind; p.lee = 1; return } p.lee = 0
  if (p.kind === 'toll') {
    const from = Math.max(0, Math.min(4, 2 - p.f)); let least = 99
    p.to = [2 - from, p.l < 0 ? -NEAR : NEAR]
    for (const S of ['L', 'R']) for (const g of GUNS) if (!s.guns[S][g] && !s.pieces.some((q) => q !== p && q.to && q.to[0] === 2 - g && Math.sign(q.to[1]) === OUT[S])) { const w = Math.abs(g - from) + (S === mine ? 0 : 5.5); if (w < least) { least = w; p.to = [2 - g, NEAR * OUT[S]] } }
  } else if (p.kind === 'fireboat') p.to = [p.row, NEAR * p.home]
  else if (FOES[p.kind].lobs) p.to = zone(p) === 'corner' && !p.near ? [p.f, p.l] : [Math.max(-1, Math.min(2, p.f)), p.l < 0 ? -NEAR : NEAR]
  else if (p.kind === 'pilot') p.to = [-NEAR - 1, n('L') === n('R') ? (p.l < 0 ? -1 : 1) : -emptier]
  else if (p.kind === 'torpedoer') p.to = [0, FAR * emptier]
  else if (p.kind === 'gunbarge' || p.kind === 'chain') p.to = [NEAR + 1, 0]
  else if (p.kind === 'tug') { if (line_(p)) p.to = [p.f, p.l]; else { p.to = [Math.max(-2, Math.min(2, p.f)), NEAR * emptier]; p.wait = 1 } } // once its line is fast it stays there
  else { // the icebreaker: on whichever side of her it is, it comes on, and a friend in its way holds it off
    const z = zone(p); p.hits = 0; p.wait = 9
    if (z === 'corner') { p.to = [0, FAR * emptier]; return }
    const ends = !beside(z), way = s.pieces.filter((q) => q !== p && q.side === 'foe' && q.kind !== 'torpedo' && !q.lee && zone(q) === z && ring(q) < ring(p) && Math.abs(ends ? q.l : q.f) <= 1).map(ring), hold = way.length ? Math.max(...way) + 1 : 0, r = Math.max(hold, ring(p) - 1)
    if (r < NEAR) p.hits = emptier
    const d = Math.max(NEAR, r)
    p.to = { front: [d, 0], back: [-d, 0], L: [0, -d], R: [0, d] }[z]
    p.wait = hold ? 9 : ring(p) - NEAR
  }
}
export const plans = (s) => { for (const p of s.pieces) if (p.side === 'foe') p.to = null; for (const p of heavyLast(s)) plan(s, p) } // the big one goes last

function go(s, p) {
  if (p.kind === 'torpedo') return
  let [f, l] = p.to ?? [p.f, p.l]
  if (rams(p) && p.hits) {
    const z = zone(p), S = p.l < 0 ? 'L' : 'R', by = name(p), barge = s.pieces.find((q) => q.kind === 'barge' && zone(q) === z && Math.abs(q.f) <= 1), cells = line(s, p)
    if (z === 'front' && has(s, 'ironbow') && size(s, p) <= BOW) { say({ t: 'shot', id: by, cells: [...cells, cell(s, 3, 0)], at: cell(s, 3, 0) }); say({ t: 'hit', by: 'her bow', to: by, dmg: p.needs, stopped: 0, cell: at(s, p) }); gone(s, p) }
    else if (z === 'front') { p.needs = Math.max(1, p.needs - 1); say({ t: 'shot', id: by, cells: [...cells, cell(s, 3, 0)], at: cell(s, 3, 0) }); say({ t: 'hit', by: 'her bow', to: by, dmg: 1, stopped: 0, cell: at(s, p) }) }
    else if (barge) { say({ t: 'shot', id: by, cells, at: at(s, barge) }); say({ t: 'hit', by, to: name(barge), dmg: barge.needs, stopped: 0, cell: at(s, barge) }); gone(s, barge) }
    else if (pay(s, p, true)) { const on = z === 'back' ? [['L', 4], ['R', 4], [null, 4]] : [[S, 1], [S, 2], [S, 3]]; say({ t: 'shot', id: by, cells: [...cells, ...on.map(([T, g]) => (T ? gunCell(s, T, g) : cell(s, 2 - g, 0)))], at: z === 'back' ? cell(s, -3, 0) : gunCell(s, S, 2) }); for (const [T, g] of whole(s, on)) hitGun(s, T, g, FOES[p.kind].blow, by, p); pay(s, p, false) }
    if (s.over || !s.pieces.includes(p)) return
    f = 0; l = FAR * p.hits; p.hits = 0
  }
  [f, l] = room(s, p, f, l)
  if (f !== p.f || l !== p.l) { p.f = f; p.l = l; say({ t: 'go', id: name(p), at: at(s, p) }) }
  if (!rams(p) && p.wait > 0) p.wait--
}
const under = (p) => Math.abs(p.f) <= 3 && Math.abs(p.l) <= 1

/** Hers runs three cells. Theirs is launched one turn and home at the next END. Into the first thing it meets. */
function run(s, t) {
  const steps = t.side === 'foe' ? (t.fresh ? 1 : 9) : t.fresh ? 2 : 3
  t.fresh = 0
  for (let k = 0; k < steps && s.pieces.includes(t); k++) {
    t.f += t.df; t.l += t.dl
    const q = s.pieces.find((p) => p !== t && over(p, t.f, t.l))
    if (q || under(t)) say({ t: 'held', id: name(t), by: q ? name(q) : 'me' })
    if (q) { const left = hit(s, q, t.side === 'mine' ? t.hits : 3, t.side === 'mine' ? 'torpedo' : name(t), at(s, t)); if (t.through && left > 0) t.hits = left; else gone(s, t, 'spent') }
    else if (under(t)) {
      const by = name(t)
      if (t.dl) for (const d of [0, -1, 1]) hitGun(s, t.dl > 0 ? 'L' : 'R', 2 - t.f + d, 2, by); else for (const S of ['L', 'R']) hitGun(s, S, t.df > 0 ? 4 : 0, 2, by)
      gone(s, t, 'spent')
    } else if (Math.abs(t.f) > FAR || Math.abs(t.l) > FAR) { t.f -= t.df; t.l -= t.dl; gone(s, t, 'left') } else say({ t: 'go', id: name(t), at: at(s, t) })
  }
}
function swing(s, by) {
  s.face = (s.face + by + 4) % 4
  say({ t: 'turn', id: 'me', at: [MID, MID], face: s.face, by, pivot: 0 })
  for (const p of s.pieces) {
    if (p.kind === 'barge') { say({ t: 'shove', id: name(p), at: at(s, p), by: 'me' }); continue } // it is made fast to her, and comes round with her
    const q = by < 0 ? (a, b) => [-b || 0, a] : (a, b) => [b, -a || 0];
    [p.f, p.l] = q(p.f, p.l); if (p.df || p.dl) [p.df, p.dl] = q(p.df, p.dl)
  }
}

/** Her emptier side; with both alike, the one it was meant for. */
const quieter = (s, or) => { const n = (S) => s.guns[S].filter(Boolean).length; return n('L') < n('R') ? -1 : n('R') < n('L') ? 1 : or }

export function end(s) {
  if (s.over) return s
  const flew = s.pieces.some((p) => p.fighters), lost = s.lost
  const held = tied(s)
  if (s.helm && !held) say({ t: 'order', is: s.helm.in > 1 ? 'begins' : 'done', what: 'wheel', by: s.helm.by, in: s.helm.in - 1 })
  for (const a of shots(s)) if (s.pieces.includes(a.p) && !s.over) shoot(s, a)
  if (s.over) return s
  const n = 2 + 2 * ships(s), due = s.pieces.filter((p) => p.bombers && --p.due <= 0); for (const p of due) p.bombers = 0 // all that strike now strike together: the first came home before the second had hit, which then found one ship less (a player, 2026-12-22, counted 6 on a 5 that stayed afloat)
  for (const p of due) { home(s, p.bombs); say({ t: 'shot', id: 'me', cells: [], at: at(s, p) }); hit(s, p, n, 'bombers') }
  for (const p of heavyLast(s)) if (s.pieces.includes(p) && !s.over) go(s, p)
  if (s.over) return s
  for (const t of s.pieces.filter((p) => p.kind === 'torpedo')) if (!s.over) run(s, t)
  if (s.over) return s
  const by = s.helm && !held && --s.helm.in <= 0 ? s.helm.by : 0
  if (by && helmFree(s)) s.haul = HAUL; else if (s.haul) s.haul--
  s.came = by ? 1 : 0 // she has swung: Hard Over counts 3 for one turn
  if (by) { swing(s, by); s.helm = null; for (const c of [...s.guns.L, ...s.guns.R]) if (c) c.swung = 1 }
  if (has(s, 'ironbow')) { const p = foes(s).filter((q) => zone(q) === 'front' && q.kind !== 'torpedo').sort((a, b) => a.f - b.f)[0]; if (p && size(s, p) <= BOW) { say({ t: 'hit', by: 'her bow', to: name(p), dmg: p.needs, stopped: 0, cell: at(s, p) }); gone(s, p) } }
  for (const S of ['L', 'R']) for (const [g, c] of s.guns[S].entries()) if (c) { if ((c.ready || s.ice?.[S + g] || CARDS[c.card].early) && CARDS[c.card].waits?.(s, c, flew)) c.waited++; c.ready = true }
  for (const e of s.late.filter((q) => q.t === s.turn)) come(s, e.kind, e.f, e.quiet ? Math.abs(e.l) * quieter(s, Math.sign(e.l)) : e.l, e.wait ?? 1, e.quiet)
  s.late = s.late.filter((e) => e.t !== s.turn)
  won(s)
  s.turn++
  if (s.over) return s
  s.fellB = s.fell; s.fell = s.lost - lost; s.pays = null
  s.open = {}; s.orders = RULES.orders - (s.fewer ?? 0); s.fewer = 0; thaw(s); s.pile.push(...s.hand.filter((c) => !c.own).flatMap((c) => Array(c.free ?? 1).fill(c.id))); s.hand = s.back.map((id, i) => ({ uid: `${s.turn}b${i}`, id })); s.back = []
  plans(s); draw(s, draws(s)); fly(s)
  return s
}

/** A turn less for every gun that is shut with ice; what lies in one that still is does not count and does not fire. */
function thaw(s) { for (const k of Object.keys(s.ice ?? {})) if (--s.ice[k] > 0) { s.open[k] = 1; const c = s.guns[k[0]][k[1]]; if (c) c.ready = false } else delete s.ice[k] }
/** What it costs her when p, ahead of her, fires or is run against: 1 more over an Iron Bow. */
export const blow = (s, p) => (FOES[p.kind].blow ?? 5) + (has(s, 'ironbow') ? 1 : 0)
/** The shot of a Gun Barge ahead of her, told from two turns before: the cells from its bow to her stern. (../board/README.md: falls) */
export const falls = (s) => s.pieces.filter((p) => (p.kind === 'gunbarge' || p.kind === 'chain') && zone(p) === 'front' && p.wait <= 2 && (p.kind === 'chain' || !between(s, p))).map((p) => ({ id: `${name(p)}.${s.turn + p.wait}`, by: name(p), kind: p.kind, in: p.wait + 1, n: blow(s, p), cells: [...line(s, p), cell(s, 3, p.l), ...(p.kind === 'chain' ? [] : GUNS.map((g) => cell(s, 2 - g, 0)))], at: cell(s, p.kind === 'chain' ? 3 : 2, 0) }))
