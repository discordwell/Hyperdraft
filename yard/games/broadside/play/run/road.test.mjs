// node --test run/road.test.mjs, from play/. A run as whoever sails it meets it: it goes on, it ends, and it can be left and opened again.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dice } from './dice.mjs'
import { road, VERSION } from './road.mjs'
import { ACTS, SIGNALS } from './table.mjs'
import { bodyOf, hung } from '../grid/board/hangs.js'
import { fleet } from '../grid/pieces/fleet.js'
import * as rules from '../grid/shadow/rules.mjs'
import { dull } from '../grid/shadow/captain.mjs'
import { CARDS } from '../grid/shadow/cards.mjs'
import { FOES } from '../grid/shadow/foes.mjs'

/** The run with a stand-in who can end any fight, won with so much hull left, lost, or left by him. lost: what the fight has cost her for good. */
const R = road({ ...rules, over: (f) => (f.ended === undefined ? rules.over(f) : f.away ? 'away' : f.ended ? 'won' : 'lost'), see: (f) => { const v = rules.see(f); return f.ended === undefined ? v : { ...v, lost: f.lost ?? [], me: { ...v.me, hull: f.ended } } } })
const ends = (s, left, lost = [], away = false) => R.stands(s, { ...s.fight, ended: left, lost, away }, true), stops = (s) => s.chart.rows.flat(), json = (s) => JSON.parse(JSON.stringify(s)), rest = ({ want, ...s }) => s
/** From here to the next stop like that, or null: the fights won without a scratch, nothing taken. */
function goes(s, is, die) {
  for (let n = 0; !R.over(s) && n < 9000; n++) {
    if (is(R.see(s))) return s
    if (s.place === 'fight') { s = ends(s, s.hull); continue }
    const keys = R.legal(s).map((k) => k.key), free = keys.filter((k) => /^(card:none|none|pick:(cut|round|one|on|strip)|leave:|next:|after:)/.test(k)); s = R.step(s, keys.includes('sail') ? 'sail' : die.of(free.length ? free : keys)).state
  }
  return null
}
const to = (kind, act = 0) => { for (let seed = 1; seed < 60; seed++) { const s = goes(R.start(seed), (v) => v.act === act && v.stop.kind === kind, dice(seed, 'to')); if (s) return s } return assert.fail(`no ${kind} in sixty runs`) }

test('runs by random keys: none stands still, each comes to an end, nothing is spent before she sails, and each goes on the same when it is left and opened again', (t) => {
  const seen = new Set(), over = { won: 0, lost: 0 }, thinks = rules.minds.captain; t.after(() => { rules.minds.captain = thinks })
  for (let seed = 1; seed <= 24; seed++) {
    rules.minds.captain = seed % 12 ? dull : thinks // the one who thinks takes a tenth of a second a turn
    const die = dice(seed, 'hand'); let s = R.start(seed, seed % 2 ? 'hard' : 'regular'), n = 0
    while (!R.over(s)) {
      const v = R.see(s), at = `${seed}, act ${v.act + 1}, ${v.stop.kind}, ${s.place}`; assert.ok(n++ < 9000, `${at}: it never comes to an end`); seen.add(`${v.act} ${v.stop.kind}`)
      if (s.place === 'fight' && die() < 0.3) { const left = die() < 0.01 ? 0 : 1 + Math.floor(die() * s.hull); s = ends(s, left, die() < 0.1 ? [die.of(s.deck)] : [], left > 0 && die() < 0.1 && s.at <= v.rows); continue }
      const keys = R.legal(s); assert.ok(keys.length, `${at}: nothing can be done`); if (s.fight?.captain) s.fight.captain.far = 1
      const go = keys.find((k) => k.kind === 'go'), k = go && die() < 0.3 ? go : die.of(keys), key = k.key === 'his' && n % 3 ? 'his:' : k.key, next = R.step(s, key).state
      if (k.kind === 'want') assert.deepEqual(rest(next), rest(s), `${at}: ${key} is a press at a stop, and it costs something`)
      if (s.place === 'stop') assert.ok(next.hull > 0 || next.end, at), assert.ok(next.steel >= 0, at)
      if (n % 40 === 0) { const back = json(s); assert.equal(R.migrate(back), back); assert.deepEqual(json(R.step(back, key).state), json(next), `${at}: opened again it goes on otherwise`) }
      s = next
    }
    over[s.end]++
  }
  for (const act of ACTS.keys()) for (const kind of [act ? 'gap' : 'start', 'fight', 'captain', 'signal', 'wreck', 'quiet', 'yard', 'end']) assert.ok(seen.has(`${act} ${kind}`), `nobody came to ${kind} in act ${act + 1}`)
  assert.ok(over.won && over.lost)
})

test('several captains hold the end of an act, one of them is drawn for the run, she knows from the first stop who, and it is he who waits there', () => { // the owner, 23 December 2026: "multiple act bosses to give players some variety"; 24 December: one villain, there from the start
  const held = ACTS.map(() => new Set()); let there = 0
  for (let seed = 1; seed <= 30; seed++) { const first = R.start(seed, 'hard'); for (const act of ACTS.keys()) { held[act].add(R.holds(first, act)); const s = seed < 5 && goes(first, (v) => v.act === act && v.stop.kind === 'end', dice(seed, 'end')); if (s) { there++; assert.equal(s.fighting, R.holds(first, act)) } } }
  assert.ok(there); assert.ok(held.every((q) => q.size > 1), held.map((q) => [...q].join()).join(' | '))
})
test('begun with the ship that was lost last, a run can end at The Other One with her cards and parts; begun without, that one never waits there', () => {
  const LOST = 'match.otherLost', ship = { deck: [...rules.DECKS.first, 'slow2', 'destroyer2', 'long2'], parts: ['magazine', 'gundeck'] }, last = (lost) => Array.from({ length: 40 }, (_, i) => R.start(i + 1, 'hard', lost)).filter((s) => ACTS.some((_, act) => R.holds(s, act) === LOST)); assert.equal(last(null).length, 0)
  let s = null; for (const first of last(ship)) { s ??= goes(first, (v) => v.act === 2 && v.stop.kind === 'end', dice(first.seed ?? 1, 'lost')) } assert.equal(s.fighting, LOST); for (const id of ['slow2', 'destroyer2', 'long2']) assert.ok(s.fight.captain.deck.includes(id), id); assert.ok(ship.parts.every((id) => s.fight.him.parts.includes(id)))
})

test('whoever has beaten a captain can set out in his ship: it is chosen before all else, it starts as small as hers and with a deck of its own, and what made him strong is found at the end of an act', () => { // the owner, 27 December 2026: "if you beat the boss ... you get to start in the starter version"
  assert.ok(R.legal(R.start(1, 'hard', null, [])).every((k) => !k.key.startsWith('ship:')), 'nobody has been beaten')
  for (const [id, { beaten, deck, own }] of Object.entries(R.starters)) {
    assert.ok(ACTS.some((_, act) => R.act(act).end.includes(beaten)), `${beaten} holds no end`); const first = R.start(2, 'hard', null, [id]), keys = R.legal(first).map((k) => k.key); assert.ok(keys.includes('ship:hers') && keys.includes(`ship:${id}`))
    const hers = R.step(first, 'ship:hers').state, his = R.step(first, `ship:${id}`).state; const out = R.see(his).then; assert.deepEqual([out.ship, out.deck, out.parts, out.hull, out.of], [id, deck, [], hers.hull, hers.of])
    for (const [s, was] of [[his, true], [hers, false]]) { const at = goes(s, (v) => v.act === 1 && v.at === 0, dice(3, 'ship')); assert.equal(at.here.one.parts.some((p) => own[p]), was, `${id}: his own part at the end of act 1`) }
  }
})

test('what a signal says lies there is what one gets', () => { // 23 December 2026: "one ship still in its hangar" gave an order card, and a mine that was picked up was a Spread
  for (const [id, { acts, choices }] of Object.entries(SIGNALS)) for (const [, , { card: [kind, how, { is, ship } = {}] = [] }] of Object.values(choices)) for (const act of kind ? acts : []) assert.ok(Object.entries(rules.ROAD.cards).some(([card, [k, r]]) => k === kind && r === how && (is ?? card) === card && (!ship || R.isShip(card)) && (rules.ROAD.from?.[card] ?? 1) <= act + 1), `${id}, act ${act + 1}: there is no such card`)
  for (const id of Object.keys(SIGNALS).filter((id) => Object.values(SIGNALS[id].choices).some(([, , g]) => g.card?.[2]))) { let n = 0; for (let seed = 1; n < 3 && seed < 200; seed++) { const s = goes(R.start(seed), (v) => v.act > SIGNALS[id].acts.at(-1) || (v.choices && v.stop.signal === id), dice(seed, id)); if (s?.here?.signal === id) { n++; assert.ok(id === 'mines' ? s.here.card === R.refitted('mine') : R.isShip(s.here.card), `${id}: ${s.here.card}`) } } assert.ok(n, id) }
})

test('a run that an older build saved is opened with all that is hers, and one with something in it that nobody knows any more is refused whole', () => {
  const s = to('fight'), old = (from, v, more = {}) => R.migrate({ ...json(from), v, ...more }); assert.equal(R.migrate(s), s)
  for (const gone of [{ v: 0 }, { deck: ['nobody'] }, { parts: ['nothing'] }, { chart: { ...s.chart, end: 'gone' } }, { fight: {} }, { chart: undefined }]) assert.equal(R.migrate({ ...s, ...gone }), null, JSON.stringify(gone)); assert.equal(R.migrate({}), null); assert.equal(R.migrate(null), null)
  // Until 6 nobody knew what lay in a wreck.
  const six = old(s, 6, { chart: { ...s.chart, rows: s.chart.rows.map((row) => row.map(({ part, card, ...q }) => q)) } }); assert.equal(six.v, VERSION); assert.ok(stops(six).filter((q) => q.kind === 'wreck').every((q) => q.part || q.card))
  // Until 7 a captain left one thing of all of it.
  const won = ends(to('captain'), 5), { offer, one: { parts: [part], crew }, ...here } = won.here, was = (n) => Math.floor(n * 20 / 3); assert.deepEqual(old(won, 7, { steel: was(won.steel), here: { ...here, won: { ...here.won, steel: was(here.won.steel) }, one: { cards: offer, part, crew } }, want: { one: 'card:1' } }), won)
  // Until 8 he held out one part, and she had pointed at it.
  const end = ends(to('end'), 5), { parts: [one] } = end.here.one, eight = old(end, 8, { here: { ...end.here, one: { part: one, crew: 0 } }, want: { one: 'part' } }); assert.deepEqual([eight.here.one, eight.want], [{ parts: [one], crew: 0 }, { one: 'part:0' }])
  assert.deepEqual(R.migrate({ ...s, lost: { deck: ['slow2', 'gone for good'], parts: ['magazine', 'nor this'] } }).lost, { deck: ['slow2'], parts: ['magazine'] }, 'the ship that was lost last')
  // Until 9 there was more steel, and all of it bought as much: never rounded down.
  for (const [steel, is] of [[0, 0], [1, 1], [20, 3], [132, 20]]) assert.equal(old(to('quiet'), 9, { steel }).steel, is)
  const yard = to('yard'), dear = { ...yard.here, stock: yard.here.stock.map((q) => ({ ...q, price: 90 })), goods: yard.here.goods.map((q) => ({ ...q, price: 50 })), rebuild: 25, plates: 20, strike: 30 }, buys = [yard.here.goods[0].id], nine = old(yard, 9, { hull: 5, steel: 200, here: dear, want: { buys, plates: 2 } }); assert.deepEqual([nine.here, nine.want.buys], [yard.here, buys], 'the yard asks what it asks today, and what was pointed at there stays')
})

test('a ship that was taken hangs over the wreck with a body of its own, a refitted one too, and no claw hangs there for none', () => { // 23 December 2026: it "was simply gone"; 24 December: a refitted one stopped the page
  const words = JSON.parse(readFileSync(new URL('../grid/names/shadow.json', import.meta.url))), has = fleet({}), taken = [...Object.keys(CARDS).filter((id) => CARDS[id].ship && id !== 'claw'), ...Object.keys(FOES).filter((id) => !FOES[id].great)]; assert.deepEqual(taken.filter((id) => !has[bodyOf(id, words)]), [])
  for (const prizes of [0, 1, 2]) assert.equal(hung([[false, false, false, true]], { W: 1728, H: 934, k: 1, phone: false, prizes }).won.length, prizes)
})
test('a second ship that is taken in one fight pays nothing more: whoever has him beaten does not leave him alive for the ships he sends', () => { // 24 December 2026, found by a count
  const s = to('fight'), won = [0, 1, 2].map((n) => ends({ ...s, fight: { ...s.fight, prizes: Array(n).fill('gunboat') } }, s.hull).steel); assert.ok(won[1] > won[0]); assert.equal(won[2], won[1])
})
test('no style of the run reaches past its own sheet', () => { // 23 December 2026: a dark pane of the deck page lay over the fight
  const css = readFileSync(new URL('../grid/board/road.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes [\w-]+\{(?:[^{}]*\{[^{}]*\})*\}/g, ''), own = /\.road\b|\.on-road\b|\.ends\b|\.maps\b|\.atlas\b/
  const apart = (list) => { let deep = 0; return [...list].map((c) => { deep += (c === '(') - (c === ')'); return c === ',' && !deep ? '\n' : c }).join('').split('\n') } // at a comma, and none that stands in brackets
  assert.deepEqual([...css.matchAll(/([^{}]+)\{/g)].flatMap(([, q]) => apart(q)).map((q) => q.trim()).filter((q) => q && !q.startsWith('@') && !own.test(q)), [])
})
