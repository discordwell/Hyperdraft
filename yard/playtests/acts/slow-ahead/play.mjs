// A fight and a whole run of a build, played by its own players and booked by the ledger. Nothing here chooses: the same start gives the same run with the book and without it (acts.test.mjs).
import { BLANK } from './build.mjs'
import { ledger } from './ledger.mjs'

const LONG = 40 // turns after which a fight has stalled, as in the build's own count
/** The players. strongest: what the build itself measures with. simple: a person on a first evening: the player in a hurry by which the map guesses what a fight costs (one turn ahead, a few plans), and every card that lies there is taken. */
export const PLAYERS = { strongest: { plan: 'best' }, simple: { plan: 'any', how: 'hurry', match: { ships: 3, sets: 1, cards: 2, plans: 3, last: 0, far: 1 } } }
/** The mind in her chair: mind(B, 'strongest')(s) gives the keys of a turn. */
export function mind(B, who) { const { how, match } = PLAYERS[who], looks = B.player('looks', how && B.HURRY); return match ? (s) => (s.him ? B.answer(B.R.veiled(s), undefined, match) : looks(s)) : looks }
/** The captain's: his keys, in his own chair. */
export const his = (B) => (s) => B.R.minds.captain(B.R.veiled(B.R.turned(s)), s.captain.temper)

/** What a chair could do as its turn begins, in kinds: `card:<id>`, `fire`, `wheel`, `tugs`, `ring`, `send:<id>`, `home:<id>`; and with a reason to it: `fire!` (as she lies, a gun of hers would hurt somebody this turn), `last:<id>` (it has fuel for this turn only and can come home), `empty:<id>` (nothing left to drop, and it can come home).
 *  own: the state from that chair. whole: the state as it is, and c the chair, for what a Fire would do. */
function could(B, own, whole, c) {
  const kinds = new Set(), cards = new Map(own.hand.map((q) => [q.uid, q.id])), ships = new Map(own.ships.map((p) => [`s${p.id}`, p]))
  for (const { key } of B.R.legal(own)) { const [w, a, b] = key.split(':'); if (w === 'card') kinds.add(`card:${cards.get(a)}`); else if (w === 'send') { const p = ships.get(a); kinds.add(`send:${p.card}`); if (b[0] === 'b') { kinds.add(`home:${p.card}`); if (p.fuel !== null && p.fuel <= 1) kinds.add(`last:${p.card}`); if (B.CARDS[p.card].loads && !p.load) kinds.add(`empty:${p.card}`) } } else if (w !== 'end') kinds.add(w) }
  if (kinds.has('fire')) try { const { events } = B.R.step(B.R.step(whole, c ? 'his:fire' : 'fire').state, 'end'), me = c ? 'him' : 'me'; let gun = false; for (const e of events) { if (e.t === 'gun') gun = e.id === me; if (gun && e.t === 'hit' && B.CARDS[e.by]?.gun && e.to !== me && (e.dmg || e.n || 0) > 0) { kinds.add('fire!'); break } } } catch { /* not to be told */ }
  return [...kinds]
}
/** Orders left at the end with a card or Fire to spend them on: a swing for its own sake is not counted as something missed. */
const unspent = (B, own) => { if (own.orders <= 0) return 0; const things = new Set(); for (const { key, kind } of B.R.legal(own)) if (kind === 'card' || kind === 'fire') things.add(key.split(':')[1] ?? key); return Math.min(own.orders, things.size) }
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
      if (key === 'end') { const open = L ? [unspent(B, s), s.him ? unspent(B, { ...R.turned(s), waits: 0 }) : 0] : null, { state, events } = R.step(s, 'end'); if (L) { const row = L.end(s, state, events, open); if (at) { row.lie = at[0]; row.him.lie = at[1] } tell?.(s, state, events, row) } s = state }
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
/** A whole run. turned: { stop(W, s, keys) } may give other keys at a stop, { she } another mind in the fights. */
export function run(B, who, seed, { on = 'hard', acts = 3, book = true, turned = {} } = {}) {
  const { R } = B, W = B.road(R), sails = B.sailor(W, R, PLAYERS[who].plan), she = turned.she ?? mind(B, who), stops = [], choices = []; let s = W.start(seed, on)
  while (!s.end && s.act < acts) {
    if (s.place !== 'fight') { let keys = sails.keys(s); if (turned.stop) keys = turned.stop(W, s, keys, sails) || keys; choices.push(choice(W, s, keys)); for (const key of keys) s = W.step(s, key).state; continue }
    const { kind } = W.stopAt(s), where = { act: s.act + 1, day: s.at, case: s.fighting, tier: kind }, match = { seed: s.match.seed, id: s.match.id, has: s.match.has }, { state, keys, ...f } = fight(B, s.fight, she, undefined, { book, where, choices: book })
    stops.push({ ...where, match, ...f, keys }); if (!state.over) return { player: who, seed, end: 'stalled', act: s.act + 1, stops, choices }
    s = W.stands(s, state, true)
  }
  return { player: who, seed, end: s.end ?? 'won', act: s.act + 1, day: s.at, left: s.hull, deck: s.deck, parts: s.parts, stops, choices }
}

/** The fight of `match` once more. without: { card or part of hers: blank it }, his: the same of his. */
export function begin(B, { seed, id, has }, { without = null, his: theirs = null, on = 'hard' } = {}) {
  const { R } = B, C = R.CAPTAIN_OF[id], blank = (l, x) => (x ? l.map((q) => (q === x ? BLANK : q)) : l), part = (x) => x?.startsWith('part:') && x.slice(5), bare = (l, x) => (part(x) ? l.filter((p) => p !== part(x)) : l), was = C && { deck: C.deck, parts: C.parts }
  if (C && theirs) { C.deck = blank(C.deck, theirs); C.parts = bare(C.parts, theirs) }
  try { return R.start(seed, id, on, { ...has, deck: blank(has.deck, without), taken: blank(has.taken ?? [], without), parts: bare(has.parts, without) }) } finally { if (C && theirs) Object.assign(C, was) }
}
