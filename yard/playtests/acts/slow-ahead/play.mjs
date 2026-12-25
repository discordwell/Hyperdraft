// A fight and a whole run of a build, played by its own players and booked by the ledger. Nothing here chooses: the same start gives the same run with the book and without it (acts.test.mjs).
import { BLANK } from './build.mjs'
import { ledger } from './ledger.mjs'

const LONG = 40 // turns after which a fight has stalled, as in the build's own count
/** The players. strongest: what the build itself measures with. simple: a person on a first evening: the player in a hurry by which the map guesses what a fight costs (one turn ahead, a few plans), and every card that lies there is taken.
 *  quick and hoarder are the two between them, for telling the fight from the way: quick thinks like the simple one and chooses like the strongest, hoarder thinks like the strongest and takes every card.
 *  genre knows such games and has never seen this one (genre.mjs): it thinks of this turn and the next, slips in one turn of seven to what the simple one would do, and has a deck in mind. Whoever plays it gives run() its sails: `{ sails: await genre(B) }`. */
const QUICK = { how: { far: 1, width: { ships: 5, sets: 2, cards: 3, first: 6, again: 0 } }, match: { ships: 3, sets: 1, cards: 2, plans: 3, last: 0, far: 1 } }
/** This turn and what comes of it on the next one, on some plans: against a captain as wide as he thinks on Regular. */
const NEXT = { how: { far: 1, width: { ships: 12, sets: 4, cards: 6, first: 24, again: 0 } }, match: { ships: 5, sets: 2, cards: 3, plans: 6, last: 0, far: 2 } }
/** One turn in seven somebody does not think it over: which one hangs on the fight and on nothing else, so that a run stays the same run. */
const slip = (s) => (s.turn * 31 + s.lights * 17 + s.hand.length * 5) % 7 === 3
export const PLAYERS = { strongest: { plan: 'best' }, simple: { plan: 'any', ...QUICK }, quick: { plan: 'best', ...QUICK }, hoarder: { plan: 'any' }, genre: { plan: 'any', ...NEXT, slips: QUICK } }
/** The mind in her chair: mind(B, 'strongest')(s) gives the keys of a turn. */
export function mind(B, who) { const { how, match, slips } = PLAYERS[who], thinks = (its) => { const looks = B.player('looks', its.how); return its.match ? (s) => (s.him ? B.answer(B.R.veiled(s), undefined, its.match) : looks(s)) : looks }, own = thinks({ how, match }), dull = slips && thinks(slips); return dull ? (s) => (slip(s) ? dull : own)(s) : own }
/** The captain's: his keys, in his own chair. */
export const his = (B) => (s) => B.R.minds.captain(B.R.veiled(B.R.turned(s)), s.captain.temper)

/** A full side, for each side of a great ship that can have one this turn: the orders that load what is empty, lay what is missing out of the hand, and fire. */
export function sides(CARDS, own) {
  const gun = (id) => CARDS[id]?.gun && !CARDS[id].itself, hand = own.hand.filter((q) => gun(q.id)).sort((a, b) => CARDS[a.id].cost - CARDS[b.id].cost); if (own.aim) return []
  return [0, 3].flatMap((q) => {
    const free = [0, 1, 2].map((i) => q + i).filter((b) => !(own.bays[b] && gun(own.bays[b].card))), left = hand.slice(), keys = []; let cost = 1
    for (const b of free) { if (own.bays[b] || own.shut[b]) return []; if (gun(own.guns?.[b])) { keys.push(`load:${b}`); cost++ } else { const c = left.shift(); if (!c) return []; keys.push(`card:${c.uid}:${b}`); cost += CARDS[c.id].cost } }
    return cost > own.orders ? [] : [[...keys, 'fire']]
  })
}
/** Why a ship that is out would come home: fuel for this turn only, nothing left to drop, hurt. */
export const tired = (CARDS, p) => [...(p.fuel !== null && p.fuel <= 1 ? ['last'] : []), ...(CARDS[p.card].loads && !p.load ? ['empty'] : []), ...(p.hull < CARDS[p.card].hull ? ['hurt'] : [])]
/** What a chair could do as its turn begins, in kinds: `card:<id>`, `fire`, `load:<id>` (an empty gun can be loaded again), `twice:<id>` (a ship can work twice for an order), `wheel`, `tugs`, `ring`, `send:<id>`, `home:<id>`; and with a reason to it: `fire!` (as she lies, a gun of hers would hurt somebody this turn), `full!` (three guns of one side, some of them still in the hand or empty in their bays, can be fired this turn and hurt him), `again!` (Again lies in the hand and two ships or more are at his side), `last:<id>` (it has fuel for this turn only and can come home), `empty:<id>` (nothing left to drop, and it can come home), `hurt:<id>` (it has lost hull and can come home).
 *  own: the state from that chair. whole: the state as it is, and c the chair, for what a Fire would do. */
function could(B, own, whole, c) {
  const kinds = new Set(), cards = new Map(own.hand.map((q) => [q.uid, q.id])), ships = new Map(own.ships.map((p) => [`s${p.id}`, p]))
  for (const { key } of B.R.legal(own)) { const [w, a, b] = key.split(':'); if (w === 'card') kinds.add(`card:${cards.get(a)}`); else if (w === 'send') { const p = ships.get(a); kinds.add(`send:${p.card}`); if (b[0] === 'b') { kinds.add(`home:${p.card}`); for (const why of tired(B.CARDS, p)) kinds.add(`${why}:${p.card}`) } } else if (w === 'load') kinds.add(`load:${own.guns[a]}`); else if (w === 'twice') kinds.add(`twice:${ships.get(a).card}`); else if (w !== 'end') kinds.add(w) }
  /** Does a gun of this chair hurt somebody (him: the great ship) when these keys are given and nothing else? */
  const hurts = (keys, him, full) => { try { let q = whole; if (c) q = B.R.step(q, `his:${keys.join(';')}`).state; else for (const k of keys) q = B.R.step(q, k).state; const { events } = B.R.step(q, 'end'), me = c ? 'him' : 'me'; let gun = null; for (const e of events) { if (e.t === 'gun') gun = e.id === me ? e : null; if (gun && e.t === 'hit' && B.CARDS[e.by]?.gun && e.to !== me && (e.dmg || e.n || 0) > 0 && (!him || e.to === (c ? 'me' : 'him')) && (!full || gun.full)) return true } } catch { /* not to be told */ } return false }
  if (kinds.has('fire') && hurts(['fire'])) kinds.add('fire!')
  if (own.him && sides(B.CARDS, own).some((keys) => hurts(keys, true, true))) kinds.add('full!')
  if (own.him && own.ships.filter((p) => p.bay == null && p.on === 'him' && (B.CARDS[p.card].hits || 0) > 0).length >= 2) for (const id of ['again', 'again2']) if (kinds.has(`card:${id}`)) kinds.add('again!')
  return [...kinds]
}
/** Orders left at the end of a turn and what they could have gone to: { n: as many as had a card or Fire to be spent on, left: all that are left, for: ['card:<id>', 'fire', 'wheel'...], hand: cards in the hand, free: bays that could take one }. A swing for its own sake is not counted in n. */
const spare = (B, own) => { if (own.orders <= 0) return { n: 0, left: 0 }; const things = new Set(), kinds = new Set(), id = new Map(own.hand.map((q) => [q.uid, q.id])); for (const { key, kind } of B.R.legal(own)) { const [w, a] = key.split(':'); if (kind === 'card' || kind === 'fire' || kind === 'load' || kind === 'twice') things.add(w === 'load' ? key : a ?? w); if (w === 'card') kinds.add(`card:${id.get(a)}`); else if (w !== 'send' && w !== 'end') kinds.add(w) } return { n: Math.min(own.orders, things.size), left: own.orders, for: [...kinds], hand: own.hand.length, free: own.bays.filter((q, b) => !q && !own.shut[b]).length } }
/** Where the other great ship lies as a chair sees it: [ahead, to starboard, its face against ours]. */
const lie = (own) => { const h = own.him, [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][own.face], x = h.x - own.x, y = h.y - own.y; return [x * dx + y * dy, y * dx - x * dy, (h.face - own.face + 4) % 4] }

/** One fight to its end. she, he: state -> keys. book: false plays it without the ledger. Gives { state, turns, before, left, how, keys, rows, told }. */
export function fight(B, s, she, he = his(B), { book = true, where = {}, choices = false, tell = null } = {}) {
  const { R } = B, L = book ? ledger(B, s, where) : null, before = s.lights, hers0 = s.him?.lights, keys = []; let turns = 0
  while (!s.over && turns < LONG) {
    L?.begins(s); turns++
    if (s.waits) {
      const k = he(s), all = `his:${k.join(';')}`
      if (L) { let c = R.turned(s); if (choices) L.could(1, could(B, c, s, 1)); for (const key of k) { let n; try { n = R.step(c, key).state } catch { continue } L.key(1, c, key, n); c = n } }
      s = R.step(s, all).state; keys.push(all)
    }
    if (L && choices) L.could(0, could(B, s, s, 0))
    const at = L && s.him ? [lie(s), lie(R.turned(s))] : null
    for (const key of [...she(s), 'end']) {
      if (key === 'end') { const over = L ? [spare(B, s), s.him ? spare(B, { ...R.turned(s), waits: 0 }) : { n: 0, left: 0 }] : null, open = over?.map((q) => q.n), { state, events } = R.step(s, 'end'); if (L) { const row = L.end(s, state, events, open); row.spare = over[0]; if (row.him) row.him.spare = over[1]; if (at) { row.lie = at[0]; row.him.lie = at[1] } tell?.(s, state, events, row, L) } s = state }
      else { const n = R.step(s, key).state; L?.key(0, s, key, n); s = n }
      keys.push(key); if (s.over) break
    }
  }
  return { state: s, turns, before, left: s.over === 'lost' ? 0 : Math.max(0, s.lights), how: s.over ?? 'stalled', ...(s.him && { his: [hers0, Math.max(0, s.him.lights)] }), keys, ...(L && { rows: L.rows, told: L.told() }) }
}

/** What lay there at a stop and what was taken, in the words of the run: { act, at, kind, open: {...}, took: {...} }. */
function choice(W, s, keys) {
  const { kind, signal } = W.stopAt(s), h = s.here ?? {}, v = W.see(s), did = keys.filter((k) => k !== 'sail'), q = { act: s.act + 1, at: s.at, kind, hull: s.hull, steel: s.steel, deck: s.deck.length, parts: s.parts.length, did }
  if (h.offer?.length) q.offer = h.offer; if (h.one) q.one = h.one; if (kind === 'signal') { q.signal = signal; q.open = v.choices.filter((c) => c.can).map((c) => c.id) } if (kind === 'wreck') q.finds = h.finds.slice(0, h.shown); if (kind === 'yard') { q.stock = h.stock; q.prices = { plates: h.plates, strike: h.strike, rebuild: h.rebuild }; q.wrecked = s.wrecked.length } if (kind === 'quiet') q.refits = v.refits.length
  q.keys = W.legal(s).map((k) => k.key.split(':').slice(0, 1)[0]).filter((k, i, l) => l.indexOf(k) === i)
  const next = did.find((k) => k.startsWith('next:')), lanes = v.course.nexts; if (lanes.length > 1 && s.at < s.chart.rows.length) q.way = { open: lanes.map((l) => s.chart.rows[s.at][l].kind), took: s.chart.rows[s.at][next ? +next.slice(5) : s.ordered]?.kind }
  return q
}
/** A whole run. turned: { stop(W, s, keys) } may give other keys at a stop, { she, he } another mind in the fights. was: the same run as it was played and told by run(); until something is turned round it is gone through by its keys and not thought over again. */
export function run(B, who, seed, { on = 'hard', acts = 3, book = true, turned = {}, was = null, sails: own = null } = {}) {
  const { R } = B, W = B.road(R), sails = own?.(W) ?? B.sailor(W, R, PLAYERS[who].plan), she = turned.she ?? mind(B, who), stops = [], choices = []; let s = W.start(seed, on), turnedAt = null, known = was && !turned.she && !turned.he
  const told = (more) => ({ player: who, seed, ...more, stops, choices, ...(turned.stop && { turnedAt }) })
  while (!s.end && s.act < acts) {
    if (s.place !== 'fight') {
      let keys = known ? [...was.choices[choices.length].did, 'sail'] : sails.keys(s); const other = turned.stop?.(W, s, keys, sails); if (other && other.join() !== keys.join()) { keys = other; known = false; turnedAt ??= choices.length }
      choices.push(choice(W, s, keys)); for (const key of keys) s = W.step(s, key).state; continue
    }
    const { kind } = W.stopAt(s), where = { act: s.act + 1, day: s.at, case: s.fighting, tier: kind }, match = { seed: s.match.seed, id: s.match.id, has: s.match.has }
    const { state, keys, ...f } = known ? replay(B, s.fight, was.stops[stops.length].keys) : fight(B, s.fight, she, turned.he, { book, where, choices: book })
    stops.push({ ...where, match, ...f, keys }); if (!state.over) return told({ end: 'stalled', act: s.act + 1, day: s.at })
    s = W.stands(s, state, true)
  }
  return told({ end: s.end ?? 'won', act: s.act + 1, day: s.at, left: s.hull, deck: s.deck, parts: s.parts, steel: s.steel, ...(sails.whole && { mind: sails.whole(s.deck) }) })
}
/** A fight of a run booked once more out of its keys: whatever the book has learned since is in it, and nobody has to think again. */
export function rebook(B, stop, { tell = null, choices = true } = {}) {
  const l = stop.keys.slice(), she = () => { const out = []; while (l.length) { const k = l.shift(); if (k === 'end') break; out.push(k) } return out }, he = () => l.shift().slice(4).split(';').filter(Boolean), { act, day, case: id, tier } = stop, f = fight(B, begin(B, stop.match), she, he, { where: { act, day, case: id, tier }, choices, tell })
  if (f.left !== stop.left || f.turns !== stop.turns) throw new Error(`${id} went another way than it was told: ${f.turns} turns and ${f.left}, not ${stop.turns} and ${stop.left}`); return { ...stop, rows: f.rows, told: f.told }
}
/** A fight gone through by its keys. */
function replay({ R }, s, keys) { const before = s.lights, hers0 = s.him?.lights; let turns = 0; for (const key of keys) { s = R.step(s, key).state; if (key === 'end') turns++ } return { state: s, turns, before, left: s.over === 'lost' ? 0 : Math.max(0, s.lights), how: s.over ?? 'stalled', ...(s.him && { his: [hers0, Math.max(0, s.him.lights)] }), keys } }

/** The fight of `match` once more. without: { card or part of hers: blank it }, his: the same of his. */
export function begin(B, { seed, id, has }, { without = null, his: theirs = null, on = 'hard' } = {}) {
  const { R } = B, C = R.CAPTAIN_OF[id], blank = (l, x) => (x ? l.map((q) => (q === x ? BLANK : q)) : l), part = (x) => x?.startsWith('part:') && x.slice(5), bare = (l, x) => (part(x) ? l.filter((p) => p !== part(x)) : l), was = C && { deck: C.deck, parts: C.parts }
  if (C && theirs) { C.deck = blank(C.deck, theirs); C.parts = bare(C.parts, theirs) }
  try { return R.start(seed, id, on, { ...has, deck: blank(has.deck, without), taken: blank(has.taken ?? [], without), parts: bare(has.parts, without) }) } finally { if (C && theirs) Object.assign(C, was) }
}
