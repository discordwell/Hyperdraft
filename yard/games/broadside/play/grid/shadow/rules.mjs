// The rules on the shared table: core.mjs, ships.mjs and foes.mjs in the words of the door (README.md).
import { BAYS, DRILLED, NOTES, WORDS } from './words.mjs'
import { HULL } from '../../run/table.mjs'
import { ACTS, AGAIN, BY_ACT, FIGHTS, HARDER, MATCHES, TRADES } from './road.mjs'
import { B, beam, canLoad, CARDS, D, FOES, H, IN, PARTS, ROWS, RULES, W, armorAt, barelyAt, berth, bodyOf, canFire, canPull, canRing, canWheel, cell, cellsOf, clone, costs, count, course, drawn, end, farOf, fid, fire, fromMass, fullSide, gripped, grid, her, inMass, inRubble, inWake, lay, lineOf, listen, longOf, marksOf, newFight, plain, platesOf, pull, quick, reload, ring, shuffle, sleeps, smallOf, swings as turnsTo, throttles, twice, canTwice, wheel } from './core.mjs'
import { rule } from './ends/index.mjs'
import { ARM, around, canSweep, swingsOut } from './arms.mjs'
import { boundOf, STARTERS } from './starters.mjs'
import { canWake, wakes } from './asleep.mjs'
import { LOOT, fallsOf, sizeOf } from './foes.mjs'
import { carried } from './left.mjs'
import { most } from './later.mjs'
import { PARTS_OF, awaits, comes, dear as dearOf, fits, goesOf, guards, himAt, holder, homes, hauled, hullOf, inTube, laneOf, lanes, loot, mark, mayOut, nearest, onward, out, partOf, reaches, recalled, send, serves, shipOf, shotFrom, shutBy, sid, sidesOf, stopper, target, unbolted, wards, things, towed, tracks, ways, worksOn } from './ships.mjs'
import { alone, also, calling, cone, open as unsealed, overs, sealed, them, turned, turning, veiled, whole } from './duel.mjs'
import { captain } from '../players/captain.mjs' // ./captain.mjs is the dull one

export { goesOf, gripped, turned, veiled, whole }
/** Who thinks for him: captain(state as he may know it, temper) -> his keys. A better one is put here by whoever has it. */
export const minds = { captain }

export const GRID = 'square'
const n = (k, card) => Array(k).fill(card)
export const OPEN = [8, 5.8, 0.76]
const NUMBER = ['', 'a', 'two', 'three', 'four', 'five', 'six']
/** Who stands there and who comes after them, in words: said on the map and in the menu, and made of the fight itself, so that it is always true. */
function about({ foes, captain: him }) {
  if (him) { const held = new Map(); for (const id of him.deck) held.set(id, (held.get(id) ?? 0) + 1); const most = [...held].sort((a, b) => b[1] - a[1]).slice(0, 4); return `Hull ${him.hull}. ${him.parts.map((id) => WORDS.parts[id].name).join(', ')}. ${him.deck.length} cards, most of them ${most.map(([id, k]) => `${WORDS.cards[id].name}${CARDS[id].of ? ' (+)' : ''} ${k}`).join(', ')}.${foes.length ? ` With him ${about({ foes }).toLowerCase()}` : ''}` }
  const list = (l) => { const n = new Map(); for (const [, kind] of l) n.set(kind, (n.get(kind) ?? 0) + 1); const w = [...n].map(([kind, k]) => { const { name } = WORDS.kinds[kind]; return `${k === 1 && /^[AEIO]/.test(name) ? 'an' : NUMBER[k]} ${name}${k > 1 ? 's' : ''}` }); return w.length > 1 ? `${w.slice(0, -1).join(', ')} and ${w.at(-1)}` : w[0] }, big = (t) => t && t[0].toUpperCase() + t.slice(1)
  const [now, then] = [foes.filter(([t]) => !t), foes.filter(([t]) => t)]; return `${big(list(now))}.${then.length ? ` Then ${list(then)}.` : ''}`
}
export const FOES_OF = Object.fromEntries(FIGHTS.map((f) => [f.id, f.foes])), GROUND_OF = Object.fromEntries(FIGHTS.map((f) => [f.id, f.ground]))
const lineups = [...FIGHTS, ...MATCHES].map((f) => ({ id: f.id, name: f.name, about: about(f) })), ids = (l) => l.map((f) => f.id)
/** The menu of the toy by itself: three to begin with, and all the matches. */
export const LINEUPS = [...ACTS[0].first, ...BY_ACT.flat()].map((f) => lineups.find((l) => l.id === f.id))
/** The captains of a run: who he is, and what stands with him. */
const captains = [...BY_ACT.flat(), ...Object.values(AGAIN), ...Object.values(HARDER).filter((m) => m.captain)].map(({ id, name, foes, captain }) => ({ id, name, about: foes.length ? about({ foes }) : '', captain }))
export const DECKS = { first: [...n(2, 'fighters'), ...n(2, 'corvette'), 'tug', 'boat', ...n(3, 'torpedo'), ...n(3, 'gun')] }
/** The matches: who sits in the other chair. The menu has them after the fights. */
export { MATCHES }
export { wounds } from './wounds.mjs'
/** Who waits there: in a run The Other One has what she left lying (left.mjs), and grows with it; `heir`: he has the ship she lost last before that. */
export const captainOf = (id, left, lost) => { const him = CAPTAIN_OF[id]; return him?.carries && left ? { ...him, ...carried(left, DECKS.first, him, him.heir ? lost : null) } : him }
export const CAPTAIN_OF = {}; for (const f of MATCHES) { FOES_OF[f.id] = f.foes ?? []; GROUND_OF[f.id] = f.ground; CAPTAIN_OF[f.id] = f.captain }
/** What the run takes from here: ../../run/README.md. */
export const ROAD = {
  trades: TRADES,
  cards: {
    fighters: [0, 'plain'], bombers: [0, 'plain'], drones: [0, 'plain'], scramble: [0, 'plain'], lead: [0, 'seldom'], guard: [0, 'seldom'], burglar: [0, 'seldom'], aboard: [0, 'seldom'], hitrun: [0, 'seldom'], again: [0, 'old'],
    wait: [0, 'old'],
    corvette: [1, 'plain'], tug: [1, 'plain'], hauler: [1, 'plain'], boat: [1, 'plain'], grapple: [1, 'plain'], frigate: [1, 'seldom'], ball: [1, 'seldom'], tender: [1, 'seldom'], ahead: [1, 'seldom'], call: [1, 'seldom'], seal: [1, 'plain'], destroyer: [1, 'old'], scuttle: [1, 'old'], side: [1, 'old'],
    torpedo: [2, 'plain'], slow: [2, 'plain'], mine: [2, 'plain'], gun: [2, 'plain'], spread: [2, 'seldom'], loose: [2, 'seldom'], close: [2, 'seldom'], hold: [2, 'seldom'], roll: [2, 'plain'], jettison: [2, 'seldom'], seam: [2, 'seldom'],
  },
  theirs: { long: [2, 'seldom'] }, // no longer offered, and still what a captain who has one leaves (Long Range: half of his cards are Long Guns)
  drilled: DRILLED,
  /** What goes with what: a run leans a little toward what she has taken twice, and says nothing of it (../../run/table.mjs, LEANS). */
  families: [
    ['fighters', 'bombers', 'drones', 'lead', 'guard', 'scramble', 'aboard', 'hitrun', 'again', 'scuttle', 'spotter', 'bunkers', 'catapult', 'rail', 'patrol'], ['corvette', 'frigate', 'destroyer', 'tender', 'burglar', 'hitrun', 'hauler', 'again', 'scuttle', 'seam', 'deck2', 'spotter', 'crew', 'escort'],
    ['torpedo', 'slow', 'spread', 'magazine'], ['gun', 'long', 'close', 'loose', 'hold', 'roll', 'jettison', 'gundeck', 'telegraph'], ['tug', 'grapple', 'ball', 'ahead', 'side', 'call', 'wait', 'ram', 'bowTugs', 'telegraph', 'bulkheads'], ['mine', 'hauler', 'rack'],
  ],
  ships: Object.fromEntries(Object.entries(CARDS).filter(([, c]) => c.ship && !c.order).map(([id, c]) => [id, c.hull * (c.flights ?? 1)])), // what goes out and stays, and the hull it has: so much is hers when she breaks it up
  parts: { catapult: 'small', crew: 'small', bunkers: 'small', rack: 'small', patrol: 'small', rail: 'small', magazine: 'great', ram: 'great', deck2: 'great', gundeck: 'great', plates: 'great', escort: 'great', bulkheads: 'great', watch: 'great', spotter: 'great' },
  ways: ['bowTugs', 'telegraph'], bays: BAYS, seats: Object.fromEntries(Object.entries(PARTS).map(([id, { bay, bays }]) => [id, bay ?? bays?.[0]]).filter(([, b]) => b !== undefined)), // seats: the bay a part does its work at, where it hangs if that is free
  lineups: [...lineups.filter((l) => !CAPTAIN_OF[l.id]), ...captains],
  acts: BY_ACT.map((l, i) => { const a = ACTS[Math.min(i, ACTS.length - 1)] /* an act without short fights of its own has those of the last one that has */; return { first: ids(a.first), kinds: a.kinds.map(ids), ground: WORDS.ground[i], captains: ids(l.filter((m) => !m.captain.stays)), end: ids(l.filter((m) => m.captain.stays)) } }),
  again: Object.fromEntries(Object.entries(AGAIN).map(([id, m]) => [id, m.id])), // who comes in another form where he is met an act later than his own
  harder: Object.fromEntries(Object.entries(HARDER).map(([id, m]) => [id, m.id])), // and who when the run is on Hard: captains, those of `again` too, and short fights
  heirs: ids(BY_ACT.flat().filter((m) => m.captain.heir)), // who stands at an end only in a run begun with a lost ship
  from: Object.fromEntries([...Object.entries(CARDS), ...Object.entries(PARTS)].map(([id, K]) => [id, K.from ?? 1])), // the act a thing can first be met in
  next: ['tailed'],
  arms: (ship, parts) => boundOf(ship, parts)?.arms ?? null, // [port, starboard]: which arms a ship has that has set out so, with these parts
  starters: Object.fromEntries(Object.entries(STARTERS).map(([id, { deck, own = {} }]) => [id, { deck, great: STARTERS[id].great, beaten: `match.${id}`, own: Object.fromEntries(Object.keys(own).map((p) => [p, 'great'])) }])), // the ships one can set out in once their captain is beaten (starters.mjs)
}
/** A harder start: one Chaser more, already astern. */
const TAIL = [0, 'chaser', -7, 4, 0]
export const NAMES = Object.fromEntries(Object.entries(WORDS.cards).map(([id, c]) => [id, c.name]))

/** Her parts, one at a bay. sits: which part sits at each of the six bays (BAYS), or null; without it they sit in the order she has them. */
const stood = (parts, sits = parts.slice(0, 6)) => sits.flatMap((id, bay) => (id ? [{ id, bay }] : []))
/** deck: one of DECKS, or in a run what she has by now: { deck, parts, lights: the hull that is left, of: how much there is, next: the harder starts, taken, left: what she left lying, lost: { deck, parts } of the ship she lost last }. */
export function start(seed, lineup, difficulty = 'hard', deck = 'first') {
  const has = typeof deck === 'string' ? { deck: DECKS[deck] } : deck, lights = has.of ?? HULL[difficulty], foes = [...FOES_OF[lineup], ...(has.next?.includes('tailed') ? [TAIL] : [])]
  const s = newFight(seed, foes, { deck: has.deck.filter((id) => CARDS[id]), parts: has.parts ?? [], sits: has.sits, lights, left: has.lights ?? lights, taken: (has.taken ?? []).filter((id) => CARDS[id]), ground: GROUND_OF[lineup], captain: CAPTAIN_OF[lineup] && { ...captainOf(lineup, has.left, has.lost), ...(difficulty === 'regular' && { far: 1 }) }, ship: has.ship }) // on Regular he looks no further than his own next move
  if (s.captain && difficulty === 'regular') s.captain.easy = 1 // there the page may say unasked that he can be sunk this turn: see().him.easy
  s.fresh = has.deck.length <= DECKS.first.length + 1 ? 1 : 0; return s // her first two fights: what everybody knows by the third is said there and no more (the lead, 2026-12-23)
}
export const over = (s) => s.over
export const now = (s) => ({ ...clone(s), delay: 1 })
export const guess = (from, seed) => { const s = clone(from); s.seed = Math.imul(seed, 2654435761) >>> 0; s.deck = shuffle(s, s.deck.sort()); return s }

// ---------------------------------------------------------------- places
/** Every place told out of the window (core.mjs) as a place on the board, wherever it stands in v. */
const PLACES = new Set(['cell', 'cells', 'round', 'from', 'line', 'shadow', 'sweeps', 'wake', 'rubble', 'own', 'beside', 'next', 'lies', 'pulls'])
const told = (s, v, place = false) => (Array.isArray(v) ? (place && typeof v[0] === 'number' ? [v[0] + s.ox, v[1] + s.oy] : v.map((q) => told(s, q, place))) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, q]) => [k, told(s, q, PLACES.has(k) || (k === 'at' && Array.isArray(q)))])) : v)
const outer = (s, b) => ROWS[b % 3].map((t) => cell(s, t, b < 3 ? -1 : 1))
const beside = (s, b) => [1, 2].flatMap((n) => ROWS[b % 3].map((t) => cell(s, t, (b < 3 ? -1 : 1) * (1 + n)))) // a ship goes out beside a bay: the ice there takes the press as well
const partCells = (h, at) => (at === 'bow' || at === 'stern' ? [-1, 0, 1].map((o) => cell(h, at === 'bow' ? 3 : -3, o)) : outer(h, at)) // what stands for each of PARTS_OF on a great ship
const deck = (s) => [0, 1, 2, 3, 4, 5].flatMap((b) => outer(s, b))
const PART_NAMES = { bow: 'bow', stern: 'stern' }, partName = (at) => PART_NAMES[at] ?? BAYS[at]
const nameOf = (s, id) => { if (id === 'him') return s.captain?.name || 'other ship'; if (/^r/.test(id)) return 'rubble' /* or 'r12,-3', the block a Hauler takes along */; const h = s.him?.ships.find((q) => sid(q) === id); if (h) return NAMES[h.card]; const f = s.foes.find((q) => fid(q) === id); if (f) return WORDS.kinds[f.kind].name; const p = s.ships.find((q) => sid(q) === id); return p ? NAMES[p.card] : s.torps.find((q) => sid(q) === id)?.kind === 'mine' ? 'Mine' : 'Torpedo' }
const theOf = (s, id) => { const name = nameOf(s, id); return id === 'him' && s.captain?.name === name ? name : `the ${name}` } // a captain goes by his name: to One Cable, to The Halves

// ---------------------------------------------------------------- what can be done
const SHUT = { taken: 'That bay is taken: it stays shut for the rest of the fight', hit: 'That bay was hit: it opens next turn', boarded: 'It is held shut from outside', asleep: 'That bay sleeps' }
/** 'A Corvette lies', 'Fighters lie': who is where. */
const many = (id) => /[^s]s$/.test(WORDS.cards[id]?.plain ?? NAMES[id]) /* Fighters lie and work, a Corvette lies and works */, lieth = (id) => (many(id) ? `${NAMES[id]} lie` : `A ${NAMES[id]} lies`)
const full = (s, b) => { const c = s.bays[b]; return !c ? null : `${lieth(c.card)} in that bay` }
/** Who of hers keeps every lane out of that side of her shut: the first in the middle one. */
/** The spaces what is thrown flies through, one list for each side it goes out of. */
const thrownTo = (s, way) => sidesOf({ way }).filter((w) => laneOf(s, w)).map((w) => lanes(s, w).flat())
const lain = (s, way) => { const { card } = s.ships.find((p) => lanes(s, way)[0].some(([x, y]) => p.x === x && p.y === y)); return `Your ${NAMES[card]} ${many(card) ? 'lie' : 'lies'} there` }
/** Fire, or the sweep of an arm, that is ordered a second time is taken back, whatever has been laid since: nothing of it has happened yet. */
const dropped = (s, what) => { if (s.over || !(what === 'fire' ? s.fire && !s.took.broadside /* it cost nothing, and so nothing comes back */ : what === 'arm' && s.bound?.out === s.turn)) return false; if (what === 'fire') s.fire = 0; else s.bound = { ...s.bound, out: 0 }; s.orders++; return true }
/** Why Fire cannot be ordered, in a few words, or null. */
const silent = (s) => (s.took.broadside ? 'All her guns fire' : s.fire || canFire(s) ? null : s.aim ? 'fire is held' : !s.bays.some((c) => c?.what === 'gun') && !s.ships.some((p) => p.gun && p.load) ? 'no gun loaded' : s.bays.every((c, b) => c?.what !== 'gun' || s.bound?.asleep?.[b]) && s.bound?.asleep ? 'her guns are asleep' : s.orders ? 'Close Guns fire by themselves' : 'no orders left')
/** Why an order that stands there cannot be given now, in a few words. (The lead, 2026-12-23: "if two orders do not go together, both ways are closed, with the reason".) */
export function closed(s, key) {
  const [what, by] = key.split(':'), none = s.orders ? null : 'No orders left', swings = s.helm ? 'A swing is ordered' : null
  if (what === 'wheel' && !turnsTo(s, Number(by))) return 'The arm holds her'
  if (what === 'wheel') return swings ?? none ?? (s.slide && quick(s, Number(by)) ? 'Not with Sidestep' : null)
  if (what === 'tugs') return s.tugged ? 'Once a fight' : swings ?? (s.dash ? 'Not with Full Burn' : s.slide ? 'Not with Sidestep' : s.orders < PARTS.bowTugs.cost ? none ?? `Takes ${PARTS.bowTugs.cost} orders` : null)
  if (what === 'ring') return s.rung ? 'Once a turn' : (Number(by) > 0 ? 'She goes no faster' : 'She goes no slower')
  if (what === 'arm') return s.bound?.out === s.turn ? null : none
  return what === 'fire' ? silent(s) : null
}
/** The same of a ship of hers and an empty place: { why, is, n }, or null where somebody stands in its way. */
export function dear(s, id, [x, y]) { const out = s.ships.find((q) => sid(q) === id), now = out?.back ? recalled(s, out) : s, p = now.ships.find((q) => sid(q) === id); return p ? dearOf(now, p, [[x - s.ox, y - s.oy]]) : null }
/** Why a lifted card, or a ship that was picked up, cannot go somewhere: no press is swallowed. */
export function refuses(s, id, along) { // along: the thing a Hauler that was picked up is to take with it
  const list = [], out1 = s.ships.find((q) => sid(q) === id); if (out1?.back) s = recalled(s, out1)
  const p = s.ships.find((q) => sid(q) === id), c = s.hand.find((q) => q.uid === id), no = (b, why, wide) => { if (why) for (const at of [...outer(s, b), ...(wide ? beside(s, b) : [])]) list.push({ to: { own: at }, ...(why.why ? why : { why }) }) }
  if (p) {
    // `is` and `n`: the same reason as a sign and its number (../board/icons.js); far: so many spaces are missing. (The lead's letter 53, 2026-12-24.)
    const to = ways(s, p), hauls = hauled(s, p) ? { why: 'A Hauler has it', is: 'held' } : null, stuck = p.held ? { why: 'it is held', is: 'held' } : hauls, home = homes(s, p, to), g = grid(s)
    // Why a place cannot be reached, in two words where one lets go, the lead's of 2026-12-23 (a stranger dragged a ship to a foe four times and was told nothing): no free place beside it, too many spaces, or somebody in the way
    const because = (cells) => { const free = cells.flatMap(([x, y]) => B.dirs.map(([a, b]) => [x + a, y + b])).filter(([x, y]) => IN(x, y) && (!g[y * W + x] || g[y * W + x] === 2) || x === p.x && y === p.y); const near = cells.flatMap(([x, y]) => B.dirs.map(([a, b]) => [x + a, y + b])).filter(([x, y]) => IN(x, y) && Math.abs(x - p.x) + Math.abs(y - p.y) <= p.go), own = !near.some(([x, y]) => free.some((c) => c[0] === x && c[1] === y)) && near.map(([x, y]) => s.ships[g[y * W + x] - 40]).find((q) => q && q !== p) /* the one space from which it could be done is taken by one of hers (a fresh player, 2026-12-23: "too far", and it was not) */; const off = Math.min(...free.map(([x, y]) => Math.abs(x - p.x) + Math.abs(y - p.y))) - p.go; return own ? { why: `${lieth(own.card)} there`, is: 'full' } : !free.length ? { why: 'no room', is: 'full' } : off > 0 ? { why: `Out of reach: goes ${p.go}`, is: 'far', n: off } : dearOf(s, p, free) ?? { why: 'way blocked', is: 'blocked' } }
    const shut = (cells, why = because(cells)) => { for (const at of cells) list.push({ to: { cell: at }, ...(stuck ?? why) }) }
    /** Nothing for ship p to do at f, whoever could get there: a Burglar where there is nothing to steal. */
    const poor = (f) => (serves(s, p, f) ? undefined : f.id === 'him' ? (sleeps(s.him, f.at) ? { why: 'That bay sleeps', is: 'shut' } : { why: 'Nothing lies there', is: 'idle' }) : LOOT[f.kind] && !f.card ? { why: 'It aims at nobody this turn', is: 'idle' } : { why: 'it can do nothing there', is: 'idle' })
    const near = things(s, p), t = near.find((q) => q.id === along && !q.why), both = t && tracks(s, p, t); for (const q of near) if (q.why) list.push({ to: { cell: [q.x, q.y] }, why: q.why, is: 'held' })
    if (both) { for (let c = 0; c < W * H; c++) { const x = c % W, y = Math.floor(c / W), off = Math.abs(x - t.x) + Math.abs(y - t.y) - p.go; if (!both.has(c) && off < 4) list.push({ to: { cell: [x, y] }, ...(off > 0 ? { why: `Out of reach: goes ${p.go}`, is: 'far', n: off } : { why: 'No room for both', is: 'full' }) }) } return told(s, list) }
    for (let b = 0; b < 6; b++) if (!home.includes(b)) no(b, (CARDS[p.card].fly ? hauls /* a flight that is held comes aboard all the same */ : stuck) ?? (CARDS[p.card].stays ? 'Drones never come back' : (full(s, b) ? { why: full(s, b), is: 'full' } : SHUT[shutBy(s, b)] ? { why: SHUT[shutBy(s, b)], is: 'shut' } : because(outer(s, b)))))
    for (const f of s.foes) if (stuck || !comes(s, p, { f, good: reaches(p, f) }, to)) shut(cellsOf(f), poor(f))
    for (const q of s.torps) if (!q.mine) { const takes = CARDS[p.card].clears && q.kind === 'torpedo'; if (stuck || !takes || ![...to.keys()].some((c) => Math.abs((c % W) - q.x) + Math.abs(Math.floor(c / W) - q.y) <= 1)) shut([[q.x, q.y]], takes ? undefined : { why: 'it can do nothing there', is: 'idle' }) }
    if (s.him) {
      for (const at of PARTS_OF) if (CARDS[p.card].boards && typeof at !== 'number') continue; else if (stuck || !comes(s, p, himAt(s, at), to)) shut(partCells(s.him, at), poor(himAt(s, at).f))
      for (const q of s.him.ships) if (stuck || !comes(s, p, { f: q, good: reaches(p, q) }, to)) shut([[q.x, q.y]], poor(q))
    }
  } else if (c) {
    const K = CARDS[c.id], poor = s.orders < costs(s, c) ? (!s.orders ? 'No orders left' : costs(s, c) === s.crew ? `It takes all ${s.crew} orders of a turn` : `Costs ${costs(s, c)}, and ${s.orders} is left`) : null
    if (!K.order) { for (let b = 0; b < 6; b++) no(b, poor ?? (K.tube ? 'This goes at her bow' : null) ?? full(s, b) ?? SHUT[shutBy(s, b)] ?? (fits(s, c.id, b) ? null : 'No gun lies on the Launch Rail'), !K.gun); if ((K.torp || K.tube) && (poor || s.tube)) list[K.tube ? 'unshift' : 'push']({ to: { own: cell(s, 3, 0) }, why: poor ?? (s.tube.what === 'ball' ? 'A Wrecking Ball hangs there' : 'A torpedo lies at her bow') }) }
    else {
      const to = marksOf(s, c.id), why = poor ?? { scramble: 'No flight in your deck', aboard: 'No flight is out', again: s.again ? 'They do already' : 'No ship is out', hitrun: 'No ship has anything to do', scuttle: s.took.blast ? 'They do already' : 'No ship strikes anybody', rerun: s.rerun ? 'They do already' : 'No torpedo of yours is out', seal: 'They are sealed already', wait: s.wait > 0 ? 'They wait already' : 'Nothing of theirs is out', seam: 'What you hit stays open already', roll: 'Both sides hold the same', hold: s.fire ? 'Fire is ordered' : 'They aim already', ahead: s.dash ? 'She does already' : s.slide ? 'She goes sideways' : gripped(s) ? 'The Grapple holds her' : s.still === 1 ? 'She lies still after the ram' : 'She has a swing ordered', over: s.slide ? 'She goes sideways' : 'She has a swing ordered', side: s.slide ? 'She does already' : s.dash ? 'She burns ahead already' : gripped(s) ? 'The Grapple holds her' : s.still === 1 ? 'She lies still after the ram' : 'She swings this turn' }[plain(c.id)]
      if (K.order === 'foe' && s.him) {
        if (!to.includes('him')) for (const at of PARTS_OF) for (const c of partCells(s.him, at)) list.push({ to: { cell: c }, why: poor ?? (s.him.grip ? 'It is held already' : 'Too far from her') })
        for (const q of s.him.ships) if ((poor || !to.includes(sid(q)))) list.push({ to: { cell: [q.x, q.y] }, why: poor ?? (q.hook || (q.held ?? 0) >= K.turns ? 'It is held already' : inRubble(s, q.x, q.y) ? 'It lies in rubble' : 'Too far from her') })
      }
      if (K.order === 'foe') for (const f of s.foes) if (poor || !to.includes(fid(f))) for (const at of cellsOf(f)) list.push({ to: { cell: at }, why: poor ?? (!FOES[f.kind].go ? 'It never moves' : f.hook || f.held >= K.turns ? 'It is held already' : 'Too far from her') })
      if (K.order === 'gun') {
        const at = (b) => to.includes(K.side ? `guns${b - (b % 3)}` : `gun${b}`) && unbolted(s, b)
        for (let b = 0; b < 6; b++) if (poor || !at(b)) no(b, poor ?? (s.bays[b]?.what !== 'gun' ? 'No loaded gun there' : s.seal === 1 ? 'Her bays are sealed' : SHUT[shutBy(s, b)] ?? 'That bay sleeps'))
      }
      else if (K.order === 'lanes') {
        const shut = [2, 0, 1, 3].filter((way) => poor || !to.length || !laneOf(s, way)).map((way) => [way, poor ?? (s.hand.length < 2 ? 'No other card in your hand' : lain(s, way))])
        for (const [way, says] of shut) for (const at of lanes(s, way).flat()) list.push({ to: { cell: at }, why: says })
        for (let b = 0; b < 6; b++) no(b, !poor && to.length ? 'This goes on the spaces beside her' : shut[0][1])
      }
      else if (K.order === 'beside') { // the outline on that side takes the press, and she herself where neither can be
        for (const by of [-1, 1]) if (poor || !to.includes(`go${by}`)) for (const at of cellsIn(course({ ...s, dash: 0, slide: by, still: 0, grip: 0, mass: null }, 0, K.go).lies)) list.push({ to: { cell: at }, why: poor ?? (to.length || !why ? 'The dark mass is in the way' : why) })
        for (let b = 0; b < 6; b++) no(b, !poor && to.length ? 'This goes on the spaces beside her' : why)
      }
      else if (K.order === 'way') {
        const why = poor ?? (!s.him ? 'Only a captain seals a swing' : to.length ? null : calling(s) ? 'Called already' : 'He never swings')
        if (s.him) for (const by of [-1, 1]) if (why || !to.includes(`call${by}`)) for (const c of bowTo(s, by)) list.push({ to: { cell: c }, why: why ?? (calling(s) ? 'Called already' : 'He never swings that way') })
        for (let b = 0; b < 6; b++) no(b, why ?? 'This goes beside his bow')
      }
      else if (K.order === 'wheel' && !poor && to.length === 1) for (let b = 0; b < 6; b++) { if ((b < 3 ? 'w-1' : 'w1') !== to[0]) no(b, 'The arm holds her') }
      else if (K.order !== 'foe') { if (poor || !to.length) for (let b = 0; b < 6; b++) no(b, why) } else for (let b = 0; b < 6; b++) no(b, poor ?? 'This goes on a foe')
    }
  }
  return told(s, list)
}
/** Where his bow comes round to when he swings to that side from where he lies after this turn. Not all he passes over: after either swing he lies on the same spaces, only with his bow at the other end. */
const bowTo = (s, by) => { const at = lies(s, ahead(s)), [ax, ay] = D[at.face], [bx, by1] = D[(at.face + by + 4) % 4]; return turning(s, at, by).filter(([x, y]) => IN(x, y) && (x - at.x) * ax + (y - at.y) * ay >= -1 && (x - at.x) * bx + (y - at.y) * by1 > 1) }
const SIDE = { [-1]: 'port', 1: 'starboard' }
/** The orders that stand at her left, whether they can be given now or not. What stands there hangs on the state alone, and so nothing changes its place under a finger. (A player by hand on a phone, 28 December 2026: after "Undo the turn" two wide buttons stood where four had been, and "Swing to port" lay where "starboard" was.) */
export function standing(s) {
  const gun = (id) => !!CARDS[id]?.gun, armed = [...s.deck, ...s.pile, ...s.hand.map((c) => c.id), ...s.guns].some(gun) || s.bays.some((c) => c?.what === 'gun') || s.ships.some((p) => p.gun)
  return [
    ...[-1, 1].map((by) => ({ key: `wheel:${by}`, kind: 'helm', text: `Swing to ${SIDE[by]}${canWheel(s, by) && quick(s, by) ? ' now' : ''}`, brief: SIDE[by], to: { wheel: by } })), // near the mass the wheel answers at once
    ...(s.parts.includes('bowTugs') ? [-1, 1].map((by) => ({ key: `tugs:${by}`, kind: 'helm', text: `Swing to ${SIDE[by]} now`, brief: `${SIDE[by]} now`, part: 'bowTugs', hot: by < 0 ? 'Q' : 'E', to: { wheel: by } })) : []),
    ...(throttles(s) ? [1, -1].map((by) => { const at = Math.max(PARTS.telegraph.slow, Math.min(PARTS.telegraph.fast, s.speed + by)); return { key: `ring:${by}`, kind: 'helm', ...(s.parts.includes('telegraph') && { part: 'telegraph' }), hot: by > 0 ? 'W' : 'S', text: `${by > 0 ? 'Faster' : 'Slower'}: ${at} ahead`, brief: `${by > 0 ? 'Faster' : 'Slower'} ${at}` } }) : []),
    ...(s.bound?.hits ? [{ key: 'arm', kind: 'arm', text: 'Sweep', hot: 'R' }] : []),
    ...(armed ? [{ key: 'fire', kind: 'fire', text: 'Fire', hot: 'F' }] : []),
  ]
}
const allowed = { wheel: canWheel, tugs: canPull, ring: canRing, arm: canSweep, fire: canFire }
export function legal(s) {
  if (s.waits && !s.chair && !s.over) return [{ key: 'his', kind: 'his', text: 'They give their orders' }]
  const keys = [{ key: 'end', kind: 'end', text: 'End turn' }]
  if (s.over) return keys
  for (const k of standing(s)) { const [what, by] = k.key.split(':'); if (allowed[what](s, Number(by))) keys.push(k) }
  for (let b = 0; b < 6; b++) if (canWake(s, b)) keys.push({ key: `wake:${b}`, kind: 'wake', bay: b, text: 'Wake this bay', to: { own: outer(s, b) }, undo: `${BAYS[b]} bay, awake` })
  for (let b = 0; b < 6; b++) if (canLoad(s, b)) keys.push({ key: `load:${b}`, kind: 'load', bay: b, text: `Load the ${NAMES[s.guns[b]]}`, to: { own: outer(s, b) }, undo: `${NAMES[s.guns[b]]} loaded, ${BAYS[b]}` })
  for (const p of s.ships) if (p.gun && canLoad(s, sid(p))) keys.push({ key: `load:${sid(p)}`, kind: 'load', ship: sid(p), text: `Load the ${NAMES[p.gun]}`, to: { id: sid(p) }, undo: `${NAMES[p.gun]} loaded, out there` })
  for (const p of s.ships) if (canTwice(s, p)) keys.push({ key: `twice:${sid(p)}`, kind: 'twice', ship: sid(p), text: `${NAMES[p.card]} ${many(p.card) ? 'work' : 'works'} twice`, undo: `${NAMES[p.card]}, twice` })
  for (const c of s.hand) if (s.orders >= costs(s, c)) {
    const K = CARDS[c.id], name = NAMES[c.id], add = (k, to, where) => keys.push({ key: `card:${c.uid}:${k}`, kind: 'card', text: name, card: c.uid, to, undo: `${name}, ${where}` })
    for (const at of marksOf(s, c.id)) at === 'me' ? add(at, { own: deck(s) }, 'on her') : at === 'off' ? add(at, { cells: thrownTo(s, null).flat() }, 'out of every side') : at[0] === 'c' ? add(at, { cells: bowTo(s, Number(at.slice(4))) }, SIDE[at.slice(4)]) : at[0] === 'o' ? add(at, { cells: thrownTo(s, Number(at[3])).flat() }, ['ahead', 'to starboard', 'astern', 'to port'][at[3]]) : at[1] === 'o' ? add(at, { cells: cellsIn(course({ ...s, slide: Number(at.slice(2)) }, 0).lies) }, at === 'go1' ? 'to starboard' : 'to port') : at[0] === 'g' ? add(at, { own: (K.side ? [0, 1, 2].map((i) => Number(at.at(-1)) + i).filter((b) => unbolted(s, b)) : [Number(at.at(-1))]).flatMap((b) => outer(s, b)) }, K.side ? at === 'guns0' ? 'to port' : 'to starboard' : BAYS[at.at(-1)]) : at[0] === 'w' ? add(at, { own: [0, 1, 2].flatMap((i) => outer(s, i + (at === 'w1' ? 3 : 0))) }, at === 'w1' ? 'to starboard' : 'to port') : add(at, { id: at }, nameOf(s, at))
    if (K.mine) { const f = ahead(s).after, g = grid(f); for (let b = 0; b < 6; b++) if (fits(s, c.id, b)) { add(b, { own: outer(s, b) }, BAYS[b]); for (let far = 1; far <= K.far; far++) { const [x, y] = berth(f, b, far); if (IN(x, y) && !g[y * W + x]) add(`${b}:${far}`, { cell: [x + f.ox - s.ox, y + f.oy - s.oy] }, `${BAYS[b]}, ${['a space', 'two spaces', 'three spaces'][far - 1]} out`) } } continue } // where it will lie when this turn has ended: on the bay itself it is a space out
    if (!K.order) for (let b = 0; b < 6; b++) if (fits(s, c.id, b)) add(b, K.gun ? { own: outer(s, b) } : { own: outer(s, b), beside: beside(s, b) }, BAYS[b])
    if (inTube(s, c.id)) add('bow', { own: [cell(s, 3, 0)], beside: [cell(s, 4, -1), cell(s, 4, 0), cell(s, 4, 1), cell(s, 5, 0)], tube: true }, 'at her bow')
  }
  const g = grid(s), now = s
  for (const q of now.ships) if (!hauled(now, q)) {
    const s = recalled(now, q), p = s === now ? q : s.ships.find((r) => r.id === q.id), K = CARDS[p.card], id = sid(p), name = NAMES[p.card], to = ways(s, p, s === now ? g : undefined), add = (k, at, where) => keys.push({ key: `send:${id}:${k}`, kind: 'send', text: name, ship: id, to: at, undo: `${name}, ${where}`, ...(q.sent && { again: true }) })
    for (const f of s.foes) if (comes(s, p, { f, good: reaches(p, f) }, to)) { add(fid(f), { id: fid(f) }, `to ${theOf(s, fid(f))}`); if (K.pulls) add(`${fid(f)}:pull`, { id: fid(f), pull: true }, `to pull ${theOf(s, fid(f))}`) }
    if (s.him) {
      for (const at of PARTS_OF) if (comes(s, p, himAt(s, at), to)) add(`him:${at}`, { id: 'him', bay: at }, `to ${theOf(s, 'him')}, ${partName(at)}`)
      for (const q of s.him.ships) if (comes(s, p, { f: q, good: reaches(p, q) }, to)) add(sid(q), { id: sid(q) }, `to the ${NAMES[q.card]}`)
    }
    if (K.clears) for (const q of s.torps) if (!q.mine && q.kind === 'torpedo' && [...to.keys()].some((c) => Math.abs((c % W) - q.x) + Math.abs(Math.floor(c / W) - q.y) <= 1)) add(sid(q), { id: sid(q) }, 'to their torpedo')
    for (const q of wards(s, p)) if (nearest(p, reaches(p, q), to)) add(sid(q), { id: sid(q) }, `with the ${NAMES[q.card]}`)
    for (const b of homes(s, p, to)) add(`b${b}`, { own: outer(s, b) }, `aboard at ${BAYS[b]}`)
    for (const t of things(s, p)) if (!t.why) for (const c of tracks(s, p, t).keys()) add(`${t.id}:c${c % W + s.ox},${Math.floor(c / W) + s.oy}`, { cell: [c % W, Math.floor(c / W)], along: t.id }, `with ${theOf(s, t.id)}`)
    for (const c of to.keys()) { const x = c % W, y = Math.floor(c / W), f = with1(s, x, y); add(`c${x + s.ox},${y + s.oy}`, { cell: [x, y], ...(f && { with: f.id, ...(f.id === 'him' && { bay: f.at }) }) }, f ? `beside ${theOf(s, f.id)}` : inRubble(s, x, y) ? 'into the rubble' : 'sent') }
  }
  return told(s, keys)
}
/** Whom a ship that comes to lie at x, y works on: { id, at }, or null. */
const with1 = (s, x, y) => { if (s.him) return mark(s, { on: null, x, y }); const f = target(s, { on: null, x, y }); return f && { id: fid(f) } }
function act(s, key) {
  const [what, a, b, how] = key.split(':'), i = what === 'card' ? s.hand.findIndex((c) => c.uid === a) : -1
  return what === 'end' ? end(s) : dropped(s, what) ? true : what === 'fire' ? fire(s) : what === 'arm' ? swingsOut(s) : what === 'wake' ? wakes(s, Number(a)) : what === 'load' ? reload(s, a[0] === 's' ? a : Number(a)) : what === 'twice' ? twice(s, a) : what === 'wheel' ? wheel(s, Number(a)) : what === 'tugs' ? pull(s, Number(a)) : what === 'ring' ? ring(s, Number(a)) : what === 'send' ? send(s, a, b, how) : i >= 0 && (/^\d$/.test(b) ? lay(s, i, Number(b), undefined, Number(how ?? 1)) : lay(s, i, -1, b))
}
/** His orders, in his own chair: `his:<key>;<key>`, or `his` alone and minds.captain gives them. */
function orders(s, key) {
  if (!s.waits) return false
  them(s, () => onward(s))
  const thinks = () => { const was = listen(null); try { return minds.captain(veiled(turned(s)), s.captain.temper) } finally { listen(was) } } // what he only thinks of is not told (23 December: every turn he had played through in his head stood among the events)
  const keys = key === 'his' ? thinks() : key.slice(4).split(';').filter(Boolean)
  for (const k of keys) if (k !== 'end') them(s, () => act(s, k))
  s.waits = 0; for (const p of s.him.ships) p.back = null; onward(s); return true
}
export function step(from, key) {
  const s = clone(from), events = [], was = listen(events)
  let done; try { done = key === 'his' || key.startsWith('his:') ? orders(s, key) : act(s, key) } finally { listen(was) }
  if (!done) throw new Error(`cannot ${key}`)
  return { state: s, events: told(from, events) }
}
/** Where he has yet to give his orders, the turn as it begins with none of them, for nobody knows them: her ships that go back to their work by themselves have gone (../board/future.js plays it so). Two of 29 turns after this one were told wrong without it, a ram among them (24 December). */
const opened = (s) => (s.waits && !s.chair && !over(s) ? step(s, 'his:').state : s)
/** The turn as it will go if End turn were pressed now, played once for each state and kept. If it is the end of her, she is taken to come through it: whom she comes down on is true even then. Everything the page says about it is read here. */
const played = new WeakMap()
function ahead(s) {
  if (!played.has(s)) {
    const plays = (from) => { const after = clone(opened(from)), events = [], was = listen(events); end(after); listen(was); return { after, events, dx: after.ox - s.ox, dy: after.oy - s.oy } }, so = plays(s)
    played.set(s, so.after.over === 'lost' ? plays(afloat(s)) : so)
  }
  return played.get(s)
}
/** The state with the swing he may have sealed, as if she knew: by, one way of his cone. Kept, so that every torpedo she has loaded is told from the same turns. */
const swings = new WeakMap()
function given(s, by) {
  if (!swings.has(s)) swings.set(s, new Map()); const m = swings.get(s)
  if (!m.has(by)) m.set(by, by ? { ...s, him: { ...s.him, helm: { by, in: 2 } } } : unsealed(s)); return m.get(by)
}
/** Where a torpedo goes in the next turns, as things stand: [{ in, cells, meets, n, turns }]. turns: [{ at, face }], where it turns, and which way it flies from there. by: the swing he is taken to have sealed. */
function runOf(s, id, far = 3, by = 0) {
  const out = []; let q = given(s, by), dx = 0, dy = 0
  for (let i = 1; i <= far && !q.over; i++) {
    const a = ahead(q), cells = [], turns = [], put = ([x, y]) => [x + dx, y + dy]; let meets = null, n = 0
    for (const e of a.events) { if (e.t === 'new' && e.piece.id === id) { cells.push(put(e.piece.at)); far++ } /* the turn in which it leaves its bay is not yet one of its way: it was drawn as one that hits nobody, and hit him in its third (measured 23 December: 326 of 6202) */ if (e.t === 'turn' && e.id === id) turns.push({ at: put(e.at), face: e.face }); if (e.t === 'go' && e.id === id) cells.push(put(e.at)); if (e.t === 'held' && e.id === id) meets = e.by; if (meets && !n && e.t === 'hit' && e.to === meets) { n = e.n ?? e.dmg + e.stopped; cells.push(put(e.cell)) } if (!meets && e.t === 'hit' && e.by === id) { meets = e.to; n = e.n ?? e.dmg + e.stopped; cells.push(put(e.cell)) } /* it lay there, and a bow went into it */ }
    out.push({ in: i, cells, meets, n, ...(turns.length && { turns }) }); dx += a.dx; dy += a.dy; q = a.after; if (!q.torps.some((p) => sid(p) === id)) break
  }
  return out
}
/** On which of the ways of his cone a torpedo that leaves a bay of hers this turn meets him, and in which turn: [{ by, in, n }], in: null where it passes him by. */
const windowsOf = (s, id, ways) => ways.map(({ by }) => { const met = runOf(s, id, 3, by).find((r) => r.meets === 'him'); return { by, in: met?.in ?? null, n: met?.n ?? 0 } })
/** The spaces the gun on bay b comes to: from every place she passes this turn, and next turn if it has not gone off: [{ in, cells }]. Rubble and the mass stop it, a full side goes through rubble. Whatever small ship may stand in its way is not in it. */
function reachOf(s, b) {
  const out = []; let q = unsealed(s), dx = 0, dy = 0
  for (let i = 1; i <= 2 && !over(q) && q.bays[b]?.what === 'gun'; i++) {
    const a = ahead(q), K = CARDS[q.bays[b].card], whole = fullSide(q, b - (b % 3)), at = new Map(), o = b < 3 ? -1 : 1
    let p = { x: q.x, y: q.y, face: q.face }; const from = [p]; for (const e of a.events) if (e.id === 'me' && ['go', 'turn', 'shove'].includes(e.t)) from.push(p = { x: e.at[0], y: e.at[1], face: e.face ?? p.face })
    for (const p of from) for (const t of ROWS[b % 3]) for (let far = 2; far <= farOf(q, K); far++) { const [x, y] = cell(p, t, o * far); if (!IN(x, y) || inMass(q, x, y) || (!whole && inRubble(q, x, y))) break; at.set(y * W + x, [x + dx, y + dy]) }
    out.push({ in: i, cells: [...at.values()] }); dx += a.dx; dy += a.dy; q = a.after
  }
  return out
}
const DOES = {
  hit: (e, to) => `${e.n} to ${to}`, clear: (e, to) => `Takes out ${to}`, guard: (e, to) => `Stops ${e.n} for ${to}`, shove: (e, to) => (e.n ? `Pushes ${to} ${e.n === 1 ? 'one space' : 'two spaces'}` : `No room to push ${to}`), pull: (e, to) => `Pulls ${to} ${e.n === 1 ? 'one space' : 'two spaces'}`,
  board: (e, to, last) => (last ? `Takes ${to}` : `Boards ${to}: one more turn`), send: () => 'Sends a torpedo',
  rob: (e, to) => `Steals the ${NAMES[e.card]} ${e.bay === undefined ? 'of' : 'from'} ${to} and comes home`,
}
/** Whom a sentence of ship p speaks of, and whose that is: "his port bow bay", "your Corvette", "her bow", and in a fight without a captain "the Gunship". */
function doing(s, a, p, all, hers) {
  const K = CARDS[p.card], small = (id) => `${id === 'rubble' || (hers && !s.him) ? 'the' : hers ? 'his' : 'your'} ${nameOf(s, id)}`, whose = hers ? 'his' : 'her'
  const great = (e) => { const at = e.how === 'rob' ? `${BAYS[e.bay]} bay` : e.how === 'board' ? typeof p.at === 'number' && `${BAYS[p.at]} bay` : e.how === 'hit' && sideName(s, a, e); return at ? `${whose} ${at}` : hers ? 'him' : 'her' }
  const whom = (e) => (e.how === 'guard' ? (e.to === 'me' ? 'her' : e.to === 'him' ? 'him' : `${hers ? 'your' : 'his'} ${nameOf(s, e.to)}`) : e.to && (e.to === 'me' || e.to === 'him' ? great(e) : small(e.to)))
  return all.map((e) => DOES[e.how](e, whom(e), e.n >= (K.boards ?? 0))).join('. ')
}
/** Whom a ship stays with, by the id the page knows. */
const onOf = (s, p, hers) => (p.on === null || p.on === 'here' ? null : p.on === 'him' ? (hers ? 'him' : 'me') : (hers ? s.foes : s.mates ?? []).some((f) => f.id === p.on) ? `f${p.on}` : s.him ? `s${p.on}` : `f${p.on}`)
/** Which part of a great ship it works on. */
const sideName = (s, a, e) => { const h = a.events.find((q) => q.t === 'hit' && q.to === e.to && q.by === e.id); return h?.bay >= 0 ? `${BAYS[h.bay]} bay` : h?.side }
/** Would the second blow of this ship do anything, as things stand? Whom it is with may be gone by then, or it itself. a: the turn as it goes without. */
const again = (s, id, a) => { const n = ({ events }) => events.filter((e) => e.t === 'work' && e.id === id).length; return n(ahead(step(s, `twice:${id}`).state)) > n(a) }
/** What ship p does in the turn `a`, blow by blow. A shove goes as far as it goes, and not as far as it could: with no room behind it, nothing moves. (A player, 2026-12-23.) lands: what of a blow comes to the one it is meant for: nothing where a guard stops it or his Drones take it. Where nobody at all takes it, since a flight that has struck is away until the turn is over, the blow itself is none. */
const worksOf = (a, p) => a.events.flatMap((e, i) => {
  if (e.t !== 'work' || e.id !== sid(p)) return []
  if (e.how === 'shove') return [{ ...e, n: a.events.filter((o) => o.t === 'shove' && o.id === e.to && o.by === e.id).length }]
  if (e.how === 'board') { const of = CARDS[p.card].boards, on = e.n >= of && a.events.slice(i + 1).find((o) => o.t === 'hit' && o.by === e.id); return [{ ...e, of, ...(on && on.to === e.to && { lands: on.n } /* the bay a Boarding Pod+ takes blows up, and what else could come to that side was added up without it (25 December 2026) */) }] }
  if (e.how !== 'hit' && e.how !== 'clear') return [e]
  const on = a.events.slice(i + 1).find((o) => o.by === e.id && (o.t === 'hit' || o.how === 'guard') || o.t === 'work' && o.id === e.id), lands = on?.t === 'hit' ? (on.to === e.to ? (on.side || on.took !== undefined ? on.n : on.dmg) : 0) : e.how === 'clear' ? e.n /* a torpedo has no hull to lose */ : 0
  return [{ ...e, lands, ...(e.how === 'hit' && on?.by !== e.id && { n: 0 }) }]
})
/** How it is gone when that turn is over, or null. */
const endOf = (a, p) => { const why = a.events.find((e) => e.t === 'gone' && e.id === sid(p))?.why ?? null; return why === 'destroyed' ? 'lost' : why }
/** What one order to a ship that is out comes to, as the turn then goes: { key, work, ends, breaks }. work and ends: as `see` tells them of that ship then. breaks: who of all the others is destroyed, and is not as things stand. Played once for a state and kept. What stands at his while one of hers is taken up, what stands at hers while his is pointed at, and what `brings` adds up for a side of him are all read here, so they cannot say two things. */
const sent = new WeakMap()
export function does(s, key) {
  if (!sent.has(s)) sent.set(s, new Map()); const all = sent.get(s)
  if (!all.has(key)) { const p = s.ships.find((q) => sid(q) === key.split(':')[1]), a = ahead(step(s, key).state), gone = ({ events }) => events.filter((e) => e.t === 'gone' && e.why === 'destroyed').map((e) => e.id), was = gone(ahead(s)); all.set(key, { key, work: worksOf(a, p), ends: endOf(a, p), breaks: gone(a).filter((id) => id !== sid(p) && !was.includes(id)) }) }
  return all.get(key)
}
/** Whom ship p of hers can be sent at: his ships and torpedoes by their ids, and the parts of a great one. to: where it can go (`ways`). */
const aims = (s, p, to) => ({
  foes: [...s.foes.filter((f) => comes(s, p, { f, good: reaches(p, f) }, to)).map(fid), ...(s.him ? s.him.ships.filter((q) => comes(s, p, { f: q, good: reaches(p, q) }, to)).map(sid) : []), ...wards(s, p).filter((q) => nearest(p, reaches(p, q), to)).map(sid)],
  him: !s.him ? [] : PARTS_OF.filter((at) => (!CARDS[p.card].boards || typeof at === 'number') /* a Pod takes hold of a bay, not of a bow */ && comes(s, p, himAt(s, at), to)),
})
/** What Burglar p of hers would take from each it can be sent to: { him: [[bay, card]], foes: [[id, card]] }. */
const lootOf = (s, p, to) => { const { him, foes } = aims(s, p, to); return { him: him.map((at) => [at, loot(s, { id: 'him', at })]), foes: foes.map((id) => [id, loot(s, s.foes.find((f) => fid(f) === id))]) } }
function shipsOf(s, a, g, hers = true) {
  const all = hers ? s.ships : s.him.ships
  return all.map((p) => {
    const at0 = hers ? recalled(s, p) : s, p0 = at0 === s ? p : at0.ships.find((r) => r.id === p.id) // where it can be sent is told from where it was as the turn began
    const id = sid(p), K = CARDS[p.card], q = (hers ? a.after : a.after.him).ships.find((r) => r.id === p.id), mine = worksOf(a, p), end = a.events.find((e) => e.t === 'gone' && e.id === id), to = hers ? ways(at0, p0, at0 === s ? g : undefined) : new Map(), idle = !hers || !!hauled(s, p), cells = [...to.keys()].map((c) => [c % W, Math.floor(c / W)])
    const once = mine.reduce((l, e) => { const was = l.find((o) => o.how === e.how && o.to === e.to); if (!was) l.push({ ...e }); else was.n = e.how === 'hit' || e.how === 'guard' ? was.n + e.n : e.n; return l }, []) // told to work twice, it is said once
    const does = once.length ? doing(s, a, p, once, hers) : p.done ? (p.sent ? 'Has done its work' : 'Has done its work, and can go once more') : p.rests ? 'Rests this turn' : !hers && bides(s, p) ? 'Waits this turn' : p.gun ? (awaits(s, p) ? 'Waits for Fire' : p.load ? '' : 'Empty: an order loads it') : K.loads && !p.load ? (K.beside ? (q?.load ? `Loads near ${hers ? 'her' : 'him'}` : `Empty: it loads aboard or near ${hers ? 'her' : 'him'}`) : 'Empty: it loads aboard') : ''
    return {
      ...shipOf(p), mine: hers, id, kind: p.kind, card: p.card, name: NAMES[p.card], cell: [p.x, p.y], of: p.of, fuel: p.fuel, move: p.go, load: K.loads ? p.load : null, ...(p.gun && { gun: { id: p.gun, n: shotFrom(hers ? s : s.him, p) /* what it brings when it goes off */, waits: awaits(hers ? s : s.him, p) /* for Fire */, load: hers && canLoad(s, id) } }), sent: !!p.sent, twice: !!p.twice, canTwice: hers && canTwice(s, p) && again(s, id, a) /* the key is `twice:<id>` */, rests: !!p.rests && !(hers ? s : s.him).again, done: !!p.done /* this turn, by Hit and Run */, on: onOf(s, p, hers), ...(p.on === 'him' && { with: p.at }), held: p.held ?? 0, ...(hers && hauled(s, p) && { hauled: true }), ...(p.hook && { hook: true }), cover: inRubble(s, p.x, p.y), stays: p.stays ?? null, from: [p0.x, p0.y], ...(K.guards && { guards: { n: p.guard, who: (hers ? guards(s, null) : them(s, () => guards(s, null))) === p ? (hers ? 'me' : 'him') : p.ward && `s${p.ward}` || null } }),
      next: q ? [q.x + a.dx, q.y + a.dy] : null, does, work: mine.map(({ to, n, how, of, card, bay }) => ({ to, n, how, ...(of && { of }), ...(how === 'rob' && { card, bay }) })), hit: a.events.reduce((m, e) => m + (e.t === 'hit' && e.to === id ? e.dmg : 0), 0), ends: endOf(a, p), ...(end?.why === 'fuel' && { dry: NOTES[!hers ? 'dryHis' : homes(at0, p0, to).length ? 'dry' : 'dryLate'] }) /* what comes of it, in words (a stranger, 2026-12-23, was "a bit alarmed" whether Fighters without fuel are lost for good) */,
      cells, ...(idle ? { foes: [], him: [] } : aims(at0, p0, to)), ...(K.robs && !idle && { loot: lootOf(at0, p0, to) }), bays: idle ? [] : homes(at0, p0, to),
      ...(K.hauls && hers && { hauls: idle ? [] : ((has) => things(at0, p0).map((t) => ({ id: t.id, cell: has?.home === t.id ? [has.x, has.y] : [t.x, t.y], along: has?.home === t.id /* it lies where it was taken to */, why: t.why, cells: t.why ? [] : [...tracks(at0, p0, t).keys()].map((n) => [n % W, Math.floor(n / W)]) })))(towed(s, p)) }),
    }
  }).map((q) => { const K = CARDS[q.card]; return { ...q, idle: hers && !q.sent && !q.work.length && !q.rests && !q.done && !!(K.hits || K.shoves || K.boards || K.robs) && !(K.loads && !q.load) && !(q.gun?.waits && !s.fire) && q.foes.length + q.him.length > 0 } }) // idle: it is out, does nothing this turn as things stand, and there is somebody it could get to and work on. To send it costs no order
}
/** What reaches foe f this turn as things stand, and from whom. open, stays: so much more breaks it in this turn, and in the next, because what was hit has stayed open (No Time to Weld) or was hit in this turn already (Hit and Run), or null. */
function reachedBy(a, f) {
  const by = new Map(), id = fid(f); for (const e of a.events) if (e.t === 'hit' && e.to === id) { const k = CARDS[e.by]?.gun ? 'gun' : e.by; by.set(k, (by.get(k) ?? 0) + (f.hull === undefined ? e.n : e.dmg)) }
  const end = a.events.find((e) => e.t === 'gone' && e.id === id), q = a.after.foes.find((r) => r.id === f.id), size = bodyOf(f).hull, had = (f.kept?.n ?? 0) + (f.hull === undefined ? f.took ?? 0 : 0), open = (n) => (n ? size - n : null)
  return { ...(had && { hull: size - had }) /* so many of its marks are lit */, open: open(had), stays: over(a.after) ? null : open(q?.kept?.n), reached: [...by.values()].reduce((x, y) => x + y, 0), by: [...by].map(([id, n]) => ({ id, n })), ends: end?.why ?? null, next: q ? cellsOf({ ...q, x: q.x + a.dx, y: q.y + a.dy }) : null }
}

const cellsIn = (set) => { const out = []; for (let i = 0; i < set.length; i++) if (set[i]) out.push([i % W, Math.floor(i / W)]); return out }
/** The mass of act 3: its middle, its cells, and the cells from which it pulls. */
const massOf = (s) => { if (!s.mass) return null; const near = (test) => cellsIn(Uint8Array.from({ length: W * W }, (_, c) => (test(c % W, Math.floor(c / W)) ? 1 : 0))); return { at: s.mass, cells: near((x, y) => inMass(s, x, y)), pulls: near((x, y) => !inMass(s, x, y) && fromMass(s, x, y) <= RULES.mass) } }
const noteOf = (s) => (s.leave ? NOTES[s.leave > 1 ? 'leaveLast' : 'leave'] : undefined)
/** Flights whose way home closes: with two turns of fuel or one. Reckoned with where she lies after this turn, her swing in it, and with the flight where it stands if nobody sends it.
 *  [{ id, card, fuel, bays, nearer }]. bays: those it can come home to now, and next turn there will be none; empty: it is too late, or, with `nearer`, it can still get home next turn if it is sent to one of these places now.
 *  (A fresh player, 2026-12-23: "Send it to an open bay now, or it is lost" came when no bay was in its reach any more.) Where End turn as it stands wins the match, nobody has to come home. */
export function homeward(s) {
  const low = s.waits || over(s) ? [] : s.ships.filter((p) => p.fuel !== null && p.fuel <= 2 && !CARDS[p.card].stays); if (!low.length) return []
  const ends = (from) => step(unsealed(from), 'end').state, gets = (r, id) => { const q = over(r) ? null : r.ships.find((p) => p.id === id); return !!q && homes(r, q, ways(r, q)).length > 0 }, now = ends(s); if (over(now) === 'won') return []
  return low.filter((p) => !gets(now, p.id)).map((p) => {
    const from = recalled(s, p), q = from === s ? p : from.ships.find((r) => r.id === p.id), to = ways(from, q), bays = homes(from, q, to), near = bays.length || p.fuel < 2 ? [] : [...to.keys()].map((n) => [n % W, Math.floor(n / W)]).sort((a, b) => Math.hypot(a[0] - s.x, a[1] - s.y) - Math.hypot(b[0] - s.x, b[1] - s.y)).slice(0, 12)
    const cells = near.filter(([x, y]) => { const r = step(s, `send:${sid(p)}:c${x + s.ox},${y + s.oy}`).state; return gets(ends(r), p.id) }); return { id: sid(p), card: p.card, fuel: p.fuel, bays, nearer: cells.map(([x, y]) => [x + s.ox, y + s.oy]) }
  })
}
/** Where the torpedoes of this bay go, or null: { next, run, runs, windows }. A Spread goes as three: runs has the way of each, { at, run }; in run they are told as one, and `n` is what they bring together. */
function wayOf(s, a, b, his, ways) {
  const gone = a.events.filter((e) => e.t === 'new' && e.bay === b && !!e.his === !!his).map((e) => e.piece); if (!gone.length) return null
  const sum = (l) => l.reduce((n, q) => n + q.n, 0), all = gone.map((p) => ({ at: p.at, run: runOf(his ?? s, p.id) }))
  const run = all.length === 1 ? all[0].run : all.reduce((l, { run: r }) => (r.length > l.length ? r : l), []).map((_, i) => { const at = all.map(({ run: r }) => r[i]).filter(Boolean); return { in: i + 1, cells: at.flatMap((q) => q.cells), meets: at.find((q) => q.meets)?.meets ?? null, n: sum(at) } })
  const met = ways && gone.map((p) => windowsOf(s, p.id, ways)), windows = met && ways.map(({ by }, i) => { const at = met.map((l) => l[i]).filter((q) => q.in); return { by, in: at.length ? Math.min(...at.map((q) => q.in)) : null, n: sum(at) } })
  return { next: gone[0].at, run, runs: all, ...(ways && { windows }) }
}
/** what lies in a bay. ways: his cone, where she looks at her own. */
const holds = (s, a, c, b, his, ways) => {
  const at = c && a.events.find((e) => e.t === 'new' && e.bay === b && !!e.his === !!his)?.piece
  return { holds: c?.what ?? null, id: c?.card ?? null, n: c?.what === 'gun' ? count(s, b) : null, hull: c?.hull ?? 0, of: c ? hullOf(c.card) : 0, shut: shutBy(s, b), ...(shutBy(s, b) === 'boarded' && { by: holder(s, b) }) /* who holds it shut */, ...(!c && s.guns[b] && { empty: s.guns[b], load: !his && canLoad(s, b) }) /* a gun that has fired, by its card; load: one order loads it now */, ...(at ? { next: at.at } : c?.what === 'out' && !over(s) && shutBy(s, b) !== 'boarded' && { waits: true }), ...(at && c.what === 'torpedo' && wayOf(s, a, b, his, ways)), ...(at && c.what === 'mine' && { lies: a.events.find((e) => e.t === 'go' && e.id === at.id)?.at }), ...(!his && c?.what === 'gun' && !over(s) && { reach: reachOf(s, b) }) }
}
/** What lies in the tube at a bow, in the words of a bay. */
function tubeOf(s, a, his, ways) {
  const c = s.tube, ran = c && wayOf(s, a, 'bow', his, ways)
  return { bay: 'bow', side: 'bow', at: cell(s, 3, 0), cells: [cell(s, 3, 0)], holds: c?.what ?? null, id: c?.card ?? null, shut: null, ...(ran ?? (c && c.what !== 'ball' /* it stays */ && !over(s) && { waits: true })) }
}
/** The sides of a great ship that stay open (No Time to Weld), and so much armor as still stands there. */
const openAt = (q) => Object.fromEntries(['port', 'starboard', 'bow', 'stern'].filter((side) => q.kept[side] || q.took[side]).map((side) => [side, Math.max(0, barelyAt(q, side) - (q.took[side] ?? 0) /* Hit and Run */)]))
/** What reaches each side of a great ship this turn as things stand, what of it comes past the armor, what of that the hull loses, and the cards in the bays that take the rest. The bow, of: the plates it began with; plates: those it still has; off: so many of them this turn costs it for good. */
function armorOf(s, a, id) {
  if (!s.him && !s.seal && !s.parts.includes('plates') && !s.bound?.asleep) return null
  return Object.fromEntries(Object.keys(RULES.armor).map((side) => {
    const armor = armorAt(s, side)
    const by = new Map(), takes = []; let through = 0, hull = 0, off = 0; for (const e of a.events) if (e.t === 'hit' && e.to === id && e.side === side) { const k = CARDS[e.by]?.gun ? 'gun' : e.by; by.set(k, (by.get(k) ?? 0) + e.n); through += e.n - e.armor; hull += e.dmg; if (e.card && e.n > e.armor && !takes.includes(e.card)) takes.push(e.card); if (e.plate !== undefined) off++ }
    return [side, { armor, ...(side === 'bow' && s.him && { of: RULES.armor[side], plates: platesOf(s, side), off }), reached: [...by.values()].reduce((x, y) => x + y, 0), by: [...by].map(([id, n]) => ({ id, n })), through, hull, takes }]
  }))
}
/** The other great ship lies in the way of this one, and it goes nowhere this turn: nothing is passed over. (The way it would have gone was marked as one on which small ships are crushed: 28 December 2026.) */
const blocked = (a, id) => a.events.some((e) => e.t === 'held' && e.id === id && (e.by === 'me' || e.by === 'him')) && !a.events.some((e) => (e.t === 'go' || e.t === 'turn') && e.id === id)
/** Where a great ship sets out from this turn, and how: Pushers and a Grapple that draws have moved it by then, and a broken Grapple lets it go ahead. */
function heaved(s, a, id) { const e = a.events.filter((q) => q.t === 'shove' && q.id === id && (q.by[0] === 's' || q.by === 'grapple')).at(-1); const q = freed(s, a, id) && loose(s, a) ? { ...s, grip: 0, helm: null } : lamed(s, id === 'him' ? a.after.him : a.after) ? { ...s, helm: null } : s; return e ? { ...q, x: e.at[0], y: e.at[1] } : q }
/** The Grapple that holds the ship in this chair is broken this turn. */
const loose = (s, a) => a.events.some((e) => e.t === 'gone' && e.why !== 'spent' /* a Boarding Pod takes it too, and "holds her" stood there as she went (25 December 2026) */ && s.him.ships.some((p) => p.card === 'claw' && sid(p) === e.id))
/** And it goes ahead in the same turn. Not when its own guns broke it: they fire as the great ships set out, and the page said "she goes ahead" and drew the way of a ship that stayed (25 December 2026). */
const freed = (s, a, id) => gripped(s) && a.events.some((e) => e.t === 'go' && e.id === id)
/** An arm of his is broken off in this turn, before he goes, and the swing he ordered goes with it (ends/rake.mjs): "swings to starboard" stood there, and he went ahead (25 December 2026). h, then: he before that turn and after it. */
const lamed = (h, then) => !!h.bound?.arms && !!h.helm && !then.helm && String(h.bound.arms) !== String(then.bound?.arms) && then.face === h.face
/** What stops an ordered swing in the turn in which it comes, or null. (The lead's words, 2026-12-23: "The ram stops her swing".) */
function stopped(s, turn, his) {
  let q = unsealed(s); for (let i = 1; i < turn && !over(q); i++) q = ahead(q).after; if (over(q)) return null
  const { events, after } = ahead(q), id = his ? 'him' : 'me', whose = his ? 'the' : 'her'; if (events.some((e) => e.t === 'turn' && e.id === id)) return null
  if (events.some((e) => e.t === 'ram')) return `the ram stops ${whose} swing`
  const by = events.find((e) => e.t === 'held' && e.id === id)?.by; return by ? `${by === 'mass' ? 'the dark mass' : his ? 'she' : 'the other ship'} stops ${whose} swing` : his && lamed(q.him, after.him) ? 'the broken arm stops the swing' : null
}
/** A great ship as the page draws it, seen from its own chair. his: the state in her chair, when it is he. */
function greatOf(s, a, his) {
  const ways = !his && s.him && !over(s) ? cone(s, lies(s, a)) : null, me = her(s), orders = [], to = his ? a.after.him : a.after, then = her({ ...to, x: to.x + a.dx, y: to.y + a.dy })
  const no = s.helm && stopped(his ?? s, s.helm.in, his); if (s.helm && !gripped(s) && !(his && s.helm.in >= 2)) orders.push({ text: no ?? `${his ? 'swings' : 'she swings'} to ${s.helm.by < 0 ? 'port' : 'starboard'}`, in: s.helm.in, by: no ? 0 : s.helm.by, ...(no && { stopped: true }) })
  if (s.slide) orders.push({ text: `she goes ${NUMBER[CARDS.side.go]} spaces to ${beam(s) < 0 ? 'port' : 'starboard'}`, in: 1, slide: beam(s) })
  else if (s.rung || s.dash) orders.push({ text: `${his ? 'goes' : 'she goes'} ${s.dash || s.speed} ahead`, in: 1 })
  if (s.still === 1) orders.push({ text: `${his ? 'lies' : 'she lies'} still after the ram`, in: 1 })
  if (s.grip) { const now = gripped(s), waits = now && s.helm && !(his && s.helm.in >= 2) ? ', the swing waits' : ''; orders.push({ text: loose(s, a) ? `the Grapple breaks${freed(s, a, his ? 'him' : 'me') ? `: ${his ? 'it' : 'she'} goes ahead` : ''}${waits}` : `the Grapple holds ${his ? 'it' : 'her'}${waits}`, in: now || loose(s, a) ? 1 : 2 }) }
  if (s.fire) orders.push({ text: 'every loaded gun fires', in: 1 })
  if (s.seal) orders.push({ text: `${CARDS.seal.armor} more armor on every side${s.seal === 1 ? ', nothing leaves the bays' : ''}`, in: 1, seals: CARDS.seal.armor })
  const aims = (n) => `the guns reach ${CARDS.hold.reach === 8 ? 'eight' : CARDS.hold.reach} spaces and bring ${CARDS.hold.adds} more${n === 2 ? ', and stay loaded' : ''}`; if (s.aim) orders.push({ text: 'each loaded gun stops a torpedo or ship at its side', in: 1 }, { text: `next turn ${aims(s.aim)}`, in: 1 })
  if (s.aimed) orders.push({ text: aims(s.aimed), in: 1 })
  if (s.again) orders.push({ text: 'every ship that is out works twice', in: 1 })
  if (his ? s.him?.wait > 0 : s.wait > 0 && !s.him) orders.push({ text: 'the small ships, torpedoes and guns wait', in: 1 }, { text: 'and then do everything twice', in: 2 })
  if (!his && s.wait > 1) orders.push({ text: 'your ships, torpedoes and guns do everything twice', in: 2 })
  if (s.seam) orders.push({ text: s.seam > 1 ? `what ${his ? 'it hits' : 'you hit'} stays open for as long as ${his ? 'it hits' : 'you hit'} there again every turn` : `what ${his ? 'it hits' : 'you hit'} stays open next turn`, in: 1 })
  if (calling(s)) orders.push({ text: `called: he swings to ${SIDE[s.call.by]} next`, in: 1, by: 0 })
  if (s.thrown) orders.push({ text: `${s.thrown.n} ${s.thrown.n > 1 ? 'cards fly' : 'card flies'} out ${s.thrown.way === null ? 'of every side' : ['ahead', 'to starboard', 'astern', 'to port'][s.thrown.way]}`, in: 1 })
  if (s.salvo) orders.push({ text: 'every gun brings twice as much', in: 1 })
  if (s.rerun) orders.push({ text: `every torpedo ${his ? 'of theirs' : 'of yours'} runs twice`, in: 1 })
  const ready = (q) => !!s.fire && [0, 1, 2].some((i) => count(s, q + i) > 0)
  return {
    id: his ? 'him' : 'me', kind: 'her', n: 0, at: [s.x, s.y], face: s.face, facing: [...B.dirs[s.face]], cells: B.cells(me).map((c) => [...c]), ...(s.bound?.half && { long: longOf(s) }) /* from its last row to its first, where it is not a whole ship: ends/halves.mjs */, hull: Math.max(0, s.lights), hullMax: s.lightsMax, ...(s.parts.includes('bulkheads') && { most: PARTS.bulkheads.most }) /* the most one turn can cost it */, shields: { bow: 0, port: 0, starboard: 0, stern: 0 }, armor: armorOf(s, a, his ? 'him' : 'me'), then: { at: then.at, face: then.face, cells: B.cells(then).map((c) => [...c]) },
    parts: (s.chair ? s.parts.map((id, bay) => ({ id, bay })) /* all of his: The Other One has what she left lying, and of eight parts his box named six (23 December) */ : stood(s.parts, s.sits) /* the places are hers: read for him they gave him her parts (a player who won act 1, 2026-12-23) */).map((q) => (PARTS[q.id].bay === undefined ? q : { ...q, works: worksOn(s, q.id) })) /* works: the bay it works on, where that is one */, speed: s.speed,
    ready: { port: ready(0), starboard: ready(3) }, orders, open: openAt(s), stays: over(s) || over(a.after) ? {} : openAt(his ? a.after.him : a.after), fires: !!s.fire, ...(s.took.broadside && { broadside: true }), ...(!s.chair && s.ship && { great: STARTERS[s.ship].great }) /* whose hull it is, as his `great` says it */, ...(s.bound?.asleep && { asleep: s.bound.asleep.reduce((n, q) => n + q, 0) }) /* so many of her bays have slept since the fight began */, ...(s.bound?.hits && { arms: { has: s.bound.arms, n: s.bound.hits, breaks: ARM.breaks, sweeps: armed(s, a, his), out: s.bound.out === s.turn, round: around(his ? a.after.him : a.after, s.bound.arms) } }), ...(s.seal === 1 && { seals: true }) /* nothing leaves its bays this turn */, ...(!his && { silent: silent(s) }), full: { port: fullSide(s, 0), starboard: fullSide(s, 3) }, ...(s.thrown && { thrown: { n: s.thrown.n, cells: thrownTo(s, s.thrown.way) } }) /* what flies overboard as this turn ends, and through which spaces */, shadow: over(s) ? [] /* nobody goes on: at the rim there is no next space */ : ((l) => (s.captain?.end && rule(s).pulls ? overs(l, B.cells(then)) : l))(blocked(a, his ? 'him' : 'me') ? B.cells(me).map((c) => [...c]) : cellsIn(course(heaved(s, a, his ? 'him' : 'me')).swept)), wake: his ? [] : s.wake.map((i) => [i % W, Math.floor(i / W)]),
    bays: s.bays.map((c, b) => ({ bay: b, side: b < 3 ? 'port' : 'starboard', cells: outer(s, b), at: cell(s, ROWS[b % 3].reduce((x, y) => x + y) / ROWS[b % 3].length, b < 3 ? -1 : 1), ...holds(s, a, c, b, his, ways) })), tube: tubeOf(s, a, his, ways),
    guns: { port: [0, 1, 2].map((b) => look(s, b)), starboard: [3, 4, 5].map((b) => look(s, b)) },
  }
}
/** Every cell an arm of this ship passes over when this turn ends, if it has one of the weaker kind (arms.mjs). */
const armed = (s, a, his) => { const over = (his ? a.after.him : a.after).bound?.over; return over?.turn === s.turn ? over.cells.map((n) => [n % W, Math.floor(n / W)]) : [] }
/** Where he lies after this turn. */
const lies = (s, a) => ({ x: a.after.him.x + a.dx, y: a.after.him.y + a.dy, face: a.after.him.face, still: a.after.him.still, grip: a.after.him.grip, drawn: draws(a.after).him, bound: a.after.him.bound ?? null, other: { x: a.after.x + a.dx, y: a.after.y + a.dy } })
/** How far a refitted Grapple draws each of them in the turn after this one, before anybody goes: { me: [dx, dy], him }. */
function draws(after) {
  const none = { me: [0, 0], him: [0, 0] }; if (!after.him || (!(gripped(after.him) && after.ships.some((p) => p.draws)) && !(gripped(after) && after.him.ships.some((p) => p.draws)))) return none
  const q = clone(after); drawn(q); them(q, () => drawn(q)); return { me: [q.x - after.x, q.y - after.y], him: [q.him.x - after.him.x, q.him.y - after.him.y] }
}
/** Wait for It: whoever small of theirs stands where it is this turn. A Grapple hangs on. */
const bides = (s, q) => s.wait > 0 && q.card !== 'claw'
/** In how many turns a told shot comes down: one more in the turn in which it waits. */
const due = (s, c) => c.in + (s.wait > 0 ? 1 : 0)
/** What Wait for It stops, or would stop if it were laid now: { ids: the small ships, torpedoes and small foes, bays: those of his with a loaded gun, falls: the shots that are told already }. */
export function waiting(s) {
  return { ids: [...(s.him?.ships ?? []).filter((p) => p.card !== 'claw').map(sid), ...s.torps.filter((p) => !p.mine && p.kind === 'torpedo').map(sid), ...s.foes.map(fid)], bays: (s.him?.bays ?? []).flatMap((c, b) => (c?.what === 'gun' ? [b] : [])), falls: s.chains.map((c) => `c${c.by}.${s.turn + due(s, c)}`) }
}
/** What a body on the board shows of it: it stands because it was told to (rests: 'told'), or does everything twice this turn (eager). q: a ship or torpedo of theirs, or a small foe. */
const poised = (s, q) => (bides(s, q) ? { rests: 'told' } : s.wait < 0 && q.card !== 'claw' ? { eager: true } : {})
/** Him, as anybody sees him who sits across from him: his hand and his sealed swing are not in here. */
function himOf(s, a) {
  const t = turned(s), { captain: c } = s, at = lies(s, a), ways = over(s) ? [] : cone(s, at), hidden = sealed(s), spent = s.him.crew - s.him.orders - (hidden ? 1 : 0), end = c.end ? { id: c.end, ...(!s.chair && rule(s).tells?.(s, a)) /* he knows his own */ } : null, wall = { id: 'alone', n: WORDS.half(s.him.lightsMax) }, lone = s.chair || over(s) ? [] : alone(s) ? [wall] : !over(a.after) && alone(a.after) ? [{ ...wall, turns: 1 }] : []
  return { ...greatOf(t, a, s), cone: ways, also: over(s) ? [] : also(s, at), sealed: ways.length > 1, ...(s.call && !over(s) && (calling(s) || s.call.right !== undefined) && { called: { ...s.call, ...(calling(s) && { cells: bowTo(s, s.call.by) }) } }) /* the side she named, as long as it stands, and in the turn in which he swings whether it was right */, name: c.name, easy: !!c.easy, who: c.who /* which captain he is: captains.mjs */, great: c.great /* which ship he has: ../her/captains.js */, ...(s.him.bound?.half && { half: s.him.bound.half }) /* what is left of it: ends/halves.mjs */, form: c.form ?? 1 /* 2: met an act later than his own */, heir: !!c.heir /* he has the ship she lost last */, end /* the rule nobody else has: ends/index.mjs */, signs: [...(end?.signs ?? []), ...lone] /* what stands in his bar. lone: none of his ships is out, or none will be when this turn is over (duel.mjs, alone) */, later: c.later ? { parts: c.later.parts.slice(), from: c.later.from, in: c.later.from - s.turn, told: c.later.from - s.turn <= RULES.told } : null /* what he has from that turn on. told: so near that it stands at his ship */, temper: c.temper, cards: t.hand.length || (s.him.held ?? 0), deck: c.deck.slice(), piles: { draw: t.deck.length, spent: t.pile.length }, spent, crew: s.him.crew, gone: t.gone.slice(), out: [out(t), mayOut(t)] }
}
/** What the next turn can take of her hull, at every place where he can lie then: { sure, most, by, left, laid, ways }, told in full at the head of later.mjs. null while he orders, and with no captain there. (The lead, 2026-12-23: "Nobody may know what he will do, but everybody can see what he can do.") Thought out bit by bit, for whoever has a picture to keep going meanwhile, and kept: loomed(s) is what has been thought out, or undefined. */
const looms = new WeakMap()
export const loomed = (s) => looms.get(s)
export function* looming(s) {
  if (!looms.has(s)) { const v = yield* looks(s); looms.set(s, v) } return looms.get(s)
}
function* looks(s) {
  const a = !s.him || s.waits || over(s) ? null : ahead(s); if (!a || a.after.over) return null
  const at = lies(s, a), then = (by) => ahead(given(s, by)).after, sure = losses(s, 2)[1]?.n ?? 0, all = [...cone(s, at), ...also(s, at).map((w) => ({ ...w, under: 0 }))].map(({ sweeps, under, ...w }) => ({ ...w, state: then(under ?? (w.drag ? 0 : w.by) /* the rule of an end swings him, and no order of his */) }))
  const ways = told(s, yield* most(all)), open = ways.filter((w) => !w.needs?.some((id) => CARDS[id])), worst = (l, n) => l.reduce((q, w) => (n(w) > (q ? n(q) : -1) ? w : q), null), top = worst(open, (w) => w.most ?? 0), n = Math.max(sure, top?.most ?? 0), card = worst(ways, (w) => w.laid?.n ?? -1)
  return { sure, most: n, by: top?.who ?? [], left: a.after.lights, laid: card?.laid.n > n ? { ...card.laid, by: card.by, ...(card.go !== undefined && { go: card.go }), ...(card.needs && { needs: card.needs }) } : null, ways }
}
/** The ram this turn as things stand. to: what it takes in all, with every space the other one is pushed on under Full Burn; spaces: how many blows that is. */
const ramOf = (a) => { const all = a.events.filter((q) => q.t === 'ram'), [e] = all; return e ? { by: e.by, side: e.side, to: all.reduce((n, q) => n + q.dmg, 0), cost: all.reduce((n, q) => n + q.cost, 0), spaces: all.length } : null }
/** The ram of the turn after this one, as both go now: { by, side, her, his, sure, open }, or null. her, his: what it takes off each hull. sure: it is the same on every way that he may have sealed, and otherwise it comes only if he does not swing. open: an order that she can still give or take back in this turn changes it.
 *  (The lead, 2026-12-24, of a stranger who lost hull by it: a swing comes a turn late, and the page told a ram only in the turn in which it came.) */
const rams = new WeakMap()
export function ramNext(s) {
  if (!rams.has(s)) rams.set(s, foreseen(s)); return rams.get(s)
}
function foreseen(s) {
  if (!s.him || s.waits || over(s)) return null
  const next = (q) => { const a = ahead(q); return a.after.over || ramOf(a) ? null : ramOf(ahead(a.after)) }, ram = next(given(s, 0)); if (!ram) return null
  const { by, side, to, cost } = ram, same = (r) => r?.by === by && r.side === side && r.to === to && r.cost === cost, other = (k) => !same(next(given(step(s, k.key).state, 0)))
  /** Only what moves one of the two great ships, or lets go of her: her helm, a card on either, a ship that shoves him, a ship at the Grapple that holds her. */
  const claws = s.him.ships.filter((p) => p.card === 'claw').map(sid), moves = (k) => k.kind === 'helm' || (k.kind === 'card' && /:(me|him|(w|go)-?1)$/.test(k.key)) || (k.kind === 'send' && (claws.includes(k.to.id) || (k.to.id === 'him' && !!CARDS[s.ships.find((p) => sid(p) === k.ship).card].shoves)))
  return { by, side, her: by === 'me' ? cost : to, his: by === 'me' ? to : cost, sure: cone(s, lies(s, ahead(s))).every((w) => w.drag || same(next(given(s, w.by)))), open: s.helm?.in > 1 || legal(s).filter(moves).some(other) }
}
export function see(s) {
  const g = grid(s), a = over(s) ? { after: s, events: [], dx: 0, dy: 0 } : ahead(s)
  const v = told(s, {
    turn: s.turn, crew: [s.orders, s.crew], ...(s.parts.includes('watch') && s.orders > s.crew && { last: s.orders - s.crew }) /* so many of them are gone when this turn ends */, hand: s.hand.map((c) => ({ ...c, cost: costs(s, c), ...(CARDS[c.id].ship && { far: goesOf(s, c.id) }) })), note: noteOf(s), piles: { draw: s.deck.length, spent: s.pile.length, of: { draw: s.deck.toSorted(), spent: s.pile.slice() } /* to draw: sorted, for their order is nobody's to know */, note: s.fresh && s.hand.length && !over(s) ? NOTES.thrown : '' }, steam: s.shut.includes('steam'),
    out: [out(s), mayOut(s)], ships: [...shipsOf(s, a, g), ...(s.him ? shipsOf(s, a, g, false) : [])], gone: s.gone.slice(), lost: s.dead.slice(), prizes: s.prizes ?? [],
    me: greatOf(s, a), him: s.him ? himOf(s, a) : null, ...(s.him && { waits: !!s.waits, ram: ramOf(a), chase: s.captain.chase ?? null }), left: s.him ? (s.captain.stays ? null : RULES.lasts - s.turn + 1) : s.called || s.foes.some((f) => FOES[f.kind].calls) ? null : RULES.long - s.turn + 1, // turns until they break off, he or the small ones; null: they stay
    ...(s.wait && { wait: s.wait > 0 ? waiting(s) : null, twice: s.wait < 0 }) /* Wait for It: whom it stops this turn, and then whether they do everything twice in this one */,
    foes: s.foes.map((f) => ({ ...bodyOf(f), ...poised(s, f), size: bodyOf(f).hull, ...reachedBy(a, f), aims: !!f.aims, held: f.held, ...(f.shell && { shell: f.shut ? 'shut' : 'open' }), ...(f.hook && { hook: true }), again: f.hull === undefined ? f.had : 0 /* half of a great ship keeps its losses */, wake: inWake(s, f), line: lineOf(f, g, s).map((l) => l.cells), fires: FOES[f.kind].every === 1 || FOES[f.kind].lays ? 1 : ((1 - f.count + FOES[f.kind].every) % FOES[f.kind].every) + 1 })),
    small: [...s.ships.map((p) => ({ ...shipOf(p), on: onOf(s, p, true) })), ...(s.him?.ships ?? []).map((p) => ({ ...shipOf(p), mine: false, on: onOf(s, p, false), ...poised(s, p) })), ...s.torps.map((p) => ({ ...smallOf(p), ...(!p.mine && p.kind === 'torpedo' && poised(s, p)), ...(p.kind === 'torpedo' && !over(s) && { run: runOf(s, sid(p)) }) }))],
    rubble: s.rubble.map((i) => [i % W, Math.floor(i / W)]), wrecks: (s.wrecks ?? []).map(({ n, kind, mine }) => ({ at: [n % W, Math.floor(n / W)], kind, mine })), drift: s.drift, mass: massOf(s),
    falls: fallsOf(s).map((c) => ({ id: `c${c.by}.${s.turn + due(s, c)}` /* the same from turn to turn */, by: `f${c.by}`, kind: c.kind, in: due(s, c), n: c.n, cells: c.cells, at: c.mid })),
    comes: s.late.filter((q) => !q.from).map((q) => ({ id: `late.${q.kind}.${q.x}.${q.y}`, kind: q.kind, in: Math.max(1, q.t - s.turn + 1), cells: cellsOf(q), size: sizeOf({ kind: q.kind, shut: q.shell }) })),
  })
  if (s.him) { let n; Object.defineProperty(v, 'later', { enumerable: true, get: () => (n === undefined ? (n = atOnce(looming(s))) : n) }) } // reckoned when it is asked for: it plays a dozen turns
  return v
}
/** The short list for the players: every way to send a ship that has a reason, one key for each: [{ key, why }]. */
export function worth(from) {
  const out = [], keys = legal(from).filter((k) => k.kind === 'send'), v = see(from), aimed = new Set(v.foes.filter((f) => f.aims).flatMap((f) => f.line.flat().map(String))), runs = new Set(v.small.filter((q) => !q.mine && q.run).flatMap((q) => q.run.flatMap((r) => r.cells.map(String))))
  for (const p of v.ships) if (p.mine) {
    const mine = keys.filter((k) => k.ship === p.id), K = CARDS[p.card], near = (list) => list.sort((a, b) => dist(a.to.cell, p.cell) - dist(b.to.cell, p.cell))[0]
    for (const k of mine) if (k.to.id) out.push({ key: k.key, why: k.to.pull ? 'pull' : k.to.id[0] === 's' ? 'clear' : K.shoves ? 'shove' : 'with' })
    if (K.shoves) for (const f of v.foes) for (const way of [0, 1, 2, 3]) { const at = mine.filter((k) => k.to.with === f.id && B.dirs[way].every((d, i) => (d ? Math.sign(f.at[i] - k.to.cell[i]) === d && f.cells.some((c) => c[1 - i] === k.to.cell[1 - i]) : true))); if (at.length) out.push({ key: near(at).key, why: `shove ${['right', 'down', 'left', 'up'][way]}` }) }
    const stand = mine.filter((k) => k.to.cell && !k.to.with), block = (set, why) => { const at = stand.filter((k) => set.has(String(k.to.cell))); if (at.length) out.push({ key: near(at).key, why }) }
    block(aimed, 'in the line'); block(runs, 'before the torpedo')
    const home = mine.find((k) => /:b\d$/.test(k.key)); if (home) out.push({ key: home.key, why: 'home' })
  }
  return out.filter((q, i) => out.findIndex((r) => r.key === q.key) === i)
}
const dist = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])
/** The same turn if she had hull enough to come through it: whom she comes down on is true even when she is lost first. */
export const afloat = (s) => ({ ...s, lights: 99, lightsMax: 199, ...(s.him && { him: { ...s.him } }) })
/** What this END and the ones after it do to her as things stand, summed for each side: [{ sides: [{ side, n, by: [kind], out: [card], bays: [the bays that are hit] }], n, lost }]. She is taken to come through each, so that a turn that sinks her does not hide the next.
 *  (A fresh player, 2026-12-22: "The turn after: nothing" stood there, that turn brought two hits of 4, and she was lost.) */
export function losses(from, far = 3) {
  const out = []; let s = opened(unsealed(from))
  for (let i = 0; i < far && !over(s); i++) {
    const kind = new Map([...s.chains.map((c) => [`f${c.by}`, c.kind]), ...s.foes.map((f) => [fid(f), f.kind]), ...[...(s.him?.ships ?? []), ...s.torps].map((p) => [sid(p), p.kind])]), [dx, dy] = B.dirs[s.face], me = [s.x + s.ox, s.y + s.oy], sides = new Map()
    const named = new Set(); let r = step(s, 'end'); const lost = r.state.over === 'lost'; if (lost) r = step(afloat(s), 'end'); for (const e of r.events) if (e.t === 'new' && e.piece) kind.set(e.piece.id, e.piece.kind) // what killed her was a Mine, and the page said "Torpedo" (act 1 by hand, 2026-12-23)
    for (const e of r.events) if (e.t === 'ram' && (e.to === 'him' ? e.cost : e.dmg)) { const n = e.to === 'him' ? e.cost : e.dmg, side = e.to === 'him' ? 'bow' : e.side, q = sides.get(side) ?? { side, n: 0, by: [], out: [], bays: [] }; sides.set(side, q); q.n += n; q.by.push('ram') }
    else if (e.t === 'hit' && e.to === 'me') {
      const side = e.past === 'falls' ? `falls.${kind.get(e.by)}` : e.bay >= 0 ? (e.bay < 3 ? 'port' : 'starboard') : (e.cell[0] - me[0]) * dx + (e.cell[1] - me[1]) * dy > 0 ? 'bow' : 'stern'
      const q = sides.get(side) ?? { side, n: 0, by: [], out: [], bays: [] }; sides.set(side, q); q.n += e.dmg; if (e.dmg && !named.has(side + e.by)) { named.add(side + e.by); q.by.push(kind.get(e.by) ?? (CARDS[e.by]?.gun ? 'gun' : ['rubble', 'arm', 'jettison'].includes(e.by) ? e.by : 'torpedo')) } /* a Gunship fires twice and is one Gunship */ if (e.lost) q.out.push(e.card)
      if (e.bay >= 0 && e.dmg + e.stopped && !q.bays.includes(e.bay)) q.bays.push(e.bay)
    }
    const all = [...sides.values()]; out.push({ sides: all, n: all.reduce((a, q) => a + q.n, 0), lost }); s = opened(r.state)
  }
  return out
}
/** What the next END costs her where she lies now. */
export const falls = (s) => losses(s, 1)[0]?.n ?? 0
/** Which side of her everybody lies on: the rows beside the wheel. */
export const before = (s) => Object.fromEntries(s.foes.map((f) => { const [dx, dy] = B.dirs[s.face], { at: [x, y] } = bodyOf(f), t = (x - s.x) * dx + (y - s.y) * dy, o = (y - s.y) * dx - (x - s.x) * dy; return [fid(f), [Math.abs(t) < 4 ? (o < 0 ? 'port' : 'starboard') : t > 0 ? 'bow' : 'stern']] }))
const look = (s, b) => (shutBy(s, b) ? 'shut' : s.bays[b]?.what !== 'gun' ? 'open' : s.fire ? 'ready' : 'loaded')
/** What could come to each side of the other this turn, asked by whoever points at it, and never told unasked on Hard: { bow: { armor, now, can, all, through }, … }, or null.
 *  now: what reaches it as things stand. can: every ship that is out and could be sent there, by its id, with the order that brings most, what that brings and how the ship ends for it (`does`): [{ id, card, n, key, ends }], n 0 where it does something else there or nothing; `fire` for the guns that would go off. all: both together. through: what of it comes past the armor. */
export function brings(s) {
  if (!s.him || over(s) || s.waits) return null
  const v = see(s), now = v.him.armor, sides = { port: [0, 1, 2], starboard: [3, 4, 5], bow: ['bow'], stern: ['stern'] }, free = s.ships.filter((p) => !p.sent).map((p) => ({ id: sid(p), card: p.card, at: partOf(s.him, p.x, p.y), to: v.ships.find((q) => q.id === sid(p)).him }))
  const fired = !s.fire && canFire(s) ? see(step(s, 'fire').state).him.armor : null, most = (a, b) => b.n - a.n || !!a.ends - !!b.ends
  return Object.fromEntries(Object.entries(sides).map(([side, where]) => {
    const can = free.filter((p) => !where.includes(p.at)).flatMap(({ id, card, to }) => to.filter((at) => where.includes(at)).map((at) => { const { key, work, ends } = does(s, `send:${id}:him:${at}`); return { id, card, n: work.reduce((n, w) => n + (w.to === 'him' ? w.lands ?? 0 : 0), 0), key, ends } }).sort(most).slice(0, 1)), n = fired ? fired[side].reached - now[side].reached : 0; if (n > 0) can.push({ id: 'fire', card: 'gun', n })
    const all = can.reduce((q, c) => q + c.n, now[side].reached); return [side, { armor: now[side].armor, now: now[side].reached, can, all, through: Math.max(0, all - now[side].armor) }]
  }))
}
/** A card in a bay that goes for a blow counts for so much hull: all six of them together are less than one. (It was a half, and two cards lost to one Gunboat stood there as 1 hull more: 25 December 2026.) */
const LOST = 1 / 16
/** The turn as it would end from here, she taken to come through it: what each thing that hits her takes of her, by its id, his guns together as `guns`, his bow as `ram`, and what of his is gone. */
const ended = (s) => { const { events } = step(afloat(s), 'end'), hurt = new Map(), gone = new Set(); for (const e of events) { if (e.t === 'hit' && e.to === 'me' && (e.dmg || e.lost)) { const by = CARDS[e.by]?.gun ? 'guns' : e.by; hurt.set(by, (hurt.get(by) ?? 0) + e.dmg + (e.lost ? LOST : 0)) } if (e.t === 'ram' && e.by !== 'me' && e.dmg) hurt.set('ram', (hurt.get('ram') ?? 0) + e.dmg); if (e.t === 'gone' && e.why !== 'left' && !(e.why === 'spent' && s.him?.ships.some((q) => q.card === 'claw' && sid(q) === e.id)) /* a Grapple whose time is up held her to the end of this turn */) gone.add(e.id) } return { hurt, gone } }
/** The turn after this one, as it begins: he gives no new order in it, and what he has sealed nobody knows. null: the match is over before. */
const after = (s) => { const q = ahead(given(s, 0)).after; return over(q) ? null : opened(q) }
/** What comes of a ship of hers that is sent to a space and is there when the turn is over: { stops, next }. stops: whose blow at her it keeps off, in this turn (in: 1) and in the next: [{ id, in, left, of }], the hull it then takes and took before; of: null for a torpedo that would have come later still. next: whom it can be sent at from there in the turn after, and what that does, in the words of `does`, with `to`, the end of the key; ends: only where it is lost for that, and not where it stays. Kept for the state. (2026-12-24: a ship was sent to a space, looked at and taken back, to see what it would do from there.) */
const placed = new WeakMap()
export function stands(s, key) {
  if (!placed.has(s)) placed.set(s, new Map()); const all = placed.get(s); if (all.has(key)) return all.get(key)
  const id = key.split(':')[1], sent = step(s, key).state, stops = [], [now, then] = [s, sent].map(ended), [far, q] = [s, sent].map(after)
  const less = (was, is, turn) => { for (const [by, n] of was.hurt) { const left = is.hurt.get(by) ?? 0; if (left < n) stops.push({ id: by, in: turn, left: Math.floor(left), of: Math.floor(n) }) } }
  less(now, then, 1); if (far && q) less(ended(far), ended(q), 2)
  for (const p of s.torps) if (!p.mine && then.gone.has(sid(p)) && !now.gone.has(sid(p)) && !stops.some((o) => o.id === sid(p))) stops.push({ id: sid(p), in: 3, left: 0, of: null })
  const goes = q?.ships.find((r) => sid(r) === id), from = goes && recalled(q, goes) /* it may have gone back to its foe by itself */, p = from?.ships.find((r) => sid(r) === id), to = p && aims(from, p, ways(from, p)), stays = goes && endOf(ahead(q), goes), next = p ? [...to.foes, ...to.him.map((at) => `him:${at}`)].map((to) => { const d = does(q, `send:${id}:${to}`); return { to, ...d, ends: stays ? null : d.ends } }) : []
  all.set(key, { stops, next }); return all.get(key)
}
/** What has been thought out bit by bit, all at once. */
const atOnce = (it) => { for (;;) { const r = it.next(); if (r.done) return r.value } }
/** Every single thing one can do now with a ship that is out, with a card, or with both at once when the ship goes out in the same moment, and with a gun that is loaded again and lies in its bay: [{ keys, ship, card, bay, state }]. */
function* doings(s) {
  for (const k of legal(s)) {
    if (k.again) continue // where it was sent to this turn is settled, though she may send it anew
    if (k.kind === 'send' || k.kind === 'twice') yield { keys: [k.key], ship: k.ship, state: step(s, k.key).state }
    else if (k.kind === 'load') yield { keys: [k.key], ...(k.ship ? { ship: k.ship } : { bay: k.bay }), state: step(s, k.key).state }
    else if (k.key === 'fire') yield { keys: [k.key], state: step(s, k.key).state }
    else if (k.kind === 'card') { const had = new Set(s.ships.map(sid)), bay = Number(k.key.split(':')[2]), what = { card: k.card, ...(bay >= 0 && { bay }) }, state = step(s, k.key).state, p = state.ships.find((q) => !had.has(sid(q)) && !q.sent)
      yield { keys: [k.key], ...what, state }; if (p) for (const q of legal(state)) if (q.ship === sid(p)) yield { keys: [k.key, q.key], ...what, state: step(state, q.key).state } }
  }
}
/** What of his is on its way to her, and what of hers can still stop it, asked by whoever points at it: [{ id, hurts, by: [{ keys, ship, card, bay, left, lost }] }], the one that hurts most first. left: the hull it still takes then. lost: what lies in the bay it strikes goes for it. Of all ways for one of hers the best is told, and sent straight at it before any other. hurts: the hull it takes when this turn ends, 0 for a torpedo that has yet to come. `guns`: what his guns take, all together. `ram`: his bow. And as long as a Grapple is at her, the Grapple: any hit breaks it (the lead, 2026-12-23, letters 46 and 47: held, she lost 5 to a ram, and nothing said who could have freed her). (The lead, 2026-12-23: who holds Fighters that could take a torpedo out has to be told so on the board.) */
export const stops = (s) => atOnce(stopping(s))
/** The same bit by bit, for whoever has a picture to keep going meanwhile: read at once, the two of them held it up for half a second on a slow machine. */
export function* stopping(s) {
  if (over(s) || s.waits) return []
  const now = ended(s), come = new Set([...now.hurt.keys()].filter((id) => id === 'guns' || id === 'ram' || /^[sf]\d/.test(id))); for (const q of [...s.torps.filter((q) => !q.mine), ...(s.him?.ships ?? []).filter((q) => q.card === 'claw')]) if (!now.gone.has(sid(q))) come.add(sid(q)); if (!come.size) return []
  const all = [...come].map((id) => ({ id, hurts: Math.floor(now.hurt.get(id) ?? 0), by: [] }))
  for (const { state, ...d } of doings(s)) { yield; const then = ended(state); for (const q of all) {
    const n = then.hurt.get(q.id) ?? 0; if (!(now.hurt.has(q.id) ? n < now.hurt.get(q.id) : then.gone.has(q.id))) continue
    const way = { ...d, left: Math.floor(n), lost: n % 1 > 0, rank: n + (d.keys.at(-1).endsWith(`:${q.id}`) ? 0 : LOST / 2) }, i = q.by.findIndex((r) => r.ship === d.ship && r.card === d.card && r.bay === d.bay); if (i < 0) q.by.push(way); else if (way.rank < q.by[i].rank) q.by[i] = way
  } }
  for (const q of all) q.by = q.by.sort((a, b) => a.rank - b.rank).map(({ rank, ...r }) => r)
  return all.sort((a, b) => b.hurts - a.hurts)
}
/** Where this End turn is the end of her: every single thing after which she lives, or [] when there is none. */
export const saves = (s) => atOnce(saving(s))
export function* saving(s) {
  if (over(s) || s.waits || step(s, 'end').state.over !== 'lost') return []
  const out = [], rest = legal(s).filter((k) => !['send', 'twice', 'load', 'card', 'fire', 'end'].includes(k.kind)).map((k) => ({ keys: [k.key], state: step(s, k.key).state }))
  for (const all of [doings(s), rest]) for (const { state, ...d } of all) { yield; if (step(state, 'end').state.over !== 'lost') out.push(d) }
  return out
}
