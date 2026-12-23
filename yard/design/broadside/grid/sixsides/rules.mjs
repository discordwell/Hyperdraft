// SIX SIDES, on hexes. She has six sides, each a stack of at most three cards: what is laid there takes a hit now and fires from next turn, down a lane of its own.
// The lanes of two neighbours cross. She goes two ahead every turn, and the wheel answers at the end of the next one.
// Headings and sides are counted to port, a sixth each: 0 ahead, 1 port bow, 2 port stern, 3 astern, 4 starboard stern, 5 starboard bow. A cell is [q, r], as in ../board/cells.js.
// The turn: they fire, then she fires, then she goes two ahead and swings, torpedoes run, everybody else moves, newcomers come, the hand is filled.
export const GRID = 'hex'
export const OPEN = [9.6, 6.7] // no edge: the board goes with her and shows so much of it ahead and abeam, in cells
export const SIDES = ['bow', 'port bow', 'port stern', 'stern', 'starboard stern', 'starboard bow']
const AHEAD = 2, ORDERS = 2, DEEP = 3, REACH = 6, HAND = 4, TURNS = 10, TORPEDO = 4, RUNS = 4, HULL = { hard: 12, regular: 16 }, HULKS = 12, APART = 7

const D = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]], W = 14, N = 2 * W + 1
const mod = (n) => ((n % 6) + 6) % 6, at = (q, r) => (r + W) * N + q + W, far = (q, r) => (Math.abs(q) + Math.abs(r) + Math.abs(q + r)) / 2, inside = (q, r) => q >= -W && q <= W && r >= -W && r <= W
const key = (q, r) => q * 1000 + r

// Her cells, her lanes and her guns, for each heading, measured from her middle.
const HER = D.map((_, h) => {
  const row = [[0, 0], [1, 0], [2, 0], [3, 0], [-1, 0], [-2, 0], [-3, 0]]; for (let i = 0; i < 6; i++) row.push([i - 2, -1], [i - 3, 1])
  const spin = (c) => { for (let i = 0; i < h; i++) c = [c[0] + c[1], -c[0]]; return [c[0] + 0, c[1] + 0] }, cells = row.map(spin), body = new Uint8Array(N * N), lane = new Uint8Array(N * N)
  for (const [q, r] of cells) body[at(q, r)] = 1
  // listed from bow to stern: a side that fires walks down her length
  const lines = D.map((_, i) => { const [a, b] = D[mod(h + i)]; return cells.map((c, k) => [c, row[k][0] + row[k][1] / 2, row[k][1]]).filter(([[q, r]]) => !body[at(q + a, r + b)]).sort((x, y) => y[1] - x[1] || x[2] - y[2]).map(([from]) => ({ from, cells: Array.from({ length: REACH }, (_, k) => [from[0] + a * (k + 1), from[1] + b * (k + 1)]) })) })
  lines.forEach((all, i) => { for (const l of all) for (const [q, r] of l.cells) lane[at(q, r)] |= 1 << i })
  // Eighteen of her nineteen cells are the places of the cards, three for a side, the bridge is the one in the middle.
  const slots = [[[3, 0], [2, 0], [1, 0]], [[3, -1], [2, -1], [1, -1]], [[-2, -1], [-1, -1], [0, -1]], [[-3, 0], [-2, 0], [-1, 0]], [[-3, 1], [-2, 1], [-1, 1]], [[2, 1], [1, 1], [0, 1]]].map((s) => s.map(spin))
  return { cells, body, lane, lines, slots }
})
const covers = (q0, r0, h, q, r) => { q -= q0; r -= r0; return inside(q, r) && HER[h].body[at(q, r)] === 1 }
const body = (s, q, r) => covers(s.q, s.r, s.h, q, r)
/** The sides a cell lies before, as bits. */
const lanes = (s, q, r) => { q -= s.q; r -= s.r; return inside(q, r) ? HER[s.h].lane[at(q, r)] : 0 }

// size: what one turn must bring to wreck it. hit: what its shot takes. go: cells a turn. beat: it fires every so many turns.
// want: the sides of hers it likes, and near: how far off; or heavy: it goes straight on and turns one notch a turn.
export const KINDS = {
  tollBoat: { size: 1, hit: 1, go: 3, want: [1, 2, 4, 5], near: 2, beat: 1 },
  chaser: { size: 2, hit: 2, go: 3, want: [3], near: 1, beat: 1 },
  freighter: { size: 5, hit: 4, go: 3, heavy: true, beat: 2 },
  icebreaker: { size: 3, hit: 3, go: 3, heavy: true, beat: 2, gate: true }, // the side it points at cannot hurt it
  torpedoBoat: { size: 2, hit: 0, go: 2, want: [1, 2, 4, 5], near: 4, beat: 2, torpedo: true },
  minelayer: { size: 2, hit: 0, go: 4, want: [0], near: 5, beat: 1, mines: true },
  hulk: { size: 3, hit: 0, still: true },
  mine: { size: 1, hit: 0, still: true, low: true, crash: 2 },
}
// foes: [kind, the turn it comes, and from which of her sides if that is fixed: 0 dead ahead, 1 off the port bow, and so on round her]. hard: who comes on Hard instead.
// On Hard the heavy ships come from set sides, for the wheel answers only what is aimed ahead of time, and small ones choose their side after she has swung. Each fight asks something else (the lead, 2026-12-22):
// the first, turn out of the line between two; Morning Lines, everything heavy is before her, from three sides in turn, and most of it needs a full side; The Freighter, three in one row on one side; Close Behind, one on each flank, and the side it points at cannot hurt an Icebreaker, and then the same again with Freighters.
// A Freighter needs a side that is full, which is two turns of orders. That is what parts who plans from who does not (counted 2026-12-22).
// How often they are won, and by whom: README.md; `node sixsides/count/count.mjs voyages` counts it again.
export const LINEUPS = [
  { id: 'first', name: 'The first fight', about: 'Two Line Boats, a Chaser, and a Freighter after them.', soft: true, foes: [['tollBoat', 0], ['chaser', 0], ['tollBoat', 2], ['freighter', 2]],
    // The two do not come together: whoever orders nothing to the wheel for two turns can still win it, and nobody can without it.
    hard: { about: 'Three Line Boats, a Chaser, and two Icebreakers: one from dead ahead, then one from dead astern.', foes: [['tollBoat', 0], ['chaser', 0], ['icebreaker', 1, 0], ['tollBoat', 1], ['icebreaker', 2, 3], ['tollBoat', 3]] } },
  { id: 'rush', name: 'Morning Lines', about: 'Five Line Boats, two Torpedo Boats, an Icebreaker.', foes: [['tollBoat', 0], ['tollBoat', 0], ['torpedoBoat', 0], ['tollBoat', 1], ['icebreaker', 1], ['tollBoat', 2], ['torpedoBoat', 3], ['tollBoat', 3]],
    hard: { about: 'Two Line Boats, then three Freighters: from dead ahead, off the port bow, off the starboard bow. An Icebreaker comes with the second.', foes: [['tollBoat', 0], ['tollBoat', 0], ['freighter', 1, 0], ['freighter', 2, 1], ['icebreaker', 2, 5], ['freighter', 3, 5]] } },
  { id: 'wide', name: 'The Freighter', about: 'A Freighter, an Icebreaker, three Line Boats, a Torpedo Boat.', foes: [['freighter', 0], ['tollBoat', 0], ['icebreaker', 1], ['tollBoat', 2], ['torpedoBoat', 2], ['tollBoat', 2]],
    hard: { about: 'Three Freighters, one after another, all off the starboard stern. And two Line Boats.', foes: [['tollBoat', 0], ['freighter', 0, 4], ['freighter', 1, 4], ['tollBoat', 2], ['freighter', 2, 4]] } },
  { id: 'close', name: 'Close Behind', about: 'Three Chasers, a Minelayer, an Icebreaker, a Torpedo Boat.', foes: [['chaser', 0], ['minelayer', 0], ['icebreaker', 1], ['chaser', 2], ['torpedoBoat', 3], ['chaser', 3]],
    hard: { about: 'A Chaser. Two Icebreakers at once, off the port bow and off the starboard stern, and then a Freighter on each of those two sides.', foes: [['chaser', 0], ['icebreaker', 1, 1], ['icebreaker', 1, 4], ['freighter', 2, 4], ['freighter', 3, 1]] } },
]
// holds: hits it takes before it is out, from the turn after it is laid; new, it takes one as any card does (who looks at this turn only won 45 of 100 hard fights with the first deck, and with this 34; who plans, 81 and 75). mute: it does not fire, and stays when its side does. now: it works when it is played and lies on no side; boat: and is gone for the fight. wheel: it goes to the wheel only; ahead: and may also hold her course.
export const CARDS = {
  charge: {}, shutter: { holds: 3, mute: true }, alarmBell: {}, volunteers: { mute: true }, duet: {}, drill: { now: true }, scattershot: {},
  winch: { now: true }, torpedo: { now: true }, longSwing: { wheel: true }, safeSwing: { wheel: true }, returnFire: { wheel: true, ahead: true }, spotter: { now: true, boat: true }, beacon: { now: true, boat: true },
  petition: { now: true }, // it does nothing: somebody aboard has written (../../run/README.md). Like every card it can be put to the wheel
}
const of = (n, id) => Array(n).fill(id), DUET = 3, RINGS = 1, SPOTS = 2, FLIES = 5, TUG = 2
export const DECKS = {
  // The first deck has three plain cards beside its Charges, so that no two hands are the same (a player who was told nothing, 2026-12-22: "every draw was the same").
  first: [...of(7, 'charge'), ...of(2, 'shutter'), ...of(2, 'scattershot'), 'safeSwing'],
  back: [...of(7, 'charge'), ...of(2, 'shutter'), ...of(3, 'returnFire')],
  two: [...of(4, 'charge'), ...of(4, 'duet'), ...of(2, 'drill'), ...of(2, 'winch')],
  crowd: [...of(5, 'charge'), ...of(2, 'longSwing'), ...of(3, 'safeSwing'), ...of(2, 'beacon')],
}
/** Three fights in a row: ../board/voyage.js. */
export const VOYAGE = {
  fights: ['first', ['rush', 'wide'], 'close'], mends: 4,
  // One pool for each plan. Of most cards two come, of the two strongest one: with both Gun Drills in the first hand a player walked over The Freighter in four turns (2026-12-22). What comes is in the first hand of the next fight: a voyage was won with what she started with, and of three things taken none did anything
  // (a player who was told nothing, 2026-12-22). On Hard she lays 12 cards a fight and 9 are knocked out, so what only counts when its side fires happens about 3 times, and one such card in 13 less than every second fight.
  // Nothing leaves for them: the deck grows. What else was tried, and what each card gives: README.md.
  cards: [['returnFire', 'alarmBell', 'volunteers'], ['duet', 'winch', 'drill'], ['longSwing', 'safeSwing', 'beacon']], copies: { any: 2, drill: 1, beacon: 1 }, fresh: true,
  parts: [{ id: 'ironBow' }, { id: 'crew' }, { id: 'slipway' }, { id: 'over' }],
}
/** What the road she sails takes from this toy: ../../run/README.md. The lighter fights are the foes of Regular with the lights of Hard. A Tug and Fighters are with her in every fight here, so for now a Spotter comes along in their place. */
const lighter = (id, name) => { const { about, foes } = LINEUPS.find((l) => l.id === id); return { id: `${id}.few`, name, about, foes } }
export const ROAD = {
  trades: ['All on One Side', 'The Crowd', 'Give It Back'],
  cards: { duet: [0, 'plain'], winch: [0, 'plain'], drill: [0, 'seldom'], safeSwing: [1, 'plain'], longSwing: [1, 'seldom'], beacon: [1, 'seldom'], alarmBell: [2, 'plain'], volunteers: [2, 'plain'], returnFire: [2, 'seldom'] },
  drilled: {},
  ships: { tug: 'spotter', fighters: 'spotter', third: 'beacon' },
  parts: { ironBow: 'small', slipway: 'small', crew: 'great' },
  ways: ['over', 'longSwing'],
  lineups: [lighter('first', 'Two Line Boats and a Freighter'), lighter('rush', 'Five Line Boats'), lighter('wide', 'A Freighter and an Icebreaker'), lighter('close', 'Three Chasers')],
  fights: { first: ['first'], trades: [['wide.few'], ['rush.few'], ['close.few']] },
  hard: [{ id: 'rush', part: 'slipway' }, { id: 'wide', part: 'ironBow' }],
  last: ['close'],
  next: ['tailed'],
}
/** A harder start: one Chaser more, already astern. */
const TAIL = ['chaser', 0, 3]
const PARTS = { ironBow: [[2.4, 0], 'plating'], crew: [[0.8, 0], 'twin'], slipway: [[-0.8, 0], 'hangar'], over: [[-2.4, 0], 'thruster'] } // where each stands on her, and what stands there
export const NAMES = { charge: 'Charge', shutter: 'Shutter', alarmBell: 'Alarm Bell', volunteers: 'Volunteers', duet: 'Duet', drill: 'Gun Drill', scattershot: 'Scattershot', winch: 'Winch', torpedo: 'Torpedo', longSwing: 'Long Swing', safeSwing: 'Safe Swing', returnFire: 'Return Fire', spotter: 'Spotter', beacon: 'Decoy', petition: 'Petition', wheel: 'The wheel', guard: 'Tug', fighter: 'Fighters', hull: 'Her hull' }

// ------------------------------------------------ the state
const card = (c) => ({ ...c })
const copy = (s) => ({ ...s, side: s.side.map((c) => c.map(card)), foes: s.foes.map((f) => ({ ...f })), torps: s.torps.map((x) => ({ ...x })), spot: s.spot && { ...s.spot }, lure: s.lure && { ...s.lure }, hand: [...s.hand], draw: [...s.draw], spent: [...s.spent] })
function dice(s) { s.dice = (s.dice + 0x6d2b79f5) >>> 0; let t = Math.imul(s.dice ^ (s.dice >>> 15), 1 | s.dice); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
/** Small ones: a Beacon calls them. */
const small = (f) => !KINDS[f.kind].still && KINDS[f.kind].size <= 3
const live = (s) => s.foes.filter((f) => !KINDS[f.kind].still)
const fires = (c) => !c.fresh && !CARDS[c.id].mute
const ready = (s, i) => { let n = 0; for (const c of s.side[i]) if (fires(c)) n++; return n }
/** The sides told to fire that are full: three cards that fire. */
const whole = (s) => { let m = 0; for (let i = 0; i < 6; i++) if (s.fires >> i & 1 && ready(s, i) === DEEP) m |= 1 << i; return m }
const crowd = (s, i) => { let n = 0; for (const f of s.foes) if (!KINDS[f.kind].still && lanes(s, f.q, f.r) >> i & 1) n++; return n }
/** What one card counts when its side fires. */
const counts = (s, i, c) => (c.id === 'duet' ? (ready(s, i) > 1 ? DUET : 0) : c.id === 'scattershot' ? (crowd(s, i) > 1 ? crowd(s, i) : 0) : c.id === 'alarmBell' || c.id === 'volunteers' ? 0 : 1)
/** What a side brings: its cards that fire, and twice that when there are three of them. */
function brings(s, i) { let n = 0, k = 0; for (const c of s.side[i]) if (fires(c)) { n += counts(s, i, c); k++ } return k === DEEP ? n * 2 : n }
/** The sides told to fire that have something to fire. */
const firing = (s) => { let m = 0; for (let i = 0; i < 6; i++) if (s.fires >> i & 1 && ready(s, i)) m |= 1 << i; return m }

/** deck: one of DECKS, or on a voyage or a road what she has by now: { deck, parts, lights: what is left of them, of: how many there are, next: the harder starts }. */
export function start(seed, lineup = 'first', difficulty = 'hard', deck = 'first') {
  const has = typeof deck === 'string' ? { deck: DECKS[deck] } : deck
  const L = [...LINEUPS, ...ROAD.lineups].find((l) => l.id === lineup), whole = has.of ?? HULL[difficulty] ?? 12, charges = (n) => Array.from({ length: n }, () => ({ id: 'charge', fresh: false }))
  const s = { lineup, turn: 1, delay: 2, q: 0, r: 0, h: 0, helm: 0, wheel: 0, reply: 0, parts: [...(has.parts ?? [])], wheelBy: null, helmBy: null, lost: 0, over: 0, left: ORDERS, hull: whole, whole, side: [0, 1, 1, 0, 1, 1].map(charges), fires: 0, guard: 1, fighter: 1, aid: null, foes: [], torps: [], due: [], next: 1, hand: [], draw: [...has.deck].sort(), spent: [], back: [], last: false, early: false, soft: false, eased: false, spot: null, lure: null, dice: (seed * 7919 + lineup.length * 31) >>> 0 }
  // So far apart that one of the three courses is always free of them: half the lights of a voyage went to Hulks, "I saw them announced, but every other course looked worse" (a player, 2026-12-22). With 6 there are ways to shut all three.
  for (let n = 0, i = 0; i < HULKS && n < 900; n++) { const q = Math.floor(dice(s) * 31) - 15, r = Math.floor(dice(s) * 31) - 15; if (far(q, r) < 6 || s.foes.some((f) => far(f.q - q, f.r - r) < APART)) continue; i++; s.foes.push({ id: `i${s.next++}`, kind: 'hulk', q, r, h: 0, wait: 99, aim: false }) }
  s.due = [...(difficulty === 'hard' && L.hard || L).foes, ...(has.next?.includes('tailed') ? [TAIL] : [])].map(([kind, turn, from]) => ({ kind, turn, from, way: Math.floor(dice(s) * 6), off: Math.floor(dice(s) * 7) - 3, far: 7 + Math.floor(dice(s) * 2) }))
  s.hull = has.lights ?? s.hull; arrive(s, 0, []); plan(s)
  for (const id of has.taken ?? []) { s.draw.splice(s.draw.indexOf(id), 1); s.hand.push(id) } // what she has just been given is in her first hand
  fill(s)
  return s
}
/** Newcomers. Where they will come from was settled at the start. */
function arrive(s, turn, out) {
  s.due = s.due.filter((d) => {
    if (d.turn > turn) return true
    const set = d.from !== undefined, way = set ? mod(s.h + d.from) : d.way, off = set ? 0 : d.off, [a, b] = D[way], [c, e] = D[mod(way + (off < 0 ? -2 : 2))], n = Math.abs(off)
    let q = s.q + a * d.far + c * n, r = s.r + b * d.far + e * n
    while (s.foes.some((f) => f.q === q && f.r === r) || body(s, q, r)) { q += a; r += b }
    const f = { id: `f${s.next++}`, kind: d.kind, q, r, h: mod(way + 3), wait: 1, aim: false }
    s.foes.push(f); out.push({ t: 'new', piece: piece(f) })
    return false
  })
}
/** The first thing a shot meets: her, somebody else, or nothing. */
function along(s, f, h = f.h) {
  const [a, b] = D[h]
  for (let k = 1; k <= REACH; k++) { const q = f.q + a * k, r = f.r + b * k; if (body(s, q, r)) return { her: true, side: mod(h + 3 - s.h), k, cell: [q, r] }; for (const o of s.foes) if (o.q === q && o.r === r && !KINDS[o.kind].low) return { foe: o, k, cell: [q, r] } }
  return null
}
function plan(s) { for (const f of s.foes) f.aim = !(s.lure && small(f)) && f.wait <= 0 && KINDS[f.kind].hit > 0 && !!along(s, f)?.her }
function fill(s) { while (s.hand.length < HAND) { if (!s.draw.length) { if (!s.spent.length) break; s.draw = s.spent.sort(); s.spent = [] } s.hand.push(s.draw.splice(Math.floor(dice(s) * s.draw.length), 1)[0]) } s.hand.sort() }

// ------------------------------------------------ what a turn does
/** A hit on one side of her: cards first, the newest first, then her hull. Bow and stern take double. */
function hurt(s, i, n, by, cell, out, who, T = null) {
  if (i % 3 === 0) n *= 2
  const e = { t: 'hit', by, to: 'me', side: SIDES[i], full: n, dmg: 0, stopped: 0, out: 0, cell, who }; out.push(e)
  // Return Fire: what lands on a side with three cards lands on the foe that fired it too. It may be wrecked by that before she fires.
  // Three cards, and three of it in the deck: from any side, and with four, a player who looks at this turn only won 21 of 30 hard fights; so it is 11.
  // A torpedo is a hit as any other: it goes back to the boat that sent it (a player could not see why it did not, 2026-12-22).
  const f = s.reply & 4 && T && (!who || who === 'torpedo') && s.side[i].length >= DEEP && s.foes.find((q) => q.id === (s.torps.find((x) => x.id === by)?.by ?? by))
  if (f) {
    const size = KINDS[f.kind].size, had = T.got[f.id] ?? 0, got = T.got[f.id] = had + n
    out.push({ t: 'hit', by: 'returnFire', to: f.id, side: SIDES[i], dmg: had < size && got >= size ? size : 0, stopped: got >= size ? 0 : got, of: size, cell: [f.q, f.r] })
    if (had < size && got >= size) wreck(s, f, 'destroyed', out)
  }
  if (s.guard === i) { s.guard = -1; e.stopped = n; e.guard = true; out.push({ t: 'gone', id: 'guard', why: 'destroyed', at: cell }); return }
  let bell = 0
  while (n > 0 && s.side[i].length) { const c = s.side[i].at(-1); n--; e.stopped++; if (c.left > 1 && !c.fresh) { c.left--; continue } s.side[i].pop(); e.out++; if (c.id === 'volunteers') { s.back = [...s.back, i]; out.push({ t: 'use', id: c.id }) } else s.spent.push(c.id); if (c.id === 'alarmBell') bell++ }
  s.hull -= n; e.dmg = n
  if (bell && T) { out.push({ t: 'use', id: 'alarmBell' }); volley(s, i, T, out, tally(s, i, bell * RINGS)) }
}
const wreck = (s, f, why, out) => { s.foes.splice(s.foes.indexOf(f), 1); out.push({ t: 'gone', id: f.id, at: [f.q, f.r], why }) }
/** What some of her sides bring to one foe. */
export function force(s, f, mask = 63) {
  const m = lanes(s, f.q, f.r) & mask; let n = 0
  for (let i = 0; i < 6; i++) if (m >> i & 1 && !(KINDS[f.kind].gate && mod(s.h + i + 3) === f.h)) { const k = brings(s, i); n += k && k + (s.spot?.on === f.id ? SPOTS : 0) }
  return n + (s.aid === f.id ? 1 : 0)
}
function theirs(s, T, out) {
  for (const f of s.foes.slice()) {
    if (!f.aim || !s.foes.includes(f)) continue
    const x = along(s, f), K = KINDS[f.kind], [a, b] = D[f.h]; f.wait = K.beat
    out.push({ t: 'shot', id: f.id, cells: Array.from({ length: x ? x.k : REACH }, (_, i) => [f.q + a * (i + 1), f.r + b * (i + 1)]), at: x?.cell ?? null })
    if (x?.her) hurt(s, x.side, K.hit, f.id, x.cell, out, undefined, T)
    else if (x) { const big = KINDS[x.foe.kind].size; out.push({ t: 'hit', by: f.id, to: x.foe.id, dmg: K.hit >= big ? big : 0, stopped: K.hit >= big ? 0 : K.hit, cell: x.cell }); if (K.hit >= big) wreck(s, x.foe, 'destroyed', out) }
  }
}
/** What a side brings to each foe before it, settled before the first shot: a Scattershot counts those that were there, not those that are left. */
const tally = (s, i, more = 0) => { const n = brings(s, i) + more; return { n, on: new Map(s.foes.filter((f) => !KINDS[f.kind].low && lanes(s, f.q, f.r) >> i & 1).map((f) => [f, n + (s.spot?.on === f.id ? SPOTS : 0)])) } }
/** One side fires. T holds what this turn has brought to each foe so far: less than its size in one turn, and nothing happened. */
function volley(s, i, T, out, counted = tally(s, i)) {
  const face = mod(6 - s.h - i), by = s.side[i].filter(fires).map((c) => c.id).sort((a, b) => (a === 'charge') - (b === 'charge'))[0] ?? 'alarmBell'; let hits = 0
  const met = [...counted.on.keys()].filter((f) => s.foes.includes(f))
  HER[s.h].lines[i].forEach((l, gun) => {
    out.push({ t: 'gun', id: 'me', side: SIDES[i], gun, from: [l.from[0] + s.q, l.from[1] + s.r], cells: l.cells.map(([q, r]) => [q + s.q, r + s.r]), face })
    for (const f of met) {
      if (!l.cells.some(([q, r]) => q + s.q === f.q && r + s.r === f.r)) continue
      const size = KINDS[f.kind].size, no = KINDS[f.kind].gate && mod(s.h + i + 3) === f.h, n = counted.on.get(f), had = T.got[f.id] ?? 0, got = T.got[f.id] = had + (no ? 0 : n); hits++
      // The last side that brings enough is the one that wrecks it.
      out.push({ t: 'hit', by, to: f.id, side: SIDES[i], dmg: had < size && got >= size ? size : 0, stopped: got >= size ? 0 : no ? n : got, of: size, gate: no, cell: [f.q, f.r] })
      if (had < size && got >= size) wreck(s, f, 'destroyed', out)
    }
  })
  out.push({ t: 'side', id: 'me', side: SIDES[i], by, hits, n: counted.n })
  // The second crew: the oldest card that fired stays, and is ready again next turn.
  let stays = s.parts.includes('crew')
  s.side[i] = s.side[i].filter((c) => { if (!fires(c)) return true; if (stays) { stays = false; return c.fresh = true } s.spent.push(c.id); return false })
}
/** The sides told to fire. */
function hers(s, T, out) {
  const m = firing(s)
  const all = SIDES.map((_, i) => m >> i & 1 && tally(s, i)); all.forEach((counted, i) => { if (counted) volley(s, i, T, out, counted) })
}
/** What running over it does to the side it meets: its size less one, so of the smallest she notices nothing. */
const bump = (f) => KINDS[f.kind].crash ?? KINDS[f.kind].size - 1
/** Her hull comes to a new place. What lies there is a wreck, and hits her for its size less one. She does not slow down. */
function goes(s, q, r, h, T, out, eased = false) {
  const side = (x) => { const m = lanes(s, x.q, x.r); for (const k of [0, 1, 5, 2, 4, 3]) if (m >> k & 1) return k; return 0 }
  const run = s.foes.filter((f) => !body(s, f.q, f.r) && covers(q, r, h, f.q, f.r)).map((f) => [f, side(f)]), met = s.torps.filter((x) => !x.mine && covers(q, r, h, x.q, x.r)).map((x) => [x, side(x)])
  const by = mod(h - s.h); s.q = q; s.r = r; s.h = h
  out.push(by ? { t: 'turn', id: 'me', at: [q, r], face: mod(6 - h), by: by === 1 ? -1 : 1, pivot: 0 } : { t: 'go', id: 'me', at: [q, r] })
  for (const [f, i] of run) { if (eased || s.parts.includes('ironBow')) out.push({ t: 'use', id: eased ? 'safeSwing' : 'ironBow' }); else if (bump(f)) hurt(s, i, bump(f), f.id, [f.q, f.r], out, f.kind, T); if (!s.foes.includes(f)) continue; out.push({ t: 'hit', by: 'hull', to: f.id, dmg: KINDS[f.kind].size, stopped: 0, cell: [f.q, f.r] }); wreck(s, f, 'crushed', out) }
  for (const [x, i] of met) { hurt(s, i, TORPEDO, x.id, [x.q, x.r], out, 'torpedo', T); s.torps.splice(s.torps.indexOf(x), 1); out.push({ t: 'gone', id: x.id, at: [x.q, x.r], why: 'spent' }) }
}
function torpedoes(s, T, out) {
  for (const x of s.torps.slice()) {
    const [a, b] = D[x.h]; let gone = null
    for (let i = 0; i < RUNS && !gone; i++) {
      x.q += a; x.r += b; out.push({ t: 'go', id: x.id, at: [x.q, x.r] })
      if (x.mine) gone = strikes(s, x, T, out)
      else if (body(s, x.q, x.r)) { gone = 'spent'; if (s.fighter) { s.fighter = 0; gone = 'destroyed'; out.push({ t: 'use', id: 'fighter' }, { t: 'hit', by: 'fighter', to: x.id, dmg: 1, stopped: 0, cell: [x.q, x.r] }) } else hurt(s, mod(x.h + 3 - s.h), TORPEDO, x.id, [x.q, x.r], out, undefined, T) }
      else { const o = s.foes.find((f) => f.q === x.q && f.r === x.r && !KINDS[f.kind].low); if (o) { gone = 'spent'; const big = KINDS[o.kind].size, w = TORPEDO >= big; out.push({ t: 'hit', by: x.id, to: o.id, dmg: w ? big : 0, stopped: w ? 0 : TORPEDO, cell: [x.q, x.r] }); if (w) wreck(s, o, 'destroyed', out) } }
    }
    if (gone || far(x.q - s.q, x.r - s.r) > 12) { s.torps.splice(s.torps.indexOf(x), 1); out.push({ t: 'gone', id: x.id, at: [x.q, x.r], why: gone ?? 'left' }) }
  }
}
/** Hers meets the first thing in its way and adds to what this turn has brought to it. */
function strikes(s, x, T, out) {
  const o = body(s, x.q, x.r) ? null : s.foes.find((f) => f.q === x.q && f.r === x.r && !KINDS[f.kind].low); if (!o) return null
  const size = KINDS[o.kind].size, got = T.got[o.id] = (T.got[o.id] ?? 0) + TORPEDO
  out.push({ t: 'hit', by: 'torpedo', to: o.id, dmg: got >= size ? size : 0, stopped: got >= size ? 0 : got, of: size, cell: [x.q, x.r] }); if (got >= size) wreck(s, o, 'destroyed', out)
  return 'spent'
}
function others(s, out) {
  const full = new Set(s.foes.map((f) => key(f.q, f.r))), path = new Set(); for (const x of s.torps) full.add(key(x.q, x.r))
  for (const [q, r] of HER[s.h].cells) for (let i = 1; i <= AHEAD; i++) path.add(key(q + s.q + D[s.h][0] * i, r + s.r + D[s.h][1] * i)) // where she is going next: nobody stands there
  for (const f of s.foes.slice()) {
    const K = KINDS[f.kind]; if (K.still || !s.foes.includes(f)) continue
    const from = [f.q, f.r], h = f.h; let sends; full.delete(key(f.q, f.r)); f.wait--
    if (K.heavy) heavy(s, f, full, path, out); else sends = quick(s, f, full, path, out)
    full.add(key(f.q, f.r))
    if (f.h !== h) out.push({ t: 'turn', id: f.id, at: [f.q, f.r], face: mod(6 - f.h), by: ((mod(h - f.h) + 2) % 6) - 2 })
    if (sends !== undefined) { const x = { id: `t${s.next++}`, by: f.id, q: f.q + D[f.h][0], r: f.r + D[f.h][1], h: f.h }; s.torps.push(x); full.add(key(x.q, x.r)); f.wait = K.beat; out.push({ t: 'new', by: f.id, piece: torp(x) }) }
    if (K.mines && key(...from) !== key(f.q, f.r) && !s.foes.some((o) => o.q === from[0] && o.r === from[1]) && !body(s, ...from)) { const m = { id: `m${s.next++}`, kind: 'mine', q: from[0], r: from[1], h: 0, wait: 99, aim: false }; s.foes.push(m); full.add(key(...from)); out.push({ t: 'new', by: f.id, piece: piece(m) }) }
  }
}
/** A big one goes straight on, through hulks too, and then turns one notch towards where she is going. */
function heavy(s, f, full, path, out) {
  const [a, b] = D[f.h]
  for (let i = 0; i < KINDS[f.kind].go; i++) {
    const q = f.q + a, r = f.r + b, o = s.foes.find((o) => o.q === q && o.r === r && KINDS[o.kind].still); let gone = null
    if (o) { s.foes.splice(s.foes.indexOf(o), 1); full.delete(key(q, r)); gone = o }
    const stop = full.has(key(q, r)) || body(s, q, r) || path.has(key(q, r))
    if (!stop) { f.q = q; f.r = r; out.push({ t: 'go', id: f.id, at: [q, r] }) }
    if (gone) out.push({ t: 'gone', id: gone.id, at: [q, r], why: 'crushed' })
    if (stop) break
  }
  let least = 99, h = f.h; const lure = small(f) ? s.lure : null, to = lure ?? s
  for (const n of [0, 1, -1]) { const x = mod(f.h + n), d = (lure || along(s, f, x)?.her ? 0 : 10) + far(f.q + D[x][0] * 4 - to.q, f.r + D[x][1] * 4 - to.r); if (d < least) { least = d; h = x } }
  f.h = h
}
/** After how many turns a torpedo from here meets her if she goes straight on; 0 if it does not. */
function meets(s, q, r, h) {
  if (body(s, q, r)) return 0
  const [a, b] = D[h], [u, v] = D[s.h]; let x = s.q, y = s.r
  for (let n = 1; n <= 2; n++) { x += u * AHEAD; y += v * AHEAD; if (covers(x, y, s.h, q, r)) return n; for (let i = 0; i < RUNS; i++) { q += a; r += b; if (covers(x, y, s.h, q, r)) return n } }
  return 0
}
/** A small one goes any way it likes, and then looks at her. Returns the way it sends a torpedo, if it does. */
function quick(s, f, full, path, out) {
  const K = KINDS[f.kind], L = small(f) ? s.lure : null, first = { q: f.q, r: f.r, from: null }, seen = new Set([key(f.q, f.r)]); let best = null, most = -1e9, edge = [first]
  for (let n = 0; n <= K.go; n++) {
    const nx = []
    for (const c of edge) {
      const { q, r } = c
      if (!path.has(key(q, r))) {
        const m = lanes(s, q, r); let v = -1e8, h = -1, sends
        if (K.torpedo && f.wait <= 0) for (let d = 0; d < 6; d++) { const x = q + D[d][0], y = r + D[d][1]; if (full.has(key(x, y))) continue; const w = meets(s, x, y, d); if (w) { const u = 100 + w * 5 - n * 0.1 - Math.abs(far(q - s.q, r - s.r) - 7); if (u > v) { v = u; h = d; sends = d } } }
        if (sends === undefined) for (const w of K.want) if (m >> w & 1) {
          const d = mod(s.h + w + 3); let k = 0
          for (let i = 1; i <= REACH; i++) { const a = q + D[d][0] * i, b = r + D[d][1] * i; if (body(s, a, b)) { k = i; break } if (full.has(key(a, b))) break }
          if (k) { const u = (K.torpedo ? 20 : 100) - Math.abs(k - K.near) * 3 - n * 0.1 - w * 0.01; if (u > v) { v = u; h = d } }
        }
        if (L) { v = 300 - far(q - L.q, r - L.r) * 10 - n * 0.1; sends = undefined; h = -1 }
        else if (h < 0) { let d = 99; for (const w of K.want) { const [a, b] = D[mod(s.h + w)], k = (w % 3 ? 2 : 3) + K.near; d = Math.min(d, far(q - s.q - a * k, r - s.r - b * k)) } v = -d * 2 - n * 0.1 }
        if (v > most) { most = v; best = { c, h, sends } }
      }
      if (n < K.go) for (const [a, b] of D) { const x = q + a, y = r + b, z = key(x, y); if (seen.has(z) || full.has(z) || body(s, x, y)) continue; seen.add(z); nx.push({ q: x, r: y, from: c }) }
    }
    edge = nx
  }
  if (!best) return undefined
  const way = []; for (let c = best.c; c.from; c = c.from) way.unshift([c.q, c.r])
  for (const c of way) out.push({ t: 'go', id: f.id, at: c })
  f.q = best.c.q; f.r = best.c.r
  if (best.h >= 0) f.h = best.h; else { let d = 99; for (let h = 0; h < 6; h++) { const k = far(f.q + D[h][0] * 3 - s.q, f.r + D[h][1] * 3 - s.r); if (k < d) { d = k; f.h = h } } }
  return best.sends
}

function end(s, out) {
  const T = { got: s.aid ? { [s.aid]: 1 } : {} }
  if (s.aid) { const f = s.foes.find((q) => q.id === s.aid); out.push({ t: 'hit', by: 'fighter', to: f.id, dmg: 0, stopped: 1, of: KINDS[f.kind].size, cell: [f.q, f.r] }); s.aid = null }
  // Gun Drill: this turn her full sides fire before they do, and the others after them, as ever.
  if (s.early) { const all = s.fires, now = whole(s); s.fires = now; hers(s, T, out); s.fires = all & ~now }
  theirs(s, T, out); hers(s, T, out); s.fires = 0; s.early = false
  const late = s.delay > 1, w = late ? s.helm : s.wheel, by = w ? (late ? s.helmBy : s.wheelBy) : null
  // two ahead; or sideways, which on hexes is one space ahead and one astern of straight across
  for (const d of s.over ? [mod(s.h + s.over), mod(s.h + 2 * s.over)] : [s.h, s.h]) goes(s, s.q + D[d][0], s.r + D[d][1], s.h, T, out, by === 'safeSwing')
  if (w) { out.push({ t: 'order', is: 'done', what: 'wheel', by: -w }); for (let n = by === 'longSwing' ? 2 : 1; n; n--) goes(s, s.q, s.r, mod(s.h + w), T, out, by === 'safeSwing') }
  s.helm = late ? s.wheel : 0; s.helmBy = late ? s.wheelBy : null; s.over = 0; s.wheel = 0; s.wheelBy = null
  torpedoes(s, T, out); s.reply = s.reply << 1 & 7
  if (s.last) for (const f of live(s)) { s.foes.splice(s.foes.indexOf(f), 1); out.push({ t: 'gone', id: f.id, at: [f.q, f.r], why: 'left' }) }
  else { others(s, out); boats(s, out); arrive(s, s.turn, out) }
  plan(s)
  // When what is left is less than one Freighter and nobody is still to come, they shoot once more and run: chasing a Torpedo Boat and a Line Boat took five turns "with nothing much to decide", and an Icebreaker and a
  // Line Boat took five again (two players who were told nothing, 2026-12-22).
  s.last = !s.due.length && live(s).reduce((n, f) => n + KINDS[f.kind].size, 0) < KINDS.freighter.size
  for (const i of s.back) if (s.side[i].length < DEEP) s.side[i].push({ id: 'volunteers', fresh: false }); else s.spent.push('volunteers')
  if (s.guard < 0 && s.parts.includes('slipway') && ++s.lost === TUG) { s.lost = 0; s.guard = 3; out.push({ t: 'use', id: 'slipway' }, { t: 'new', by: 'me', piece: tug(s) }) }
  s.back = []; for (const side of s.side) for (const c of side) c.fresh = false
  s.left = ORDERS; fill(s); s.turn++
}
/** The Spotter is with the biggest foe at once and stays with it, and then flies to the next. The Beacon goes out after its one turn: with two it was the best card of all. */
function boats(s, out) {
  if (s.lure) { out.push({ t: 'gone', id: 'lure', at: [s.lure.q, s.lure.r], why: 'spent' }); s.lure = null }
  if (s.spot) spots(s, FLIES, out)
}
function spots(s, n, out) {
  const p = s.spot
  let f = s.foes.find((o) => o.id === p.on); if (!f) { p.on = null; f = live(s).sort((a, b) => KINDS[b.kind].size - KINDS[a.kind].size || far(a.q - p.q, a.r - p.r) - far(b.q - p.q, b.r - p.r))[0]; if (!f) return }
  if (p.on) { p.q = f.q; p.r = f.r; out.push({ t: 'go', id: 'spot', at: [p.q, p.r] }); return }
  for (let i = 0; i < n && (p.q !== f.q || p.r !== f.r); i++) { const [a, b] = D.reduce((m, d) => (far(p.q + d[0] - f.q, p.r + d[1] - f.r) < far(p.q + m[0] - f.q, p.r + m[1] - f.r) ? d : m)); p.q += a; p.r += b; out.push({ t: 'go', id: 'spot', at: [p.q, p.r] }) }
  if (p.q === f.q && p.r === f.r) p.on = f.id
}

// ------------------------------------------------ what the page and the players ask
/** What is on its way, if nobody gives an order: the first turn that costs 8 lights or more, or else the dearest one, and what it costs. ("By the time a row shows 8, every row does": a player, 2026-12-22.) */
export function dread(s) {
  let q = { ...s, hull: 999 }, most = [0, 0]
  while (most[1] < 8 && over(q) === null) { const { hull, turn } = q; q = step(q, 'end').state; if (hull - q.hull > most[1]) most = [turn, hull - q.hull] }
  return most
}
export const over = (s) => (s.hull <= 0 ? 'lost' : !s.due.length && !live(s).length ? 'won' : s.turn > TURNS ? 'lost' : null)
/** How it was lost, for the words. */
export const why = (s) => (s.hull <= 0 ? 'dark' : 'late')
const uids = (hand) => { const n = {}; return hand.map((id) => ({ uid: `${id}#${(n[id] = (n[id] ?? 0) + 1)}`, id })) }

/** Where a Winch can bring a foe: the nearest free cell where the lane it stands in and the next one cross. */
function pull(s, f, turn) {
  const m = lanes(s, f.q, f.r); let to = null, d = 9
  for (let i = 0; i < 6; i++) { const j = mod(i + turn); if (!(m >> i & 1) || m >> j & 1) continue
    for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const k = far(a, b) + far(f.q + a - s.q, f.r + b - s.r) * 0.01; if (k < d && (lanes(s, f.q + a, f.r + b) & (1 << i | 1 << j)) === (1 << i | 1 << j) && !body(s, f.q + a, f.r + b) && !s.foes.some((o) => o.q === f.q + a && o.r === f.r + b)) { d = k; to = [f.q + a, f.r + b] } } }
  return to
}
/** The line a torpedo leaves by: the one that meets a foe first, or the middle one. */
function tube(s, i) {
  const all = HER[s.h].lines[i].map(({ cells }) => cells.map(([q, r]) => [q + s.q, r + s.r])); let best = all[all.length >> 1], d = 99
  for (const l of all) { const k = l.findIndex(([q, r]) => s.foes.some((f) => !KINDS[f.kind].still && f.q === q && f.r === r)); if (k >= 0 && k < d) { d = k; best = l } }
  return best
}
/** The spaces a Beacon can take: before each side, and where the lanes of two sides cross, measured from where she will be next turn. */
function beacons(s) {
  const [u, v] = D[s.h], q0 = s.q + u * AHEAD, r0 = s.r + v * AHEAD, out = []
  for (let i = 0; i < 6; i++) { const l = HER[s.h].lines[i]; out.push(l[l.length >> 1].cells[2]) }
  for (const i of [1, 4]) { let to = null, d = 99; for (let q = -6; q <= 6; q++) for (let r = -6; r <= 6; r++) { const m = lanes({ q: 0, r: 0, h: s.h }, q, r); if (m >> i & 1 && m >> (i + 1) & 1 && far(q, r) + Math.abs(q) * 0.01 < d) { d = far(q, r) + Math.abs(q) * 0.01; to = [q, r] } } if (to) out.push(to) }
  // and where her bow and her stern come down if she is told to swing now
  for (const t of [1, -1]) { const [a, b] = D[mod(s.h + t)]; for (const n of [3, -3]) out.push([u * AHEAD + a * n, v * AHEAD + b * n]) }
  return out.map(([q, r]) => [q + q0, r + r0]).filter(([q, r]) => !s.foes.some((f) => f.q === q && f.r === r))
}
const room = (s, i) => s.side[i].length - (s.fires >> i & 1 ? ready(s, i) : 0) < (i === 0 && s.parts.includes('ironBow') ? 1 : DEEP)
export function legal(s) {
  const out = [{ key: 'end', kind: 'end', text: 'End turn' }]
  if (s.left) for (const { uid, id } of uids(s.hand)) {
    const C = CARDS[id], n = NAMES[id], play = (key, to, text = n) => out.push({ key: `play:${uid}:${key}`, kind: 'play', card: uid, text, to })
    if (!C.now && !C.wheel) for (let i = 0; i < 6; i++) if (room(s, i)) out.push({ key: `lay:${uid}:${i}`, kind: 'load', card: uid, text: `Load ${SIDES[i]}`, to: { side: SIDES[i] } })
    if (id === 'winch' && s.left === ORDERS) for (const f of live(s)) for (const t of [-1, 1]) { const to = pull(s, f, t); if (to) play(`${f.id}:${t}`, { cell: to }) }
    if (id === 'drill' && !s.early && whole({ ...s, fires: 63 })) play('go', { own: HER[s.h].cells.map(([q, r]) => [q + s.q, r + s.r]) })
    if (id === 'torpedo') for (let i = 0; i < 6; i++) play(i, { side: SIDES[i] })
    if (id === 'spotter' && !s.spot) play('go', {})
    if (id === 'beacon' && !s.lure) beacons(s).forEach((cell, i) => play(i, { cell }))
    if (!s.wheel && !(s.reply & 1)) for (const w of CARDS[id].ahead ? [-1, 0, 1] : [-1, 1]) out.push({ key: `wheel:${uid}:${w}`, kind: 'helm', card: uid, text: w ? `Wheel to ${w < 0 ? 'port' : 'starboard'}` : 'Hold her ahead', to: { wheel: w } })
  }
  for (let i = 0; i < 6; i++) if (ready(s, i)) out.push(s.fires >> i & 1 ? { key: `hold:${i}`, kind: 'hold', text: `Hold ${SIDES[i]}`, to: { side: SIDES[i] } } : { key: `fire:${i}`, kind: 'fire', text: `Fire ${SIDES[i]}`, to: { side: SIDES[i] } })
  if (s.parts.includes('over') && s.left === ORDERS) for (const w of [-1, 1]) out.push({ key: `over:${w}`, kind: 'helm', text: `Over to ${w < 0 ? 'port' : 'starboard'}` })
  if (s.guard >= 0) for (let i = 0; i < 6; i++) if (i !== s.guard) out.push({ key: `guard:${i}`, kind: 'guard', card: 'guard', text: `Tug to ${SIDES[i]}`, to: { side: SIDES[i] } })
  // One more on what a side brings, so they are of use where a loaded side reaches: a hit that needs neither loading nor waiting is no quick hand but a gun.
  if (s.fighter) for (const f of live(s)) if (KINDS[f.kind].size > 1 && SIDES.some((_, i) => ready(s, i) && lanes(s, f.q, f.r) >> i & 1)) out.push({ key: `send:${f.id}`, kind: 'send', card: 'fighter', text: 'Fighters', to: { id: f.id } })
  return out
}
export function step(state, k) {
  const s = copy(state), out = [], [what, a, b, c] = k.split(':'), take = () => { const id = a.split('#')[0]; s.hand.splice(s.hand.indexOf(id), 1); s.left--; return id }
  if (what === 'end') end(s, out)
  else if (what === 'lay') { const id = take(), { holds } = CARDS[id]; s.side[b].push(holds ? { id, fresh: true, left: holds } : { id, fresh: true }); out.push({ t: 'use', id }, { t: 'order', is: 'given', what: 'load', side: SIDES[b] }) }
  else if (what === 'wheel') { const id = take(); (CARDS[id].boat ? [] : s.spent).push(id); s.wheel = -b; s.wheelBy = id; if (id === 'returnFire') s.reply |= 1; out.push({ t: 'use', id: 'wheel' }, { t: 'order', is: 'given', what: 'wheel', by: +b }) }
  else if (what === 'play') plays(s, take(), b, c, out)
  else if (what === 'fire' || what === 'hold') { s.fires ^= 1 << a; if (what === 'fire') out.push({ t: 'order', is: 'given', what: 'fire', side: SIDES[a] }) }
  else if (what === 'over') { s.over = -a; s.left = 0; out.push({ t: 'use', id: 'over' }) }
  else if (what === 'guard') { s.guard = +a; out.push({ t: 'use', id: 'guard' }) }
  else if (what === 'send') { s.fighter = 0; out.push({ t: 'use', id: 'fighter' }); s.aid = a }
  return { state: s, events: out }
}
/** A card that works when it is played. */
function plays(s, id, b, c, out) {
  if (!CARDS[id].boat) s.spent.push(id)
  out.push({ t: 'use', id })
  if (id === 'drill') s.early = true
  else if (id === 'winch') { s.left = 0; const f = s.foes.find((o) => o.id === b), to = pull(s, f, +c);[f.q, f.r] = to; out.push({ t: 'go', id: f.id, at: to }); plan(s) }
  else if (id === 'torpedo') { const l = tube(s, +b), h = mod(s.h + +b), clear = !s.foes.some((f) => f.q === l[0][0] && f.r === l[0][1]), x = { id: `t${s.next++}`, q: l[0][0] - (clear ? 0 : D[h][0]), r: l[0][1] - (clear ? 0 : D[h][1]), h, mine: true }; s.torps.push(x); out.push({ t: 'new', by: 'me', piece: torp(x) }) }
  else if (id === 'spotter') { s.spot = { q: s.q, r: s.r, on: null }; out.push({ t: 'new', by: 'me', piece: spot(s) }); spots(s, 99, out) }
  else if (id === 'beacon') { const [q, r] = beacons(s)[b]; s.lure = { q, r }; out.push({ t: 'new', by: 'me', piece: lure(s) }); plan(s) }
}
export const guess = (s, seed) => ({ ...s, dice: (s.dice ^ Math.imul(seed + 1, 2654435761)) >>> 0 })
export const now = (s) => ({ ...s, delay: 1 })

const piece = (f) => { const { size, still } = KINDS[f.kind]; return { id: f.id, kind: f.kind, at: [f.q, f.r], face: mod(6 - f.h), facing: D[f.h], cells: [[f.q, f.r]], hull: size, hullMax: size, still } }
const boat = (id, kind, q, r, h) => ({ id, kind, mine: true, at: [q, r], face: mod(6 - h), facing: D[h], cells: [[q, r]], hull: 1, hullMax: 1 }), spot = (s) => ({ ...boat('spot', 'spotter', s.spot.q, s.spot.r, s.h), ...(s.spot.on ? { on: s.spot.on, note: `+${SPOTS} a side` } : {}) }), lure = (s) => boat('lure', 'beacon', s.lure.q, s.lure.r, 0)
const tug = (s) => { const c = HER[s.h].slots[s.guard][s.guard % 3 ? 1 : 0]; return { ...boat('guard', 'tugs', s.q + c[0], s.r + c[1], mod(s.h + s.guard)), rides: true } }
const torp = (x) => ({ id: x.id, kind: 'torpedo', ...(x.mine ? { mine: true } : {}), at: [x.q, x.r], face: mod(6 - x.h), facing: D[x.h], cells: [[x.q, x.r]], hull: 1, hullMax: 1 })
export function see(s) {
  const own = (c) => [c[0] + s.q, c[1] + s.r], H = HER[s.h], wheel = (w, by) => `she swings ${by === 'longSwing' ? 'far ' : ''}to ${w > 0 ? 'port' : 'starboard'}`
  const sides = SIDES.map((side, i) => ({ side, cells: H.slots[i].map(own), on: s.side[i].map((c) => ({ ...c, n: counts(s, i, c), mute: !!CARDS[c.id].mute })), fires: !!(s.fires >> i & 1), early: s.early && !!(whole(s) >> i & 1), brings: brings(s, i), guard: s.guard === i }))
  return {
    turn: s.turn, last: s.last && live(s).length > 0, clock: { left: TURNS + 1 - s.turn, of: TURNS }, crew: [s.left, ORDERS], hand: uids(s.hand), piles: { draw: s.draw.length, spent: s.spent.length, of: { draw: [...s.draw].sort(), spent: [...s.spent].sort() } },
    fleet: [...(s.guard >= 0 ? [{ uid: 'guard', id: 'tug', at: SIDES[s.guard] }] : []), ...(s.fighter ? [{ uid: 'fighter', id: 'fighters' }] : [])],
    me: { at: [s.q, s.r], face: mod(6 - s.h), facing: D[s.h], cells: H.cells.map(own), hull: Math.max(0, s.hull), hullMax: s.whole, sides, parts: s.parts.map((id) => ({ id, on: PARTS[id][0], piece: PARTS[id][1] })),
      // ordered: the card at the wheel that does more than turn her. now, next: what holds this turn, and from next turn
      ...(CARDS[s.wheelBy]?.wheel ? { ordered: s.wheelBy } : {}), ...(s.early ? { now: 'drill' } : s.reply & 4 ? { now: 'returnFire' } : {}), ...(s.reply & 2 ? { next: 'returnFire' } : {}),
      shields: Object.fromEntries(SIDES.map((n, i) => [n, s.side[i].length + (s.guard === i ? 3 : 0)])), ready: Object.fromEntries(SIDES.map((n, i) => [n, ready(s, i)])),
      orders: [...(s.helm ? [{ text: wheel(s.helm, s.helmBy), in: 1 }] : []), ...(s.wheel ? [{ text: wheel(s.wheel, s.wheelBy), in: s.delay }] : [])] },
    foes: live(s).map((f) => (f.id === s.aid ? { ...piece(f), note: 'Fighters +1' } : piece(f))), small: [...s.foes.filter((f) => KINDS[f.kind].still).map(piece), ...s.torps.map(torp), ...(s.spot ? [spot(s)] : []), ...(s.lure ? [lure(s)] : []), ...(s.guard >= 0 ? [tug(s)] : [])],
  }
}
/** Which of her sides everybody stands before: { f3: ['port bow', 'port stern'] }. */
export const before = (s) => Object.fromEntries(live(s).map((f) => { const m = lanes(s, f.q, f.r); return [f.id, SIDES.filter((_, i) => m >> i & 1)] }))
/** The sides that cannot hurt a foe though it stands before them: { f3: ['port bow'] }. */
export const shut = (s) => Object.fromEntries(live(s).filter((f) => KINDS[f.kind].gate).map((f) => { const m = lanes(s, f.q, f.r); return [f.id, SIDES.filter((_, i) => m >> i & 1 && mod(s.h + i + 3) === f.h)] }))
/** The next turn, which is settled, and the three the wheel can still choose from: [{ wheel: null | -1 | 0 | 1, state, events, lived, free }]. `free`: what she runs over on that swing costs nothing. `lived` is that state if her lights had lasted: after a turn that is the end of her
 *  the rows go on and say what comes if he saves her. (Without it "Starboard looks free, but is -4 as soon as you survive": a player who was told nothing, 2026-12-22.) */
export function deals(s) {
  const SPARE = 1000, from = { ...copy(s), hull: s.hull + SPARE }, deal = (wheel, { state, events }) => ({ wheel, events, lived: state, state: { ...state, hull: Math.max(0, state.hull - SPARE) } }), first = step(from, 'end'), out = [deal(null, first)]
  if (over(first.state) !== null) return out
  for (const w of [-1, 0, 1]) { const a = copy(from); a.wheel = -w; if (w !== -s.wheel) { a.wheelBy = null; a.reply &= ~1 } out.push({ ...deal(w, step(step(a, 'end').state, 'end')), free: a.wheelBy === 'safeSwing' }) }
  return out
}
/** What the sides that are shot at still shoot when they fire at END: { 'port stern': 2 }. They fire first and knock cards out, and an Alarm Bell answers at once; so it is played and not counted.
 *  (A player loaded a full side, it was shot away before it fired, and no page had said the number: 2026-12-22.) */
export function shoots(s) {
  const out = {}, hit = new Set(step(s, 'end').events.filter((e) => e.t === 'hit' && e.to === 'me' && e.out).map((e) => e.side))
  SIDES.forEach((side, i) => { if (hit.has(side) && ready(s, i)) out[side] = step({ ...s, fires: s.fires | 1 << i }, 'end').events.reduce((n, e) => (e.t === 'side' && e.side === side ? n + e.n : n), 0) })
  return out
}
/** Why a card cannot go to a place: the Gun Drill on her, the Fighters to a foe. (A player laid them on a Freighter, and they went back without a word, 2026-12-22.) */
export function refuses(s, uid) {
  if (uid.startsWith('drill#') && !s.early && !whole({ ...s, fires: 63 })) return HER[s.h].cells.map(([q, r]) => ({ to: { own: [q + s.q, r + s.r] }, why: 'No side has three cards that can fire' }))
  if (uid !== 'fighter' || !s.fighter) return []
  const to = new Set(legal(s).filter((k) => k.kind === 'send').map((k) => k.to.id))
  return live(s).filter((f) => !to.has(f.id)).map((f) => ({ to: { cell: [f.q, f.r] }, why: KINDS[f.kind].size > 1 ? 'No loaded side reaches it' : 'One card wrecks it already' }))
}
