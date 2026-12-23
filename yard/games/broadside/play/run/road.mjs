// The rules of the road she sails, around the fight of any toy that brings ROAD (README.md): the desk, the chart with its late wheel, the stops, the chain and the wall. Plain functions on plain JSON, no page in it.
//   const R = road(toy); let s = R.start(seed, 'hard'); while (!R.over(s)) s = R.step(s, one of R.legal(s)).state
// At a stop he points at what he wants, and that costs nothing: `want` holds it, `then` is what she would be with it, and only `sail` does it. So a stop's answer can be taken back until she sails, and nothing is spent by a click.
// While she fights, the keys are the toy's own. Every number stands in table.mjs.
import { chart as deal, on, ways } from './chart.mjs'
import { dice } from './dice.mjs'
import { choice, FIGHT, HARD, WALL, DISTRICTS, LUCK, PAGES, POOLS, PROMISES, QUIET, REFUSED, REGULAR, ROADS, START, STOPS, TAKEN_BACK, WORKS, WRECK } from './table.mjs'

/** A saved road is opened again only by rules that write the same kind of state. */
export const VERSION = 2
const HARBOR = 0, H = ROADS[HARBOR], TRADES = [...Array(POOLS.trades).keys()]
const NEAREST = { plain: ['plain', 'seldom', 'old'], seldom: ['seldom', 'plain', 'old'], old: ['old', 'seldom', 'plain'] }
const without = (list, one) => { const i = list.indexOf(one); return i < 0 ? list : [...list.slice(0, i), ...list.slice(i + 1)] }
const count = (list, one) => list.filter((q) => q === one).length

export function road(toy) {
  const T = toy.ROAD, drilled = (id) => T.drilled[id] ?? id, plain = (id) => Object.keys(T.drilled).find((q) => T.drilled[q] === id) ?? id, seat = (id) => T.seats?.[id] ?? id
  const isCard = (id) => !!toy.NAMES[id] && !T.parts[id], lineup = (id) => [...toy.LINEUPS, ...T.lineups].find((l) => l.id === id)
  /** What the toy, or else the road by the toy's own keys, can make a fight begin with. */
  const begins = [...new Set([...T.next, 'underWay', 'first'])]

  // ------------------------------------------------ what is dealt
  /** The trade she has most cards of. */
  const mine = (s) => { const many = TRADES.map((t) => s.deck.filter((id) => T.cards[plain(id)]?.[0] === t).length); return many.indexOf(Math.max(...many)) }
  /** One card: of these trades, by these odds. `luck`: an old one comes likelier with each that was not. What was refused lately comes only where there is nothing else, and then drilled. */
  function draw(s, die, trades, { odds, luck }, had = []) {
    const { raises, from, start, adds } = LUCK.old, rarity = die.odds(luck ? { ...odds, [raises]: odds[raises] + s.luck, [from]: Math.max(0, odds[from] - s.luck) } : odds)
    if (luck) s.luck = rarity === raises ? start : s.luck + adds[rarity]
    const late = (s.refused ?? []).flat()
    for (const but of late.length ? [late, []] : [[]]) for (const r of NEAREST[rarity]) { const all = Object.keys(T.cards).filter((id) => trades.includes(T.cards[id][0]) && T.cards[id][1] === r && !had.map(plain).includes(id) && !but.includes(id)); if (all.length) { const id = die.of(all); return late.includes(id) ? drilled(id) : id } }
    return null
  }
  /** `draws` of an offer of the table, three cards and never one of them twice. A trade that has run out is helped by the others. */
  function offer(s, die, { draws, improved }, theirs) {
    const out = [], others = TRADES.filter((t) => t !== theirs)
    for (const d of draws) for (let i = 0; i < d.times; i++) {
      const from = d.pool === 'their trade' ? [theirs] : d.pool === 'each trade' ? [i] : others, id = draw(s, die, from, d, out) ?? draw(s, die, TRADES, d, out)
      if (id) out.push(id)
    }
    return out.map((id) => (die() < improved[HARBOR] ? drilled(id) : id))
  }
  /** What lay there and was not taken. */
  const refuses = (s) => { const lay = s.here?.offer; if (lay) s.refused = [...(s.refused ?? []), lay.filter((_, i) => i !== s.want.card).map(plain)].slice(-REFUSED) }
  /** What three others cost at this stop, or null. */
  const again = (s) => (stopAt(s).kind === 'fight' && s.place === 'stop' ? FIGHT.again.price + FIGHT.again.more * (s.here.again ?? 0) : null)
  const hers = (s, id) => s.parts.includes(id) || s.ways.includes(id)
  /** The parts that can still come: none that is hers, and none that a hard fight ahead of her carries. One of a hard fight she has passed comes only when nothing else is left. */
  function parts(s, die, had = []) {
    const at = (r) => s.chart.rows.slice(...r).flat().map((q) => q.part), ahead = at([s.at]), passed = at([0, s.at]), all = die.shuffle(Object.keys(T.parts)).filter((id) => !hers(s, id) && !ahead.includes(id) && !had.includes(id))
    return [...all.filter((id) => !passed.includes(id)), ...all.filter((id) => passed.includes(id))]
  }

  /** The chart of the run with this toy's people, parts and pages on it. It is dealt once and saved with the road. */
  function charted(seed) {
    const c = deal(seed, HARBOR), die = dice(seed, 'toy'), bags = {}
    /** One after another in an order by lot; when all have been, again. */
    const next = (name, list, ok = () => true) => { if (!bags[name]?.length) bags[name] = die.shuffle(list); const i = bags[name].findLastIndex(ok); return i >= 0 ? bags[name].splice(i, 1)[0] : list.find(ok) ?? bags[name].pop() }
    // What a fight begins with, where the toy says it (`opens`): never the same at two stops running, as long as there is another. (The lead, 2026-12-23: "no two stops running with the same first blow".)
    const opens = T.opens ?? {}, rows = [], unlike = (r, l) => { const near = [...(rows[r - 1] ?? []).filter((_, k) => on(c, r - 1, k).includes(l)).map((q) => q.id), ...(r === c.rows.length - 1 ? T.last : [])].map((id) => opens[id]).filter(Boolean); return (id) => !near.includes(opens[id]) }
    const hard = die.shuffle(T.hard), left = die.shuffle(Object.keys(T.parts).filter((p) => !T.hard.some((h) => h.part === p))), used = []
    const hails = hailed(c, die); let h = 0
    for (const [r, row] of c.rows.entries()) rows.push(row.map(({ kind, trade, soft }, l) => {
      if (kind === 'fight') return { kind, trade, id: soft ? T.fights.first[trade] ?? T.fights.first[0] : next(trade, T.fights.trades[trade], unlike(r, l)) }
      if (kind === 'hard') { const i = Math.max(0, hard.findIndex((q) => unlike(r, l)(q.id))), [q] = hard.splice(i, 1), { id, part } = q, own = used.includes(part) ? left.pop() ?? null : part; used.push(own); hard.push(q); return { kind, id, part: own } }
      if (kind === 'works') return { kind, way: next('ways', T.ways) }
      if (kind === 'hail') return { kind, hail: hails[h++] }
      return { kind }
    }))
    return { cross: c.cross, rows, last: die.of(T.last) }
  }
  /** Who hails her where. There are fewer of them than marks for now, so the same one stands twice, but as seldom as can be on one way. */
  function hailed(c, die) {
    const at = c.rows.flatMap((row, r) => row.map((q, l) => (q.kind === 'hail' ? `${r}.${l}` : null)).filter(Boolean)), who = Object.keys(STOPS).filter((k) => STOPS[k].road === H.id && STOPS[k].at === 'hail')
    const together = [...ways(c)].map((way) => way.map((l, r) => at.indexOf(`${r}.${l}`)).filter((i) => i >= 0)).filter((q) => q.length > 1)
    let best = null, least = Infinity
    for (let i = 0; i < who.length ** at.length; i++) {
      const all = at.map((_, k) => who[Math.floor(i / who.length ** k) % who.length]), twice = together.reduce((n, q) => n + q.length - new Set(q.map((k) => all[k])).size, 0), uneven = who.reduce((n, w) => n + Math.max(0, count(all, w) - Math.ceil(at.length / who.length)), 0), bad = twice + uneven * together.length + die() * 0.9
      if (bad < least) { least = bad; best = all }
    }
    return best
  }

  // ------------------------------------------------ where she is, and what is wanted there
  const stopAt = (s, at = s.at, lane = s.way[at - 1]) => (at < 1 ? { kind: 'desk' } : at > H.rows ? { kind: 'chain' } : s.chart.rows[at - 1][lane])
  /** The lanes she can still be sent to: `next` is where she is under way to, `after` the stop after that. */
  const nexts = (s) => (s.at >= H.rows ? [] : s.at ? on(s.chart, s.at - 1, s.way.at(-1)) : s.chart.rows[0].map((_, l) => l))
  const afters = (s, next) => (next === null || s.at + 1 >= H.rows ? [] : on(s.chart, s.at, next))
  /** What is ordered with what he points at. `back`: the order she was under way by is taken back. */
  function course(s) {
    const next = s.want.next ?? s.ordered, to = afters(s, next), after = to.includes(s.want.after) ? s.want.after : to.length === 1 ? to[0] : null
    return { next, nexts: nexts(s), after, afters: to, back: s.ordered !== null && next !== s.ordered, set: (next !== null || !nexts(s).length) && (after !== null || !to.length) }
  }
  /** A card for the deck. It is in the first hand of the next fight, and the last one she learned is what a lost road leaves in the drawer. */
  const gets = (s, id) => { s.deck = [...s.deck, id]; s.taken = [...s.taken, id]; s.learned = id }
  const mend = (s, n) => { s.districts = Math.min(s.of, s.districts + n) }
  const petitions = (s, n) => { s.deck = [...s.deck, ...Array(n).fill('petition')] }
  const drill = (s, id) => { s.deck = [...without(s.deck, id), drilled(id)]; if (s.taken.includes(id)) s.taken = [...without(s.taken, id), drilled(id)] }
  const canDrill = (s) => [...new Set(s.deck)].filter((id) => T.drilled[id])
  /** On her deck, and whoever sat there is gone. */
  const bolt = (s, id) => { s.parts = [...s.parts.filter((p) => seat(p) !== seat(id)), id] }
  /** A new way to move: a card, or something on her deck that takes no place. */
  const learn = (s, id) => { s.ways = [...s.ways.filter((w) => isCard(w) || isCard(id) || seat(w) !== seat(id)), id]; if (isCard(id)) gets(s, id) }
  /** What he has pointed at and what the table asks for it. Below nothing, over the places or past the watches it is not valid, and then it is not legal either. */
  const DOES = {
    desk(s, { offer, drawer }, { card }) { const id = card === 'drawer' ? drawer : offer[card]; if (id) gets(s, id) },
    fight(s, { offer }, { card }) { if (offer[card]) gets(s, offer[card]) },
    hard(s, { part, offer }, { card, part: takes }) { if (part && takes) bolt(s, part); if (offer[card]) gets(s, offer[card]) },
    hail: answer, chain(s, here, want) { if (want.kept !== false) for (const { ship } of here.kept ?? []) gets(s, ship); answer(s, here, want) },
    wreck(s, { finds }, { keep = {} }) { for (const [i, f] of finds.entries()) if (keep[i]) { if (f.card) gets(s, f.card); else if (f.part) bolt(s, f.part); else mend(s, WRECK.spares) } },
    quiet(s, here, { does = [] }) { for (const d of does) { const [what, id] = d.split(':'); if (what === 'mend') mend(s, QUIET.mend.districts); else if (what === 'answer') s.deck = without(s.deck, 'petition'); else if (what === 'ice') s.goodwill += QUIET.ice.goodwill; else drill(s, id) } },
    works(s, { stock, way, strike }, { buys = [], way: learns, strike: out }) {
      for (const id of buys) { s.goodwill -= stock.find((q) => q.id === id).price; bolt(s, id) }
      if (learns) { s.goodwill -= way.price; learn(s, way.id) }
      if (out) { s.goodwill -= strike; s.deck = without(s.deck, out); s.struck++ }
    },
  }
  function answer(s, { hail, part, card }, want) {
    if (!want.answer) return
    const [costs, gives] = choice(hail, want.answer)
    s.districts -= costs.districts ?? 0; s.goodwill -= costs.goodwill ?? 0; petitions(s, costs.petition ?? 0)
    for (const how of [costs.next, costs.now]) if (how) s.next = [...s.next, how]
    mend(s, gives.districts ?? 0); s.goodwill += gives.goodwill ?? 0
    if (want.gift !== false) { if (gives.ship) gets(s, T.ships[gives.ship]); if (gives.order) gets(s, card); if (gives.machine) bolt(s, part) }
    if (gives.drill && want.drill) drill(s, want.drill)
    for (const id of [gives.promise, gives.chain]) if (id) s.promises = [...s.promises, id]
    if (gives.fewer) s.fewer = gives.fewer
  }
  /** What she is once she has sailed from here: his answer done, and the order that was taken back paid for. */
  function then(s) {
    const t = { ...s }, { off = [] } = s.want
    DOES[stopAt(s).kind](t, s.here, s.want)
    for (const id of off) { t.parts = without(t.parts, id); if (t.ways.includes(id)) { t.ways = without(t.ways, id); if (isCard(id)) t.deck = without(t.deck, id) } }
    if (course(s).back) petitions(t, TAKEN_BACK.petitions)
    return t
  }
  /** Whether a part or a page has no place yet: then one of hers has to go for it, and he says which. */
  const crowded = (t) => t.parts.length > H.places || t.ways.length > PAGES.most
  const paid = (t) => t.goodwill >= 0 && t.districts > 0
  /** An answer of a hail or at the chain: null where the toy cannot do what it asks for or gives, else whether she can pay it. */
  function answers(s) {
    const { hail, part, card } = s.here
    return Object.keys(STOPS[hail].choices).map((id) => {
      const [costs, gives] = choice(hail, id)
      if ([costs.next, costs.now].some((how) => how && !begins.includes(how)) || (gives.machine && !part) || (gives.order && !card) || (gives.drill && !canDrill(s).length)) return null
      return { id, costs, gives, can: (costs.districts ?? 0) < s.districts && (costs.goodwill ?? 0) <= s.goodwill }
    }).filter(Boolean)
  }
  /** What comes with the answer he points at and can be left, as whatever has a drawback can: { card } or { part }, or null. `want.gift` false leaves it, and the rest of the answer stands. */
  function gift(s) {
    const [, gives] = s.here?.hail && s.want.answer ? choice(s.here.hail, s.want.answer) : [, {}]
    return gives.ship ? { card: T.ships[gives.ship], what: 'ship' } : gives.order ? { card: s.here.card, what: 'order' } : gives.machine ? { part: s.here.part, what: 'machine' } : null
  }
  const watches = (does) => does.reduce((n, d) => n + QUIET[d.split(':')[0]].watches, 0)
  /** What is still to be said here before she can sail, or null. */
  function asks(s) {
    const { kind } = stopAt(s), w = s.want, t = then(s)
    if (crowded(t)) return 'off'
    if (['desk', 'fight', 'hard'].includes(kind) && w.card === undefined) return 'card'
    if (['hail', 'chain'].includes(kind)) { if (!w.answer) return 'answer'; if (choice(s.here.hail, w.answer)[1].drill && !w.drill) return 'drill' }
    if (kind === 'wreck' && s.here.finds.slice(0, s.here.shown).some((_, i) => w.keep?.[i] === undefined)) return 'keep'
    return course(s).set ? null : 'course'
  }

  /** What he can point at here: a key, and what is wanted with it. */
  function wants(s) {
    const { kind } = stopAt(s), h = s.here, w = s.want, out = [], add = (key, more) => out.push({ key, want: { ...w, ...more } }), { nexts, next, afters } = course(s)
    if (['desk', 'fight', 'hard'].includes(kind)) { for (const i of h.offer.keys()) add(`card:${i}`, { card: i, again: false }); if (h.drawer) add('card:drawer', { card: 'drawer' }); add('card:none', { card: null, again: false }); if (again(s) !== null && s.goodwill >= again(s)) add('again', { again: !w.again }) }
    if (kind === 'hard' && h.part) { add('part:take', { part: true, off: [] }); add('part:leave', { part: false, off: [] }) }
    if (['hail', 'chain'].includes(kind)) {
      for (const a of answers(s)) if (a.can) add(`answer:${a.id}`, { answer: a.id, gift: undefined, drill: undefined, off: [] })
      if (gift(s)) { add('gift:take', { gift: true }); add('gift:leave', { gift: false, off: [] }) }
      if (h.kept?.length) { add('kept:take', { kept: true }); add('kept:leave', { kept: false }) }
      if (w.answer && choice(h.hail, w.answer)[1].drill) for (const id of canDrill(s)) add(`drill:${id}`, { drill: id })
    }
    if (kind === 'wreck') {
      for (let i = 0; i < h.shown; i++) for (const yes of [true, false]) add(`${yes ? 'keep' : 'leave'}:${i}`, { keep: { ...w.keep, [i]: yes }, off: [] })
      if (h.shown < WRECK.looks.length && s.districts > WRECK.looks[h.shown]) add('further', { further: !w.further })
    }
    if (kind === 'quiet') {
      const does = w.does ?? [], t = then(s), left = QUIET.watches - watches(does), more = (d) => add(d, { does: [...does, d] })
      if (left >= QUIET.mend.watches && t.districts < t.of) more('mend')
      if (left >= QUIET.answer.watches && t.deck.includes('petition')) more('answer')
      if (left >= QUIET.ice.watches) more('ice')
      if (left >= QUIET.drill.watches) for (const id of canDrill(t)) more(`drill:${id}`)
      for (const i of does.keys()) add(`not:${i}`, { does: does.filter((_, k) => k !== i) })
    }
    if (kind === 'works') {
      const buys = w.buys ?? []
      for (const { id } of h.stock) add(`buy:${id}`, { buys: buys.includes(id) ? without(buys, id) : [...buys, id], off: [] })
      if (h.way && !hers(s, h.way.id)) add('way', { way: !w.way, off: [] })
      for (const id of new Set(s.deck)) add(`strike:${id}`, { strike: w.strike === id ? undefined : id })
    }
    const t = then(s); if (crowded(t) || w.off?.length) for (const id of new Set([...s.parts, ...s.ways])) add(`off:${id}`, { off: w.off?.includes(id) ? without(w.off, id) : [...(w.off ?? []), id] })
    if (nexts.length > 1 || (s.ordered === null && nexts.length)) for (const l of nexts) if (l !== next) add(`next:${l}`, { next: l, after: undefined })
    for (const l of afters) add(`after:${l}`, { after: l })
    return out.filter(({ want }) => paid(then({ ...s, want })))
  }

  // ------------------------------------------------ she comes to a stop
  const seedOf = (s) => s.seed * 31 + s.at * 7 + (s.way.at(-1) ?? 0)
  function comes(s) {
    const stop = stopAt(s), die = dice(s.seed, 'stop', s.at, s.way.at(-1)); s.want = {}; s.here = null; s.place = 'stop'
    if (stop.kind === 'fight' || stop.kind === 'hard') return fights(s, stop.id)
    if (stop.kind === 'hail') s.here = { hail: stop.hail, part: parts(s, die)[0] ?? null, card: draw(s, die, TRADES, { odds: { seldom: 1 } }) }
    if (stop.kind === 'chain') { // the last fight is all that is left: her card is one of the trade she has most of, drilled, and what was promised her comes now
      const kept = s.promises.filter((id) => PROMISES[id].road !== H.id)
      s.here = { hail: 'chain', card: drilled(draw(s, die, [mine(s)], { odds: { seldom: 1 } })), kept: kept.map((id) => ({ id, ship: T.ships[PROMISES[id].gives.ship], districts: Math.min(s.of - s.districts, PROMISES[id].gives.districts ?? 0) })) }
      for (const { districts } of s.here.kept) mend(s, districts); s.promises = s.promises.filter((id) => !kept.includes(id))
    }
    if (stop.kind === 'quiet') s.here = {}
    if (stop.kind === 'wreck') {
      const finds = [], had = (k) => finds.map((f) => f[k]).filter(Boolean)
      for (let i = 0; i < WRECK.looks.length; i++) { const is = die.odds(WRECK.odds), part = is === 'machine' && parts(s, die, had('part'))[0], card = is === 'old' && draw(s, die, TRADES, { odds: { old: 1 } }, had('card')); finds.push(part ? { part } : card ? { card } : { spares: WRECK.spares }) }
      s.here = { finds, shown: 1 }
    }
    if (stop.kind === 'works') s.here = { stock: parts(s, die).slice(0, WORKS.machines).map((id) => ({ id, price: WORKS.price[T.parts[id]] })), way: stop.way ? { id: stop.way, price: WORKS.page } : null, strike: WORKS.strike + WORKS.more * s.struck }
  }
  function fights(s, id) {
    let f = toy.start(seedOf(s), id, s.hard, { deck: s.deck, parts: [...s.parts, ...s.ways.filter((w) => !isCard(w))], lights: s.districts, of: s.of, at: s.at, taken: s.taken, next: s.next.filter((how) => T.next.includes(how)) })
    const by = { underWay: () => toy.legal(f).find((k) => k.to?.wheel)?.key, first: () => 'end' }
    for (const how of s.next) if (!T.next.includes(how) && !toy.over(f)) { const key = by[how]?.(); if (key) f = toy.step(f, key).state }
    if (s.fewer) for (const list of ['late', 'due']) if (f[list]?.length) f = { ...f, [list]: f[list].slice(s.fewer) } // whoever would have come next stays away
    s.taken = []; s.next = []; s.fewer = 0; s.met = {}; s.place = 'fight'; s.fighting = id; meets(s, f); if (toy.over(f)) fought(s) // a harder start can be the end of her
  }
  /** What it costs her at the Chain if they go first: districts lost before she can give an order (`at`), and by the end of her first turn if she stops nothing (`end`), against the same fight without it. */
  function early(s) {
    const loses = (...next) => { const t = { ...s, next: [...s.next, ...next] }; fights(t, s.chart.last); return t.fight ? [t.fight, toy.step(t.fight, 'end').state].map((f) => s.districts - toy.see(f).me.hull) : [s.districts, s.districts] }, [was, is] = [loses(), loses('first')]
    return { at: is[0] - was[0], end: is[1] - was[1] }
  }
  /** The fight as it stands now, and everybody who has come to it. */
  function meets(s, f) { const met = { ...s.met }; for (const q of toy.see(f).foes) met[q.id] ??= q.hullMax ?? q.hull; s.met = met; s.fight = f }
  /** The fight is over: what is left of her, what it pays, and what lies there to choose from. */
  function fought(s) {
    const left = toy.see(s.fight).me.hull, { kind, trade, part } = stopAt(s), chain = kind === 'chain', pays = chain ? WALL : kind === 'hard' ? HARD : FIGHT, people = FIGHT.people * Object.values(s.met).reduce((a, b) => a + b, 0)
    s.log = [...s.log, { at: s.at, id: s.fighting, kind, before: s.districts, left }]; s.want = {}; s.here = null; const won = toy.over(s.fight) === 'won'; s.fight = null
    if (!won) { s.districts = 0; s.place = 'end'; s.end = 'lost'; return }
    s.districts = left; s.people += people
    const goodwill = pays.goodwill * left, die = dice(s.seed, 'won', s.at, s.way.at(-1)); s.goodwill += goodwill
    if (chain) { const out = s.of - left, mended = Math.ceil(out * (s.hard === 'hard' ? WALL.mends : REGULAR.wallMends)); s.of += WALL.districts; s.districts = left + mended + WALL.districts; s.place = 'end'; s.end = 'won'; s.here = { won: { left, goodwill, people, mended, more: WALL.districts } }; return }
    const petition = left / s.of <= FIGHT.petition.atMost ? FIGHT.petition.brings : 0, was = s.districts; petitions(s, petition); mend(s, s.hard === 'hard' ? pays.mended : REGULAR.mended)
    s.here = { won: { left, goodwill, people, mended: s.districts - was, petition }, offer: kind === 'hard' ? [draw(s, die, [mine(s)], HARD.captain.draws[0])].filter(Boolean) : offer(s, die, FIGHT.offer, trade), ...(kind === 'hard' ? { part } : {}) }
    if (part) s.want = { part: true }
    s.place = 'stop'
  }

  // ------------------------------------------------ the five that everybody uses
  /** drawer: the last card the last captain learned. people: who is aboard already. */
  function start(seed, hard = 'hard', { drawer = null, people = 0 } = {}) {
    const deck = [...(toy.VOYAGE?.deck ?? Object.values(toy.DECKS)[0])], of = DISTRICTS[hard][HARBOR]
    const s = { v: VERSION, seed, hard, place: 'stop', at: 0, way: [], ordered: null, chart: charted(seed), here: null, want: {}, deck, parts: [], ways: [], districts: of, of, goodwill: START.goodwill, people, luck: LUCK.old.start, promises: [], struck: 0, next: [], fewer: 0, refused: [], taken: [], met: {}, fight: null, fighting: null, log: [], learned: null, end: null }
    const die = dice(seed, 'desk'), { offer: laid } = START
    s.here = { offer: offer(s, die, laid), drawer: drawer && isCard(drawer) ? drawer : null }
    return s
  }
  const over = (s) => s.end
  function legal(s) {
    if (s.end) return []
    if (s.place === 'fight') return toy.legal(s.fight)
    const keys = wants(s).map(({ key }) => ({ key, kind: 'want' }))
    if (s.want.further) keys.push({ key: 'look', kind: 'go' }); else if (s.want.again) keys.push({ key: 'ask', kind: 'go' }); else if (!asks(s)) keys.push({ key: 'sail', kind: 'go' })
    return keys
  }
  function step(from, key) {
    const s = { ...from }
    if (s.place === 'fight') { const { state, events } = toy.step(s.fight, key); return { state: stands(s, state, true), events } }
    if (key === 'look' && s.want.further) { s.districts -= WRECK.looks[s.here.shown]; s.here = { ...s.here, shown: s.here.shown + 1 }; s.want = { ...s.want, further: false }; return { state: s, events: [] } }
    if (key === 'ask' && s.want.again) {
      const n = (s.here.again ?? 0) + 1; s.goodwill -= again(s); s.want = { ...s.want, card: undefined }; refuses(s)
      s.here = { ...s.here, again: n, offer: offer(s, dice(s.seed, 'again', s.at, n), FIGHT.offer, stopAt(s).trade) }; s.want = { ...s.want, again: false, card: undefined }; return { state: s, events: [] }
    }
    if (key === 'sail' && !asks(s)) return { state: sails(s), events: [] }
    const w = wants(s).find((q) => q.key === key); if (!w) throw new Error(`cannot ${key}`)
    return { state: { ...s, want: w.want }, events: [] }
  }
  function sails(from) {
    const { next, after } = course(from), s = then(from); refuses(s)
    if (s.at > H.rows) { fights(s, s.chart.last); return s }
    s.at++; s.way = [...s.way, s.at > H.rows ? null : next]; s.ordered = after; comes(s)
    return s
  }
  /** The road with the fight as it stands now. done: the end of it has been seen, so what comes after it may come. For a table that plays the fight itself. */
  function stands(from, fight, done) { const s = { ...from }; meets(s, fight); if (done && toy.over(fight)) fought(s); return s }

  /** What a page shows, worked out: the stop she is at, what he can do with the chart, what she will be when she sails, and what is still to be said. */
  function see(s) {
    const stop = s.end === 'won' ? { kind: 'wall' } : stopAt(s), t = s.place === 'stop' ? then(s) : s, does = s.want.does ?? []
    return {
      place: s.place, at: s.at, rows: H.rows, stop, course: s.place === 'stop' ? course(s) : { next: s.ordered, nexts: [], after: null, afters: [], back: false, set: true }, asks: s.place === 'stop' ? asks(s) : null, then: t,
      ...(s.place === 'stop' && ['hail', 'chain'].includes(stop.kind) ? { answers: answers(s), gift: gift(s), ...(stop.kind === 'chain' ? { early: early(s) } : {}), name: STOPS[s.here.hail].name } : {}),
      ...(stop.kind === 'quiet' ? { watches: { of: QUIET.watches, left: QUIET.watches - watches(does) } } : {}), ...(stop.kind === 'wreck' && s.here ? { further: WRECK.looks[s.here.shown] ?? null } : {}),
      again: s.place === 'stop' && s.here ? again(s) : null, crowded: s.place === 'stop' && (crowded(t) || !!s.want.off?.length), places: H.places, drills: canDrill(s),
    }
  }
  /** Why a saved road cannot be opened by this build, or null. Every card, part and fight in it has to be there still. A fight that cannot be read any more begins anew. */
  function opens(s) {
    try {
      if (s.v !== VERSION) return 'rules'
      const cards = [...s.deck, ...s.taken, ...(s.here?.offer ?? []), ...(s.here?.finds ?? []).map((f) => f.card), s.here?.card, s.here?.drawer, ...(s.here?.kept ?? []).map((q) => q.ship)].filter(Boolean), rows = s.chart.rows.flat()
      if (cards.some((id) => !toy.NAMES[id])) return 'cards'
      if ([...s.parts, ...rows.map((q) => q.part), ...(s.here?.stock ?? []).map((q) => q.id)].some((id) => id && !T.parts[id]) || [...s.ways, ...rows.map((q) => q.way)].some((id) => id && !T.ways.includes(id))) return 'parts'
      if ([...rows.map((q) => q.id), s.chart.last].some((id) => id && !lineup(id))) return 'fights'
      if (s.place === 'fight') { toy.see(s.fight); toy.legal(s.fight) } else { see(s); legal(s) }
      return null
    } catch { return 'rules' }
  }

  return { start, legal, step, see, over, stands, opens, lineup, isCard, drilled, plain, stopAt, HARBOR: H }
}

/** What a run that is over leaves to the next one: the people aboard, the most stoves lit, and of a lost one the last card. */
export function leaves(past, s) {
  const stoves = s.end === 'won' ? s.goodwill * WALL.stoves : 0
  return { ...past, before: past.stoves, stoves: Math.max(past.stoves, stoves), people: s.people, captains: past.captains + (s.end === 'lost'), drawer: s.end === 'lost' ? s.learned : past.drawer }
}

/** What has changed in a text against the old one, word by word: [[word, 1 new, 0 as it was or -1 gone]]. */
export function fresh(was, is) {
  const a = was.split(' '), b = is.split(' '), L = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1])
  const out = []; for (let i = 0, j = 0; i < a.length || j < b.length;) { if (i < a.length && j < b.length && a[i] === b[j]) { out.push([b[j++], 0]); i++ } else if (j >= b.length || (i < a.length && L[i + 1][j] >= L[i][j + 1])) out.push([a[i++], -1]); else out.push([b[j++], 1]) }
  return out
}
