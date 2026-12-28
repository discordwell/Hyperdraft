// node --test grid/shadow/test.mjs, from play/. The fight as a player meets it: what the page tells is what comes. Which promise or bug each test stands for: kept.md, in the folder of the game.
import test from 'node:test'
import assert from 'node:assert/strict'
import { D, H, RULES, W, cell, newFight } from './core.mjs'
import { swap, them } from './duel.mjs'
import { rel } from './ships.mjs'
import * as rules from './rules.mjs'
import { board } from './lessons.mjs'
import { dull } from './captain.mjs'
import { bare, gun, none, press, put, shipOf, torpedo } from './bare.mjs'
import { CARDS, PARTS } from './cards.mjs'
import { WORDS } from './words.mjs'
import { acts, rows, ways } from '../board/acts.js'
import { bodies, future } from '../board/future.js'

const { see, step, legal, over } = rules
const dice = (seed) => () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x7fffffff }
const die = dice(77), pick = (list) => list[Math.floor(die() * list.length)], ofAKind = (keys) => { const kind = pick([...new Set(keys.map((k) => k.kind))]); return pick(keys.filter((k) => k.kind === kind)) }
/** Deals out all of them, one after the other and in any order, before one comes again. */
const shoe = (ids) => { let left = []; return (n) => Array.from({ length: n }, () => { if (!left.length) left = ids.map((id) => [die(), id]).sort(([a], [b]) => a - b).map(([, id]) => id); return left.pop() }) }
/** His orders by random keys, in his own chair; may: which of them. */
const his = (s, may = () => true) => { const keys = []; for (let t = rules.turned(s), i = 0; i < 6; i++) { const open = legal(t).filter((k) => k.kind !== 'end' && may(k)); if (!open.length) break; const { key } = ofAKind(open); t = press(t, key); keys.push(key) } return `his:${keys.join(';')}` }

/** A few turns of every fight there is by random keys, with every card and every part dealt out in turn: s, what stood there as End turn was pressed, v, what the page told of it, and next and events, what came. */
const TURNS = [], LAID = new Set(), ABOARD = new Set(), ALL = Object.keys(CARDS).filter((id) => CARDS[id].order !== 'none')
{
  const cards = shoe(ALL), parts = shoe(Object.keys(PARTS)), deals = () => [...ALL.filter((id) => !LAID.has(id)).slice(0, 4), ...cards(8)] // what nobody could lay yet comes again
  for (const [n, id] of Object.keys(rules.FOES_OF).entries()) {
    const has = parts(2); let s = rules.start(n + 1, id, 'regular', { deck: deals(), parts: has, lights: 60, of: 60, ...(n % 3 && { ship: n % 3 === 1 ? 'rake' : 'coldstart' }) /* some in a ship one can set out in: what its arm does, and what a bay does that wakes, is told and comes like all else */ }); for (const p of has) ABOARD.add(p)
    for (let turn = 1; turn < 10 && !over(s);) {
      if (s.waits) { s = press(s, his(s)); continue }
      const keys = legal(s), idOf = (k) => s.hand.find((c) => c.uid === k.card)?.id, fresh = keys.filter((k) => k.kind === 'card' && !LAID.has(idOf(k))), k = fresh.length ? pick(fresh) : ofAKind(keys)
      if (k.key !== 'end') { if (k.kind === 'card') LAID.add(idOf(k)); s = press(s, k.key); continue }
      const v = see(s), { state: next, events } = step(s, 'end'); TURNS.push({ s, v, next, events, at: `${id}, turn ${turn++}` }); s = next
    }
  }
}
const some = (n, may = () => true) => TURNS.filter(may).filter((_, i) => i % n === 0), hitsOn = (events, id) => events.filter((e) => e.t === 'hit' && e.to === id), sum = (list, n) => list.reduce((a, q) => a + n(q), 0), sorted = (cells) => cells.map(String).sort().join()
/** What a great ship loses in a turn: by what hits it, by what breaks it and by a ram. */
const loses = (events, id) => sum(events, (e) => ((e.t === 'hit' && e.to === id) || (e.t === 'breaks' && e.id === id) ? e.dmg : e.t !== 'ram' ? 0 : e.to === id || (e.by === 'both' && id === 'me') ? e.dmg : e.cost))
/** Who holds the end of an act is drawn along when she is too far away: the one time a great ship lies where nothing said it would. */
const drawn = (s) => s.captain?.stays && Math.max(Math.abs(s.x - s.him.x), Math.abs(s.y - s.him.y)) >= RULES.kept

test('what the page says End turn will do is what it does: where everybody lies, what everybody loses, who is gone and how', () => {
  assert.deepEqual([ALL.filter((id) => !LAID.has(id)), Object.keys(PARTS).filter((id) => !ABOARD.has(id))], [[], []], 'every card was laid and every part was aboard')
  for (const { s, v, next, events, at } of TURNS) {
    const w = see(next), gone = (id) => { const why = events.find((e) => e.t === 'gone' && e.id === id)?.why ?? null; return why === 'destroyed' ? 'lost' : why }, lies = (list, id) => list.find((q) => q.id === id), over = next.over === 'lost'
    if (over) { assert.ok(rules.falls(s) >= v.me.hull, `${at}: her end was told`); continue } // what comes after it is told to nobody
    assert.equal(rules.falls(s), loses(events, 'me'), `${at}: what it costs her`)
    for (const id of s.him && !events.some((e) => e.why === 'half') /* his front is gone, and he is his back */ ? ['me', 'him'] : ['me']) assert.equal(w[id].hull, Math.max(events.some((e) => e.t === 'holds' && e.id === id) ? 1 : 0 /* both fell, and she stands with her last one */, v[id].hull - loses(events, id)), `${at}, ${id}: hull`)
    for (const p of v.ships) assert.deepEqual([lies(w.ships, p.id)?.cell ?? null, gone(p.id)], [p.next, p.ends], `${at}, ${p.kind}: where it lies, how it ends`)
    for (const f of v.foes) assert.deepEqual([lies(w.foes, f.id)?.cells ?? null, gone(f.id), sum(hitsOn(events, f.id), (e) => e.n)], [f.next, f.ends === 'destroyed' ? 'lost' : f.ends, f.reached], `${at}, ${f.kind}: where it lies, how it ends, what reaches it`)
    if (s.him) assert.deepEqual(events.filter((e) => e.t === 'new' && e.due).map((e) => e.piece.kind).sort(), v.comes.filter((q) => q.in === 1).map((q) => q.kind).sort(), `${at}: who comes to him, and nobody before the turn that is told`) // 23 December 2026: with nobody else out it came at once
    for (const id of s.him ? ['me', 'him'] : []) {
      assert.deepEqual(w[id].cells, v[id].then.cells, `${at}, ${id}: where it lies`)
      for (const [side, a] of Object.entries(v[id].armor)) { const hits = hitsOn(events, id).filter((e) => e.side === side), through = hits.filter((e) => e.n > e.armor); assert.deepEqual([sum(hits, (e) => e.n), sum(through, (e) => e.dmg), [...new Set(through.flatMap((e) => e.card ?? []))]], [a.reached, a.hull, a.takes], `${at}, ${id}, ${side}: what reaches it, what it costs, which card takes it`) }
    }
    const held = v.ram || drawn(next) || (s.slide && events.some((e) => e.t === 'held' || (e.t === 'shove' && e.id === 'him' && e.by === 'me'))), free = v.him?.end?.id === 'fall' /* she lies a space beside her way there: arrows show it */ || events.some((e) => e.why === 'half')
    if (!held && !free) for (const id of s.him && !next.over ? ['me', 'him'] : next.over ? [] : ['me']) { const way = new Set(v[id].shadow.map(String)); assert.ok(w[id].cells.every((c) => way.has(String(c))), `${at}, ${id}: lies in the way that was drawn`) }
  }
})

test('the turn after it: he lies in one of the places that are drawn, along the way that is drawn there, and it costs her what is told', () => {
  for (const { s, next, at } of TURNS.filter(({ s, next }) => !next.over && !s.him?.helm /* what he has sealed is told nowhere */)) { const then = step(s.him ? press(next, 'his:') : next, 'end'), n = rules.losses(s, 2)[1]?.n ?? 0, came = loses(then.events, 'me'); assert.ok(n === came || (n > came && then.state.over === 'lost'), `${at}: told ${n}, came ${came}`) }
  for (const { s, v, next, at } of some(2, ({ s, v, next }) => s.him && !v.ram && !next.over)) {
    const now = press(next, his(next)), { state: t, events } = step(now, 'end'), way = see(now), there = see(t), pushed = (id) => events.some((e) => e.id === id && (e.t === 'held' || (e.t === 'shove' && e.by[0] === 's'))); if (way.ram || t.over || drawn(t) || pushed('him') || events.some((e) => e.t === 'parts')) continue
    assert.ok([...v.him.cone, ...v.him.also].some((q) => sorted(q.cells) === sorted(there.him.cells)), `${at}: he lies where he could`)
    const q = v.him.cone.filter((c) => sorted(c.cells) === sorted(there.him.cells)); assert.ok(!q.length || q.some((c) => sorted(c.sweeps) === sorted(way.him.shadow)), `${at}: what he passes over`)
  }
  assert.deepEqual([10, 11].map((far) => { // her Corvette rests beside the Grapple that holds her and goes back to his bow by itself: at 10 he rams her, at 11 he does not come so far (24 December 2026: told wrong in 2 of 29)
    const s = bare([far, 0, 2], { grip: 2 }), claw = put(s, 'claw', cell(s, 3, -2), { on: 'him', keep: [3, -2] }, true); put(s, 'corvette', cell(s, 4, -2), { on: Number(claw.slice(1)), rests: 1, last: { id: 'him', at: 'bow' } })
    const after = press(s, 'end'), came = after.lights - press(after, 'his:', 'end').lights; assert.equal(rules.losses(s, 2)[1].n, came, `at ${far}`); return came > 0
  }), [true, false])
})

test('a key that is offered is taken and changes nothing in the state it is given, a card that cannot be laid somewhere says why, and nobody lies on anybody', () => {
  for (const { s, v, at } of TURNS) {
    const lie = [...v.me.cells, ...(v.him?.cells ?? []), ...v.foes.flatMap((f) => f.cells), ...v.ships.map((p) => p.cell)].map(String); assert.equal(new Set(lie).size, lie.length, `${at}: somebody lies on somebody`)
    for (const q of [...v.foes, ...v.small]) assert.ok((WORDS.kinds[q.kind] ?? WORDS.cards[q.kind])?.text, `${q.kind} has no words`)
    const keys = legal(s), was = JSON.stringify(s); step(s, ofAKind(keys).key); assert.equal(JSON.stringify(s), was, at)
    for (const q of rules.worth(s)) assert.ok(keys.some((k) => k.key === q.key), q.key)
    for (const c of v.hand) for (const { cells: [own], bay } of v.me.bays) assert.ok(keys.some((k) => k.card === c.uid && k.to.own?.some((q) => String(q) === String(own))) || rules.refuses(s, c.uid).some((r) => String(r.to.own ?? r.to.cell) === String(own)), `${at}: ${c.id} on bay ${bay}: no key and no reason`)
  }
  let s = rules.start(1, 'road.minefield', 'regular', { deck: ['grapple2'] }); s = press(s, legal(s).find((k) => k.kind === 'card' && k.to.id).key, 'end'); const layer = s.foes.find((f) => f.to.lays); put(s, 'burglar', [layer.x + 1, layer.y], { on: layer.id })
  const was = JSON.stringify(s), { events } = step(s, 'end'); assert.ok(events.some((e) => e.how === 'rob') && events.some((e) => e.by === 'grapple'), 'one is robbed and one is drawn'); for (const { key } of legal(s)) step(s, key); assert.equal(JSON.stringify(s), was) // 25 December 2026: a theft that was only tried took the mine of a Minelayer, and a Grapple+ the way of a foe, on the page and in the saved run
})

const brought = (hits) => sum(hits, (e) => (e.side || e.took !== undefined ? e.n : e.dmg)) // a side of a great ship and a foe that breaks by its size count all that comes in one turn
test('what an order is said to do to one of his before it is given is what it does', () => {
  let breaks = 0, brings = 0
  for (const { s, v, events: before, at } of some(2)) {
    const sends = legal(s).filter((k) => k.kind === 'send' && k.to.id), was = new Set(before.filter((e) => e.t === 'gone' && e.why === 'destroyed').map((e) => e.id))
    if (sends.length) {
      const { key, ship, to: { id } } = pick(sends), told = rules.does(s, key), { state, events } = step(press(s, key), 'end'), gone = events.filter((e) => e.t === 'gone'), why = gone.find((e) => e.id === ship)?.why ?? null; breaks += told.breaks.length
      if (id === 'him' || [...v.foes, ...v.ships].some((q) => q.id === id)) assert.equal(sum(told.work.filter((w) => w.to === id), (w) => w.lands ?? 0), brought(hitsOn(events, id).filter((e) => e.by === ship)), `${at}, ${key}: what comes to him`)
      if (state.over !== 'lost') assert.deepEqual(told.breaks, gone.filter((e) => e.why === 'destroyed' && ![ship, 'me'].includes(e.id) && !was.has(e.id)).map((e) => e.id), `${at}, ${key}: who breaks of it`) // in the turn that ends her it is told as if she came through
      if (state.over !== 'lost' || why) assert.equal(told.ends, why === 'destroyed' ? 'lost' : why, `${at}, ${key}: how it ends`)
    }
    for (const [side, q] of Object.entries(rules.brings(s) ?? {}).filter(([, q]) => q.can.length).slice(0, 1)) { // everything that could be brought to a side of his
      assert.equal(q.now, v.him.armor[side].reached); const c = pick(q.can), then = see(press(s, c.id === 'fire' ? 'fire' : c.key)), a = then.him.armor[side]; brings++
      if (c.id === 'fire') assert.equal(a.reached, q.now + c.n); else assert.deepEqual([a.by.find((b) => b.id === c.id)?.n ?? 0, then.ships.find((p) => p.id === c.id).ends], [c.n, c.ends], `${at}, ${c.card} to ${side}`)
    }
  }
  assert.ok(breaks && brings, `${breaks} broken, ${brings} brought`)
})

/** What each thing costs her in this turn, with hull enough to see all of it. */
const costs = (s) => { const by = new Map(), add = (id, n) => by.set(id, (by.get(id) ?? 0) + n); for (const e of step(rules.afloat(s), 'end').events) { if (e.t === 'hit' && e.to === 'me') add(CARDS[e.by]?.gun ? 'guns' : e.by, e.dmg); if (e.t === 'ram' && e.by !== 'me') add('ram', e.dmg) } return by }
test('what an order is said to stop of what comes at her is what it stops, and no more is said', () => { // 24 December 2026: "Stops it" stood over spaces from which it stopped nothing
  let stands = 0; const blocks = (s, keys, at) => {
    const cost = costs(s); for (const { key } of cost.size ? keys(legal(s).filter((k) => k.kind === 'send' && k.to.cell && !k.again)) : []) { // a ship of hers sent to a space
      const told = rules.stands(s, key).stops.filter((o) => o.in === 1), is = costs(press(s, key))
      for (const [id, n] of cost) { const left = is.get(id) ?? 0, o = told.find((o) => o.id === id); if (left < n) { stands++; assert.deepEqual([o?.left, o?.of], [left, n], `${at}, ${key}: what is left of ${id}`) } else assert.ok(!o || o.left === o.of, `${at}, ${key}: it stops nothing of ${id}`) }
    }
  }
  for (const { s, at } of TURNS) if (!s.him?.helm /* what he has sealed is told nowhere */) blocks(s, (all) => (all.length ? [1, 2, 3, 4, 5].map(() => pick(all)) : []), at)
  const shot = bare([14, 0]), loaded = bare([0, 5], {}, { fire: 1 }); torpedo(shot, cell(shot, 0, -8), (shot.face + 1) % 4, { run: 6 }); torpedo(shot, cell(shot, -5, 0), shot.face); put(shot, 'corvette', cell(shot, 0, -4)); put(shot, 'corvette', cell(shot, -4, 2)) /* two spaces from the way of the one astern */; blocks(shot, (all) => all, 'two torpedoes'); assert.ok(stands)
  for (const { s, at } of some(6)) for (const q of rules.stops(s).slice(0, 1)) { assert.equal(costs(s).get(q.id) ?? 0, q.hurts, `${at}: what ${q.id} takes`); for (const d of q.by.slice(0, 3)) assert.equal(costs(press(s, ...d.keys)).get(q.id) ?? 0, d.left, `${at}, ${d.keys}: what is left of it`) } // a card, a gun or a ship of hers, whatever she has
  for (const b of [0, 1, 2]) { loaded.him.bays[b] = gun(); loaded.bays[b + 3] = gun('corvette') } assert.equal(rules.stops(loaded)[0].hurts, costs(loaded).get('guns'), 'three cards that go for his guns are no hull') // it said 1 where nothing came (25 December 2026)
})

const great = (id) => ['me', 'him'].includes(id), about = (a) => [a.id, a.piece?.id, a.on, ...a.with.map((w) => w.id), ...a.does.map((d) => d.to ?? d.id), ...(a.same ? about(a.same) : [])].filter((id) => id != null)
test('a turn is seen as it happened: nothing is left out or seen twice, nobody who is gone comes back, and a great ship that is lost is the last thing in it', () => {
  const hers = bare([0, -6, 1], { lights: 1 }), shoot = bare([0, 14]); for (const [y, his] of [[6, false], [7, true]]) put(shoot, 'corvette', cell(shoot, 0, y), {}, his)
  const more = Object.entries({ 'her own end': hers, 'two Corvettes that break each other': shoot }).map(([at, s]) => { const { state: next, events } = step(s, 'end'); return { v: see(s), next, events, at } }); assert.equal(more[0].next.over, 'lost'); assert.equal(more[1].events.filter((e) => e.t === 'gone').length, 2)
  for (const { v, next, events, at } of [...TURNS, ...more]) {
    const list = acts(events, bodies(v)), seen = rows(list, great), nth = (all) => all.map((a) => list.indexOf(a)), inOrder = (ns) => ns.toSorted((a, b) => a - b), small = [...new Set(list.flatMap(about))].filter((id) => !great(id)); assert.deepEqual(inOrder(nth(seen)), list.map((_, i) => i), at)
    for (const id of small) { const own = nth(seen.filter((a) => about(a).includes(id))); assert.deepEqual(own, inOrder(own), `${at}: what befell ${id}`) }
    for (const id of ['me', 'him']) { const hits = (all) => all.flatMap((a) => a.does.filter((d) => d.t === 'hit' && d.to === id)); assert.deepEqual(hits(seen), hits(list), `${at}: the hits on ${id}`) }
    for (let i = 0, side; i < seen.length; i += side?.n ?? 1) { side = ways(seen, i, great); if (!side) continue; assert.deepEqual(inOrder(nth(side.all.flat())), inOrder(nth(seen.slice(i, i + side.n))), at); for (const id of small) assert.ok(side.all.filter((way) => way.some((a) => about(a).includes(id))).length < 2, `${at}: ${id} goes two ways at once`) }
    for (const [i, a] of list.entries()) for (const d of a.does.filter((d) => d.t === 'gone' && d.why === 'destroyed')) assert.ok(!list.slice(i + 1).some((b) => b.id === d.id && b.do === 'work'), `${at}: ${d.id} is lost and works after it`)
    for (const a of list.filter((a) => a.do === 'side')) for (const d of a.does) { const n = Math.round(d.f * a.lines.length); assert.ok(a.lines[n - 1] && a.lines[n - 1].bay !== a.lines[n]?.bay, `${at}: a bay hits when all its lines are there`) }
    const lost = events.find((e) => e.t === 'gone' && great(e.id) && e.why === 'destroyed'); if (lost && next.over) assert.deepEqual([list.at(-1).do, list.at(-1).id], ['dies', lost.id], at)
  }
})

test('he plays fair: what he has sealed and what he holds is nowhere on the page, what is told of his orders is what he orders, and he orders the same whatever she holds', () => {
  const page = (s) => [see(s), rules.losses(s), rules.veiled(s)]
  for (const id of ['match.headlong', 'match.first', 'match.salvo']) {
    const s = rules.start(3, id), [on, port, starboard] = ['', 'wheel:-1', 'wheel:1'].map((key) => step(s, `his:${key}`)); assert.deepEqual(page(port.state), page(starboard.state), `${id}: his swing`); assert.deepEqual(port.events, starboard.events); assert.deepEqual(see(on.state).him, see(port.state).him, `${id}: whether he swings`)
    for (const card of ['call', 'call2']) for (const by of [-1, 1]) { const [a, b, c] = [port, starboard, on].map(({ state }) => press({ ...state, hand: [{ uid: 'c', id: card }] }, `card:c:call${by}`)); assert.deepEqual(page(a), page(b), `${card}: whether it is right`); assert.deepEqual(see(a).him.called, see(c).him.called) }
    const told = step(s, 'his'), keys = rules.minds.captain(rules.veiled(rules.turned(s)), s.captain.temper).filter((k) => k !== 'end'); assert.deepEqual(told.events, step(s, `his:${keys.join(';')}`).events) // 23 December 2026: thousands of events, his sealed swing among them
const all = [...s.deck, ...s.hand.map((c) => c.id)] /* he may count her cards, as she may his: which of them are in the hand is hers alone */, other = { ...s, hand: s.hand.map((c, i) => ({ ...c, id: all[i] })), deck: all.slice(s.hand.length) }; assert.notDeepEqual(other.hand, s.hand); assert.deepEqual(step(other, 'his').state.him, told.state.him, `${id}: what she holds`)
    const { him } = on.state, his = [...him.deck, ...him.hand.map((c) => c.id)], swapped = { ...on.state, him: { ...him, hand: him.hand.map((c, i) => ({ ...c, id: his[i] })), deck: his.slice(him.hand.length) } }; assert.notDeepEqual(swapped.him.hand, him.hand); assert.deepEqual(page(swapped), page(on.state), `${id}: what he holds`)
  }
})

const came = (s, keys) => s.lights - press(s, `his:${keys}`, 'end').lights
test('what he can do to her next turn with what lies open is not more than what is told of it', () => { // a fresh player, 23 December 2026: "next turn −1", and it was 7
  const low = [], turns = some(3, ({ s, next }) => s.him && !next.over), open = (k) => ['send', 'twice', 'fire', 'load'].includes(k.kind) || /^(ring|tugs):/.test(k.key) // everything but his cards
  for (const { v, next, at } of turns) {
    const { sure, most, by } = v.later; assert.ok(most >= sure); if (sum(by, (q) => q.hull) !== most) low.push(`${at}: ${most}, and not who brings it`)
    const worst = Math.max(...[1, 2, 3].map(() => Math.min(next.lights, came(next, his(next, open).slice(4))))); if (worst > most) low.push(`${at}: told ${most}, came ${worst}`)
  }
  assert.ok(low.length <= turns.length / 100, `${low.length} of ${turns.length}: ${low.join('; ')}`) // it is a search, and may miss one of a hundred
})
/** A match in which he comes up beside her with a loaded gun and three Corvettes. */
const abeam = (hers = {}, him = {}) => { const s = bare([4, 4, 2], { face: 0, x: 19, y: 23, speed: 2, lights: 16, lightsMax: 30, ...hers }, { speed: 3 }, 'match.onepass'); Object.assign(s.him, { bays: [null, null, null, null, gun('gun2'), null], deck: ['gun2'] }); for (const at of [[20, 25], [20, 29], [23, 29]]) put(s, 'corvette', at, { face: 2 }, true); return Object.assign(s, { him: { ...s.him, ...him } }) }
const far = (him = [-12, -9], parts = []) => bare(him, { speed: 2, lights: 12 }, { speed: 1, parts }, 'match.onepass')
/** Each was told too low or too high on 24 December 2026: what he has, and the orders of his that bring the most. */
const NEXT = {
  'his Throttle takes him into her stern': () => { const s = bare([-7, 0], { speed: 2 }, { speed: 2, parts: ['telegraph'] }, 'match.onepass'); return [s, () => ['ring:1']] },
  'his Minelayer leaves a mine before her bow': () => { const s = far(); put(s, 'layer', cell(s, 6, 0), { on: 'here' }, true); return [s, (keys) => keys.filter((k) => k.kind === 'send' && k.to.cell).map((k) => k.key)] },
  'his Hauler brings a torpedo that would run past her': () => { const s = far(), id = torpedo(s, cell(s, -8, 3), s.face); put(s, 'hauler', cell(s, -8, 5), { on: 'here' }, true); return [s, (keys) => keys.filter((k) => k.to?.along === id).map((k) => k.key)] },
  'a Pod takes her Decoy away before his gun': () => { const s = abeam({}, { ships: [], deck: [] }), decoy = put(s, 'decoy2', [20, 25], { on: 'here' }), pod = put(s, 'boat', [19, 25], { on: 'here' }, true); return [s, () => [`send:${pod}:${decoy};twice:${pod};fire`]] },
  'her Guard Flight stops the first of two shots': () => { const s = abeam({}, { ships: [], deck: [], bays: none(), guns: [null, null, null, 'long2', 'long2', null] }); put(s, 'guard', [19, 21], { on: 'here', keep: [0, -2] }); return [s, () => ['load:3;load:4;fire']] },
  'his Corvette that a Grapple holds works twice where it lies': () => { const s = far(), id = put(s, 'corvette', cell(s, 0, 2), { held: 3, on: 'him', last: { id: 'him', at: 4 } }, true); return [s, () => [`twice:${id}`]] },
  'his Drones take her Guard Flight, and his Bombers come through behind them': () => { const s = far(); s.bays[1] = gun('gun2'); const ward = put(s, 'guard2', cell(s, 2, -2), { on: 'here', keep: [2, -2] }), [a, b, c] = [['drones', 2, -6], ['drones', -4, -6], ['bombers', -1, -4]].map(([card, ...at]) => put(s, card, cell(s, ...at), { on: 'here' }, true)); return [s, () => [`send:${a}:${ward};send:${b}:him:0;send:${c}:him:2`]] }, // a newcomer, 25 December 2026: "up to −2", and it was 3
  'his Lead Flight counts the others that are on her': () => { const s = bare([0, 16], {}, {}, 'match.first'); for (const [card, at] of [['lead', [0, -2]], ['bombers', [4, 0]], ['bombers', [0, 2]], ['bombers', [-4, 0]]]) put(s, card, cell(s, ...at), { on: 'him', keep: at }, true); return [s, () => ['']] },
}
test('what he can do next turn is told with everything he has for it', () => {
  for (const [what, make] of Object.entries(NEXT)) {
    const [s, orders] = make(), next = press(s, 'end'), n = Math.max(...orders(legal(rules.turned(next))).map((keys) => came(next, keys))), { most } = see(s).later; assert.ok(n > 0, `${what}: it brings nothing`); assert.ok(most >= n, `${what}: told ${most}, came ${n}`)
  }
  const s = abeam(), { most, laid } = see(s).later, next = press(s, 'end'), n = came(next, `card:${next.him.hand[0].uid}:5;twice:s${next.him.ships[0].id};fire`)
  assert.ok(n > most && laid.n >= n, `with a gun that he lays and fires: told ${laid.n}, came ${n}`); assert.deepEqual(laid.cards, ['gun2'])
  const eight = Array(8).fill('guard2'), [first, ...others] = [{ deck: ['gun2', ...eight] }, { deck: [...eight, 'gun2'] }, { deck: eight, hand: [{ uid: 'h', id: 'gun2' }] }].map((him) => see(abeam({}, him)).later); for (const q of others) assert.deepEqual(q, first, 'and whether he holds it is told nowhere')
  assert.ok(most > PARTS.bulkheads.most); assert.equal(see(abeam({ parts: ['bulkheads'] })).later.most, PARTS.bulkheads.most, 'not more than her Bulkheads let through')
})

test('where a torpedo in a bay is told to meet him is where it meets him, whichever way he has sealed, and when he sails into it as well', () => { // 23 December 2026: one that lay before a bow was told to pass
  let met = 0; const on = (s) => (s.waits ? press(s, 'his:') : s)
  for (const id of ['headlong', 'spearhead', 'closing']) for (const by of [-1, 1]) for (let s = rules.start(1, `match.${id}`, 'hard', { deck: ['torpedo', 'torpedo', 'torpedo', 'torpedo', 'slow', 'slow', 'slow'] }), turn = 1; turn < 9 && !over(s); turn++) {
    let u = press(s, legal(rules.turned(s)).some((k) => k.key === `wheel:${by}`) ? `his:wheel:${by}` : 'his:'); for (let i = 0; i < 3; i++) { const cards = legal(u).filter((k) => k.kind === 'card'); if (cards.length) u = press(u, pick(cards).key) }
    const told = see(u).me.bays.filter((b) => b.windows), way = u.him.helm?.in === 2 ? by : 0, first = step(u, 'end'), hits = new Map(); let ends = Infinity
    for (let q = first, i = 1; i <= 4 /* the turn it leaves, and three of its way */; i++) { for (const e of hitsOn(q.events, 'him')) if (!hits.has(e.by)) hits.set(e.by, i); if (over(q.state)) { ends = i; break } q = step(on(q.state), 'end') }
    for (const { bay, windows } of told) { const w = windows.find((k) => k.by === way), id1 = first.events.find((e) => e.t === 'new' && e.bay === bay)?.piece.id; if (!w || w.in > ends) continue; assert.equal(w.in, hits.get(id1) ?? null, `${id}, turn ${u.turn}, bay ${bay}, he swings ${way}`); if (w.in) met++ }
    s = first.state
  }
  assert.ok(met, 'none of them met him')
})

test('a swing that a ram stops is told as stopped, and one that comes is told as coming', () => { // 23 December 2026: "She swings to port" stood there, and she never swung
  const said = [[4, 3, 0, 1], [9, 0, 2, -1]].map(([ahead, off, turn, by]) => { let s = bare([ahead, off, turn], { delay: 2, speed: 2 }, { speed: 2 }); s = press({ ...s, waits: 1 }, 'his:', `wheel:${by}`); const told = see(s).me.orders.find((o) => o.in === 2).text, comes = step(press(s, 'end', 'his:'), 'end').events.some((e) => e.t === 'turn' && e.id === 'me'); assert.equal(told, comes ? told.match(/^she swings.*/)?.[0] : 'the ram stops her swing'); return comes })
  assert.deepEqual(said.toSorted(), [false, true])
})
test('she is told to go ahead once a Grapple breaks only where she does', () => { // 25 December 2026: a Close Gun breaks it as she sets out, and she stays, but "she goes ahead" stood there and her way was drawn
  const goes = ['close', 'fighters', 'boat'].map((by) => {
    const s = bare([14, 0, 1], { delay: 2, speed: 2, grip: 2 }, { speed: 2 }), claw = put(s, 'claw', cell(s, 0, -2), { on: 'him', keep: [0, -2] }, true); if (by === 'close') s.bays[1] = gun(by); else put(s, by, cell(s, 0, -3), { on: Number(claw.slice(1)), boards: claw, boarded: 1 })
    const { me } = see(s), { state, events } = step(s, 'end'), way = new Set(me.shadow.map(String)), went = events.some((e) => e.t === 'go' && e.id === 'me'); assert.ok(!shipOf(state, claw), `${by} breaks it`); assert.match(me.orders[0].text, went ? /^the Grapple breaks: she goes ahead/ : /^the Grapple breaks$/); assert.ok(see(state).me.cells.every((c) => way.has(String(c))), `${by}: her way`); return went
  }); assert.deepEqual(goes, [false, true, true])
})
test('whoever has rammed lies still the whole next turn, whatever he holds', () => { // 23 December 2026, found by hand and by a player: he rammed, burned and rammed again, and no order could save her
  const s = bare([0, -6, 1], { still: 0 }, { deck: ['ahead', 'ahead2', 'ahead', 'ahead2', 'ahead'] }), ram = (events) => events.some((e) => e.t === 'ram'), first = step({ ...s, him: { ...s.him, dash: 4 } }, 'end'), state = first.state, chair = rules.turned(state); assert.ok(ram(first.events))
  assert.ok(chair.hand.length && !legal(chair).some((k) => k.kind === 'card')); assert.match(rules.refuses(chair, chair.hand[0].uid)[0].why, /lies still/)
  const next = step(press(state, 'his'), 'end'); assert.ok(!ram(next.events)); assert.deepEqual([next.state.him.x + next.state.ox, next.state.him.y + next.state.oy], [state.him.x + state.ox, state.him.y + state.oy])
})
test('when both great ships fall in one turn, hers holds together with 1 hull and his is gone', () => { // two torpedoes, one for each of them: a run had ended on it (23 December 2026)
  const s = bare([0, 6], { lights: 1, speed: 0 }, { lights: 1, speed: 0 }); torpedo(s, cell(s.him, -5, 0), s.face, { mine: 1 }); const won = { ...s, torps: s.torps.slice() }; torpedo(s, cell(s, -5, 0), s.face); const e = press(s, 'end'); assert.deepEqual([e.over, e.lights, press(won, 'end').over], ['won', 1, 'won'])
})
test('a bow loses one of its plates in every turn in which they stop something, his and hers, and the page says it before the turn ends', () => { // the owner, 23 December 2026: "successive damage to the front should strip armor"
  for (const who of ['me', 'him']) {
    let s = bare([0, 16], { lights: 40, lightsMax: 40 }, { lights: 40, lightsMax: 40 }); const own = () => (who === 'me' ? s : s.him), bow = () => see(s)[who].armor.bow, n = bow().armor
    for (let left = n; left >= 0; left--) { s = { ...s, torps: [] }; torpedo(s, cell(own(), 5, 0), (own().face + 2) % 4, { n, turns: 3, mine: who === 'me' ? 0 : 1 }); const told = bow(), was = own().lights; assert.deepEqual([told.armor, told.off, told.hull], [left, left ? 1 : 0, n - left], who); s = rules.now(press(s, 'end')); assert.equal(was - own().lights, told.hull); s.waits = 0 }
    s = bare([0, 16]); s = press(s, 'end'); assert.equal(bow().armor, n, 'nothing came, nothing is gone')
  }
})

const lost = (s) => s.lights - press(s, 'end').lights, isOut = (s, id) => !!shipOf(press(s, 'end'), id), hits = (s, id) => { const { events } = step(s, 'end'); return events.filter((e) => e.t === 'work' && e.how === 'hit' && e.id === id).map((e) => e.n) }
/** What a card, a sign or the wiki says, and the fight that did otherwise: [what comes of it, what is said]. Found on 23 and 24 December 2026, most of it by two people who played what players ask. */
const SAID = {
  'a Ram takes what is straight ahead once a turn, however far she shoves it on': () => { const { events } = step({ ...board([['breaker', 10, 6, 2, { held: 9 }]]), parts: ['ram'] }, 'end'); return [[events.filter((e) => e.t === 'shove').length > 1, events.filter((e) => e.t === 'hit' && e.by === 'ram').length], [true, 1]] },
  'a Guard Flight beside her stops the first hit of a turn: a mine she goes over, a torpedo, the arm of The Rake': () => [['mine', 'torpedo', 'arm'].flatMap((what) => [false, true].map((guarded) => { const s = what === 'arm' ? bare([-2, 5], {}, {}, 'match.rake') : board([['carrier', 30, 6, 2, { held: 99 }]]); if (guarded) put(s, 'guard', cell(s, 0, -2)); if (what !== 'arm') torpedo(s, cell(s, 5, 0), (s.face + 2) % 4, { kind: what }); return lost(s) > 0 })), [true, false, true, false, true, false]],
  'and never a ram': () => { const rammed = (guarded) => { const s = bare([6, 0, 1]); if (guarded) put(s, 'guard', cell(s, 0, 2)); return lost(s) }; assert.ok(rammed(false) > 0); return [rammed(true), rammed(false)] },
  'a flight with one turn of fuel left goes after nobody by itself, and can come home': () => [[1, 2].map((fuel) => { const s = bare([0, 16], { waits: 1 }), prey = put(s, 'tender', cell(s, 0, 9), {}, true), hers = put(s, 'fighters', cell(s, 0, 8), { fuel, on: s.next - 1 }), [x, y] = cell(s, 0, 12), q = press(s, `his:send:${prey}:c${x + s.ox},${y + s.oy}`), { cell: at, bays } = see(q).ships.find((p) => p.id === hers), [a, b] = cell(q, 0, 8); return [String(at) === String([a + q.ox, b + q.oy]), fuel > 1 || bays.length > 0] }), [[true, true], [false, true]]],
  'a Close Gun hits Bombers before they strike, with their one load too': () => [[none(), [null, gun('close'), null, null, null, null]].map((bays) => { const s = bare([0, 16], { bays }); put(s, 'bombers', cell(s, 0, -2), { on: 'him', keep: [0, -2] }, true); return hitsOn(step(s, 'end').events, 'me').length }), [1, 0]],
  'the first shot does not stop a Slow Torpedo, the second does': () => [[[4], [4, 5]].map((bays) => { const s = bare([0, 15], { fire: 1 }), { hull, hits: n, run } = CARDS.slow, id = torpedo(s, cell(s, 0, 6), (s.face + 3) % 4, { card: 'slow', n, run, hull }); for (const b of bays) s.bays[b] = gun(); return press(s, 'end').torps.find((p) => `s${p.id}` === id)?.hull ?? 0 }), [CARDS.slow.hull - 1, 0]],
  'flights keep clear of guns: a Gun goes off at the Gunship behind it, and with nothing behind it stays loaded': () => [[[['gunboat', 7, 10, 2, { held: 9 }]], []].map((behind) => { const s = { ...board([['flight', 7, 8, 2, { held: 9 }], ...behind], { bays: { 4: 'gun' } }), fire: 1 }, { state, events } = step(s, 'end'); return [!!state.bays[4], s.foes.map((f) => hitsOn(events, `f${f.id}`).length)] }), [[false, [0, 1]], [true, [0]]]],
  'a Lead Flight hits 1 harder for every other ship that is on the same foe, wherever on him, and a Grapple is no ship': () => [[[], [['bombers', [4, 0]]], [['bombers', [4, 0]], ['bombers', [0, 2]], ['bombers', [-4, 0]]], [['claw', [0, 2]]]].flatMap((others) => { const s = bare([0, 16]), id = put(s, 'lead', cell(s.him, 0, -2), { on: 'him', keep: [0, -2] }); for (const [card, at] of others) put(s, card, cell(s.him, ...at), { on: 'him', keep: at }); return hits(s, id) }), [0, 1, 3, 0].map((n) => CARDS.lead.hits + n)],
  'Seal the Bays: nothing leaves them, not Fighters either nor what lies on the Launch Rail, and it goes when the next turn ends': () => [[['fighters', 4, []], ['corvette', PARTS.catapult.bay, ['catapult']], ['torpedo', 1, []]].map(([card, bay, parts]) => { const s = press(bare([0, 15], { parts, hand: [{ uid: 'a', id: 'seal' }, { uid: 'b', id: card }] }), 'card:a:me', `card:b:${bay}`), many = (q) => q.ships.length + q.torps.length, one = press(s, 'end'); return [s, one, press(one, 'his:', 'end')].map(many) }), Array(3).fill([0, 0, 1])],
  'a mine of a Minelayer goes off under a ship of hers that is carried onto it, and under no flight': () => [['corvette', 'fighters'].map((card) => { const s = bare([0, 16]), id = put(s, card, cell(s, 0, 5)); torpedo(s, cell(s, 1, 5), 0, { kind: 'mine', run: 0 }); return isOut(s, id) }), [false, true]],
  'a small ship in rubble is safe from torpedoes, and not from a ship that goes to it': () => [[false, true].flatMap((hides) => ['torpedo', 'bombers'].map((by) => { const s = bare([0, 16]), [x, y] = cell(s, 0, 6), id = put(s, 'corvette', [x, y], { on: hides ? 'here' : null }); if (hides) s.rubble = [y * W + x]; if (by === 'torpedo') torpedo(s, cell(s, 0, 9), 3, { run: 6, n: 8 }); else put(s, by, cell(s, 0, 7), { on: s.ships[0].id }, true); return isOut(s, id) })), [false, false, true, false]],
  'what lies near a Repair Ship burns no fuel, and gets none back': () => { const s = bare([0, 16]); put(s, 'tender', cell(s, 0, 5)); const [near, away] = [CARDS.tender.mends, CARDS.tender.mends + 1].map((n) => put(s, 'fighters', cell(s, 0, 5 + n), { fuel: 2 })), t = press(s, 'end'); return [[near, away].map((id) => shipOf(t, id).fuel), [2, 1]] },
  'to swing into rubble costs her what the page says, past any armor': () => { const s = bare([0, 15], { helm: { by: 1, in: 1 } }), [x, y] = cell(s, 2, 2); s.rubble = [y * W + x]; return [[lost(s), lost(s) > 0], [rules.falls(s), true]] },
  'a Decoy draws the guns of a captain on its side, and none from behind her': () => [[2, -2].map((off) => { const s = bare([0, 6], {}, { fire: 1 }); for (const b of [0, 1, 2]) s.him.bays[b] = gun(); put(s, 'decoy', cell(s, 0, off)); return lost(s) > 0 }), [false, true]],
  'a mine brings what its card says, past the armor of the bow that comes over it': () => { const s = bare([14, 0], {}, { lights: 20, lightsMax: 20, speed: 2 }); torpedo(s, cell(s.him, 4, 0), 0, { kind: 'mine', card: 'mine', mine: 1, n: CARDS.mine.hits, run: 0 }); return [20 - press(s, 'end').him.lights, CARDS.mine.hits] },
}
test('the arm of a ship one sets out in strikes whom it comes over once a turn, and all it sweeps over take the same', () => {
  let struck = 0; for (const { events, at } of TURNS.filter(({ s }) => s.ship === 'rake')) {
    const i = events.findIndex((e) => e.t === 'arm'), all = (l) => l.filter((e) => e.t === 'hit' && e.by === 'reap'), goes = all(i < 0 ? events : events.slice(0, i)), sweeps = i < 0 ? [] : all(events.slice(i)); struck += goes.length + sweeps.length
    for (const l of [goes, sweeps]) assert.equal(new Set(l.map((e) => e.to)).size, l.length, `${at}: one is struck twice`); for (const e of sweeps) assert.equal(e.n ?? e.dmg, events[i].n, `${at}: all that it comes over take the same`)
  }
  assert.ok(struck > 3, `${struck} struck`)
})

test('what a card, a sign or the wiki says is what the fight does', () => { for (const [what, does] of Object.entries(SAID)) { const [is, said] = does(); assert.deepEqual(is, said, what) } })

test('three torpedoes of one side that turn in one turn fly past one another, hers and his', () => { // 23 December 2026, found by hand: two of three of a Spread were gone
  for (const mine of [0, 1]) {
    let s = bare([0, 9], { still: 1 }, { still: 1, lights: 40, lightsMax: 40 }); for (const i of [0, 1, 2]) torpedo(s, cell(s, -7 + i, mine ? 9 : 0), (s.face + 1) % 4, { id: 90 + i, card: 'spread', mine, n: 2, turns: 1 })
    const hits = []; for (let i = 0; i < 4; i++) { const { state, events } = step(s.waits ? press(s, 'his:') : s, 'end'); hits.push(...hitsOn(events, mine ? 'him' : 'me').map((e) => e.by)); s = state } assert.deepEqual(hits.sort(), ['s90', 's91', 's92'])
  }
})
test('a gun that has fired stays in its bay, empty, until an order loads it or a card is laid there', () => { // 23 December 2026: the line that shut it had slipped behind a comment
  const s = bare([0, 4]); s.bays[4] = gun(); const next = press(s, 'fire', 'end', 'his:'), bay = (q) => { const { id, empty, shut } = see(q).me.bays[4]; return [id, empty, shut] }; assert.deepEqual(bay(next), [null, 'gun', null])
  assert.deepEqual(bay(press(next, 'load:4')), ['gun', undefined, null]); assert.equal(bay(press({ ...next, hand: [{ uid: 'x', id: 'torpedo' }] }, 'card:x:4'))[0], 'torpedo')
})
test('what lies in a bay that a Boarding Pod holds stays inside until it lets go, hers and his', () => { // 23 December 2026, found by hand: a torpedo went out through the arms of the Pod
  for (const chair of [false, true]) for (const [id, what] of [['torpedo', 'torpedo'], ['corvette', 'out']]) {
    let s = bare([0, 14], { waits: 1 }); if (chair) swap(s); s.bays[4] = { card: id, what, hull: 1 }; put(s, 'boat', cell(s, 0, 2), { on: 'him', keep: [0, 2] }, true); if (chair) swap(s)
    const lies = (q) => (chair ? q.him : q).bays[4]?.card, held = press(s, 'his:', 'end'), free = rules.now(held); (chair ? free : free.him).ships = []; assert.equal(lies(held), id, `${id} went out`); assert.equal(lies(press(free, 'his:', 'end')), undefined, `${id} stays in for good`)
  }
})
test('a Long Gun goes on through a loaded bay it breaks and into the hull, hers and his, and a Gun stops there', () => { // 23 December 2026: its card had said so from the first day
  for (const chair of [false, true]) for (const id of ['gun', 'long']) {
    const s = bare([0, 5]), [who, whom] = chair ? [s.him, s] : [s, s.him]; who.bays[chair ? 1 : 4] = gun(id); for (const b of chair ? [3, 4, 5] : [0, 1, 2]) whom.bays[b] = gun('corvette')
    const { events } = step(press({ ...s, waits: 1 }, ...(chair ? ['his:fire'] : ['his:', 'fire'])), 'end'), [hit, ...more] = hitsOn(events, chair ? 'me' : 'him'); assert.deepEqual([more.length, hit.lost, hit.dmg > 0], [0, true, id === 'long'], `${id} of ${chair ? 'his' : 'hers'}`)
  }
})

test('a flight whose way home closes is told while it can still come home, and to where; and when it cannot, no bay is named', () => { // a player, 23 December 2026: "Send it to an open bay now, or it is lost", when no bay was in reach any more
  const home = (s) => legal(s).some((k) => /^send:s\d+:b/.test(k.key)), met = { quiet: 0, bays: 0, nearer: 0, late: 0 }
  for (const fuel of [1, 2]) for (const by of [0, 1]) for (let x = 1; x < 17; x += 5) for (let y = 0; y < 17; y += 4) {
    const s = board([['chaser', 16, 16, 0, { held: 3 }]], { ships: [['fighters', x, y, { fuel }]], helm: by ? { by, in: 1 } : null }), id = `s${s.ships[0]?.id}`; if (!s.ships.length) continue; s.ships[0].on = 'here'; const [q] = rules.homeward(s), then = press(s, 'end')
    if (!q) { met.quiet++; assert.ok(home(then), `${x},${y}, fuel ${fuel}: nothing is said, and next turn it cannot come home`) } else if (q.bays.length) { met.bays++; assert.ok(!home(then)); for (const b of q.bays) assert.ok(press(s, `send:${id}:b${b}`, 'end').hand.some((c) => c.id === 'fighters'), `${x},${y}: sent to bay ${b} it is not aboard`) }
    else { met[q.nearer.length ? 'nearer' : 'late']++; assert.ok(!home(s)); for (const c of q.nearer) assert.ok(home(press(s, `send:${id}:c${c}`, 'end')), `${x},${y}: sent to ${c} it cannot come home next turn`) }
  }
  assert.ok(Object.values(met).every((n) => n), JSON.stringify(met))
})
test('the space the game chooses beside a foe is not in the way of a torpedo of hers, not under his great ship, and not the only one from which another ship of hers could work on that foe', () => { // a player, 23 December 2026
  const s = bare([16, 0]), foe = put(s, 'frigate', cell(s, 1, 8), {}, true), hers = put(s, 'corvette', cell(s, -1, 8)), near = String(cell(s, 0, 8)), goes = (q) => { const p = shipOf(press(q, `send:${hers}:${foe}`), hers); return String([p.x, p.y]) }; assert.equal(goes(s), near, 'with nothing against it, the nearest')
  const shot = { ...s, torps: [] }; torpedo(shot, cell(s, -2, 8), s.face, { mine: 1 }); assert.notEqual(goes(shot), near, 'in the way of her torpedo')
  const two = { ...s, ships: s.ships.slice() }, other = put(two, 'corvette', cell(s, -3, 8)); assert.notEqual(goes(two), near, 'the only one the other can get to'); assert.ok(legal(press(two, `send:${hers}:${foe}`)).some((k) => k.key === `send:${other}:${foe}`))
  const [x, y] = cell(s, -1, 3), under = { ...s, him: { ...s.him, x, y, face: (s.face + 1) % 4 } }; assert.ok(see(under).him.shadow.map(String).includes(String(goes(s).split(',').map(Number).map((n, i) => n + [s.ox, s.oy][i])))); assert.notEqual(goes(under), near, 'he comes over it')
})
test('at a stern are three places: whoever is sent there first leaves the others theirs, whoever lies there makes room, and for his ships it is the same', () => { // a newcomer, 23 December 2026: "To his stern" picked one of three, and the next ship had none it could reach
  for (const chair of [false, true]) {
    const s = bare([14, 0]), ids = [[-5, 0], [-6, 1], [-5, 2]].map(([t, o]) => put(s, 'corvette', cell(s.him, t, o))), keys = ids.map((id) => `send:${id}:him:stern`); if (chair) { swap(s); s.waits = 1 }
    const q = chair ? press(s, `his:${keys.join(';')}`) : press(s, ...keys); assert.deepEqual(ids.map((id) => { const p = shipOf(q, id); return rel(chair ? q : q.him, p.x, p.y).join() }).sort(), ['-4,-1', '-4,0', '-4,1'])
    const t = bare([14, 0]), two = [[-4, 0, { on: 'him', at: 'stern', keep: [-4, 0] }], [-7, 0]].map(([t0, o, more]) => put(t, 'corvette', cell(t.him, t0, o), more)), key = `send:${two[1]}:him:stern`; if (chair) { swap(t); t.waits = 1 }
    const r = chair ? press(t, `his:${key}`) : press(t, key); assert.deepEqual(two.map((id) => { const p = shipOf(r, id); return rel(chair ? r : r.him, p.x, p.y)[0] }), [-4, -4], 'whoever lies there makes room')
  }
})
test('a ship that rests stays where it is sent, hers and his, and without an order it goes on with the one it worked on before', () => { // 24 December 2026: it went back to its old foe by itself
  for (const chair of [false, true]) {
    const s = bare([0, 9]), own = (q) => (chair ? q.him : q), foes = (q) => (chair ? q : q.him), turn = (q, ...keys) => (chair ? press(q, `his:${keys.join(';')}`, 'end') : press(q, 'his:', ...keys, 'end')); s.waits = 1
    const id = put(s, 'corvette', cell(foes(s), 0, chair ? 2 : -2), { hull: 9, of: 9, on: 'him', keep: [0, chair ? 2 : -2] }, chair), prey = put(s, 'corvette', cell(foes(s), 2, chair ? 4 : -4), { hull: 9, of: 9 }, !chair), on = (q) => own(q).ships.find((p) => `s${p.id}` === id).on
    const rests = turn(s, `twice:${id}`); assert.equal(on(turn(turn(rests))), 'him'); const sent = turn(rests, `send:${id}:${prey}`); assert.equal(`s${on(turn(sent))}`, prey, 'it is with whom it was sent to')
    const { key } = legal(chair ? rules.turned(rests) : press(rests, 'his:')).find((k) => k.ship === id && k.to.cell && !k.to.with); assert.equal(on(turn(turn(rests, key))), null, 'it keeps the place it was sent to')
    if (!chair) { const now = press(rests, 'his:', `send:${id}:${prey}`); assert.equal(future(rules, now).turns[1].after.ships.find((p) => p.id === id).on, prey, 'and the page says so') }
  }
  const s = board([['gunboat', 14, 3, 1, { held: 9 }], ['gunboat', 14, 9, 1, { held: 9 }]], { at: [6, 8], ships: [['corvette', 12, 6]] }), [f, g] = s.foes.map((q) => q.id), id = `s${s.ships[0].id}`, rests = press(s, `send:${id}:f${f}`, `twice:${id}`, 'end'); assert.deepEqual([press(rests, 'end'), press(rests, `send:${id}:f${g}`, 'end')].map((q) => q.ships[0].on), [f, g], 'in a short fight too')
})
const at = (s, id) => { const p = shipOf(s, id); return [p.x + s.ox, p.y + s.oy] }
test('whoever is held stays where it is, nobody is carried onto it, and it cannot be sent before the turns are over that its card says, hers and his', () => { // 23 December 2026
  const s = bare([-10, 0], { still: 0 }), pusher = put(s, 'tug', cell(s, 0, 5)), held = put(s, 'corvette', cell(s, 2, 5), { held: 2 }), was = String(at(s, held)), next = press(s, 'end'); assert.equal(String(at(next, held)), was); assert.notEqual(String(at(next, pusher)), was)
  for (const chair of [false, true]) for (const [by, turns] of [['frigate', 1], ['close2', 1], ['mine2', 2]]) {
    const q = bare([0, 14]), lies = cell(q, 0, chair ? 4 : 10), id = put(q, 'corvette', lies, { hull: 9, of: 9 }, chair), other = (r) => (chair ? r : r.him), goes = (r) => legal(chair ? rules.turned(r) : press(r, 'his:')).some((k) => k.ship === id)
    if (by === 'frigate') put(q, by, cell(q, 1, chair ? 4 : 10), {}, !chair); else if (by === 'close2') other(q).bays[chair ? 4 : 1] = gun(by); else torpedo(q, lies, 0, { kind: 'mine', card: by, mine: chair ? 1 : 0, run: 0 })
    let r = press(q, 'end'), n = 0; assert.ok(shipOf(r, id).hull < 9, `${by} hits it`); Object.assign(other(r), { ships: [], bays: none() }); while (!goes(r) && n < 9) { r = press(r, 'his:', 'end'); n++ } assert.equal(n, turns, `${by} on ${chair ? 'his' : 'hers'}`)
  }
})
test('near every rim of the board a turn can be told, played and looked at when the match is over, and nobody is pushed into anybody there', () => { // 22 December 2026: two foes far behind her were drawn into one place; 23 December: a match that ended at the rim stopped the page
  const swings = [null, { by: 1, in: 1 }, { by: -1, in: 2 }], NEAREST = 7 // so near to a rim the window lets them come, as far apart as may be
  for (let rim = 0; rim < 4; rim++) for (const face of [rim, (rim + 1) % 4]) for (const speed of [1, 4]) for (const helm of swings) for (const chair of [false, true]) {
    const s = bare([0, 14], {}, {}, 'match.salvo'), [dx, dy] = D[rim], lies = (far) => ({ x: dx ? (dx > 0 ? W - 1 - far : far) : NEAREST, y: dy ? (dy > 0 ? H - 1 - far : far) : NEAREST }), near = { ...lies(NEAREST), face, speed, helm: helm && { ...helm } }, off = { ...lies(NEAREST + 28), face: rim, speed: 2 }
    Object.assign(s, { turn: 10 }, chair ? off : near); Object.assign(s.him, chair ? near : off); assert.doesNotThrow(() => { see(s); legal(s); rules.losses(s, 2); see(press(s, 'end')); for (const over of ['won', 'lost', 'away']) see({ ...s, over }) }, `rim ${rim}, face ${face}, speed ${speed}, swing ${helm?.by}, ${chair ? 'he' : 'she'}`)
  }
  let s = board([['gunboat', -9, 8, 0, { held: 99 }], ['gunboat', -7, 8, 0, { held: 99 }], ['monitor', 20, 20, 1, { held: 99 }]], { at: [6, 8] }); for (let i = 0; i < 12; i++) { s = press(s, 'end'); const cells = see(s).foes.flatMap((f) => f.cells).map(String); assert.equal(new Set(cells).size, cells.length, `turn ${s.turn}`) }
})
test('a fight begins as it is laid down: he, his friends and the ground on one side of her, his standing ships beside him, and no small foe costs her hull in the first turn', () => { // 23 December 2026: each had a coin of its own, and a fight whose captain begins 24 ahead did not begin
  const gun6 = Array(6).fill('gun'), sides = new Set()
  for (let seed = 1; seed < 9; seed++) {
    const s = newFight(seed, [[0, 'chaser', 1, -8, 2]], { deck: gun6, ground: { rubble: [[4, -8]] }, captain: { deck: gun6, at: [15, -8, 2], laid: [[9, -8]], sent: [['torpedo', 12, -8, 2]] } }), side = Math.sign(s.him.y - s.y); assert.deepEqual([Math.sign(s.foes[0].y - s.y), Math.floor(s.rubble[0] / W), ...s.torps.map((p) => p.y)], [side, s.him.y, s.him.y, s.him.y], `seed ${seed}`); sides.add(side)
    const { him } = newFight(seed, [], { deck: gun6, captain: { hull: 12, deck: gun6, parts: ['patrol', 'escort'], at: [24, 6, 2] } }); assert.equal(him.ships.length, 2); for (const p of him.ships) assert.ok(Math.abs(p.x - him.x) + Math.abs(p.y - him.y) <= 8, `seed ${seed}: ${p.card} lies far from him`)
  }
  assert.equal(sides.size, 2, 'both ways about come up')
  for (const { id } of rules.ROAD.lineups) if (!rules.CAPTAIN_OF[id]) for (const seed of [1, 2, 3]) assert.equal(loses(step(rules.start(seed, id), 'end').events, 'me'), 0, `${id}, seed ${seed}`)
})
test('every fight comes to an end, also against whoever holds the end of an act, for whom no turn is the last, and also when she gives no order', () => { // 23 December 2026: one stood at turn 40
  for (const { id } of rules.ROAD.lineups) if (rules.CAPTAIN_OF[id]?.stays) { let s = rules.start(1, id, 'regular'); while (!over(s) && s.turn < 40) s = press(s, `his:${dull(rules.veiled(rules.turned(s))).filter((k) => k !== 'end').join(';')}`, 'end'); assert.ok(over(s), `${id}: turn ${s.turn}`) }
})
test('what he has aboard is his, whatever bays of hers her parts work on', () => { // 23 December 2026, a player who won act 1: three captains had her Throttle, her Side Plates and her Standing Patrol in their box
  const has = (more) => see(rules.start(3, 'match.headlong', 'hard', { deck: ['gun'], ...more })).him.parts.map((q) => q.id); assert.deepEqual(has({ parts: ['telegraph', 'patrol'], sits: [null, 'telegraph', null, 'patrol', null, null] }), has())
})
test('a match knows which captain sits there, also when he has the ship of another', () => { // 24 December 2026: the box of Ice Wall said what The Other One asks of her
  for (const id of Object.keys(rules.CAPTAIN_OF)) { const { who, form } = see(rules.start(1, id, 'hard', { deck: ['gun'] })).him; if (who) assert.equal(`match.${who}${form > 1 ? form : ''}`, id) }
})
test('what a Second Watch has kept is there for one turn', () => { // a ruling of 28 December 2026: it had no end, and eight orders lay there
  let s = board([['monitor', 20, 20, 1, { held: 99 }]], { at: [6, 8] }); s = { ...s, parts: ['watch'] }; const own = s.crew, had = []; for (let i = 0; i < 4; i++) { s = press(s, 'end'); had.push(s.orders) } assert.deepEqual(had, [2 * own, 2 * own, 2 * own, 2 * own])
  s = press({ ...s, orders: 1 }, 'end'); assert.equal(s.orders, own + 1, 'and what is given does not come back')
})
test('Cold Start: a bay that sleeps is an armor on its side, at her bow and at her stern, and takes no card; awake its gun goes off in that turn, and with the last one all of them do, for no order', () => { // rulings of 28 December 2026
  let s = rules.start(1, 'match.headlong', 'hard', { deck: ['gun', 'gun', 'gun', 'gun', 'corvette', 'corvette', 'corvette', 'corvette'], ship: 'coldstart' }); if (s.waits) s = press(s, 'his:'); const all = (q) => ['port', 'starboard', 'bow', 'stern'].map((n) => see(q).me.armor[n].armor), wakes = (q) => legal(q).filter((k) => k.key.startsWith('wake:')).map((k) => k.key), had = all(s), less = (...n) => had.map((x, i) => x - n[i])
  assert.deepEqual(wakes(s), ['wake:1', 'wake:2', 'wake:4', 'wake:5']); assert.deepEqual(legal(s).filter((k) => /^card:.*:[1245]$/.test(k.key)), [])
  let q = press(s, 'wake:1'); assert.deepEqual([all(q), q.orders, q.fire], [less(1, 0, 1, 1), s.orders, 0]); q = press(q, 'wake:2', 'wake:4'); assert.deepEqual([all(q), q.fire], [less(2, 1, 3, 3), 0]); q = press(q, 'wake:5'); assert.deepEqual([all(q), q.orders, q.fire, wakes(q), legal(q).some((k) => k.key === 'fire')], [less(2, 2, 4, 4), s.orders, 1, [], false])
  const deck = ['gun', 'gun', 'gun', 'gun', 'gun2', 'corvette', 'tug', 'boat', 'fighters', 'torpedo'], g = rules.start(1, 'match.headlong', 'hard', { deck, ship: 'coldstart', taken: ['gun2'] }); assert.deepEqual([...g.deck, ...g.hand.map((c) => c.id), ...g.bays.flatMap((c) => (c ? [c.card] : []))].sort(), deck.toSorted(), 'a gun that was just taken lies in a bay or in her hand')
  assert.throws(() => press(q, 'fire'), 'what cost nothing is not taken back for an order'); assert.equal(press(s, 'wake:1', 'fire', 'wake:2', 'wake:4', 'wake:5').orders, s.orders, 'and Fire that was paid for comes back')
  const near = (asleep) => bare([0, 4], { bays: [null, null, null, gun(), gun(), null], bound: { great: 'coldstart', asleep } }), fires = (q) => [...new Set(step(q, 'end').events.filter((e) => e.t === 'gun' && e.id === 'me').map((e) => e.bay))], two = near([0, 0, 0, 0, 1, 1]); assert.deepEqual([fires(two), fires(press(two, 'wake:4')), fires(press(two, 'wake:5')), fires(press(two, 'wake:5', 'wake:4'))].map((l) => l.sort().join()), ['', '4', '', '3,4'])
  const far = (asleep) => bare([0, 9], { bays: [null, null, null, gun(), gun(), null], bound: { great: 'coldstart', asleep } }); assert.deepEqual([fires(press(far([0, 0, 0, 0, 1, 1]), 'wake:4')), fires(press(far([0, 0, 0, 0, 1, 1]), 'wake:5', 'wake:4')).sort()], [[], [3, 4]], 'the last one carries them twice as far')
})
