// Full Side on the shared table: core.mjs in the words of ../players/README.md and ../board/README.md. Squares only.
import { WORDS } from './words.mjs'
import { CARDS, FAR, FOES, GUNS, NEAR, OUT, ROUND, RULES, SEAT, SIZE, START, base, blow, bodyOf, calls, cell, cellsOf, clone, end, falls, fire, fires, free, gunCell, hides, inLane, last, line_, lay, listen, newFight, price, rams, ring, shoots, shots, shuffle, strength, value, wheel, wheelCosts, zone } from './core.mjs'
import { FIGHTS, FIRST, HARD, LAST, TRADES } from './road.mjs'

export const GRID = 'square', TURNS = { pitch: 0.74 } // the picture turns with her: port is always up, starboard always down
// Counted 2026-12-22 with the design's players, 10 to 12 fights each. The first fight: THREE 12 of 12 in 4 turns with one swing, NEXT 8, and nobody who leaves the wheel alone.
// Two hard ones and, for a strong deck, two long ones, 24 fights with each deck: THREE 182 of 192, NEXT 83, HIDE 53, TAIL 49, PARK 9.
// hard: who comes on Hard, and what the fight says of itself there. A Gun Barge lies ahead of her from the first turn, and in the two long ones a Laden Freighter comes at the end of it: both have to be answered two turns early, by the wheel and a side of 8.
// The others stand on both sides in the same turn, or come to the side she loads less. Counted on whole voyages: README.md.
export const LINEUPS = [
  { id: 'quay', name: 'Off the quay', about: 'One of them is astern: only the wheel brings it to your guns.', foes: [[0, 'toll', 1, -4], [0, 'pilot', -5, 1, 5], [2, 'toll', -1, 4]],
    hard: { about: 'A Gun Barge lies ahead, a Chaser astern: only the wheel brings them to your guns.', foes: [[0, 'toll', 1, -4], [0, 'pilot', -5, 1, 5], [2, 'toll', -1, 4], [0, 'fireboat', 0, 4, 2], [0, 'fireboat', 0, -4, 2], [3, 'torpedoer', 0, 6, 2], [0, 'gunbarge', 5, 0, 5]] } },
  // The second Freighter lies behind the first: a side fired at once meets one, held a turn it goes through both (the lead, 2026-12-22). Counted: THREE takes both with one side in 88 of 100 fights and wins 98, PLAIN in 17 and wins 48; before, twelve plain Charges won 98 for PLAIN, now none.
  { id: 'ice', name: 'Two Freighters', about: 'They come one behind the other. Fire at once and meet one, or hold a turn and go through both?', foes: [[0, 'torpedoer', 0, 6], [1, 'breaker', 0, -6], [2, 'fireboat', 0, 4], [3, 'breaker', 0, -6], [3, 'pilot', -5, -1]],
    hard: { about: 'They come one behind the other, and a Gun Barge lies ahead. Hold your fire for both, or turn a full side to the Barge first?', foes: [[0, 'torpedoer', 0, 6], [1, 'breaker', 0, -6], [2, 'fireboat', 0, 4, 1], [3, 'breaker', 0, -6], [5, 'fireboat', 0, 4, 1, 1], [0, 'gunbarge', 5, 0, 4]] } },
  { id: 'night', name: 'Torpedoes at night', about: 'The boat, the torpedo, or whoever stands between?', foes: [[0, 'torpedoer', 0, 6], [0, 'fireboat', 0, -4], [2, 'toll', 2, 5], [3, 'torpedoer', 0, -6], [4, 'pilot', -5, 1], [5, 'toll', 0, 4]],
    hard: { about: 'Torpedoes come from the sides, and a Gun Barge lies ahead. Which do you turn to, and when?', foes: [[0, 'torpedoer', 0, 6], [0, 'fireboat', 0, -4, 1], [2, 'fireboat', 0, 4, 1, 1], [3, 'torpedoer', 0, -6], [4, 'pilot', -5, 1], [5, 'toll', 0, 4], [0, 'gunbarge', 5, 0, 4]] } },
  { id: 'three', deck: 'great', name: 'Three Freighters', about: 'Many foes, for a strong deck. A full side, and the other one full before the next Freighter.', foes: [[0, 'breaker', 0, -6], [0, 'fireboat', 0, 4], [1, 'toll', 1, -4], [2, 'pilot', -5, 1], [3, 'breaker', 0, 6], [4, 'torpedoer', 0, -6], [5, 'fireboat', 0, -4], [6, 'breaker', 0, -6], [7, 'toll', 1, 4]],
    hard: { about: 'A Laden Freighter comes behind them, and a Gun Barge lies ahead. Your bow for the one, a full side for the other.', foes: [[0, 'breaker', 0, -6], [0, 'fireboat', 0, 4, 1], [1, 'laden', 0, 6], [2, 'pilot', -5, 1], [3, 'breaker', 0, 6], [3, 'fireboat', 0, 4, 1, 1], [4, 'torpedoer', 0, -6], [5, 'fireboat', 0, -4, 1], [5, 'fireboat', 0, 4, 1, 1], [6, 'breaker', 0, -6], [0, 'gunbarge', 5, 0, 4]] } },
  { id: 'behind', deck: 'great', name: 'Behind each other', about: 'Many foes, for a strong deck. The small ones hide behind a Freighter: wait until the row is full, and shoot through both.', foes: [[0, 'breaker', 0, -6], [0, 'toll', 1, -4], [0, 'fireboat', 0, 4], [2, 'pilot', -5, -1], [3, 'breaker', 0, 6], [3, 'toll', 0, 4], [4, 'fireboat', 0, -4], [6, 'breaker', 0, -6], [6, 'torpedoer', 0, -6]],
    hard: { about: 'Small ones hide behind a Freighter, a Laden one comes on the other side, and a Gun Barge lies ahead. Which side do you fill first?', foes: [[0, 'breaker', 0, -6], [0, 'toll', 1, -4], [0, 'fireboat', 0, 4, 1], [1, 'laden', 0, 6], [3, 'breaker', 0, -6], [3, 'toll', 0, 4], [3, 'fireboat', 0, 4, 1, 1], [4, 'fireboat', 0, -4, 1], [5, 'fireboat', 0, 4, 1, 1], [6, 'torpedoer', 0, -6], [0, 'gunbarge', 5, 0, 4]] } },
]
const PLAIN = [...Array(8).fill('shell'), 'shutter', 'shutter', 'barge', 'barge'], more = (...cards) => [...PLAIN.slice(1), ...cards] // what the three built decks grew from
/** Three fights in a row: ../board/voyage.js. */
export const VOYAGE = {
  fights: ['quay', ['ice', 'night'], ['three', 'behind']], mends: { regular: 4, hard: 2 },
  // One pool for each plan, so that every offer has a card of each; a card comes twice, both in the next first hand, and nothing leaves. (The lead, 2026-12-22: "Two of the card come, both in the next first hand, nothing leaves", "one card of each of the three plans in every offer".)
  copies: 2, fresh: true, cards: [['breath', 'double', 'fighters'], ['bombers', 'barge', 'lamp'], ['grudge', 'trap']], // no Torpedo and no third Shutter: with any other card they won no more than nothing (README.md). Never a Charge, and no second Winch: it was used 0.4 times a fight and cost 6 voyages of 100
  parts: [{ id: 'battery' }, { id: 'passage' }, { id: 'deck' }, { id: 'magazine' }, { id: 'anchor', moves: true }, { id: 'fires', moves: true }],
}
export const DECKS = {
  first: START,
  great: more('double', 'double', 'breath', 'breath', 'fighters', 'fighters'), // the Fighters take the shot that is aimed at the side that waits
  boats: [...PLAIN.slice(3), 'barge', 'barge', 'lamp', 'lamp', 'fighters', 'fighters', 'bombers', 'bombers'],
  anvil: more('grudge', 'grudge', 'trap', 'trap', 'shutter'),
}
export const PARTS = { great: ['battery', null, 'passage'], boats: [null, null, null, null, 'deck'], anvil: [null, null, 'passage', 'anchor'] }
/** What the road she sails takes from this toy: ../../run/README.md; its own fights: road.mjs. */
const road = (ids) => ids.map((id) => `road.${id}`)
export const ROAD = {
  trades: ['One Great Side', 'The Boats', 'Give It Back'],
  cards: { double: [0, 'plain'], fighters: [0, 'plain'], breath: [0, 'seldom'], barge: [1, 'plain'], lamp: [1, 'seldom'], bombers: [1, 'plain'], trap: [2, 'plain'], grudge: [2, 'seldom'],
    allfive: [0, 'plain'], follow: [0, 'plain'], runon: [0, 'plain'], reload: [0, 'seldom'], weight: [0, 'old'],
    castoff: [1, 'plain'], convoy: [1, 'plain'], spotter: [1, 'seldom'], empty: [1, 'plain'], allboats: [1, 'old'],
    plate: [2, 'plain'], putback: [2, 'plain'], gap: [2, 'plain'], word: [2, 'plain'], reckon: [2, 'seldom'], pays: [2, 'old'] },
  drilled: Object.fromEntries(Object.keys(CARDS).filter((id) => id.endsWith('*')).map((id) => [base(id), id])),
  ships: { tug: 'barge', fighters: 'fighters', third: 'bombers' },
  parts: { battery: 'small', ironbow: 'small', mast: 'small', passage: 'small', bench: 'small', deck: 'small', doors: 'great', magazine: 'great', gallery: 'great', boatyard: 'great' }, seats: Object.fromEntries(Object.entries(SEAT).map(([id, { row }]) => [id, row])),
  ways: ['anchor', 'fires'],
  lineups: FIGHTS,
  fights: { first: road(FIRST), trades: TRADES.map(road) },
  hard: HARD,
  last: LAST,
  opens: Object.fromEntries(FIGHTS.map(({ id, foes }) => [id, foes.map(([, kind]) => kind).find((kind) => FOES[kind].lobs)]).filter(([, kind]) => kind)), // whose first blow it is
  next: ['tailed', 'underWay', 'first'],
}
/** On the road a fight grows with the stop it stands at (`at`): from the third on somebody more comes, `more` in road.mjs, and from the sixth on everybody is one size heavier. (The lead, 2026-12-23, after two people had come through the Harbor on Hard nearly unhurt: "so that a volley no longer ends it". Counted: README.md, "A fight grows".) */
export const GROWS = { more: 3, heavy: 6 }
/** A harder start: one Chaser more, already astern; the wheel over, for no order; everybody's timer one less. */
const TAIL = [0, 'pilot', -5, -1, 4]
const PIECE = { battery: 'twin', ironbow: 'plating', doors: 'plating', magazine: 'turret', mast: 'claw', passage: 'plating', gallery: 'twin', bench: 'claw', anchor: 'anchor', fires: 'thruster', deck: 'hangar', boatyard: 'hangar' }
export const NAMES = Object.fromEntries(Object.entries(WORDS.cards).map(([id, c]) => [id, c.name]))
const SIDE = { L: 'port', R: 'starboard' }, OF = { port: 'L', starboard: 'R' }, HULL = { hard: 12, regular: 18 }

/** deck: one of DECKS, or on a voyage or a road what she has by now: { deck, parts: which ones, lights: what is left of them, of: how many there are, next: the harder starts }. */
export function start(seed, lineup, difficulty = 'hard', deck = LINEUPS.find((l) => l.id === lineup).deck ?? 'first') {
  const on = [...LINEUPS, ...ROAD.lineups].find((l) => l.id === lineup), stop = deck.at ?? 1, hard = difficulty === 'hard' ? 1 : 0, next = deck.next ?? [], foes = [...(hard && on.hard || on).foes, ...(stop >= GROWS.more && on.more || []), ...(next.includes('tailed') ? [TAIL] : [])], hull = deck.of ?? HULL[difficulty]
  if (typeof deck === 'string') return newFight(seed, foes, { deck: DECKS[deck], parts: PARTS[deck], hull, hard })
  const parts = []; for (const id of deck.parts ?? []) parts[SEAT[id].row] = id
  const s = newFight(seed, foes, { deck: deck.deck, parts, hull, hard, taken: deck.taken, heavy: +(stop >= GROWS.heavy) }); s.hull = deck.lights ?? hull
  if (next.includes('underWay')) { const { orders } = s; wheel(s, seed % 2 ? 1 : -1); s.orders = orders }
  if (next.includes('first')) for (const p of s.pieces) if (p.wait > 0) p.wait--
  return s
}
export const over = (s) => s.over
export const now = (s) => ({ ...clone(s), delay: 1 })
export const guess = (from, seed) => { const s = clone(from); s.seed = Math.imul(seed, 2654435761) >>> 0; s.deck = shuffle(s, s.deck.sort()); return s }

/** Where each card goes: [what stands in the key, where the table shows it]. */
const clear = (s, f, l) => !s.pieces.some((p) => cellsOf(p).some(([a, b]) => a === f && b === l))
const lid = (s, S, g) => { const c = s.guns[S][g]; return c && base(c.card) === 'shutter' ? 'shut' : !c ? 'open' : c.ready && CARDS[c.card].shoots && fires(s, S) ? 'ready' : 'loaded' }
const guns = (f) => ['L', 'R'].flatMap((S) => GUNS.map((g) => f(S, g))).filter(Boolean)
const there = (s, f) => s.pieces.filter((p) => p.side === 'foe').map(f).filter(Boolean)
const PLACES = {
  gun: (s) => guns((S, g) => !s.guns[S][g] && !s.open[S + g] && [S + g, { own: gunCell(s, S, g) }]),
  barge: (s) => guns((S, g) => clear(s, 2 - g, 2 * OUT[S]) && [S + g, { cell: cell(s, 2 - g, 2 * OUT[S]) }]),
  torpedo: (s) => guns((S, g) => s.guns[S].some((c) => c?.ready) && clear(s, 2 - g, 2 * OUT[S]) && [S + g, { cell: cell(s, 2 - g, 2 * OUT[S]) }]),
  fighters: (s) => there(s, (p) => !p.fighters && shoots(p) && [`#${p.id}`, { id: bodyOf(s, p).id }]),
  bombers: (s, id) => PLACES.foe(s, id),
  petition: () => [],
  all: (s, id) => (tries(s, id) ? [['all']] : []),
  foe: (s, id) => there(s, (p) => tries(s, id, p.id) && [`#${p.id}`, { id: bodyOf(s, p).id }]),
  tow: (s, id) => {
    // the nearest first: of two foes in one row that could come to the same space, that one is meant, unless the other was chosen first (`of`). (A player, 2026-12-22: "I choose the square, the game chooses the boat, and it took the wrong one twice.")
    return [-1, 1, -2, 2, -ROUND, ROUND].flatMap((g) => there(s, (p) => { const t = clone(s); t.hand = [{ uid: 'x', id }]; t.orders = 1; if (!quiet(() => lay(t, 0, 'L', g, p.id))) return; const q = t.pieces.find((o) => o.id === p.id); return [`#${p.id}:${g}`, { cell: cell(s, q.f, q.l), of: bodyOf(s, p).id }] }))
  },
}
/** Can this card be played, on foe x if it goes to one? Orders are asked elsewhere. */
function tries(s, id, x) { const t = clone(s); t.hand = [{ uid: 'x', id }]; t.orders = 2; return quiet(() => lay(t, 0, 'L', 0, x)) }
function quiet(f) { listen(null); return f() }

export function legal(s) {
  const keys = [{ key: 'end', kind: 'end', text: 'End turn' }]
  if (s.over) return keys
  for (const S of ['L', 'R']) if (fires(s, S)) keys.push({ key: `fire:${SIDE[S]}`, kind: 'fire', text: `Fire ${SIDE[S]}`, n: strength(s, S), to: { side: SIDE[S] } })
  if (s.orders >= wheelCosts(s) && !s.helm && !s.haul) {
    const two = wheelCosts(s) > 1 ? ', 2 orders' : ''; keys.push({ key: 'wheel:-1', kind: 'helm', text: `Wheel to port${two}`, to: { wheel: -1 } }, { key: 'wheel:1', kind: 'helm', text: `Wheel to starboard${two}`, to: { wheel: 1 } })
  }
  if (s.orders > 0 && s.parts.includes('fires') && s.ran !== s.turn) keys.push({ key: 'fires', kind: 'helm', text: 'Second Engine' })
  const places = {}
  for (const c of s.hand) if (s.orders >= price(s, c)) { const C = CARDS[c.id], kind = C.ship || C.now ? c.id : 'gun'; for (const [k, to] of (places[kind] ??= (PLACES[base(kind)] ?? PLACES[C.all ? 'all' : 'foe'])(s, kind))) if (s.orders >= price(s, c, k[0], Number(k[1]))) keys.push({ key: `card:${c.uid}:${k}`, kind: 'card', text: NAMES[c.id], card: c.uid, ...(to ? { to } : {}), undo: k === 'all' ? NAMES[c.id] : `${NAMES[c.id]}, ${where(s, k)}` }) }
  return keys
}

const where = (s, k) => (k[0] === '#' ? WORDS.kinds[s.pieces.find((p) => p.id === parseInt(k.slice(1)))?.kind]?.name : k.startsWith('front') ? 'ahead' : k.startsWith('back') ? 'astern' : `${SIDE[k[0]]} gun ${Number(k[1]) + 1}`)

export function step(from, key) {
  const s = clone(from), events = [], [what, a, b, c] = key.split(':')
  listen(events)
  if (what === 'end') end(s)
  else if (what === 'fire') { const S = OF[a], n = strength(s, S); if (!fire(s, S)) throw new Error(`cannot ${key}`); events.push({ t: 'order', is: 'done', what: 'fire', side: a, n }) }
  else if (what === 'wheel' ? !wheel(s, Number(a))  : what === 'fires' ? !wheel(s, 0, 'fires') : what === 'card' ? !play(s, a, b, c) : true) throw new Error(`cannot ${key}`)
  listen(null)
  return { state: s, events }
}
function play(s, uid, place, along) {
  const i = s.hand.findIndex((q) => q.uid === uid), id = place.startsWith('#') ? Number(place.slice(1)) : undefined
  return place === 'all' ? lay(s, i) : id === undefined ? lay(s, i, place.slice(0, -1), Number(place.at(-1))) : lay(s, i, 'L', Number(along ?? 0), id)
}

/** Who stands before which side of her: { f3: ['port'] }. Before her bow and her stern she has no guns; on a corner nobody stands before anything. */
const BEFORE = { L: 'port', R: 'starboard', front: 'bow', back: 'stern' }
export const before = (s) => Object.fromEntries(s.pieces.filter((p) => p.side === 'foe' && p.kind !== 'torpedo').map((p) => [bodyOf(s, p).id, [BEFORE[zone(p)]].filter(Boolean)]))
const faced = (p) => (SIDE[zone(p)] ? GUNS.filter((i) => Math.abs(p.f - 2 + i) <= (cellsOf(p).length > 1 ? 1 : 0)) : [])
/** What each foe's place means, for the rows at the wheel: { f3: { gun: 'gun 4', mute: 'Shutter', now: true, costs: 0 } }. The gun it stands before, or none; the card there, if no gun before it can fire; whether it shoots at this END; and what it takes that nothing can stop there: where no gun faces it, with every gun of hers loaded.
 *  (The lead, 2026-12-22: "say the gun as well"; when somebody had read "stern: Fire Boat 4, Freighter 5" as "out of the way" and lost most of 11 lights there: "in red as on End turn, and that no gun faces it"; and when that came to -12, -17 and -12 on the first turn: "The number is what cannot be answered any more there. If a card can still stop it, it is not red".
 *  Counted in 132 fourth turns like that one: this number says 10 for the swing and 1 for straight on, and the strongest player loses 9.2 and 7.1 in five turns; the sum as her guns stood said 23 and 31. On turn 1: 5, 0, 5, and 3.5, 1.2, 3.6 lost.) */
export function stands(s) {
  const full = clone(s); for (const S of ['L', 'R']) full.guns[S] = full.guns[S].map((c) => c ?? { card: 'shell', ready: true, holds: 1, waited: 0 })
  return Object.fromEntries(s.pieces.filter((p) => p.side === 'foe' && p.kind !== 'torpedo').map((p) => {
    const g = faced(p).map((i) => i + 1), lies = g.map((n) => s.guns[zone(p)][n - 1]?.card).filter(Boolean)
    return [bodyOf(s, p).id, { gun: g.length ? (g.length > 1 ? `guns ${g[0]} to ${g.at(-1)}` : `gun ${g[0]}`) : null, mute: lies.length && !lies.some((c) => CARDS[c].shoots) ? NAMES[lies[0]] : null, now: strikesIn(s, p) === 0, costs: g.length ? 0 : threat(full, full.pieces.find((q) => q.id === p.id)) ?? 0 }]
  }))
}
/** Whom each of her torpedoes meets if all stays as it is ordered, with key: once that is done as well. Before it is sent, as with a shot. (The lead, 2026-12-22: the only one somebody had ran into a Freighter that moved into its way.)
 *  [{ id, at, in, kind, hull, n, wrecks }]: in 0 is this END; without a kind it meets nobody. */
export function meets(s, key) {
  const then = key ? step(s, key).state : s
  return then.pieces.filter((p) => p.side === 'mine' && p.kind === 'torpedo').map((p) => {
    const { id, at } = bodyOf(then, p)
    for (let k = 0, t = then; k < 4 && !t.over; k++) {
      const { state, events } = step(t, 'end'), i = events.findIndex((e) => e.t === 'held' && e.id === id)
      if (i >= 0) { const h = events.slice(i).find((e) => e.t === 'hit'), q = t.pieces.find((o) => bodyOf(t, o).id === h.to) ?? { kind: 'torpedo', needs: 1 } /* theirs, launched at this very END */; return { id, at, in: k, kind: q.kind, hull: q.needs, n: h.shot, wrecks: h.dmg > 0 } }
      t = state
    }
    return { id, at }
  })
}
/** What each of her Bombers does if all stays as it is ordered, with key: once that is done as well. Said before they are sent. [{ id: at whom, in: at which END, n, hull, wrecks }]; without n that foe is gone before they strike.
 *  (A player, 2026-12-22, lost two plans to it: the card says "hit a foe for 4", and they expected an 8 to become a 4.) */
export function bombs(s, key) {
  const then = key ? step(s, key).state : s
  return then.pieces.filter((p) => p.bombers).map((p) => {
    const { id } = bodyOf(then, p)
    for (let k = 0, t = then; k < 3 && !t.over; k++) { const { state, events } = step(t, 'end'), h = events.find((e) => e.t === 'hit' && e.by === 'bombers' && e.to === id); if (h) return { id, in: k, n: h.shot, hull: t.pieces.find((q) => q.id === p.id).needs, wrecks: h.dmg > 0 }; t = state }
    return { id }
  })
}
/** What a card does that hits a foe at once, said before it is played: { id, n, hull, wrecks }. */
export function strikes(s, key) { const { events } = step(s, key), h = events.find((e) => e.t === 'hit' && e.by === 'bombers'); return h && { id: h.to, n: h.shot, hull: see(s).foes.find((q) => q.id === h.to).hull, wrecks: h.dmg > 0 } }
/** Where a lifted card cannot go, and why. */
export function refuses(s, uid) {
  const c = s.hand.find((q) => q.uid === uid); if (!c) return []
  const what = base(c.id), why = WORDS.not[what]; if (why) { const can = new Set((PLACES[what] ?? PLACES.foe)(s, c.id).map(([k]) => parseInt(k.slice(1)))); return there(s, (p) => !can.has(p.id) && { to: { cell: bodyOf(s, p).at }, why: s.orders < price(s, c) ? 'No orders left' : why({ torpedo: p.kind === 'torpedo', rams: rams(p), has: !!p[what], beside: !!SIDE[zone(p)], small: p.needs < 2 }) }) }
  if (CARDS[c.id].ship || CARDS[c.id].now) return []
  return guns((S, g) => { const why = s.orders < price(s, c, S, g) ? 'No orders left' : s.guns[S][g] ? 'Loaded already' : s.ice?.[S + g] ? WORDS.icy(s.ice[S + g]) : s.open[S + g] ? 'Has fired. Loads next turn' : null; return why && { to: { own: gunCell(s, S, g) }, why } })
}
/** What a foe takes off her when it fires, as everything stands: open guns before it, whoever stands between. */
function threat(s, p) {
  if (p.kind === 'torpedo' || (rams(p) && zone(p) === 'front')) return null
  const t = clone(s); t.pieces = t.pieces.filter((q) => q.id === p.id || q.side === 'mine'); t.late = []; t.helm = null; const q = t.pieces.find((o) => o.id === p.id); q.wait = 0; q.fighters = 0; q.to = [q.f, q.l]
  if (rams(p)) { const z = zone(p); if (z === 'corner') return null; q.f = z === 'back' ? -NEAR : 0; q.l = z === 'L' ? -NEAR : z === 'R' ? NEAR : 0; q.hits = q.l < 0 ? 1 : -1 }
  // its torpedo is home one END after it was launched
  return quiet(() => { t.hull = 99; end(t); if (p.kind === 'torpedoer') end(t); return 99 - t.hull })
}
/** At which END a Freighter hits, if nothing more is ordered: 0 is this one. Played ahead, as the rest of the board is, for a friend in its way may leave, or come.
 *  (2026-12-22, somebody saw one astern without a timer, and next turn it hit in 1: the Fire Boat before it had gone.) */
function hitsIn(s, p) {
  return quiet(() => { const t = clone(s); t.hull = 99; for (let k = 0; k < 4 && !t.over; k++) { const q = t.pieces.find((o) => o.id === p.id); if (!q) return null; if (q.hits) return k; end(t) } return null })
}
/** At which END a foe strikes, 0 is this one; null while it waits. One that cannot shoot from where it lies goes to its place first: on a corner, where a swing has brought it, or a Chaser that is still beside her. (A player, 2026-12-22: a Fire Boat said "now" on two turns running.) */
const strikesIn = (s, p) => (p.kind === 'tug' || (p.kind === 'chain' && zone(p) !== 'front') ? null : rams(p) ? hitsIn(s, p) : hides(s, p) ? null : p.wait === 0 && !shots(s).some((a) => a.p === p) ? 1 : p.wait)
/** Who stands in a Freighter's way and holds it off, so that it does not hit. */
const holds = (s, p) => (rams(p) && hitsIn(s, p) === null ? s.pieces.find((q) => q !== p && q.side === 'foe' && q.kind !== 'torpedo' && zone(q) === zone(p) && ring(q) < ring(p) && Math.abs(SIDE[zone(p)] ? q.f : q.l) <= 1) : null)
/** The side of her it stands beside, if that side has a gun that would fire now and none of those faces it. */
function bare(s, p) { const S = zone(p); return SIDE[S] && fires(s, S) && !GUNS.some((g) => s.guns[S][g]?.ready && CARDS[s.guns[S][g].card].shoots && inLane(s, S, g).includes(p)) ? SIDE[S] : null }
export function see(s) {
  const mine = [], theirs = [], small = []
  for (const p of s.pieces) { const b = bodyOf(s, p); if (p.side === 'foe' && p.kind !== 'torpedo') theirs.push({ ...b, rams: rams(p), wait: strikesIn(s, p), hides: hides(s, p), quiet: p.quiet, bare: bare(s, p), held: !!holds(s, p), does: WORDS.does[p.kind] ?? null, line: p.kind === 'tug' ? (line_(p) ? 'now' : 'next') : null, says: holds(s, p) ? WORDS.inWay(WORDS.kinds[holds(s, p).kind].name) : null, adds: rams(p) && zone(p) === 'back' ? WORDS.astern : null, last: last(s) === p ? (zone(p) === 'back' ? 'astern' : 'sinks') : null, get threat() { return FOES[p.kind].most ? threat(s, p) : null }, carries: ['fighters', 'bombers', 'spotter'].filter((k) => p[k]), due: p.due }); else (p.side === 'mine' ? mine : small).push(p.hits ? { ...b, hits: p.hits } : b) }
  const facing = cell(s, 1, 0).map((v, i) => v - cell(s, 0, 0)[i]), hers = []
  for (let l = -1; l <= 1; l++) for (let f = 3; f >= -3; f--) hers.push(cell(s, f, l))
  const orders = []
  // a card just laid says what it will count when it can fire. (A player, 2026-12-22: Hard Over, laid after a swing, read 4 and next turn 1, "I planned a turn on the 4".)
  const then = guns((S, g) => s.guns[S][g] && !s.guns[S][g].ready).length && quiet(() => end(clone(s))), counts = (S, g) => { const c = s.guns[S][g], d = !c.ready && then.guns[S][g]; return d ? value(then, d) : value(s, c) }
  const gun = s.turn === 1 && s.pieces.find((p) => p.kind === 'gunbarge' || p.kind === 'chain')
  const lobs = s.turn === 1 && s.pieces.find((p) => FOES[p.kind]?.lobs && zone(p) === 'corner' && p.wait < (gun?.wait ?? 9))
  if (s.helm && s.pieces.some(line_)) orders.push({ text: WORDS.tied, in: s.helm.in, held: WORDS.held })
  else if (s.helm) orders.push({ text: `she swings to ${s.helm.by < 0 ? 'port' : 'starboard'}`, in: s.helm.in })
  return {
    ...(s.haul ? { idle: { wheel: WORDS.hauls(s.haul) } } : {}),
    ...(lobs ? { note: WORDS.lobs[lobs.kind](lobs.wait ? `in ${lobs.wait}` : 'now', lobs.l < 0 ? 'port' : 'starboard', lobs.f > 0 ? '1 and 2' : '4 and 5') } : gun ? { note: WORDS[gun.kind === 'chain' ? 'chained' : 'through'](gun.wait, blow(s, gun), s.parts.includes('anchor')) } : {}), // (The lead, 2026-12-22: what has to be answered two turns early is "said at the start of the fight".)
    turn: s.turn, size: [SIZE, SIZE], crew: [s.orders, 3], hand: s.hand.map((c) => (c.free ? { ...c, as: { cost: `×${c.free}`, goes: WORDS.free } } : ['double', 'lamp'].includes(base(c.id)) && free(s, c) ? { ...c, as: { goes: WORDS.freeGun } } : price(s, c) > 1 ? { ...c, as: { cost: '2 orders' } } : c)), piles: { draw: s.deck.length, spent: s.pile.length, out: s.out.length },
    me: {
      id: 'me', kind: 'her', n: 0, at: cell(s, 0, 0), face: s.face, facing, cells: hers, hull: Math.max(0, s.hull), hullMax: s.hullMax, shields: { bow: 0, port: 0, starboard: 0, stern: 0 },
      power: { port: strength(s, 'L'), starboard: strength(s, 'R') }, ready: { port: strength(s, 'L'), starboard: strength(s, 'R') }, orders, calls: { port: calls(s, 'L'), starboard: calls(s, 'R') },
      // what she shows herself, each side from the bow: a Shutter is a lid that is shut, a card that waits glows, one that will fire burns
      guns: Object.fromEntries(['L', 'R'].map((S) => [SIDE[S], GUNS.map((g) => lid(s, S, g))])),
      loads: guns((S, g) => { const c = s.guns[S][g]; return c ? { cell: gunCell(s, S, g), side: SIDE[S], gun: g + 1, id: c.card, n: counts(S, g), holds: c.holds, laid: !c.ready, ice: s.ice?.[S + g] } : { cell: gunCell(s, S, g), side: SIDE[S], gun: g + 1, id: null, open: !!s.open[S + g], ice: s.ice?.[S + g] } }),
      parts: s.parts.map((p, g) => p && { on: [2 - g, 0], row: g + 1, piece: PIECE[p], id: p }).filter(Boolean),
    },
    foes: theirs, small: [...mine, ...small], falls: falls(s),
    comes: s.late.filter((e) => e.t <= s.turn + 1).map((e) => ({ kind: e.kind, in: e.t - s.turn + 1 })),
  }
}
export { FAR, NEAR }
