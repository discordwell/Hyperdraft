// Her Shadow on the shared table: core.mjs in the words of ../players/README.md and ../board/README.md.
import { DRILLED, FIGHTS, NOTES, WORDS } from './words.mjs'
import { FIGHTS as ROADS, FIRST, HARD, LAST, TRADES } from './road.mjs'
import { B, CARDS, FOES, ROWS, RULES, W, asNow, berth, bodyOf, canFire, canHide, canLay, canPull, canRing, cell, cellsOf, clone, costs, count, course, end, fid, fire, fireCosts, fullSide, grid, helmCosts, hide, inWake, isShip, lay, lineOf, listen, marksOf, newFight, plain, pull, ring, shuffle, smallOf, tugOf, wheel } from './core.mjs'

export const GRID = 'square'
const n = (k, card) => Array(k).fill(card)
export const OPEN = [8, 5.8, 0.76]
// Counted with THREE, 22 December: 5 turns for the first, 7 or 8 for all the others. The Depot Ship lies so far to the side that she must turn to reach it: two spaces nearer, a player that never touched the wheel won 6 of 10.
export const FOES_OF = {
  morning: [[0, 'toll', 10, 3, 1], [0, 'freighter', 11, 8, 2], [1, 'chaser', -7, -4, 0]],
  ferries: [[0, 'ferry', 11, 2, 2], [0, 'freighter', 8, 6, 3], [1, 'chaser', -7, -4, 0], [1, 'ferry', 8, 5, 3]],
  depot: [[0, 'depot', 15, 12, 2], [0, 'freighter', 9, -2, 2], [1, 'chaser', -7, -5, 0], [1, 'freighter', 8, -4, 2]],
  convoy: [[0, 'laden', 9, 3, 2], [1, 'icebreaker', 9, -4, 2], [1, 'laden', -7, -4, 0], [2, 'laden', 9, 3, 2]],
  last: [[0, 'depot', 8, 8, 2], [0, 'laden', 9, -3, 2], [1, 'chaser', -7, 5, 0], [1, 'icebreaker', 8, -4, 2], [1, 'laden', 9, 3, 2]],
}
export const LINEUPS = Object.keys(FIGHTS).map((id) => ({ id, name: FIGHTS[id].name, about: FIGHTS[id].asks }))
export const DECKS = {
  first: [...n(2, 'charge'), ...n(2, 'double'), 'shutter', 'gust', 'hook', 'tug', 'fighters', 'torpedo'],
  side: [...n(2, 'charge'), ...n(3, 'double'), ...n(2, 'breath'), 'hands', 'echo', 'shutter', 'tug'],
  under: [...n(2, 'charge'), 'double', ...n(3, 'hook'), 'deep', ...n(2, 'shutter'), 'tug'], // no Winch: with two of them a player that turned the wheel blindly won 45 of 100 of The Winter Convoy
  boats: [...n(2, 'escort'), 'tug', ...n(4, 'charge'), 'torpedo', 'bombers', 'anchor'], // three Escorts and three Tugs won 78 of 100 of The Chain Ferries for a player that never turns the wheel
}
/** Three fights in a row: ../board/voyage.js. One card of each plan lies in every offer (a full side, under her, small ships), so a plan can be taken twice, and both copies lie in the next first hand.
 *  No Hook: the first deck has the one that matters (without it she wins 18 of the last fights and not 45), and more of it was the best card in every deck (22 December). */
export const VOYAGE = {
  fights: ['morning', ['ferries', 'depot'], ['convoy', 'last']], mends: 1,
  cards: [['roll', 'hands', 'breath', 'echo'], ['deep', 'winch'], ['escort', 'tug']], copies: 2, fresh: 1, // no card lies there twice: the second offer was the same three as the first (a fresh player, 2026-12-22)
  parts: [{ id: 'telegraph', moves: true }, { id: 'bowTugs', moves: true }, { id: 'breech' }, { id: 'grapnels' }],
}
/** What the road she sails takes from this toy: ../../run/README.md. */
export const PLACE_OF = {}; for (const f of ROADS) { FOES_OF[f.id] = f.foes; PLACE_OF[f.id] = f.place }
export const ROAD = {
  trades: ['A Full Side', 'Small Ships', 'Under Her'],
  cards: { hands: [0, 'seldom'], breath: [0, 'plain'], roll: [0, 'plain'], echo: [0, 'seldom'], tug: [1, 'plain'], escort: [1, 'seldom'], winch: [2, 'plain'], deep: [2, 'seldom'],
    cold: [0, 'plain'], lids: [0, 'seldom'], watches: [0, 'old'], mine: [1, 'plain'], powder: [1, 'seldom'], every: [1, 'old'], water: [2, 'plain'], swing: [2, 'seldom'], frost: [2, 'old'] },
  drilled: DRILLED,
  ships: { tug: 'tug', fighters: 'fighters', third: 'bombers' },
  parts: { breech: 'small', telegraph: 'small', grapnels: 'great' },
  ways: ['bowTugs', 'telegraph'],
  lineups: ROADS.map(({ id, name, about }) => ({ id, name, about })),
  fights: { first: FIRST.map((id) => `road.${id}`), trades: TRADES.map((l) => l.map((id) => `road.${id}`)) },
  hard: ['breech', 'grapnels', 'telegraph'].map((part, i) => ({ id: `road.${HARD[i]}`, part })),
  last: LAST.map((id) => `road.${id}`),
  next: ['tailed'],
}
/** A harder start: one Chaser more, already astern. */
const TAIL = [0, 'chaser', -7, 4, 0]
export const NAMES = Object.fromEntries(Object.entries(WORDS.cards).map(([id, c]) => [id, c.name]))
const LIGHTS = { hard: RULES.lights, regular: 18 }, BAYS = ['port bow', 'port middle', 'port stern', 'starboard bow', 'starboard middle', 'starboard stern']

/** Where each part stands on her: [ahead, across], and the piece that stands there. */
const STANDS = { telegraph: [-2, 0, 'thruster'], bowTugs: [3, 0, 'claw'], breech: [0, 0, 'twin'], grapnels: [0, 0, 'anchor'] }
/** deck: one of DECKS, or on a voyage or a road what she has by now: { deck, parts, lights: what is left of them, of: how many there are, next: the harder starts }. */
export function start(seed, lineup, difficulty = 'hard', deck = 'first') {
  const has = typeof deck === 'string' ? { deck: DECKS[deck] } : deck, lights = has.of ?? LIGHTS[difficulty], foes = [...FOES_OF[lineup], ...(has.next?.includes('tailed') ? [TAIL] : [])]
  const s = newFight(seed, foes, { deck: has.deck, parts: has.parts ?? [], lights, left: has.lights ?? lights, taken: has.taken, place: PLACE_OF[lineup] })
  s.fresh = has.deck.length <= DECKS.first.length + 1 ? 1 : 0; return s // her first two fights: what everybody knows by the third is said there and no more (the lead, 2026-12-23)
}
export const over = (s) => s.over
export const now = (s) => ({ ...clone(s), delay: 1 })
export const guess = (from, seed) => { const s = clone(from); s.seed = Math.imul(seed, 2654435761) >>> 0; s.deck = shuffle(s, s.deck.sort()); return s }

/** Every place told out of the window (core.mjs) as a place on the board, wherever it stands in v. */
const PLACES = new Set(['at', 'cell', 'cells', 'from', 'line', 'shadow', 'wake', 'ridge', 'own', 'beside'])
const told = (s, v, place = false) => (Array.isArray(v) ? (place && typeof v[0] === 'number' ? [v[0] + s.ox, v[1] + s.oy] : v.map((q) => told(s, q, place))) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, q]) => [k, told(s, q, PLACES.has(k))])) : v)
const outer = (s, b) => ROWS[b % 3].map((t) => cell(s, t, b < 3 ? -1 : 1))
const beside = (s, b) => [1, 2].flatMap((n) => ROWS[b % 3].map((t) => cell(s, t, (b < 3 ? -1 : 1) * (1 + n)))) // a small ship goes out beside a bay: the water there takes the card as well
/** Who lies where the small ship of bay b would start. */
const inWay = (s, g, b) => { const [x, y] = berth(s, b), v = g[y * W + x], mine = !v || (v >= 70 ? s.torps[v - 70].mine : v >= 40), name = !v ? 'Mine' : WORDS.kinds[v >= 70 ? 'torpedo' : v >= 40 ? s.boats[v - 40].kind : s.foes[v - 10]?.kind]?.name; return name ? `${mine ? 'Your' : v >= 70 ? 'Their' : 'A'} ${name} lies there` : 'Something lies there' }
/** Why a lifted card cannot go on a bay: no press is swallowed (a fresh player, 2026-12-22, laid a Tug on a bay that had one, and nothing was said). */
export function refuses(s, uid) {
  const c = s.hand.find((q) => q.uid === uid); if (!c) return []
  const as = asNow(s, c.id), id = plain(as), g = grid(s), out = [], says = (b) => (s.orders < costs(s, c.id) ? 'No orders left' : rides(id) && s.tugs[b] ? 'A Tug is here already' : canLay(s, c.id, b, g) ? null
    : id === 'anchor' ? (marksOf(s, c.id).length ? null : s.helm ? 'The wheel is over already' : 'She is told to fire') : CARDS[id].now || id === 'fighters' ? (marksOf(s, c.id).length ? `This goes ${WORDS.cards[id].goes.replace(/^On/, 'on')}` : id === 'every' ? 'Every bay has a Tug' : id === 'watches' ? 'They are told already' : 'Nobody here for this now')
    : isShip(id) && !rides(id) ? inWay(s, g, b) : s.bays[b] ? 'Loaded already' : null)
  for (let b = 0; b < 6; b++) { const why = says(b); if (why) for (const at of [...outer(s, b), ...(isShip(id) ? beside(s, b) : [])]) out.push({ to: { own: at }, why, ...(isShip(id) && !rides(id) && s.orders && { cell: berth(s, b) }) }) }
  // and whom it cannot go to: a ferry that did not light up took the press and said nothing (a fresh player, 2026-12-22)
  if (id === 'winch' || id === 'fighters') { const to = marksOf(s, c.id), no = (q, why) => { for (const at of cellsOf(q)) out.push({ to: { cell: at }, why }) }
    for (const f of s.foes) if (s.orders < costs(s, c.id) || !to.includes(fid(f))) no(f, s.orders < costs(s, c.id) ? 'No orders left' : f.pulled ? 'Pulled this turn already' : !FOES[f.kind].go ? 'It is moored: no Winch moves it' : 'Something lies in its way')
    for (const q of s.late) if (!q.from) no(q, 'It is not here yet') }
  return told(s, out)
}
const rides = (id) => id === 'tug' || !!CARDS[id].rides
export function legal(s) {
  const keys = [{ key: 'end', kind: 'end', text: 'End turn' }]
  if (s.over) return keys
  if (s.orders >= helmCosts(s) && !s.helm) keys.push({ key: 'wheel:-1', kind: 'helm', text: 'Wheel to port', to: { wheel: -1 } }, { key: 'wheel:1', kind: 'helm', text: 'Wheel to starboard', to: { wheel: 1 } })
  if (canPull(s)) keys.push({ key: 'tugs:-1', kind: 'helm', text: 'Tugs to port', hot: 'Q', to: { wheel: -1 } }, { key: 'tugs:1', kind: 'helm', text: 'Tugs to starboard', hot: 'E', to: { wheel: 1 } })
  for (const by of [1, -1]) if (canRing(s, by)) keys.push({ key: `ring:${by}`, kind: 'helm', hot: by > 0 ? 'W' : 'S', text: `${by > 0 ? 'Faster' : 'Slower'}: ${s.speed + by} ahead` })
  if (s.orders >= fireCosts(s) && canFire(s)) keys.push({ key: 'fire', kind: 'fire', text: 'Fire', hot: 'F' })
  if (canHide(s)) keys.push({ key: 'dark', kind: 'helm', text: 'Darken Ship', hot: 'L' })
  const g = grid(s)
  for (const c of s.hand.filter((q) => s.orders >= costs(s, q.id))) {
    const as = asNow(s, c.id), id = plain(as), add = (k, to, where) => keys.push({ key: `card:${c.uid}:${k}`, kind: 'card', text: NAMES[id], card: c.uid, to, undo: `${NAMES[c.id]}${as === c.id ? '' : ' as a Tug'}, ${where}` })
    for (const at of marksOf(s, c.id)) at === 'me' ? add(at, { own: [0, 1, 2, 3, 4, 5].flatMap((i) => outer(s, i)) }, 'on her') : at[0] === 'w' ? add(at, { own: [0, 1, 2].flatMap((i) => outer(s, i + (at === 'w1' ? 3 : 0))) }, at === 'w1' ? 'to starboard' : 'to port') : add(at, { id: at }, at[0] === 's' ? 'their torpedo' : WORDS.kinds[s.foes.find((f) => fid(f) === at).kind].name)
    for (let b = 0; b < 6; b++) if (canLay(s, c.id, b, g)) add(b, isShip(id) ? { own: outer(s, b), beside: beside(s, b) } : { own: outer(s, b) }, BAYS[b])
  }
  return told(s, keys)
}
export function step(from, key) {
  const s = clone(from), events = [], [what, a, b] = key.split(':'), i = what === 'card' ? s.hand.findIndex((c) => c.uid === a) : -1
  listen(events)
  const done = what === 'end' ? end(s) : what === 'fire' ? fire(s) : what === 'wheel' ? wheel(s, Number(a)) : what === 'tugs' ? pull(s, Number(a)) : what === 'ring' ? ring(s, Number(a)) : what === 'dark' ? hide(s) : i >= 0 && (/^[fmsw]/.test(b) ? lay(s, i, 0, b) : lay(s, i, Number(b)))
  listen(null)
  if (!done) throw new Error(`cannot ${key}`)
  return { state: s, events: told(from, events) }
}

const cellsIn = (set) => { const out = []; for (let i = 0; i < set.length; i++) if (set[i]) out.push([i % W, Math.floor(i / W)]); return out }
export function see(s) {
  const me = { shape: 'her', at: [s.x, s.y], face: s.face }, orders = [], g = grid(s), go = course(s)
  if (s.helm) orders.push({ text: `she swings to ${s.helm.by < 0 ? 'port' : 'starboard'}`, in: s.helm.in })
  if (s.rung) orders.push({ text: `she goes ${s.speed} ahead a turn`, in: 1 })
  if (s.fire) orders.push({ text: 'every loaded bay fires', in: 1 })
  if (s.easy || s.more) orders.push({ text: 'nothing costs an order', in: s.easy ? 1 : 2 })
  const ready = (q) => !!s.fire && [0, 1, 2].some((i) => count(s, q + i) > 0)
  return told(s, {
    turn: s.turn, crew: [s.orders, RULES.orders], hand: s.hand.map((c) => (asNow(s, c.id) === c.id ? c : { ...c, as: { text: NOTES.asTug, goes: WORDS.cards.tug.goes } })), note: s.dark === 1 ? NOTES.dark : s.leave ? NOTES[s.alone > RULES.alone ? (s.big > 1 ? 'leaveSpent' : 'leaveLast') : s.foes.some((f) => f.kind === 'depot') ? 'leaveDepot' : 'leave'] : s.strung > 0 && s.strung === s.turn - 1 ? /* the first chain of a voyage only: later it would play for him (the lead, 2026-12-22) */ NOTES[s.chains[0]?.kind] : s.low === s.turn && canHide(s) ? NOTES.brink : s.steam ? NOTES.steam : s.turn === 1 && loose(s) ? NOTES[breaks(s) ? 'iceRoll' : 'ice'] : s.turn === (loose(s) ? 2 : 1) && s.ridge.length ? NOTES.ridge : s.turn === 1 && s.wake.length ? NOTES.open : s.warned === s.turn ? NOTES.wake : undefined, piles: { draw: s.deck.length, spent: s.pile.length, note: s.fresh && s.hand.length && !over(s) ? NOTES.thrown : '' }, steam: !!s.steam, breaks: breaks(s),
    me: {
      id: 'me', kind: 'her', n: 0, at: [s.x, s.y], face: s.face, facing: [...B.dirs[s.face]], cells: B.cells(me).map((c) => [...c]), hull: Math.max(0, s.lights), hullMax: s.lightsMax, shields: { bow: 0, port: 0, starboard: 0, stern: 0 },
      parts: s.parts.map((id) => ({ id, on: STANDS[id].slice(0, 2), piece: STANDS[id][2] })), speed: s.speed,
      ready: { port: ready(0), starboard: ready(3) }, orders, fires: !!s.fire, dark: s.dark === 1, full: { port: fullSide(s, 0), starboard: fullSide(s, 3) }, shadow: over(s) ? [] : cellsIn(go.swept), wake: s.wake.map((i) => [i % W, Math.floor(i / W)]), ridge: s.ridge.map((i) => [i % W, Math.floor(i / W)]),
      bays: s.bays.map((c, b) => ({ bay: b, side: b < 3 ? 'port' : 'starboard', cells: outer(s, b), at: cell(s, ROWS[b % 3].reduce((x, y) => x + y) / ROWS[b % 3].length, b < 3 ? -1 : 1), id: c?.card ?? null, n: c && CARDS[c.card].count ? count(s, b) : null, takes: c?.takes ?? 0, tug: s.tugs[b]?.holds ?? 0, boat: CARDS[s.tugs[b]?.card]?.bites ? 'powder' : 'tug' })),
      guns: { port: [0, 1, 2].map((b) => look(s, b)), starboard: [3, 4, 5].map((b) => look(s, b)) },
    },
    foes: s.foes.map((f) => ({ ...bodyOf(f), aims: !!f.aims, held: f.held || f.pulled, tow: !!f.tow, quiet: !!f.quiet, again: s.healed === s.turn ? f.had : 0, wake: inWake(s, f), line: lineOf(f, g).map((l) => l.cells), fires: FOES[f.kind].every === 1 ? 1 : ((1 - f.count + FOES[f.kind].every) % FOES[f.kind].every) + 1 })),
    small: [...s.boats.map(smallOf), ...s.torps.map(smallOf), ...s.tugs.map((q, b) => q && tugOf(s, b)).filter(Boolean)],
    falls: s.chains.map((c) => ({ id: `c${c.by}.${s.turn + c.in}` /* the same from turn to turn */, by: `f${c.by}`, kind: c.kind, in: c.in, n: c.n, cells: c.cells, at: c.mid })),
    comes: s.late.filter((q) => !q.from).map((q) => ({ id: `late.${q.kind}.${q.x}.${q.y}`, kind: q.kind, in: Math.max(1, q.t - s.turn + 1), cells: cellsOf(q), size: FOES[q.kind].size })),
  })
}
/** The same turn if she had lights enough to come through it: whom she comes down on is true even when she is lost first. */
export const afloat = (s) => ({ ...s, lights: 99, lightsMax: 199 })
/** The same turn if none of her Bombers lay before a bay: do they keep it from firing? */
export const cleared = (s) => ({ ...s, boats: [] })
/** What this END and the ones after it do to her as things stand, summed for each side: [{ sides: [{ side, n, by: [kind], out: [card] }], at: { bay: n }, n, lost }]. She is taken to come through each, so that a turn that sinks her does not hide the next.
 *  (A fresh player, 2026-12-22: "The turn after: nothing" stood there, that turn brought two hits of 4, and she was lost.) */
export function losses(from, far = 3) {
  const out = []; let s = afloat(from), left = from.lights
  for (let i = 0; i < far && !over(s); i++) {
    const kind = new Map([...s.chains.map((c) => [`f${c.by}`, c.kind]), ...s.foes.map((f) => [fid(f), f.kind])]), [dx, dy] = B.dirs[s.face], me = [s.x + s.ox, s.y + s.oy], sides = new Map(), at = {}, r = step(s, 'end')
    for (const e of r.events) if (e.t === 'hit' && e.to === 'me') {
      const side = e.past === 'falls' ? `falls.${kind.get(e.by)}` : e.bay >= 0 ? (e.bay < 3 ? 'port' : 'starboard') : (e.cell[0] - me[0]) * dx + (e.cell[1] - me[1]) * dy > 0 ? 'bow' : 'stern'
      const q = sides.get(side) ?? { side, n: 0, by: [], out: [] }; sides.set(side, q); q.n += e.dmg; if (e.dmg && e.bay >= 0) at[e.bay] = (at[e.bay] ?? 0) + e.dmg; if (e.dmg) q.by.push(kind.get(e.by) ?? 'torpedo'); if (e.lost) q.out.push(...(e.side ? e.side.map((b) => s.bays[b]?.card ?? e.card) : [e.card]))
    }
    const all = [...sides.values()], n = all.reduce((a, q) => a + q.n, 0), lost = left > 0 && left - n <= 0
    left += lost || left <= 0 ? -n : r.state.lights - s.lights; out.push({ sides: all, at, n, lost }); s = r.state
  }
  return out
}
/** What the next END costs her where she lies now, in lights. */
const loose = (s) => s.chains.some((c) => c.kind === 'ice'), breaks = (s) => [...s.hand, ...s.deck, ...s.pile, ...s.bays].some((c) => c && CARDS[c.id ?? c.card ?? c]?.breaks)
export const falls = (s) => losses(s, 1)[0]?.n ?? 0
/** Which side of her everybody lies on: the rows beside the wheel. */
export const before = (s) => Object.fromEntries(s.foes.map((f) => { const [dx, dy] = B.dirs[s.face], { at: [x, y] } = bodyOf(f), t = (x - s.x) * dx + (y - s.y) * dy, o = (y - s.y) * dx - (x - s.x) * dy; return [fid(f), [Math.abs(t) < 4 ? (o < 0 ? 'port' : 'starboard') : t > 0 ? 'bow' : 'stern']] }))
const look = (s, b) => (s.steam ? 'shut' : !s.bays[b] ? 'open' : s.fire ? 'ready' : 'loaded')
