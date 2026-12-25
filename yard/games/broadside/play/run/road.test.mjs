// node --test run/road.test.mjs, from play/. What whoever sails a run can see, with every toy that brings ROAD (README.md). A few seconds.
import { test } from '../_bench/parts.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dice } from './dice.mjs'
import { on, ways } from './chart.mjs'
import { fresh, road, VERSION } from './road.mjs'
import { bodyOf, hung } from '../grid/board/hangs.js'
import { fleet } from '../grid/pieces/fleet.js'
import { CARDS } from '../grid/shadow/cards.mjs'
import { FOES } from '../grid/shadow/foes.mjs'
import { dull } from '../grid/shadow/captain.mjs'
import { shipIn } from '../grid/shadow/ships.mjs'
import { PLACES, ACTS, CAPTAIN, END, FIGHT, HULL, JAM, QUIET, REFUSED, REGULAR, SIGNALS, START, TAKEN, TURNED, WRECK, YARD } from './table.mjs'

const TOYS = ['shadow'], RUNS = 100, MOST = 9000
const toys = await Promise.all(TOYS.map(async (id) => ({ id, rules: await import(`../grid/${id}/rules.mjs`), words: (await import(`../grid/${id}/words.mjs`)).WORDS })))
/** The toy with a stand-in who can end any fight, won with so much hull left or lost: the run is what is sailed here, and the fights have tests of their own. `lost`: what the fight has cost her for good. */
const standIn = (toy) => ({ ...toy, over: (f) => (f.ended === undefined ? toy.over(f) : f.away ? 'away' : f.ended ? 'won' : 'lost'), see: (f) => { const v = toy.see(f); return f.ended === undefined ? v : { ...v, lost: f.lost ?? [], me: { ...v.me, hull: f.ended } } } })
const ends = (R, s, left, lost = [], away = false) => R.stands(s, { ...s.fight, ended: left, lost, away }, true)
const press = (R, s, ...keys) => keys.reduce((q, key) => R.step(q, key).state, s)
const has = (R, s, start) => R.legal(s).map((k) => k.key).filter((k) => k.startsWith(start))
/** From here to the next stop of this kind, or null: the fights won without a scratch, nothing taken. `sees`: told of every stop. */
function goes(R, from, is, die, sees = () => {}) {
  let s = from
  for (let n = 0; !R.over(s) && n < MOST; n++) {
    if (is(R.see(s))) return s
    if (s.place === 'fight') { s = ends(R, s, s.hull); sees(s); continue }
    const keys = R.legal(s), go = keys.find((k) => k.key === 'sail'), free = keys.filter((k) => /^(card:none|none|pick:(cut|round|one|on|strip)|leave:|next:|after:)/.test(k.key))
    s = R.step(s, go ? 'sail' : die.of(free.length ? free : keys).key).state
  }
  return null
}
function to(R, kind, seed0 = 1, act = 0) {
  for (let seed = seed0; seed < seed0 + 60; seed++) { const s = goes(R, R.start(seed), (v) => v.act === act && v.stop.kind === kind, dice(seed, 'to')); if (s) return s }
  assert.fail(`no ${kind} in sixty runs`)
}

for (const { id, rules, words } of toys) {
  const T = rules.ROAD, all = road(rules), acts = T.acts.map((_, i) => all.act(i)), fights = [...new Set([...acts.flatMap((a) => [...(a.first ?? []), ...a.kinds.flat(), ...a.captains, ...a.end]), ...Object.values(T.again ?? {}), ...Object.values(T.harder ?? {})])]
  test(`${id}: every fight begins with what she brings, whatever part she has`, () => {
    const deck = Object.values(rules.DECKS)[0], begin = (f, more) => rules.start(3, f, 'hard', { deck: [...deck], taken: [], parts: [], lights: 12, of: 12, act: 0, at: 1, next: [], ...more })
    for (const f of fights) for (const p of [null, ...Object.keys(all.PARTS)]) {
      const s = begin(f, { deck: [...deck, 'jammed'], taken: ['jammed'], parts: p ? [p] : [], lights: 7, next: T.next }), v = rules.see(s)
      assert.ok(rules.legal(s).length, `${f}: nothing can be done`); assert.equal(v.me.hullMax, 12); assert.equal(v.me.hull, 7); assert.ok(v.hand.some((c) => c.id === 'jammed'), `${f}: what was taken is not in the first hand`)
    }
    for (const c of new Set([...Object.keys(T.cards), ...Object.values(all.REFITTED)])) { const s = begin(fights[0], { deck: [...deck, c], taken: [c] }); assert.ok(rules.see(s).hand.some((q) => q.id === c), `${c} was taken and is not there`); rules.legal(s) }
  })
  test(`${id}: an act may have several who hold its end: one is drawn for each run, it is known from the first step, and it is whom she meets`, () => { // the owner, 2026-12-23: "multiple act bosses to give players some variety"
    const lasts = [...new Set(T.acts.flatMap((a) => a.end))].filter((id) => !T.heirs?.includes(id)) /* those wait only where a ship was lost before */, R = road({ ...rules, ROAD: { ...T, acts: T.acts.map((a) => ({ ...a, end: lasts })) } }), met = new Set()
    for (let seed = 1; seed <= 48; seed++) {
      const s = R.start(seed, 'hard'), end = s.chart.end; met.add(end); assert.ok(lasts.includes(end)); assert.equal(road({ ...rules, ROAD: { ...T, acts: T.acts.map((a) => ({ ...a, end: lasts })) } }).start(seed, 'hard').chart.end, end, 'the same run has the same one')
      if (seed < 4) { const there = goes(R, s, (v) => v.stop.kind === 'end', dice(seed, 'end')); if (there) { assert.equal(there.chart.end, end); assert.equal(R.stopAt(there).id, end) } }
    }
    assert.equal(met.size, lasts.length, 'each of them comes up')
  })
  test(`${id}: ${RUNS} runs by random keys: no dead end, and every one can be left and opened again`, () => {
    const R = road(standIn(rules)), seen = new Set(), out = { won: 0, lost: 0 }, thinks = rules.minds.captain
    for (let seed = 1; seed <= RUNS; seed++) {
      rules.minds.captain = seed % 10 ? dull : thinks // the one who thinks takes a tenth of a second a turn: he sits in every tenth run (on 23 December he found a crash here)
      const die = dice(seed, 'hand'); let s = R.start(seed, seed % 2 ? 'hard' : 'regular'), n = 0
      while (!R.over(s)) {
        assert.ok(n++ < MOST, `${seed}: it never comes to an end`); seen.add(`${s.act} ${R.see(s).stop.kind}`)
        if (s.place === 'fight' && die() < 0.3) { const ship = s.deck[Math.floor(die() * s.deck.length)]; const left = die() < 0.01 ? 0 : 1 + Math.floor(die() * s.hull); s = ends(R, s, left, die() < 0.1 ? [ship] : [], left > 0 && die() < 0.1 && s.at <= R.see(s).rows); continue }
        const keys = R.legal(s); assert.ok(keys.length, `${seed}: nothing can be done at stop ${s.at}, ${s.place}, ${R.see(s).stop.kind}, asked for ${R.see(s).asks}`)
        if (s.fight?.captain) s.fight.captain.far = 1 // this asks for dead ends and not for good play: he looks one turn ahead, and at two turns of three he gives no orders at all
        const go = keys.find((k) => k.kind === 'go'), was = s; const { key } = go && die() < 0.3 ? go : die.of(keys); s = R.step(s, key === 'his' && n % 3 ? 'his:' : key).state
        if (n % 40 === 0) { const back = JSON.parse(JSON.stringify(s)); assert.equal(R.migrate(back), back); assert.deepEqual(R.legal(back), R.legal(s)) }
        if (was.place === 'stop') { assert.ok(s.hull > 0 || s.end, 'a stop never ends her'); assert.ok(s.steel >= 0) }
      }
      out[s.end]++
    }
    rules.minds.captain = thinks
    for (const act of ACTS.keys()) for (const kind of [act ? 'gap' : 'start', 'fight', 'captain', 'signal', 'wreck', 'quiet', 'yard', 'end']) assert.ok(seen.has(`${act} ${kind}`), `nobody came to ${kind} in act ${act + 1}`)
    assert.ok(out.won > RUNS / 4, `all three acts were won ${out.won} times`)
  })
}

const full = standIn(toys[0].rules), R = road(full), KINDS = ['start', 'fight', 'captain', 'signal', 'wreck', 'quiet', 'yard']

test('a press costs nothing: whatever he points at, she has lost nothing until she sails, and all of it can be taken back', () => {
  for (const kind of KINDS) {
    let s = to(R, kind, 3); if (s.place === 'fight') s = ends(R, s, 6); const die = dice(kind), what = ({ want, ...rest }) => rest, was = what(s)
    for (let i = 0; i < 40; i++) { s = R.step(s, die.of(R.legal(s).filter((k) => k.kind === 'want')).key).state; assert.deepEqual(what(s), was, kind) }
  }
})
test('what is offered to whoever plays by the list changes the run, and what is chosen already can still be pressed', () => { // 2026-12-24: the page run pressed a card that was taken six times over, and the page, rightly, only went on to the map
  let again = 0
  for (const kind of KINDS) {
    let s = to(R, kind, 3); if (s.place === 'fight') s = ends(R, s, 6); const die = dice(kind, 'again')
    for (let i = 0; i < 25; i++) {
      const all = R.legal(s), moves = new Set(R.legal(s, false).map((k) => k.key)); assert.ok(moves.size, kind)
      for (const { key } of all) { const then = R.step(s, key).state; assert.equal(moves.has(key), JSON.stringify(then) !== JSON.stringify(s), `${kind}: ${key}`); again += !moves.has(key) }
      s = R.step(s, die.of(all.filter((k) => k.kind === 'want')).key).state
    }
  }
  assert.ok(again > 20, `only ${again} were chosen already`)
})
// (23 December: "one ship still in its hangar" gave an order card, and whoever picked mines up had a Spread.)
test('a card that a signal names by its kind and how rare it is exists for whoever comes there', () => {
  for (const [signal, { acts, choices }] of Object.entries(SIGNALS)) for (const [, , { card }] of Object.values(choices)) for (const act of acts) { if (!card) continue
    const [kind, how, { is } = {}] = card, T = full.ROAD; assert.ok(Object.entries(T.cards).some(([id, [k, r]]) => k === kind && r === how && (is ?? id) === id && (T.from?.[id] ?? 1) <= act + 1), `${signal}, act ${act + 1}: no card is of kind ${kind} and ${how}`) }
})
test('what a signal says lies there is what one gets', () => {
  for (const id of Object.keys(SIGNALS)) if (Object.values(SIGNALS[id].choices).some(([, , g]) => g.card?.[2])) {
    let n = 0; for (let seed = 1; n < 4; seed++) { const s = goes(R, R.start(seed), (v) => v.act > SIGNALS[id].acts.at(-1) || v.choices && v.stop.signal === id, dice(seed, id)); if (s?.here?.signal === id) { n++; assert.ok(id === 'mines' ? s.here.card === R.refitted('mine') : R.isShip(s.here.card), `${id}: ${s.here.card}`) } }
  }
})
test('a run of an older build comes back the same where everything in it is still known, and is null where not', () => {
  const s = to(R, 'fight'), old = (more) => R.migrate({ ...s, ...more }); assert.equal(R.migrate(s), s)
  for (const gone of [{ v: 0 }, { deck: ['nobody'] }, { parts: ['nothing'] }, { chart: { ...s.chart, end: 'gone' } }, { fight: {} }, { chart: undefined }]) assert.equal(old(gone), null, JSON.stringify(gone))
  assert.equal(R.migrate({}), null); assert.equal(R.migrate(null), null)
  const bare = { ...s, v: 6, chart: { ...s.chart, rows: s.chart.rows.map((row) => row.map(({ part, card, ...q }) => q)) } }, on = (q) => q.chart.rows.flat().filter((q) => q.kind === 'wreck'), now = R.migrate(bare); assert.equal(now.v, VERSION); assert.ok(on(now).every((q) => q.part || q.card)); assert.deepEqual(R.migrate(bare), now) // until 6 nobody knew what lay in a wreck
  const won = ends(R, to(R, 'captain', 7), 5), { offer, one: { parts: [part], crew }, ...here } = won.here, was = (n) => Math.floor(n * 20 / 3), seven = { ...won, v: 7, steel: was(won.steel), here: { ...here, won: { ...here.won, steel: was(here.won.steel) }, one: { cards: offer, part, crew } }, want: { one: 'card:1' } }; assert.deepEqual(R.migrate(seven), won) // until 7 he left one thing of all of it
})
test('a run saved while 20 steel bought 3 hull has as much in the steel of today, rounded up and never down, on the map and in a wreck too; a foundry asks what it asks today, and what was pointed at there stays if she can pay it', () => {
  const now = (n) => Math.ceil(n * 3 / 20), nine = (s, more) => R.migrate({ ...s, v: 9, ...more })
  for (const [was, is] of [[0, 0], [1, 1], [20, 3], [90, 14], [132, 20]]) assert.equal(nine(to(R, 'quiet', 2), { steel: was }).steel, is)
  const s = to(R, 'yard', 2), here = { ...s.here, stock: s.here.stock.map((q) => ({ ...q, price: 90 })), goods: s.here.goods.map((q) => ({ ...q, price: 50 })), rebuild: 25, plates: 20, strike: 30 }, buys = [s.here.goods[0].id], rich = nine(s, { hull: 5, steel: 200, here, want: { buys, plates: 2 } })
  assert.deepEqual([rich.v, rich.steel, rich.here, rich.want], [VERSION, 30, s.here, { buys, plates: 6 }]); assert.equal(R.see(rich).then.hull, 11); assert.equal(nine(s, { hull: 10, steel: 200, here, want: { plates: 1 } }).want.plates, 2)
  const short = Math.floor((s.here.goods[0].price - 1) * 20 / 3); assert.deepEqual(nine(s, { hull: 5, steel: short, here, want: { buys, next: 0 } }).want, { next: 0 })
  const rows = s.chart.rows.map((row) => row.map((q) => (q.kind === 'wreck' ? { ...q, part: undefined, card: undefined, instead: undefined, steel: 20 } : q))); for (const q of nine(s, { here, chart: { ...s.chart, rows } }).chart.rows.flat()) if (q.kind === 'wreck') assert.equal(q.steel, 3)
  const w = to(R, 'wreck'), finds = nine(w, { here: { ...w.here, finds: [{ steel: 20 }, ...w.here.finds.slice(1)] } }).here.finds; assert.deepEqual(finds, [{ steel: 3 }, ...w.here.finds.slice(1)])
  const won = ends(R, to(R, 'captain', 7), 5); assert.equal(nine(won, { here: { ...won.here, won: { ...won.here.won, steel: 20 } } }).here.won.steel, now(20))
})
// (23 December: a stranger's Boarding Pod took a Gunship, and in the next fight "the taken one was simply gone".)
// (23 December: over every wreck hung an empty claw, "Taken" and its steel.)
test('as many claws of their own as ships were taken, and none where none was', () => {
  for (const prizes of [0, 1, 2]) assert.equal(hung([[false, false, false, true]], { W: 1728, H: 934, k: 1, phone: false, prizes }).won.length, prizes)
})
// (24 December: a refitted Corvette of a captain was taken, and after he was beaten the page threw and stood still: only the plain card has a body.)
test('whoever can be taken has a body to hang over the wreck, refitted or not', () => {
  const words = JSON.parse(readFileSync(new URL('../grid/names/shadow.json', import.meta.url))), has = fleet({}), taken = [...Object.keys(CARDS).filter((id) => CARDS[id].ship && id !== 'claw'), ...Object.keys(FOES).filter((id) => !FOES[id].great)]
  assert.ok(taken.includes('corvette2')); assert.deepEqual(taken.filter((id) => !has[bodyOf(id, words)]), [])
})
// (23 December: the deck page's `.over` had laid a dark pane over a fight, whose labels have that class too.)
test('no style of the run reaches past its own sheet', () => {
  const css = readFileSync(new URL('../grid/board/road.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes [\w-]+\{(?:[^{}]*\{[^{}]*\})*\}/g, ''), all = [...css.matchAll(/([^{}]+)\{/g)].flatMap(([, q]) => { let deep = 0; return [...q].map((c) => { deep += (c === '(') - (c === ')'); return c === ',' && !deep ? '\n' : c }).join('').trim().split('\n') /* at a comma, and none that stands in brackets */ }).map((q) => q.trim()).filter(Boolean)
  assert.ok(all.length > 100); assert.deepEqual(all.filter((q) => !/\.road\b|\.on-road\b|\.ends\b|\.maps\b|\.atlas\b/.test(q) /* .maps: the table while the map lies over it */ && !q.startsWith('@')), [])
})
test('who holds each end is known from the first stop on, and it is he who waits there; a chart that lies already keeps whom it has', () => { // the bosses, 2026-12-24
  let there = 0; for (let seed = 1; seed < 16; seed++) {
    const first = R.start(seed, 'hard', seed % 2 ? { deck: full.DECKS.first, parts: [] } : null), told = [0, 1, 2].map((act) => R.holds(first, act)); assert.equal(told[0], first.chart.end)
    for (const act of [1, 2]) { const s = goes(R, first, (v) => v.act === act && v.stop.kind === 'end', dice(seed, 'told', act)); if (!s) continue; there++; assert.equal(s.fighting, told[act]); assert.deepEqual([0, 1, 2].map((n) => R.holds(s, n)), told) }
  }
  assert.ok(there > 9); const s = R.start(3, 'hard'), old = { ...s, chart: { ...s.chart, end: 'match.salvo' } }; assert.equal(R.holds(old), 'match.salvo'); assert.equal(R.holds(old, 2), R.holds(s, 2))
})
test('begun with the ship that was lost last, a run can end at The Other One with her cards and parts, and he says so from the first stop on; begun without, that one never waits there; a save of either goes on', () => { // letters 46 and 47 of the lead, 2026-12-24
  const LOST = 'match.otherLost', ship = { deck: [...full.DECKS.first, 'jammed', 'slow2', 'slow2', 'destroyer2', 'long2'], parts: ['magazine', 'gundeck'] }, hers = ['slow2', 'slow2', 'destroyer2', 'long2']
  const ends = (lost) => Array.from({ length: 40 }, (_, i) => goes(R, R.start(i + 5, 'hard', lost), (v) => v.act === 2 && v.stop.kind === 'end', dice(i, 'lost'))).filter(Boolean), with_ = ends(ship), without = ends(null), s = with_.find((q) => q.chart.end === LOST), him = R.captain(LOST, s.left, s.lost), first = R.start(5, 'hard', ship)
  assert.ok(without.length > 9 && without.every((q) => q.chart.end !== LOST && !('lost' in q))); assert.ok(with_.some((q) => q.chart.end !== LOST), 'the others still wait there too')
  assert.equal(s.fighting, LOST); assert.deepEqual(s.fight.captain.deck, him.deck); for (const id of hers) assert.ok(him.deck.filter((c) => c === id).length >= hers.filter((c) => c === id).length, id); assert.ok(!him.deck.includes('jammed')); assert.ok(ship.parts.every((id) => s.fight.him.parts.includes(id)))
  assert.match(R.captain(LOST, first.left, first.lost).asks, /the last ship you lost/); assert.deepEqual(R.captain('match.other', s.left, s.lost), R.captain('match.other', s.left)) // the other two ways of his are as ever
  for (const q of [s, without[0], first]) { const kept = JSON.parse(JSON.stringify(q)); assert.deepEqual(R.migrate(kept), kept); assert.deepEqual(kept.lost, q.lost) }
  assert.deepEqual(R.migrate({ ...first, lost: { deck: ['slow2', 'gone for good'], parts: ['magazine', 'nor this'] } }).lost, { deck: ['slow2'], parts: ['magazine'] }) // a build later may not know a card any more
})
