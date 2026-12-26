// What the turn after this one can take of her hull. Nobody knows what he will do; what he can do lies open: every place where he can lie then, his ships that are out, his guns, what is on its way. (A fresh player, 2026-12-23: End turn said "next turn -1", and it was 7.)
//
// WHAT COMES OUT, for whoever draws it. `see(s).later`, or loomed(s) of rules.mjs once looming(s) has run; null while he orders, when this turn ends the match, and where no captain is.
//   sure   the hull that goes next turn if nobody gives another order: what is on its way already.
//   most   the most that he can take next turn with what lies open: his ships that are out, his guns that are loaded or that an order loads, his torpedoes that run, his bow. Never a card that he has not laid.
//   by     who brings `most`: [{ id, side, n, hull }], a list like `who` below.
//   left   the hull she has when that turn begins. A number that is `left` or more is her end.
//   laid   what he can take when he also lays cards, where that is more than `most`: { n, who, cards, by, go, needs }: cards are ids of cards.mjs, by, go and needs the way he takes for it. null: no card of his adds anything next turn. Which cards he has is no secret, only whether he holds them now: it is reckoned with all that are not out, used up or gone, so it says "can", and a design must say that too.
//   ways   one for each place where he can lie next turn, the pale outlines of him.cone and him.also in the same order: { by, go, needs, drag, cells, most, who, laid }.
//          cells   where he lies then, [x, y] on the board, as every place that see() gives.
//          by      the way he swings: -1 port, 0 none, 1 starboard. go: his spaces ahead, where they are not his speed.
//          needs   what he has to order for it, seen by her before she orders: 'telegraph' (his Throttle), 'bowTugs', 'mass', 'free' (somebody breaks the Grapple that holds him), or the id of a card, which he may not hold. A way without `needs` costs him nothing: he has sealed it already, or goes straight on. One of those is true.
//          most    the most that can come from there with what lies open, and with the card in `needs` if one is there. 0: nothing. null: he cannot go there after all, or the match has ended before.
//          who     who has a share in it: id: a ship or torpedo of see().him.ships or see().foes ('s12'; what a Destroyer sends and a Minelayer leaves in that turn is the ship's), 'guns' for all his guns together, 'ram' for his bow, or what the rule of an end is called ('arm'). side: 'port', 'starboard', 'bow' or 'stern' of her, as she lies then, or null. n: its blow. hull: how much of it her hull loses; the rest is stopped by armor, by what lies in her bays or by her Bulkheads. The `hull` of all of them add up to `most`; one with 0 wears her armor down for the others.
//          laid    as above, for this place: { n, who, cards }, or null. A ship that he lays has an id that see() does not know.
// Top of all: `most` and `by` are those of the worst way that needs no card, `laid` that of the worst way with cards.
//
// HOW IT IS FOUND. He is given every order he could give then, in the rules themselves and to the end of that turn, while she gives none: so a number is what would happen, with whoever stands in the way, her Guard Flight and her Bulkheads. Her next orders can only be answers to it.
// (Until 24 December 2026 it was reckoned beside the rules, from where he lies now and without them: it said 24 where her Bulkheads let 4 through, and knew nothing of his Throttle.)
// It is a search, and not all plans are tried: on 1540 places of real matches a search twenty times as long found more in one of a hundred, by two; and thirty lots of random orders on each of 9000 turns came to more in 19, by one or two and once by four: two of his that have to make room for each other, or the one space beside her that her own guns do not reach. With a Hauler of his out and something for it to haul, counted apart on 24 December 2026: more in one of 225 turns, and that by no haul. It takes 10 to 50 ms, at the worst half a second or, on a busy machine, a whole one, so whoever has a picture lets it run bit by bit (looming), and no player that looks ahead asks for it.
import { B, CARDS, D, IN, PARTS, W, canPull, canRing, clone, course, end, fire, her, lay, listen, marksOf, plain, pull, reload, ring, twice, wheel } from './core.mjs'
import { them } from './duel.mjs'
import { PARTS_OF, facing, fits, heading, inTube, onward, partOf, rel, send, sid, things, tracks, ways, worksOn } from './ships.mjs'

/** His great ship on that way: the part or the card it takes has been ordered. false where he cannot. */
function goes(s, { by, go, needs = [] }) {
  for (const id of needs) {
    if (id === 'telegraph') { const to = Math.sign(go - s.speed); if (!canRing(s, to) || !ring(s, to)) return false }
    else if (id === 'bowTugs') { if (!canPull(s, by) || !pull(s, by)) return false }
    else if (id === 'mass') { if (!wheel(s, by)) return false }
    else if (CARDS[id]) { if (!lay(s, s.hand.findIndex((c) => c.id === id), -1, plain(id) === 'over' ? `w${by}` : 'me')) return false }
  }
  return true
}
/** What this turn does to her from here: { n: the hull, v: that and a little for all that reaches her, by: who, freed: the Grapple that held him is broken, lanes: the places over which torpedoes of hers went that struck something or that a gun stopped }. */
function plays(from) {
  const s = clone(from), events = [], by = new Map(), sent = new Map(); s.waits = 0; for (const p of s.him.ships) p.back = null; onward(s); s.lights = 99; s.lightsMax = 199 // so that what is more than she has is counted too
  const layers = s.him.ships.filter((p) => CARDS[p.card].lays && p.left).map((p) => ({ id: sid(p), at: p.left })), layerOf = ([x, y]) => layers.find(({ at }) => at[0] === x && at[1] === y) ?? layers.find(({ at }) => Math.abs(at[0] - x) + Math.abs(at[1] - y) === 1)
  const was = listen(events); end(s, true); listen(was)
  let n = 0, all = 0, sends = null, gun = null
  const add = (id, side, blow, hull) => { const k = `${id} ${side}`, q = by.get(k) ?? { id, side, n: 0, hull: 0, ...(id === 'guns' && { bays: [] }) }; if (id === 'guns' && gun !== null && !q.bays.includes(gun)) q.bays.push(gun); q.n += blow; q.hull += hull; by.set(k, q); n += hull; all += blow }
  for (const e of events) {
    if (e.t === 'gun') gun = e.id === 'him' ? e.bay : null
    if (e.t === 'work' && e.how === 'send') sends = e.id; else if (e.t === 'new' && sends && e.piece.kind === 'torpedo') { sent.set(e.piece.id, sends); sends = null } // the torpedo of a Destroyer is the Destroyer's
    if (e.t === 'new' && e.piece.kind === 'mine') { const p = layerOf(e.piece.at); if (p) sent.set(e.piece.id, p.id) } // and the mine of a Minelayer the Minelayer's
    if (e.t === 'work' && e.how === 'guard' && e.to === 'me') all += e.n // her Guard Flight has stopped it: the next one comes through
    if (e.t === 'ram') { const cost = e.to === 'him' ? e.cost : e.dmg; add('ram', e.to === 'him' || e.by === 'both' ? 'bow' : e.side, cost, cost) }
    else if (e.t === 'hit' && e.to === 'me') add(CARDS[e.by]?.gun ? 'guns' : sent.get(e.by) ?? e.by, e.side ?? null, e.n ?? e.dmg + e.stopped, e.dmg)
  }
  const spent = (p) => p.mine && events.some((e) => (e.t === 'hit' && e.by === sid(p)) || (e.t === 'gone' && e.id === sid(p) && e.why === 'destroyed')), claw = from.him.grip && from.ships.find((p) => p.card === 'claw')
  return { n, v: n + all * 0.05, by: [...by.values()], freed: !!claw && events.some((e) => e.t === 'gone' && e.id === sid(claw) && e.why === 'destroyed'), lanes: from.torps.filter(spent).flatMap((p) => events.filter((e) => e.t === 'go' && e.id === sid(p)).map((e) => e.at)) }
}

const ROWS = [[1, 0, 2], [0, 1, 2], [2, 1, 0], [4, 3, 5], [3, 4, 5], [5, 4, 3], ['bow'], ['stern']], RANK = { card: 0, load: 1, fire: 2, x2: 3 }
const kindOf = (act) => act.split(' ')[0], sorted = (acts) => acts.toSorted((a, b) => RANK[kindOf(a)] - RANK[kindOf(b)] || (a < b ? -1 : 1))
/** One thing an order of his is spent on, done to a state in his chair: false where it cannot be. `fire`, `load <bay>`, `x2 <ship>`, `card <id> <bay, bow or me> [part of her, or what brings() gives]`: a ship that goes out at once is sent there, and a Hauler that is out comes aboard first and goes out again; with `x2` at the end it does all it does twice, for one order more. */
function does(s, act) {
  const [what, a, at, to, how] = act.split(' '); if (what !== 'card') return what === 'fire' ? fire(s) : what === 'load' ? reload(s, +a) : twice(s, a)
  const held = () => s.hand.findIndex((c) => c.id === a); if (CARDS[a].hauls && held() < 0) { const p = s.ships.find((q) => q.card === a); if (!p || ![0, 1, 2, 3, 4, 5].some((b) => send(s, sid(p), `b${b}`))) return false }
  const i = held(), had = s.next; if (i < 0 || !lay(s, i, at === 'me' || at === 'bow' ? -1 : +at, at)) return false
  if (to !== undefined) for (const p of s.ships.filter((q) => q.id >= had)) { send(s, sid(p), ...(how && how !== 'x2' ? [to, how] : ['him', to])); if (how === 'x2' && !twice(s, sid(p))) return false }
  return true
}
/** What his Hauler p can take along and set down where it costs her something, `thing place` as send() takes it: a torpedo from where it runs into her, the nearest place for each space of hers it meets, or comes to lie on her way; a mine or a block of rubble on her way; a ship that works right beside her, one place at each part of her.
 *  (24 December 2026: of 55 turns of The Other One with a Hauler and something to haul five were told too low, by up to four, and none without a haul.) */
function brings(s, p) {
  const body = B.cells(her(s.him)), { swept } = them(s, () => course(s)), out = []
  for (const t of things(s, p)) if (!t.why) {
    const ship = s.ships.includes(t.q), best = new Map(), way = [], add = (k, far, at) => { if (!(best.get(k)?.far <= far)) best.set(k, { far, at }) }
    for (const n of tracks(s, p, t).keys()) {
      const x = n % W, y = (n - x) / W, at = `${t.id} c${x + s.ox},${y + s.oy}`; if (ship) { const part = partOf(s.him, x, y); if (part !== null) add(part, Math.abs(x - t.x) + Math.abs(y - t.y), at); continue }
      const q = { ...t.q, x, y, mine: 1, face: t.q?.mine ? t.q.face : (t.q?.face + 2) % 4 }; let met = null
      if (q.kind === 'torpedo') for (let left = q.run * (1 + s.rerun); left > 0 && !met; left--) {
        if (q.turns) { const face = heading(s, q, left); if (face !== q.face) { q.face = face; q.turns-- } }
        const [a, b] = [q.x + D[q.face][0], q.y + D[q.face][1]]; if (!IN(a, b)) break; if (body.some(([c, d]) => a === c && b === d)) met = { on: `${a},${b}`, far: q.run - left }; else Object.assign(q, { x: a, y: b })
      }
      if (met) add(met.on, met.far, at); else if (swept[q.y * W + q.x]) way.push({ far: Math.abs(q.x - s.him.x) + Math.abs(q.y - s.him.y), at })
    }
    out.push(...[...best.values(), ...way.sort((a, b) => a.far - b.far).slice(0, 5)].map((q) => q.at))
  }
  return out
}
/** What a card of his can do in the very turn in which he lays it: a gun that is fired or goes off by itself, a ship or a torpedo that leaves at once, all his ships or torpedoes twice, his other side with its guns toward her (Barrel Roll). */
function lays(s) {
  const rail = worksOn(s, 'catapult'), out = []
  for (const id of new Set([...s.hand.map((c) => c.id), ...s.ships.map((p) => p.card).filter((id) => CARDS[id].hauls)])) {
    const K = CARDS[id], bays = K.order ? [] : [0, 1, 2, 3, 4, 5].filter((b) => fits(s, id, b)), once = K.at === 'once' ? bays : bays.filter((b) => b === rail)
    if (K.gun) for (const b of bays) out.push(`card ${id} ${b}`)
    else if (K.hauls) { const seen = new Set(); for (const b of bays) { const t = clone(s), had = t.next, p = does(t, `card ${id} ${b}`) && t.ships.find((q) => q.id >= had); if (p) /* else it found no room out there */ for (const what of brings(t, p)) if (!seen.has(what)) { seen.add(what); out.push(`card ${id} ${b} ${what}`) } } }
    else if (K.ship) for (const at of PARTS_OF) { const b = once.find((b) => { const t = clone(s), had = t.next; return does(t, `card ${id} ${b}`) && t.ships.some((p) => p.id >= had && send(t, sid(p), 'him', String(at))) }); if (b !== undefined) out.push(`card ${id} ${b} ${at}`) }
    else if (K.torp || K.mine) out.push(...once.map((b) => `card ${id} ${b}`), ...(K.torp && inTube(s, id) ? [`card ${id} bow`] : []))
    else if (['again', 'rerun', 'roll'].includes(plain(id)) && marksOf(s, id).includes('me')) out.push(`card ${id} me`)
  }
  return out
}
/** The worst he can do from s, in which he has gone his way and may order the rest: { top, freed }, freed: once he has broken the Grapple that holds him; and { topCards, freedCards }, the same with cards out of his hand. None of a kind: not there.
 *  A plan is where each of his ships goes (`him 3`, `s7`, `c12,5`, as send() takes it) and what his orders are spent on (does). It begins with all of them at one part of her, for each part, and then one ship or one order is changed at a time as long as that makes it worse. */
function* worst(s) {
  const { him } = s, enough = Math.min(s.lights, s.parts.includes('bulkheads') ? PARTS.bulkheads.most : 99), tried = new Map(), best = {}, can = new Map(), key = (x, y) => `c${x + s.ox},${y + s.oy}`
  const sent = (t, id, to) => send(t, id, ...to.split(' ')), able = (id, all) => { const t = clone(s); return them(t, () => all.filter((to) => sent(t, id, to))) } // as often as he likes: it goes from where it lay as the turn began
  const spacesOf = (id) => them(s, () => { const p = s.ships.find((q) => sid(q) === id); return [...ways(s, p)].sort((a, b) => a[1] - b[1]).filter(([, far]) => far).map(([n]) => [n % W, Math.floor(n / W)]) }), places = (id) => spacesOf(id).map((at) => key(...at)) // the nearest first
  /** A Minelayer leaves its mine where it lay, and a bettered one three of them across the way it goes: the nearest place each way. */
  const leaves = (id) => { const p = him.ships.find((q) => sid(q) === id), near = new Map(); for (const [x, y] of spacesOf(id)) { const way = facing(x - p.x, y - p.y); if (!near.has(way)) near.set(way, key(x, y)) } return [...near.values()] }
  /** Where it goes that a gun of his has its way: before his bow, behind his stern, over to his other side, or aboard, the nearest of each; nothing for a ship that lies in no gun's way. */
  const aside = (id) => them(s, () => { const p = s.ships.find((q) => sid(q) === id), [t, o] = rel(s, p.x, p.y); if (Math.abs(t) > 3) return []; const all = [...ways(s, p)].map(([n, far]) => { const x = n % W, y = Math.floor(n / W); return { to: key(x, y), far, at: rel(s, x, y) } }).sort((a, b) => a.far - b.far); return [({ at }) => at[0] > 3, ({ at }) => at[0] < -3, ({ at }) => at[1] * o < 0].flatMap((is) => all.find(is)?.to ?? []) }).concat(able(id, [0, 1, 2, 3, 4, 5].map((b) => `b${b}`)).slice(0, 1))
  for (const p of him.ships) {
    const K = CARDS[p.card], id = sid(p); if (p.card === 'claw') continue // one that is held stays, and works all the same
    const works = !p.rests && !!(K.hits || K.boards || K.shoves || K.sends), torpedo = works && K.sends && p.age % K.sends === 0
    can.set(id, { works, torpedo, boards: works && K.boards > 1, good: works ? able(id, PARTS_OF.map((at) => `him ${at}`)) : K.lays && !p.rests ? leaves(id) : K.hauls ? them(s, () => brings(s, s.ships.find((q) => sid(q) === id))) : [], more: works ? [...able(id, s.ships.map(sid)), ...(torpedo ? places(id) : [])] : [] }) // good: worth a thought in every plan. more: only where it has shown that it changes something, and at the end
  }
  const hitsOf = (id) => CARDS[him.ships.find((p) => sid(p) === id).card].hits ?? 0
  const ids = [...can.keys()], acts = [...(him.bays.some((c) => c?.what === 'gun') ? ['fire'] : []), ...him.guns.flatMap((c, b) => (c && !him.shut[b] ? [`load ${b}`] : [])), ...ids.filter((id) => can.get(id).works).map((id) => `x2 ${id}`)]
  const does1 = (t, plan) => them(t, () => { for (const id of ids) if (plan.to[id]) sent(t, id, plan.to[id]); return sorted(plan.acts).every((a) => does(t, a)) })
  const play = (plan) => {
    const k = `${ids.map((id) => plan.to[id] ?? '')} ${sorted(plan.acts)}`; if (tried.has(k)) return tried.get(k)
    const t = clone(s), r = does1(t, plan) ? { ...plan, ...plays(t) } : null; tried.set(k, r); if (r) { const lies = new Map(t.him.ships.map((p) => [sid(p), [p.x, p.y]])); r.by = r.by.map((q) => (lies.has(q.id) ? { ...q, at: lies.get(q.id) } : q)) }
    if (r) { const kind = (r.freed ? 'freed' : 'top') + (plan.acts.some((a) => kindOf(a) === 'card') ? 'Cards' : ''), had = best[kind]; if (!had || r.n > had.n || (r.n === had.n && r.v > had.v)) best[kind] = r } return r
  }
  const done = (more = '') => best[`top${more}`]?.n >= enough && (!him.grip || best[`freed${more}`]?.n >= enough) // it is her end already, or all that her Bulkheads let through
  function* climb(now, to, acts, more) {
    for (let still = false; !still && !done(more);) {
      still = true
      const take = function* (list) { let q = now; for (const plan of list) { const r = play(plan); yield; if (r?.v > q.v) q = r } if (q !== now) { now = q; still = false } }
      yield* take(acts.filter((a) => !now.acts.includes(a)).flatMap((a) => [[...now.acts, a], ...(!now.acts.includes('fire') && (kindOf(a) === 'load' || CARDS[a.split(' ')[1]]?.gun) ? [[...now.acts, a, 'fire']] : []), ...now.acts.map((b) => [...now.acts.filter((c) => c !== b), a])]).map((acts) => ({ to: now.to, acts })))
      yield* take(now.acts.filter((a) => /^card \S+ \d (\d|bow|stern)$/.test(a)).map((a) => ({ to: now.to, acts: now.acts.map((b) => (b === a ? `${a} x2` : b)) }))) // a ship just laid, twice
      for (const id of ids) yield* take([undefined, ...to(id)].filter((to) => to !== now.to[id]).flatMap((to) => [now.acts, ...((to?.[0] === 's' || (to && can.get(id).boards)) /* a Pod that works twice takes the bay in one turn */ && !now.acts.includes(`x2 ${id}`) ? [[...now.acts, `x2 ${id}`]] : [])].map((acts) => ({ to: { ...now.to, [id]: to }, acts }))))
    }
    return now
  }
  const bare = play({ to: {}, acts: [] }), starts = new Map([['', bare]]), shoots = [...him.bays.map((c) => c?.card), ...him.guns, ...him.hand.map((c) => c.id)].some((id) => CARDS[id]?.gun), lanes = [...new Set(bare.lanes.map(([x, y]) => key(x, y)))]; yield
  const cleared = {}; for (const id of ids) {
    const q = can.get(id), places = shoots ? aside(id) : []; q.good.push(...places); if (places.length) cleared[id] = places[0] // it lies before the guns of one side, and goes from there
    q.more.push(...able(id, lanes)) // it stands in the way of a torpedo that would silence a gun of his
    for (const to of q.more) for (const spent of [[], ...(q.torpedo || q.boards ? [[`x2 ${id}`]] : []), ...(lanes.includes(to) && acts.includes('fire') ? [['fire']] : [])]) { const r = play({ to: { [id]: to }, acts: spent }); yield; if (r?.v > bare.v) { q.good.push(to); if (spent.length) starts.set(`${id} ${to}`, r) } }
  }
  /** Her Guard Flights, and the two of his that lose least by going for one of them first: with only one of his ships changed at a time nothing came of that. (Until 25 December 2026: "up to 2", and his Drones took the Guard Flight and his Bombers behind them 3. A player.) */
  const wards = s.ships.filter((p) => CARDS[p.card].guards).map((p) => [sid(p), ids.filter((id) => can.get(id).works && can.get(id).more.includes(sid(p))).sort((a, b) => hitsOf(a) - hitsOf(b)).slice(0, 2)]); for (const [h, able] of wards) for (const id of able) can.get(id).good.push(h)
  const filled = (row, not) => { const to = {}, free = row.map((at) => `him ${at}`); for (const id of ids.filter((id) => id !== not).sort((a, b) => hitsOf(b) - hitsOf(a))) { const i = free.findIndex((at) => can.get(id).good.includes(at)); if (i >= 0) [to[id]] = free.splice(i, 1) } return to } // one place for each, and the hardest blow has the first
  for (const row of ROWS) { const to = {}; for (const id of ids) { const at = row.map((at) => `him ${at}`).find((at) => can.get(id).good.includes(at)); if (at) to[id] = at } for (const plan of [to, filled(row), ...wards.flatMap(([h, able]) => able.map((id) => ({ ...filled(row, id), [id]: h })))]) { const r = play({ to: plan, acts: [] }); yield; if (r) starts.set(JSON.stringify(plan), r) } }
  const clears = [bare]; if (shoots) for (const shot of [[], ['fire'], ...acts.filter((a) => kindOf(a) === 'load').map((a) => [a, 'fire'])]) { const r = play({ to: cleared, acts: shot }); yield; if (r) clears.push(r) }
  const apart = clears.reduce((a, b) => (b.v > a.v ? b : a)); starts.set('apart', apart) // all of them out of the way of his guns
  /** Those of hers without whom this plan would do more: they lie before a gun, guard, or strike whoever strikes. Each of his that can get at them has them for a target. true: there is one. */
  const hinder = function* (plan) { let found = false; for (const h of s.ships.map(sid)) if (ids.some((id) => can.get(id).more.includes(h))) { const t = clone(s); t.ships = t.ships.filter((p) => sid(p) !== h); if (does1(t, plan) && plays(t).v > plan.v + 0.2) { found = true; for (const id of ids) if (can.get(id).more.includes(h) && !can.get(id).good.includes(h)) can.get(id).good.push(h) } yield } return found }
  /** The very space: of those beside her or beside a ship of hers, some leave a gun of his its way and the nearest does not; and whoever lies in the way of his guns may go anywhere. */
  const beside = (id) => spacesOf(id).filter(([x, y]) => partOf(s, x, y) !== null || s.ships.some((q) => Math.abs(q.x - x) + Math.abs(q.y - y) === 1)).map((at) => key(...at))
  const spaces = function* (plan) {
    let now = plan; for (const id of ids) {
      const t = clone(s); them(t, () => { t.ships = t.ships.filter((p) => sid(p) !== id) }); const bars = does1(t, { to: { ...now.to, [id]: undefined }, acts: now.acts.filter((a) => a !== `x2 ${id}`) }) && plays(t).v > now.v + 0.2; yield
      for (const to of bars ? places(id) : beside(id)) { const r = play({ to: { ...now.to, [id]: to }, acts: now.acts }); yield; if (r?.v > now.v) { now = r; can.get(id).good.push(to) } }
    } return now
  }
  const good = (id) => can.get(id).good, ends = []; for (const r of [...starts.values()].sort((a, b) => b.v - a.v).slice(0, 3)) ends.push(yield* climb(r, good, acts))
  if (!done()) { yield* hinder(best.top ?? best.freed); const shots = new Set([apart]); for (const r of new Set(clears.slice(1))) if (yield* hinder(r)) shots.add(r) // also where the shot alone does nothing yet
    for (const r of new Set([best.top ?? best.freed, ...shots])) yield* climb(r, good, acts)
    if (shoots) for (const r of new Set([best.top ?? best.freed, ...clears.slice(1)])) { const q = yield* spaces(r); if (q !== r) yield* climb(q, good, acts) } }
  const cards = done() ? [] : them(s, () => lays(s)); if (!cards.length) return best
  // as many guns at one side as he has orders and bays for: laid one by one, a dearer one took the orders of two
  const guns = him.hand.map((c) => c.id).filter((id) => CARDS[id].gun && CARDS[id].cost === 1).sort((a, b) => CARDS[b].brings - CARDS[a].brings), from = best.top ?? best.freed, sides = []
  for (const q of [0, 3]) for (let k = 1; k <= Math.min(him.orders, guns.length); k++) {
    const laid = them(s, () => [1, 0, 2].map((i) => q + i).filter((b) => fits(s, guns[0], b))).slice(0, k).map((b, i) => `card ${guns[i]} ${b}`); if (laid.length < k) continue
    for (const last of [[], ['fire']]) for (const kept of [from.acts.filter((a) => a !== 'fire'), []]) { for (const to of [from.to, ...(apart === bare ? [] : [{ ...from.to, ...cleared }])]) { const r = play({ to, acts: [...kept, ...laid, ...last] }); yield; if (r) sides.push(r) } }
  }
  const [side] = sides.sort((a, b) => b.v - a.v); if (side) { const there = [...new Set(side.lanes.map(([x, y]) => key(x, y)))]; for (const id of ids) can.get(id).good.push(...able(id, there).filter((to) => !can.get(id).good.includes(to))); yield* hinder(side) }
  // two things that come to nothing one at a time: a card that lets torpedoes run twice, with a torpedo that only then arrives, laid or sent; and a gun laid behind a ship of his that has gone aside for it, which is `clears` (25 December 2026: 0 told and 10 came)
  const pairs = [], rerun = cards.find((a) => plain(a.split(' ')[1]) === 'rerun'); if (rerun) for (const plan of [...cards.filter((a) => CARDS[a.split(' ')[1]].torp).map((a) => ({ to: from.to, acts: [rerun, a] })), ...ids.filter((id) => can.get(id).torpedo).flatMap((id) => places(id).map((to) => ({ to: { ...from.to, [id]: to }, acts: [rerun] })))]) { const r = play(plan); yield; if (r?.v > from.v) pairs.push(r) }
  for (const r of new Set([from, ...ends, ...clears.slice(1, 2), ...pairs.sort((a, b) => b.v - a.v).slice(0, 2), ...(side ? [side] : [])])) yield* climb(r, good, [...new Set(['fire', ...acts, ...cards])], 'Cards')
  return best
}
/** all: every place where he can lie then, [{ by, go, needs, cells, state: the board as that turn of his begins }]. Gives them back with `most`, `who` and `laid`, as the head of this file tells it. */
export function* most(all) {
  const out = [], held = new Map() // while a Grapple holds him he lies in one place, or in another once he has broken it: one search finds both
  for (const { state, ...way } of all) {
    if (state.over) { out.push({ ...way, most: null, who: [], laid: null }); continue }
    const card = way.needs?.filter((id) => CARDS[id]) ?? [], kind = way.needs?.[0] === 'free' ? 'freed' : 'top', key = `${way.by} ${way.needs?.filter((id) => id !== 'free') ?? ''}`; let r = held.get(key)
    if (!r) {
      const s = clone(state); s.him.hand = [...s.him.deck, ...s.him.pile, ...s.him.hand.map((c) => c.id)].map((id, i) => ({ uid: `l${i}`, id })); s.him.deck = []; s.him.pile = [] // any five of these, and which is his to know
      r = them(s, () => { onward(s); return goes(s, way) }) ? yield* worst(s) : {}; if (state.him.grip) held.set(key, r)
    }
    const { n = r.top || r.freed ? 0 : null, by: who = [] } = r[kind] ?? {}, more = r[`${kind}Cards`], laid = more?.n > n ? { n: more.n, who: more.by, cards: [...card, ...more.acts.filter((a) => kindOf(a) === 'card').map((a) => a.split(' ')[1])] } : card.length && n ? { n, who, cards: card } : null
    out.push({ ...way, most: n, who, laid })
  }
  return out
}
