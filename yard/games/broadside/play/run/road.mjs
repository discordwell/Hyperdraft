// The rules of a run round the fights of a toy that brings ROAD (README.md): three acts, each a chart with its late wheel, its stops and its end. Plain functions on plain JSON, no page in it.
//   const R = road(toy); let s = R.start(seed, 'hard'); while (!R.over(s)) s = R.step(s, one of R.legal(s).key).state
// At a stop he points at what he wants, and that costs nothing: `want` holds it, `then` is what she would be with it, and only `sail` does it. So a stop's choice can be taken back until she sails, and nothing is spent by a click.
// Two kinds of fight: a short one against small foes, and a match against a captain (../../duel.md), who is known by name, ship and deck before he is chosen. While she fights, the keys are the toy's own. Every number stands in table.mjs.
import { apart, chart as deal, on, ways } from './chart.mjs'
import { dice } from './dice.mjs'
import { ACTS, CAPTAIN, END, FIGHT, HULL, JAM, KINDS, LEANS, LUCK, PLACES, QUIET, REFUSED, REGULAR, SIGNALS, START, TAKEN, TURNED, WRECK, YARD } from './table.mjs'

/** A saved run is opened again only by rules that write the same kind of state. */
export const VERSION = 10
/** Where nothing of a rarity is left, what comes instead: also what the wiki counts by. */
export const NEAREST = { plain: ['plain', 'seldom', 'old'], seldom: ['seldom', 'plain', 'old'], old: ['old', 'seldom', 'plain'] }, JAMMED = 'jammed'
const without = (list, one) => { const i = list.indexOf(one); return i < 0 ? list : [...list.slice(0, i), ...list.slice(i + 1)] }
const count = (list, one) => list.filter((q) => q === one).length

export function road(toy) {
  const T = toy.ROAD, from = (id) => T.from?.[id] ?? 1 /* the act it can first be met in */, REFITTED = T.refitted ?? T.drilled, isCard = (id) => !!toy.NAMES[id] && !T.parts[id], refitted = (id) => REFITTED[id] ?? id, plain = (id) => Object.keys(REFITTED).find((q) => REFITTED[q] === id) ?? id
  const FIRST = toy.VOYAGE?.deck ?? Object.values(toy.DECKS)[0], firstOf = (s) => T.starters?.[s.ship]?.deck ?? FIRST // the deck she sets out with, or the ship of a captain in which one has set out (`ship`)
  const COMMON = { ...Object.fromEntries((T.ways ?? []).filter((id) => !isCard(id)).map((id) => [id, 'small'])), ...T.parts }, OWN = Object.fromEntries(Object.entries(T.starters ?? {}).flatMap(([ship, { own = {} }]) => Object.entries(own).map(([id, size]) => [id, { ship, size }]))) /* parts that only one ship can have */, PARTS = { ...COMMON, ...Object.fromEntries(Object.entries(OWN).map(([id, { size }]) => [id, size])) }, lineup = (id) => [...T.lineups, ...toy.LINEUPS].find((l) => l.id === id)
  /** The fights of an act: { first: [id], kinds: [[id], [id], [id]], captains: [id], end: [id] }. */
  const act = (n) => T.acts[Math.min(n, T.acts.length - 1)]
  /** Who waits in a match: { name, about, hull, deck, parts, temper, ... }. */
  /** left: what she left lying in the run, for the last captain carries it; lost: the ship of the last run that was lost, { deck, parts }, for that is his (letter 46 of the lead, 24 December 2026). */
  const captain = (id, left, lost) => { const { name, about = '', captain } = lineup(id); return { ...(toy.captainOf?.(id, left, lost) ?? captain), name, about } }

  // ------------------------------------------------ what is dealt
  /** How likely a card or a part is for her, against the others there: more, when she has taken some that go with it. */
  function leans(s) {
    let mine = s.deck.map(plain); for (const id of firstOf(s)) mine = without(mine, id); mine = [...mine, ...s.parts]
    const hers = (T.families ?? []).filter((f) => mine.filter((id) => f.includes(id)).length >= LEANS.from); return (id) => (hers.some((f) => f.includes(plain(id))) ? LEANS.times : 1)
  }
  /** So many of them, each once, by how likely each is. */
  const some = (die, all, n, likely) => all.map((id) => [die() ** (1 / likely(id)), id]).sort((a, b) => b[0] - a[0]).slice(0, n).map((q) => q[1])
  /** One card of these kinds, by these odds. `luck`: an old one comes likelier with each that was not. What was left lying lately comes only where there is nothing else, and another rarity than the odds name only where there is none of those at all. */
  function draw(s, die, kinds, odds, { luck, had = [], refits = 0, ship = false, is = null } = {}) {
    const rarity = die.odds(luck ? { ...odds, old: odds.old + s.luck, plain: Math.max(0, odds.plain - s.luck) } : odds), late = s.refused.flat(); if (luck) s.luck = rarity === 'old' ? LUCK.start : s.luck + LUCK.adds
    const named = NEAREST[rarity].filter((r) => odds[r]), others = NEAREST[rarity].filter((r) => !odds[r])
    for (const [rs, but] of [[named, late], [named, []], [others, late], [others, []]]) for (const r of rs) {
      const all = Object.keys(T.cards).filter((id) => (!is || id === is) && (!ship || isShip(id)) && kinds.includes(T.cards[id][0]) && from(id) <= s.act + 1 && T.cards[id][1] === r && !had.map(plain).includes(id) && !but.includes(id)); if (!all.length) continue
      const [id] = some(die, all, 1, leans(s)); return die() < refits ? refitted(id) : id
    }
    return null
  }
  const every = [...Array(KINDS).keys()], cards = (deals) => deals.reduce((had, one) => { const id = one(had); return id ? [...had, id] : had }, [])
  /** One card of each kind: what stands ready on her deck, and what lies in the wreck of an end. */
  const each = (s, die, { odds, refitted: refits }) => cards(every.map((k) => (had) => draw(s, die, [k], odds, { had, refits })))
  /** What the foe carried. */
  const carried = (s, die, kind) => cards(Array.from({ length: FIGHT.offer.cards }, (_, i) => (had) => draw(s, die, [kind], i ? FIGHT.offer.odds : { plain: 0, ...FIGHT.offer.first }, { luck: true, had, refits: FIGHT.offer.refitted[s.act] }) ?? draw(s, die, every, FIGHT.offer.odds, { had })))
  /** What a captain leaves: `offer`, one card of these or none, and `one`: of these `parts` one, his own first, or his crew, or neither. took: the hull the match has cost her. rarest: the rarest cards of his deck come first. */
  function leaves(s, die, id, { cards: n, odds, crew = 0, parts: holds, rarest }, took) {
    const his = captain(id).deck.filter(isCard), of = { ...T.cards, ...T.theirs } /* what is offered nowhere else, and a captain who has one leaves it */, rare = (c) => of[c][1], order = Object.keys(NEAREST), lean = leans(s), all = [...new Set(his.map(plain))].filter((c) => of[c] && from(c) <= s.act + 1), kinds = [...new Set(all.map((c) => of[c][0]))]
    const first = (rarest ? some(die, all, all.length, lean).sort((a, b) => order.indexOf(rare(b)) - order.indexOf(rare(a))).slice(0, n) : some(die, all, n, (c) => odds[rare(c)] * lean(c))).map((c) => (rare(c) === 'plain' || his.includes(refitted(c)) ? refitted(c) : c))
    const offer = cards([...first.map((c) => () => c), ...Array.from({ length: n - first.length }, () => (had) => draw(s, die, kinds, odds, { had, refits: 1 }) ?? draw(s, die, every, odds, { had, refits: 1 }))]), own = [partOf(s, id), ...(holds > 1 ? Object.keys(OWN).filter((p) => OWN[p].ship === s.ship && !s.parts.includes(p)) : []) /* whoever holds the end of an act holds out what this ship alone can have, until she has it */].filter(Boolean)
    const one = { parts: [...own, ...(holds > 1 ? lacks(s, die, own) : [])].slice(0, holds), crew: Math.min(s.of - s.hull, Math.ceil(took * (s.hard === 'hard' ? crew : crew && REGULAR.crew))) }
    return { offer, ...(one.parts.length || one.crew ? { one } : {}) }
  }
  /** The part he can leave, and the one that stands beside him on the map: the first of his that she has not. */
  const partOf = (s, id) => captain(id).parts.find((p) => PARTS[p] && !s.parts.includes(p)) ?? null
  /** The parts she has not, in an order by lot: none that is for a later act. */
  const lacks = (s, die, had) => some(die, Object.keys(PARTS).filter((id) => (!OWN[id] || OWN[id].ship === s.ship) && !s.parts.includes(id) && from(id) <= s.act + 1 && !had.includes(id)), Infinity, leans(s))
  /** The parts that can still come. One that a captain ahead of her has, or a wreck, comes only when nothing else is left. */
  function parts(s, die, had = []) {
    const ahead = s.chart.rows.slice(s.at).flat().flatMap((q) => (q.kind === 'captain' ? captain(q.id).parts : q.part ?? [])), all = lacks(s, die, had)
    return [...all.filter((id) => !ahead.includes(id)), ...all.filter((id) => ahead.includes(id))]
  }

  /** The chart of an act with this toy's fights and captains on it. It is dealt once, when she comes to it. Nobody waits twice on one way or abreast: where the captains of the act are too few for that, those come too whom she has not met in the act before, in the form they have by then (`again` of the toy). On Hard a captain or a short fight comes in the form it has there (`harder`). */
  function charted(s) {
    const before = (id) => [T.harder, T.again].reduce((q, forms) => Object.entries(forms ?? {}).find(([, later]) => later === q)?.[0] ?? q, id), met = s.log.map((q) => before(q.id)), F = act(s.act), there = (id) => formed(s, id), now = (id) => there(F.captains.includes(id) ? id : T.again?.[id] ?? id), mine = F.captains.filter((id) => !met.includes(id)), late = Array.from({ length: s.act }, (_, i) => act(s.act - 1 - i).captains).flat().filter((id) => !met.includes(id) && !mine.includes(id))
    let captains = null; const lots = dice(s.seed, 'captains', s.act), c = deal(s.seed, s.act, (c) => { for (let n = 0; n <= late.length && !captains; n++) captains = apart(c, 'captain', [...mine, ...late.slice(0, n)], lots); return !!captains })
    const die = dice(s.seed, 'toy', s.act), bags = {}, opens = T.opens ?? {}, rows = []
    /** One after another in an order by lot; when all have been, again. */
    const next = (name, list, ok) => { if (!bags[name]?.length) bags[name] = die.shuffle(list); const i = bags[name].findLastIndex(ok); return i >= 0 ? bags[name].splice(i, 1)[0] : list.find(ok) ?? bags[name].pop() }
    // What a fight begins with, where the toy says it (`opens`): never the same at two stops running, as long as there is another. (The lead, 2026-12-23: "no two stops running with the same first blow".)
    const unlike = (r, l) => { const near = [...(rows[r - 1] ?? []).filter((_, k) => on(c, r - 1, k).includes(l)).map((q) => q.id), ...(r === c.rows.length - 1 ? F.end : [])].map((id) => opens[id]).filter(Boolean); return (id) => !near.includes(opens[id]) }
    const signals = spread(c, die, 'signal', Object.keys(SIGNALS).filter((k) => SIGNALS[k].acts.includes(s.act))); captains ??= spread(c, die, 'captain', F.captains); let n = 0, m = 0
    for (const [r, row] of c.rows.entries()) rows.push(row.map(({ kind, trade }, l) => {
      if (kind === 'fight') return { kind, trade, id: r === 0 && s.act === 0 && F.first?.length ? F.first[trade] ?? F.first[0] : there(next(trade, F.kinds[trade], unlike(r, l))) }
      if (kind === 'captain') return { kind, id: now(captains[m++]) }
      return kind === 'signal' ? { kind, signal: signals[n++] } : { kind }
    }))
    return { cross: c.cross, rows, end: drawn(s, s.act) }
  }
  /** Who holds the end of an act in this run, asked at any stop: so the map can show from the first one on how The Other One fights this time. It follows from the seed and stands in no field of its own; in the act she is in it is what her chart says, whatever this build would draw.
   *  Each of them throws for himself and the highest has it: whoever a later build adds changes only the runs he wins. (The bosses, 24 December 2026.) */
  const holds = (s, n = s.act) => (n === s.act && s.chart ? s.chart.end : drawn(s, n))
  const drawn = (s, n) => { const throws = (id) => dice(s.seed, 'end', n, id)(); return formed(s, act(n).end.filter((id) => (s.lost || !T.heirs?.includes(id)) && id !== T.starters?.[s.ship]?.beaten /* nobody meets the captain in whose ship they sail */).reduce((a, b) => (throws(b) > throws(a) ? b : a))) }
  /** Who comes for this one in this run: on Hard the form he has there (`harder` of the toy). */
  const formed = (s, id) => (s.hard === 'hard' && T.harder?.[id]) || id
  /** What lies in a wreck, unless it is there already: { part } or { card }, or { steel } where nothing is left she could use. */
  function sunk(s, die, had = []) {
    const of = (k) => had.map((q) => q[k]).filter(Boolean), part = () => { const [id] = parts(s, die, of('part')); return id && { part: id } }, card = () => { const id = draw(s, die, every, WRECK.card, { had: of('card'), refits: WRECK.refitted }); return id && { card: id } }
    return (die.odds(WRECK.odds) === 'part' ? part() ?? card() : card() ?? part()) ?? { steel: WRECK.steel }
  }
  /** The chart of her act is laid out, and what lies in its wrecks is known from here on. */
  function lays(s) {
    s.chart ??= charted(s); const had = []; s.chart = { ...s.chart, rows: s.chart.rows.map((row, r) => row.map((q, l) => { if (q.kind !== 'wreck' || r + 1 <= s.at || q.part || q.card) return q; const lies = sunk(s, dice(s.seed, 'wreck', s.act, r, l), had), card = lies.part && draw(s, dice(s.seed, 'wreck', s.act, r, l, 'card'), every, WRECK.card, { had: had.map((h) => h.card).filter(Boolean), refits: WRECK.refitted }); had.push(lies); return { ...q, ...lies, ...(card && { instead: card }) } })) }
  }
  /** What lies in this wreck for her as she is. A part she has by now is never offered (the lead, 2026-12-23): a card lies there `instead`, and on a map that was laid out before that day steel. */
  const lies = (s, { part, instead, card = instead, steel }) => (part && !s.parts.includes(part) ? { part } : card ? { card } : { steel: steel ?? WRECK.steel })
  /** Which signal stands where. There are fewer of them than marks, so the same one stands twice, but as seldom as can be on one way or abreast. */
  function spread(c, die, kind, who) {
    const at = c.rows.flatMap((row, r) => row.map((q, l) => (q.kind === kind ? `${r}.${l}` : null)).filter(Boolean)), abreast = c.rows.map((_, r) => at.map((k, i) => (k.startsWith(`${r}.`) ? i : -1)).filter((i) => i >= 0)), together = new Map() // those that lie on one way or abreast, and how often: many ways pass the same ones
    for (const q of [...ways(c)].map((way) => way.map((l, r) => at.indexOf(`${r}.${l}`)).filter((i) => i >= 0)).concat(...Array(9).fill(abreast))) if (q.length > 1) { const k = q.join(); together.set(k, { q, n: (together.get(k)?.n ?? 0) + 1 }) }
    const those = [...together.values()]
    let best = null, least = Infinity
    for (let i = 0; i < 400; i++) {
      const bag = Array.from({ length: Math.ceil(at.length / who.length) }, () => die.shuffle(who)).flat(), all = at.map((_, k) => bag[k]), twice = those.reduce((sum, { q, n }) => sum + n * (q.length - new Set(q.map((k) => all[k])).size), 0)
      if (twice < least) { least = twice; best = all }
    }
    return best
  }

  // ------------------------------------------------ where she is, and what is wanted there
  const rowsOf = (s) => ACTS[s.act].rows
  /** The stop at her place, or at another one of this chart. Before the first row it is `start`, or `gap`: the end of the act before, which lies open. */
  const stopAt = (s, at = s.at, lane = s.way[at - 1]) => (at < 1 ? { kind: s.act ? 'gap' : 'start' } : at > rowsOf(s) ? { kind: 'end', id: s.chart.end } : s.chart.rows[at - 1][lane])
  /** The lanes she can still be sent to: `next` is where she is under way to, `after` the stop after that. */
  const nexts = (s) => (s.at >= rowsOf(s) ? [] : s.at ? on(s.chart, s.at - 1, s.way.at(-1)) : s.chart.rows[0].map((_, l) => l))
  const afters = (s, next) => (next === null || s.at + 1 >= rowsOf(s) ? [] : on(s.chart, s.at, next))
  /** What is ordered with what he points at. `back`: she is wrenched off the way she was under way by. */
  function course(s) {
    const next = s.want.next ?? s.ordered, to = afters(s, next), after = to.includes(s.want.after) ? s.want.after : to.length === 1 ? to[0] : null
    return { next, nexts: nexts(s), after, afters: to, back: s.ordered !== null && next !== s.ordered, set: (next !== null || !nexts(s).length) && (after !== null || !to.length) }
  }
  /** A card for the deck. It is in the first hand of the next fight. */
  const gets = (s, id) => { s.deck = [...s.deck, id]; s.taken = [...s.taken, id] }
  const mend = (s, n, roof = s.of) => { s.hull = Math.min(Math.max(s.hull, roof), s.hull + n) }
  /** The share of what she lacks that can be mended at a stop of this row: all of it, and on Hard in the last row what the act says (`mends`). */
  const mends = (s, at = s.at) => (s.hard === 'hard' && at === rowsOf(s) ? ACTS[s.act].mends ?? 1 : 1)
  /** The hull she can leave the stop with at most, as she comes there. */
  const roofOf = (s) => s.hull + Math.ceil((s.of - s.hull) * mends(s))
  const jams = (s, n) => { s.deck = [...s.deck, ...Array(n).fill(JAMMED)] }
  /** The part of a captain's that he points at, or null. */
  const held = ({ here, want }) => here?.one?.parts[want.one?.slice(5)] ?? null
  /** The parts that come to her here, in order, and where they hang then: `places`, a bay for each, `sits`, and what comes `off`. A bay works on whatever hangs there, so it is no choice while one is free: a part goes where its own work is (`ROAD.seats`) or to the first free bay, and he can hang it elsewhere (`want.places`, by part). With all six full he has to say for which one it comes: `open`, the part that has no place yet, or null. */
  function seats(s) {
    const { part, finds = [], shown } = s.here ?? {}, w = s.want, sits = [...s.sits], off = []
    const come = [...(held(s) ? [held(s)] : []), ...(w.pick && SIGNALS[s.here.signal].choices[w.pick][2].part ? [part] : []), ...finds.slice(0, shown).flatMap((f, i) => (f.part && w.keep?.[i] ? [f.part] : [])), ...(w.buys ?? []).filter((id) => PARTS[id])], places = come.map((id) => w.places?.[id] ?? null)
    const free = (b) => !s.sits[b] && !places.includes(b); for (const [i, id] of come.entries()) places[i] ??= [T.seats?.[id], ...s.sits.keys()].find((b) => b !== undefined && free(b)) ?? null
    for (const [i, b] of places.entries()) if (b !== null) { if (sits[b]) off.push(sits[b]); sits[b] = come[i] }
    return { come, places, sits, off, open: come[places.indexOf(null)] ?? null }
  }
  const refit = (s, id) => { s.deck = [...without(s.deck, id), refitted(id)]; if (s.taken.includes(id)) s.taken = [...without(s.taken, id), refitted(id)] }
  const strike = (s, id) => { s.deck = without(s.deck, id); if (count(s.taken, id) > count(s.deck, id)) s.taken = without(s.taken, id) }
  /** Whether a card is a ship that goes out and stays: `ROAD.ships`. */
  const isShip = (id) => plain(id) in (T.ships ?? {})
  const refits = (s) => [...new Set(s.deck)].filter((id) => REFITTED[id])
  /** Of what lies there after a fight: a card, or none, and of a captain his part (seats) or his crew, or neither. */
  const takes = (s, { offer = [], one }, { card, one: which }) => { if (offer[card]) gets(s, offer[card]); if (one && which === 'crew') mend(s, one.crew) }
  /** What lay here for nothing and stays behind: cards and parts. The run keeps all of it (`left`), for the last captain has what she refused. Of the parts a captain holds out only what is off his own ship: with those that were drawn The Other One would have four more in every run. */
  const left = ({ here: { offer = [], one, finds = [], shown }, want: w, log }) => [...offer.filter((_, i) => i !== w.card), ...(one?.parts ?? []).filter((id, i) => w.one !== `part:${i}` && captain(log.at(-1).id).parts.includes(id)), ...finds.slice(0, shown).flatMap((f, i) => (f.steel || w.keep?.[i] ? [] : [f.card ?? f.part]))]
  /** She sets out in the ship of a captain one has beaten: its first deck, and whoever holds the end of this act is not that captain. */
  function becomes(s, id) { s.ship = id; s.deck = [...firstOf(s)]; s.chart = { ...s.chart, end: drawn(s, s.act) } }
  /** What he has pointed at, done. Where it would take more than she has, it is not legal. */
  const DOES = {
    start(s, here, want) { if (want.ship) becomes(s, want.ship); takes(s, here, want) }, gap: takes, fight: takes, captain: takes,
    signal(s, { signal, card }, want) {
      if (!want.pick) return
      const [, costs, gives] = SIGNALS[signal].choices[want.pick]
      s.hull -= costs.hull ?? 0; s.steel -= costs.steel ?? 0; jams(s, costs.jammed ?? 0); if (costs.next) s.next = [...s.next, costs.next]
      mend(s, gives.hull ?? 0); s.steel += gives.steel ?? 0; if (gives.card) gets(s, card); if (gives.refit && want.refit) refit(s, want.refit); if (gives.strike && want.strike) strike(s, want.strike)
    },
    wreck(s, { finds, shown }, { keep = {} }) { for (const [i, f] of finds.slice(0, shown).entries()) if (f.steel) s.steel += f.steel; else if (keep[i]) { s.hull -= f.hull ?? 0; if (f.card) gets(s, f.card) } },
    quiet(s, here, { does = [] }) { const roof = roofOf(s); for (const d of does) { const [what, id] = d.split(':'); if (what === 'mend') mend(s, QUIET.mend.hull, roof); else if (what === 'strip') { mend(s, QUIET.strip.hull, roof); strike(s, id) } else if (what === 'clear') strike(s, JAMMED); else refit(s, id) } },
    yard(s, { stock, goods = [], rebuild, plates, strike: price }, { buys = [], builds = [], plates: wanted = 0, strike: out }) {
      const n = Math.min(wanted, welds(s)); s.steel -= n * plates; mend(s, n * YARD.plates.hull, roofOf(s))
      for (const id of buys) { s.steel -= [...stock, ...goods].find((q) => q.id === id).price; if (!PARTS[id]) gets(s, id) }
      for (const i of [...builds].sort((a, b) => b - a)) { s.steel -= rebuild; gets(s, s.wrecked[i]); s.wrecked = s.wrecked.filter((_, k) => k !== i) }
      if (out) { s.steel -= price; strike(s, out); s.struck++ }
    },
  }
  /** So many plates she can have welded here. */
  const welds = (s) => Math.ceil((roofOf(s) - s.hull) / YARD.plates.hull)
  const does = (s) => { const t = { ...s }, { sits } = seats(s); DOES[stopAt(s).kind](t, s.here, s.want); t.sits = sits; t.parts = sits.filter(Boolean); return t }
  /** What she is once she has sailed from here. */
  const then = (s) => { const t = does(s); if (course(s).back) t.hull -= TURNED.hull; return t }
  const paid = (t) => t.steel >= 0 && t.hull > 0
  /** The choices of a signal: null where there is nothing to be had by it here, or where the harder start it costs is owed already; else whether she can pay. */
  function choices(s) {
    const { signal, card, part } = s.here
    return Object.entries(SIGNALS[signal].choices).map(([id, [text, costs, gives]]) => ((costs.next && (!T.next.includes(costs.next) || s.next.includes(costs.next))) || (gives.part && !part) || (gives.card && !card) || (gives.refit && !refits(s).length) ? null : { id, text, costs, gives, can: (costs.hull ?? 0) < s.hull && (costs.steel ?? 0) <= s.steel })).filter(Boolean)
  }
  const watches = (does) => does.reduce((n, d) => n + QUIET[d.split(':')[0]].watches, 0)
  /** What is still to be said here before she can sail, or null. */
  function asks(s) {
    const { kind } = stopAt(s), w = s.want, h = s.here
    if (h.offer?.length && w.card === undefined) return 'card'
    if (h.one && w.one === undefined) return 'one'
    if (kind === 'signal') { if (!w.pick) return 'pick'; const [, , gives] = SIGNALS[h.signal].choices[w.pick]; if (gives.refit && !w.refit) return 'refit'; if (gives.strike && !w.strike) return 'strike' }
    if (seats(s).open) return 'place'
    return course(s).set ? null : 'course'
  }

  /** What he can point at here: a key, and what is wanted with it. */
  function wants(s) {
    const { kind } = stopAt(s), h = s.here, w = s.want, out = [], add = (key, more) => out.push({ key, want: { ...w, ...more } }), { nexts, next, afters } = course(s), turned = (list, one) => (list.includes(one) ? without(list, one) : [...list, one])
    if (kind === 'start') for (const id of s.ships ?? []) for (const ship of [id, ...(id === s.ships[0] ? [undefined] : [])]) add(`ship:${ship ?? 'hers'}`, { ship })
    if (h.offer?.length) { for (const i of h.offer.keys()) add(`card:${i}`, { card: i }); add('card:none', { card: null }) }
    if (h.one) for (const key of [...h.one.parts.map((_, i) => `part:${i}`), ...(h.one.crew > 0 ? ['crew'] : []), 'none']) add(key, { one: key })
    if (kind === 'signal') {
      for (const a of choices(s)) if (a.can) add(`pick:${a.id}`, { pick: a.id, refit: undefined, strike: undefined })
      const gives = w.pick ? SIGNALS[h.signal].choices[w.pick][2] : {}; if (gives.refit) for (const id of refits(s)) add(`refit:${id}`, { refit: id }); if (gives.strike) for (const id of new Set(s.deck)) add(`strike:${id}`, { strike: id })
    }
    if (kind === 'wreck') {
      for (let i = 0; i < h.shown; i++) if (!h.finds[i].steel) for (const yes of [true, false]) add(`${yes ? 'keep' : 'leave'}:${i}`, { keep: { ...w.keep, [i]: yes } })
      if (h.shown < WRECK.looks.length && then(s).hull > WRECK.looks[h.shown]) add('further', { further: !w.further })
    }
    if (kind === 'quiet') {
      const done = w.does ?? [], t = does(s) /* what is wrenched off her when she turns comes after the watches, and none of them can mend it */, left = QUIET.watches - watches(done), more = (d) => add(d, { does: [...done, d] })
      if (left >= QUIET.mend.watches && t.hull < roofOf(s) && count(done, 'mend') < QUIET.mend.times) more('mend')
      if (left >= QUIET.strip.watches) for (const id of new Set(t.deck.filter(isShip))) more(`strip:${id}`)
      if (left >= QUIET.clear.watches && t.deck.includes(JAMMED)) more('clear')
      if (left >= QUIET.refit.watches) for (const id of refits(t)) more(`refit:${id}`)
      for (const i of done.keys()) add(`not:${i}`, { does: done.filter((_, k) => k !== i) })
    }
    if (kind === 'yard') {
      for (const { id } of [...h.stock, ...(h.goods ?? [])]) add(`buy:${id}`, { buys: turned(w.buys ?? [], id) })
      const n = w.plates ?? 0, most = welds(s); if (n < most) add('plates:more', { plates: n + 1 }); if (n) add('plates:less', { plates: n - 1 }); for (let k = 0; k <= most; k++) if (k !== n) add(`plates:${k}`, { plates: k }) // so many in one go
      for (const i of s.wrecked.keys()) add(`build:${i}`, { builds: turned(w.builds ?? [], i) })
      for (const id of new Set(s.deck)) add(`strike:${id}`, { strike: w.strike === id ? undefined : id })
    }
    const { come, places, open } = seats(s), hung = open ?? come.at(-1) /* the one that is hung elsewhere now: whoever hung there goes to a free bay, and once more on the same bay takes it back */; if (hung) for (const b of s.sits.keys()) add(`place:${b}`, { places: { ...Object.fromEntries(come.map((id, i) => [id, places[i]]).filter(([, at]) => at !== null && at !== b)), ...(places[come.indexOf(hung)] === b ? {} : { [hung]: b }) } })
    if (nexts.length > 1 || (s.ordered === null && nexts.length)) for (const l of nexts) if (l !== next) add(`next:${l}`, { next: l, after: undefined })
    for (const l of afters) add(`after:${l}`, { after: l })
    return out.filter(({ want }) => paid(then({ ...s, want })))
  }

  // ------------------------------------------------ she comes to a stop
  const seedOf = (s) => s.seed * 31 + s.act * 1009 + s.at * 7 + (s.way.at(-1) ?? 0)
  const lots = (s, name) => dice(s.seed, name, s.act, s.at, s.way.at(-1))
  function comes(s) {
    const stop = stopAt(s), die = lots(s, 'stop'); s.want = {}; s.here = null; s.place = 'stop'
    if (stop.id) return fights(s, stop.id)
    if (stop.kind === 'quiet') s.here = {}
    if (stop.kind === 'signal') { const gives = Object.values(SIGNALS[stop.signal].choices).map((c) => c[2]), kind = gives.find((g) => g.card)?.card; s.here = { signal: stop.signal, card: kind ? draw(s, die, [kind[0]], { [kind[1]]: 1 }, { is: kind[2]?.is, ship: kind[2]?.ship, refits: kind[2]?.refitted }) : null, part: gives.some((g) => g.part) ? parts(s, die)[0] ?? null : null } }
    if (stop.kind === 'wreck') {
      const [price] = WRECK.looks, first = lies(s, stop), finds = [first.steel ? first : { ...first, hull: price }]
      while (finds.length < WRECK.looks.length) finds.push(sunk(s, die, finds))
      s.here = { finds, shown: 1 }
    }
    if (stop.kind === 'yard') s.here = sells(s, parts(s, die).slice(0, YARD.parts), each(s, die, YARD.cards))
  }
  /** What a foundry has for her, and what it asks: `stock` the parts, `goods` the cards. */
  function sells(s, stock, goods) {
    const more = s.parts.some((p) => T.dearer?.includes(p)) ? YARD.dearer : 0
    return { stock: stock.map((id) => ({ id, price: YARD.price[PARTS[id]] + more })), goods: goods.map((id) => ({ id, price: YARD.cards.price[T.cards[plain(id)][1]] + more })), rebuild: YARD.rebuild + more, plates: YARD.plates.price + more, strike: YARD.strike + YARD.more * s.struck + more }
  }
  function fights(s, id) {
    const seed = seedOf(s), has = { deck: s.deck, parts: s.parts, sits: s.sits, lights: s.hull, of: s.of, act: s.act, at: s.at, taken: s.taken, next: s.next, left: s.left, ...(s.ship && { ship: s.ship }), ...(s.lost && { lost: s.lost }) }, f = toy.start(seed, id, s.hard, has); s.match = { seed, id, hard: s.hard, has, keys: [] }
    s.taken = []; s.next = []; s.place = 'fight'; s.fighting = id; s.fight = f; if (toy.over(f)) fought(s) // a harder start can be the end of her
  }
  /** The fight is over: what is left of her, what is cut out of the wrecks, and what lies there to choose from. Where he or she has got away (`away`) there is steel and nothing to choose. his: what is left of him: more than none after a match that was won, and he has given up. */
  function fought(s) {
    const { hurt, ...match } = s.match ?? {}
    const v = toy.see(s.fight), left = v.me.hull, how = toy.over(s.fight), won = how === 'won', id = s.fighting, { kind, trade } = stopAt(s), pays = { fight: FIGHT, captain: CAPTAIN, end: END }[kind], before = s.hull
    s.log = [...s.log, { act: s.act, at: s.at, id, kind, before, left: how === 'lost' ? 0 : left, match: s.match && match, ...(hurt ? { hurt } : {}), ...(how === 'away' ? { away: 1 } : won && v.him?.hull <= 0 ? { broke: 1 } : {}) }]; s.want = {}; s.here = null; s.fight = null; s.match = null
    for (const ship of v.lost ?? []) { s.deck = without(s.deck, ship); s.wrecked = [...s.wrecked, ship] }
    if (how === 'lost') { s.hull = 0; s.place = 'end'; s.end = 'lost'; return }
    const jammed = left <= s.of * JAM.at && before > s.of * JAM.at ? JAM.brings : 0, prizes = won ? (v.prizes ?? []).slice(0, TAKEN.ships) : [], steel = pays.steel + TAKEN.steel * prizes.length, brings = { left, steel, jammed, lost: v.lost ?? [], ...(prizes.length ? { prizes } : {}), ...(won ? {} : { away: 1 }), ...(v.him ? { his: [v.him.hull, v.him.hullMax] } : {}) }, die = lots(s, 'won')
    s.hull = left; s.steel += steel; jams(s, jammed)
    if (kind === 'end') {
      if (s.act === ACTS.length - 1) { s.place = 'end'; s.end = 'won'; return }
      s.act++; s.at = 0; s.way = []; s.ordered = null; mend(s, Math.ceil((s.of - s.hull) * (s.hard === 'hard' ? END.mends : REGULAR.mends))); s.chart = null; lays(s)
    } else if (kind === 'fight') mend(s, s.hard === 'hard' ? pays.mended : REGULAR.mended)
    const lies = !won ? {} : kind === 'fight' ? { offer: carried(s, die, trade) } : leaves(s, die, id, pays, Math.max(0, before - left))
    if (lies.one && !lies.one.parts.length) { mend(s, lies.one.crew); delete lies.one } // with no part to weigh it against, hands for nothing are no choice
    s.here = { won: { ...brings, mended: s.hull - left }, ...lies }; s.place = 'stop'
  }
  /** A run that stands before this end of an act with what a real one had there (`doors.mjs`), its first turn yet to come: for whoever opens a boss directly. `end`: his id. `before`: the ship of another run, for one who has the ship she lost last. */
  function meets(seed, end, { deck, parts, sits, hull, steel, left }, before) {
    const s = { ...start(seed, 'hard', T.heirs?.includes(end) ? before : null), act: T.acts.findIndex((a) => a.end.includes(end)), deck, parts, sits, hull, steel, left, chart: null, here: null }
    lays(s); const there = formed(s, end); s.chart = { ...s.chart, end: there }; const [way] = ways(s.chart); s.way = [...way, null]; s.at = s.way.length
    fights(s, there); return s
  }

  // ------------------------------------------------ the five that everybody uses
  /** Of a ship that was lost what these rules know: an older build may have sent it. */
  const known = ({ deck = [], parts = [] }) => ({ deck: deck.filter((id) => isCard(id) && id !== JAMMED), parts: parts.filter((id) => PARTS[id]) })
  /** lost: { deck, parts } of the run that was lost last, or nothing. The run keeps it to its end. ships: those one can set out in besides her own, by their ids in `ROAD.starters`: they are offered at the first stop (`ship:<id>`, `ship:hers`), and until she sails any other can be taken. An empty list: nobody is beaten yet, and an empty berth lies beside hers there; null: there is no choice of ships. */
  function start(seed, hard = 'hard', lost = null, ships = null) {
    ships &&= ships.filter((id) => T.starters?.[id])

    const s = { v: VERSION, seed, hard, act: 0, place: 'stop', at: 0, way: [], ordered: null, chart: null, here: null, want: {}, deck: [...FIRST], parts: [], sits: Array(PLACES).fill(null), hull: HULL[hard], of: HULL[hard], steel: START.steel, wrecked: [], struck: 0, luck: LUCK.start, refused: [], left: [], taken: [], next: [], fight: null, match: null, fighting: null, log: [], end: null, ...(lost && { lost: known(lost) }), ...(ships && { ships }) }
    lays(s); s.here = { offer: each(s, dice(seed, 'start'), START.offer) }; return s
  }
  const over = (s) => s.end
  /** again: with what is chosen already, which can be pressed and changes nothing. */
  function legal(s, again = true) {
    if (s.end) return []
    if (s.place === 'fight') return toy.legal(s.fight)
    const now = JSON.stringify(s.want), keys = wants(s).filter(({ want }) => again || JSON.stringify(want) !== now).map(({ key }) => ({ key, kind: 'want' }))
    if (s.want.further) keys.push({ key: 'look', kind: 'go' }); else if (!asks(s) && paid(then(s))) keys.push({ key: 'sail', kind: 'go' })
    return keys
  }
  function step(from, key) {
    const s = { ...from }
    if (s.place === 'fight') { const { state, events } = toy.step(s.fight, key); if (s.match) s.match = { ...s.match, keys: [...s.match.keys, key] }; return { state: stands(s, state, true, events), events } }
    if (key === 'look' && s.want.further) { s.hull -= WRECK.looks[s.here.shown]; s.here = { ...s.here, shown: s.here.shown + 1 }; s.want = { ...s.want, further: false }; return { state: s, events: [] } }
    if (key === 'sail' && !asks(s) && paid(then(s))) return { state: sails(s), events: [] }
    const w = wants(s).find((q) => q.key === key); if (!w) throw new Error(`cannot ${key}`)
    return { state: { ...s, want: w.want }, events: [] }
  }
  function sails(from) {
    const { next, after } = course(from), s = then(from), { offer, one } = from.here, lay = [...left(from), ...seats(from).off]; s.left = [...s.left, ...lay]; if (offer?.length || one) s.refused = [...s.refused, left(from).filter(isCard).map(plain)].slice(-REFUSED)
    if (!stopAt(s).id && s.at) s.log = [...s.log, { act: s.act, at: s.at, kind: stopAt(s).kind, before: from.hull, left: s.hull }]
    s.at++; s.way = [...s.way, s.at > rowsOf(s) ? null : next]; s.ordered = after; comes(s); return s
  }
  /** The run with the fight as it stands now. done: the end of it has been seen, so what comes after it may come. events: what has led there: the run keeps what they took from her hull (`match.hurt`, then `log[].hurt`). keys: every order of the match so far, his too, for `replay`. For a table that plays the fight itself. */
  function stands(from, fight, done, events, keys) { const s = { ...from, fight }; if (keys && s.match) s.match = { ...s.match, keys }; const hurt = (events && s.match && toy.wounds?.(from.fight, events)) || []; if (hurt.length) s.match = { ...s.match, hurt: [...(s.match.hurt ?? []), ...hurt] }; if (done && toy.over(fight)) fought(s); return s }

  /** A match again from what the run has kept of it (`log[].match`, and `match` while it lasts): the fight as it began, then as it stood after every key, with what happened. A captain's orders are keys like any other, so nobody has to think of them again. Where these rules refuse a key, because a later build has other ones, it ends. */
  function replay({ seed, id, hard, has, keys }) {
    const out = [{ key: null, state: toy.start(seed, id, hard, has), events: [] }]
    for (const key of keys) try { out.push({ key, ...toy.step(out.at(-1).state, key) }) } catch { break }
    return out
  }

  /** What a page shows, worked out: the stop she is at, what he can do with the chart, what she will be when she sails, and what is still to be said. */
  function see(s) {
    const here = s.place === 'stop', stop = stopAt(s)
    return {
      act: s.act, place: s.place, at: s.at, rows: rowsOf(s), stop, course: here ? course(s) : { next: s.ordered, nexts: [], after: null, afters: [], back: false, set: true }, asks: here ? asks(s) : null, then: here ? then(s) : s, refits: refits(s), ...(here ? { seats: seats(s), roof: roofOf(s) } : {}),
      ...(here && stop.kind === 'signal' ? { choices: choices(s) } : {}), ...(here && stop.kind === 'quiet' ? { watches: { of: QUIET.watches, left: QUIET.watches - watches(s.want.does ?? []) } } : {}), ...(here && stop.kind === 'wreck' ? { further: WRECK.looks[s.here.shown] ?? null } : {}),
    }
  }
  /** A state of an older build: the same back if this one knows every card, part, fight and signal in it and there is something to do, else null. */
  function migrate(s) {
    try {
      if (s.v === 4) { // a captain left a card and a part then; now one thing of what still lies there
        const { offer, parts, ...here } = s.here ?? {}, his = s.place === 'stop' && ['captain', 'gap'].includes(stopAt(s).kind)
        s = { ...s, v: 5, left: [], ...(his ? { here: { ...here, ...(offer?.length || parts?.length ? { one: { cards: offer ?? [], part: parts?.[0] ?? null, crew: 0 } } : {}) }, want: {} } : {}) }
      }
      if (s.v === 5) { const parts = s.parts.slice(0, PLACES); s = { ...s, v: 6, parts, sits: Array.from({ length: PLACES }, (_, b) => parts[b] ?? null), left: [...s.left, ...s.parts.slice(PLACES)] } } // she had no end of parts then
      if (s.v === 6) { s = { ...s, v: 7 }; lays(s) } // nobody knew what lay in a wreck before she was there
      if (s.v === 7) { const { one, ...here } = s.here ?? {}; s = { ...s, v: 8, ...(one ? { here: { ...here, offer: one.cards, ...(one.part || one.crew ? { one: { part: one.part, crew: one.crew } } : {}) }, want: {} } : {}) } } // a captain left one thing of all of it
      if (s.v === 8) { const { one } = s.here ?? {}; s = { ...s, v: 9, ...(one ? { here: { ...s.here, one: { parts: one.part ? [one.part] : [], crew: one.crew } }, want: { ...s.want, ...(s.want.one === 'part' ? { one: 'part:0' } : {}) } } : {}) } } // and one part, his own, at an end too
      if (s.v === 9) { // 20 steel bought 3 hull then, and now one is one: what she has is divided and never rounded down, and a foundry asks what it asks today. What was pointed at there stays, unless she cannot pay all of it now
        const now = (steel) => Math.ceil(steel * 3 / 20), { won, finds, stock, goods = [] } = s.here ?? {}, { plates, ...want } = s.want ?? {}, chart = s.chart && { ...s.chart, rows: s.chart.rows.map((row) => row.map((q) => (q.steel ? { ...q, steel: now(q.steel) } : q))) }
        s = { ...s, v: 10, steel: now(s.steel), chart, ...(won ? { here: { ...s.here, won: { ...won, steel: now(won.steel) } } } : finds ? { here: { ...s.here, finds: finds.map((f) => (f.steel ? { ...f, steel: now(f.steel) } : f)) } } : {}) }
        if (stock) { s.here = sells(s, stock.map((q) => q.id), goods.map((q) => q.id)); s.want = { ...want, ...(plates ? { plates: Math.min(plates * 3, s.of - s.hull) } : {}) }; if (!paid(then(s))) s.want = Object.fromEntries(['next', 'after'].filter((k) => k in want).map((k) => [k, want[k]])) }
      }
      if (s.lost) s = { ...s, lost: known(s.lost) }
      if (s.fight && toy.whole(s.fight) !== s.fight) s = { ...s, fight: toy.whole(s.fight) }
      const rows = s.chart.rows.flat(), h = s.here ?? {}, f = s.fight ?? {}, ids = (...list) => list.flat().filter(Boolean).map((q) => q.id ?? q)
      if (s.v !== VERSION || !ids(s.deck, s.wrecked, s.taken, s.left.filter((id) => !PARTS[id]), h.offer ?? [], h.goods ?? [], h.card, (h.finds ?? []).map((q) => q.card), rows.flatMap((q) => [q.card, q.instead]), [f, f.him ?? {}].flatMap((q) => [q.hand ?? [], q.deck ?? [], q.pile ?? []]).flat()).every((id) => toy.NAMES[id])) return null
      if (!ids(s.parts, f.him?.parts ?? [], h.part, h.one?.parts ?? [], h.stock ?? [], (h.finds ?? []).map((q) => q.part), rows.map((q) => q.part)).every((id) => PARTS[id]) || !ids(rows.map((q) => q.id), s.chart.end, s.fighting).every(lineup) || !ids(rows.map((q) => q.signal), h.signal).every((id) => SIGNALS[id])) return null
      if (s.fight) toy.see(s.fight); see(s); return s.end || legal(s).length ? s : null
    } catch { return null }
  }

  return { start, meets, legal, step, see, over, stands, replay, migrate, lineup, captain, holds, isCard, isShip, refitted, plain, stopAt, partOf, lies, mends, rows: rowsOf, PARTS, COMMON, REFITTED, act, starters: T.starters ?? {} }
}

/** What has changed in a text against the old one, word by word: [[word, 1 new, 0 as it was or -1 gone]]. A word is the same whatever stop stands behind it. */
export function fresh(was, is) {
  const bare = (w) => w.replace(/[.,:;]+$/, ''), a = was.split(' ').map((w) => ({ w, is: bare(w) })), b = is.split(' ').map((w) => ({ w, is: bare(w) })), L = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i].is === b[j].is ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1])
  const out = []; for (let i = 0, j = 0; i < a.length || j < b.length;) { if (i < a.length && j < b.length && a[i].is === b[j].is) out.push([b[j++].w, 0, a[i++].w]); else if (j >= b.length || (i < a.length && L[i + 1][j] >= L[i][j + 1])) out.push([a[i++].w, -1]); else out.push([b[j++].w, 1]) }
  return out
}
/** The same in pieces to be read: [as it is now] where nothing has changed, [old, new] where something has. What lies no more than two words apart is one change. */
export function pairs(was, is) {
  const out = []; let same = []
  for (const [w, how, before] of fresh(was, is)) {
    if (!how) { same.push([w, before]); continue }
    if (out.at(-1)?.length === 2 && same.length <= 2) for (const [i, q] of out.at(-1).entries()) q.push(...same.map((v) => v[1 - i])); else { if (same.length) out.push([same.map((v) => v[0])]); out.push([[], []]) }
    same = []; out.at(-1)[how > 0 ? 1 : 0].push(w)
  }
  if (same.length) out.push([same.map((v) => v[0])]); return out.map((q) => q.map((ws) => ws.join(' ')))
}
/** The sentences of the old text that lose a word, each one whole. */
export function struck(was, is) {
  const out = [[]]; for (const [w, how, before] of fresh(was, is)) if (how <= 0) { out.at(-1).push([before ?? w, how]); if (/[.!?]$/.test(before ?? w)) out.push([]) }
  return out.filter((q) => q.some(([, how]) => how < 0)).map((q) => q.map(([w]) => w).join(' ')).join(' ')
}
