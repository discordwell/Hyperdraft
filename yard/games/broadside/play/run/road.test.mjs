// node --test run/road.test.mjs, from play/. What whoever sails a run can see, with every toy that brings ROAD (README.md). A few seconds.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dice } from './dice.mjs'
import { on, ways } from './chart.mjs'
import { fresh, road, VERSION } from './road.mjs'
import { dull } from '../grid/shadow/captain.mjs'
import { PLACES, ACTS, CAPTAIN, END, FIGHT, HULL, JAM, QUIET, REFUSED, REGULAR, SIGNALS, START, TURNED, WRECK, YARD } from './table.mjs'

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
  const T = rules.ROAD, all = road(rules), acts = T.acts.map((_, i) => all.act(i)), fights = [...new Set(acts.flatMap((a) => [...(a.first ?? []), ...a.kinds.flat(), ...a.captains, ...a.end]))]
  test(`${id}: every id its ROAD names is there, and has its words`, () => {
    const cards = [...Object.keys(T.cards), ...Object.entries(all.REFITTED).flat(), 'jammed'], parts = Object.keys(all.PARTS); assert.equal(T.trades.length, 3)
    for (const c of cards) { assert.ok(rules.NAMES[c], `NAMES has no ${c}`); assert.ok(words.cards[c]?.text, `WORDS.cards has no text for ${c}`) }
    for (const [plain, better] of Object.entries(all.REFITTED)) { assert.equal(words.cards[better].name, words.cards[plain].name, `${better} has another name`); assert.ok(fresh(words.cards[plain].text, words.cards[better].text).some(([, how]) => how), `${better} reads like ${plain}`) }
    for (const p of parts) { assert.ok((words.parts?.[p] ?? words.cards[p])?.text, `no words for the part ${p}`); assert.ok(['small', 'great'].includes(all.PARTS[p]), p) }
    for (const [c, [kind, rarity]] of Object.entries(T.cards)) assert.ok([0, 1, 2].includes(kind) && ['plain', 'seldom', 'old'].includes(rarity), `${c} is ${kind}, ${rarity}`)
    for (const [n, a] of acts.entries()) { for (const id of [...a.captains, ...a.end]) { const c = all.captain(id); assert.ok(c.name && c.hull > 0, id); assert.ok(new Set(c.deck).size >= CAPTAIN.cards && c.deck.every((q) => rules.NAMES[q]), `the deck of ${id}`); assert.ok(c.parts.every((p) => all.PARTS[p]), `the parts of ${id}`); for (const q of [...c.deck, ...c.parts]) assert.ok((T.from?.[q] ?? 1) <= n + 1, `${id} brings ${q} in act ${n + 1}`) } assert.ok(a.kinds.length === 3 && a.kinds.every((k) => k.length) && a.captains.length && a.end.length, 'somebody waits everywhere') }
    for (const f of fights) assert.ok(all.lineup(f), `no fight ${f}`)
  })
  test(`${id}: every fight begins with what she brings, whatever part she has`, () => {
    const deck = Object.values(rules.DECKS)[0], begin = (f, more) => rules.start(3, f, 'hard', { deck: [...deck], taken: [], parts: [], lights: 12, of: 12, act: 0, at: 1, next: [], ...more })
    for (const f of fights) for (const p of [null, ...Object.keys(all.PARTS)]) {
      const s = begin(f, { deck: [...deck, 'jammed'], taken: ['jammed'], parts: p ? [p] : [], lights: 7, next: T.next }), v = rules.see(s)
      assert.ok(rules.legal(s).length, `${f}: nothing can be done`); assert.equal(v.me.hullMax, 12); assert.equal(v.me.hull, 7); assert.ok(v.hand.some((c) => c.id === 'jammed'), `${f}: what was taken is not in the first hand`)
    }
    for (const c of new Set([...Object.keys(T.cards), ...Object.values(all.REFITTED)])) { const s = begin(fights[0], { deck: [...deck, c], taken: [c] }); assert.ok(rules.see(s).hand.some((q) => q.id === c), `${c} was taken and is not there`); rules.legal(s) }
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

test('no two stops running begin with the same first blow, as long as the kind has another', () => { // the lead, 2026-12-23: "the same boat every time becomes furniture"
  const { opens = {} } = full.ROAD; let edges = 0, same = 0
  for (let seed = 1; seed <= RUNS; seed++) { const c = R.start(seed).chart; c.rows.forEach((row, r) => row.forEach((q, l) => { if (!r) return; const near = c.rows[r - 1].filter((_, k) => on(c, r - 1, k).includes(l)).map((o) => opens[o.id]).filter(Boolean); if (opens[q.id] && near.length) { edges++; same += near.includes(opens[q.id]) } })) }
  assert.ok(same <= edges / 20, `${same} of ${edges}`)
})
test('a press costs nothing: whatever he points at, she has lost nothing until she sails, and all of it can be taken back', () => {
  for (const kind of KINDS) {
    let s = to(R, kind, 3); if (s.place === 'fight') s = ends(R, s, 6); const die = dice(kind), what = ({ want, ...rest }) => rest, was = what(s)
    for (let i = 0; i < 40; i++) { s = R.step(s, die.of(R.legal(s).filter((k) => k.kind === 'want')).key).state; assert.deepEqual(what(s), was, kind) }
  }
})
test('the wheel answers one stop late: two stops at first, then the one after the next, and to change the next one costs hull', () => {
  for (let seed = 1; seed < 30; seed++) {
    let s = press(R, R.start(seed), 'card:none'); assert.equal(R.see(s).asks, 'course'); assert.ok(!has(R, s, 'sail').length)
    s = press(R, s, 'next:1'); const afters = has(R, s, 'after:'); if (afters.length > 1) { assert.equal(R.see(s).asks, 'course'); s = press(R, s, afters.at(-1)) }
    const ordered = R.see(s).course.after; s = press(R, s, 'sail'); assert.deepEqual([s.at, s.way], [1, [1]]); s = press(R, ends(R, s, 11), 'card:none'); assert.equal(R.see(s).course.next, ordered, 'she is under way to what was ordered at first')
    const others = has(R, s, 'next:'); if (!others.length) continue
    const t = press(R, s, others[0]); assert.ok(R.see(t).course.back); assert.equal(R.see(t).then.hull, s.hull - TURNED.hull); assert.equal(R.see(press(R, t, `next:${ordered}`)).then.hull, s.hull, 'and back again it costs nothing')
    assert.deepEqual(has(R, { ...s, hull: TURNED.hull }, 'next:'), [], 'never with the last of her'); return
  }
  assert.fail('nowhere another way')
})
test('after a short fight: one of three, all of what the foe carried, or none; the steel is the same whatever it cost her, and the fight that halves her jams a hold, once', () => {
  for (let seed = 1; seed <= 30; seed++) { const s = to(R, 'fight', seed * 60), { trade } = R.see(s).stop, won = ends(R, s, 9); assert.deepEqual(won.here.offer.map((c) => full.ROAD.cards[R.plain(c)][0]), [trade, trade, trade]); assert.equal(new Set(won.here.offer).size, 3); assert.equal(won.steel - s.steel, FIGHT.steel) }
  const s = to(R, 'fight'), half = s.of * JAM.at, jams = (left, before = s.of) => ends(R, { ...s, hull: before }, left).deck.filter((c) => c === 'jammed').length; assert.deepEqual([jams(half + 1), jams(half), jams(1), jams(1, half)], [0, JAM.brings, JAM.brings, 0])
})
test('no offer of a short fight shows a card left lying at one of the last two, unless there is no other of its kind', () => {
  for (let seed = 1; seed <= 30; seed++) { const s = R.start(seed), lay = [s.here.offer.map(R.plain)]; goes(R, s, (v) => v.act > 0, dice(seed, 'offers'), ({ here }) => {
    if (!here?.offer) return; if (here.won.his) return lay.push(here.offer.map(R.plain)); const now = here.offer.map(R.plain), late = lay.slice(-REFUSED).flat(); lay.push(now)
    for (const c of now) if (late.includes(c)) assert.ok(Object.keys(full.ROAD.cards).every((q) => full.ROAD.from?.[q] > 1 || full.ROAD.cards[q][0] !== full.ROAD.cards[c][0] || late.includes(q) || now.includes(q)), `run ${seed}: ${c} came again after ${late}, and there were others`)
  }) }
})
test('no captain waits twice on one way or abreast, in any act, and nobody comes again whom she has met', () => {
  for (let seed = 1; seed <= 12; seed++) goes(R, R.start(seed), (v) => v.act === 2, dice(seed, 'faces'), (s) => {
    if (s.at || s.place !== 'stop') return; const rows = s.chart.rows.map((row) => row.map((q) => q.kind === 'captain' && q.id)), met = s.log.map((q) => q.id), alike = (l) => { const ids = l.filter(Boolean); assert.equal(new Set(ids).size, ids.length, `seed ${seed}, act ${s.act + 1}: ${ids}`) }
    rows.forEach(alike); for (const way of ways(s.chart)) alike(way.map((l, r) => rows[r][l])); assert.ok(!rows.flat().some((q) => q && met.includes(q)), `seed ${seed}, act ${s.act + 1}`)
  })
})
test('a captain who is beaten leaves one card of three or none, uncommon, rare or refitted, and besides that his part, his yard crew, or neither; whoever has got away leaves steel and no choice', () => {
  const good = (c) => full.ROAD.cards[R.plain(c)][1] !== 'plain' || R.plain(c) !== c
  for (let seed = 1; seed <= 20; seed++) for (const hard of ['hard', 'regular']) {
    const s = { ...to(R, 'captain', seed * 60), hard }, him = R.captain(s.fighting), won = ends(R, s, 5), { offer, one } = won.here; assert.equal(s.fighting, R.see(s).stop.id)
    assert.equal(won.steel - s.steel, CAPTAIN.steel); assert.equal(won.hull, 5); assert.equal(R.see(won).asks, 'card'); assert.equal(new Set(offer.map(R.plain)).size, CAPTAIN.cards); assert.ok(offer.every(good), `${offer}`); assert.ok(offer.every((c) => him.deck.map(R.plain).includes(R.plain(c))), `${offer} of ${him.deck}`); assert.equal(one.part, him.parts.find((p) => !s.parts.includes(p))); assert.equal(one.crew, Math.min(s.of - 5, hard === 'hard' ? CAPTAIN.crew : REGULAR.crew))
    const got = (...keys) => { const { deck, parts, hull } = R.see(press(R, won, ...keys)).then; return [deck.slice(won.deck.length), parts.slice(s.parts.length), hull] }
    assert.equal(R.see(press(R, won, 'card:none')).asks, 'one'); assert.deepEqual(got('card:none', 'none'), [[], [], 5]); assert.deepEqual(got('card:1', 'crew'), [[offer[1]], [], 5 + one.crew]); if (one.part) { assert.deepEqual(got('part', 'crew'), [[], [], 5 + one.crew]); assert.deepEqual(got('card:1', 'part', 'place:0'), [[offer[1]], [one.part], 5]) }
    const sails = (...keys) => { let t = press(R, won, ...keys); if (R.see(t).asks) t = press(R, t, has(R, t, 'after:')[0]); return press(R, t, 'sail').left.slice(won.left.length) }, part = one.part ? [one.part] : []; assert.deepEqual(sails('card:1', 'crew'), [offer[0], offer[2], ...part]); assert.deepEqual(sails('card:none', 'none'), [...offer, ...part])
    const away = ends(R, s, 7, [], true); assert.deepEqual([away.place, away.end, away.hull, away.steel - s.steel, away.deck, away.here.offer, away.here.one, R.see(away).asks], ['stop', null, 7, CAPTAIN.steel, s.deck, undefined, undefined, R.see(away).course.set ? null : 'course']); assert.ok(away.here.won.away && away.log.at(-1).away); assert.deepEqual(away.here.won.his, [him.hull, him.hull])
  }
  const bare = to(R, 'captain', 7), whole = ends(R, { ...bare, parts: R.captain(bare.fighting).parts }, bare.of); assert.equal(whole.here.one, undefined); const hurt = ends(R, { ...bare, parts: R.captain(bare.fighting).parts }, 5); assert.deepEqual([hurt.here.one, hurt.hull, hurt.here.won.mended], [undefined, 5 + CAPTAIN.crew, CAPTAIN.crew], 'his crew comes without asking where there is no part to weigh it against'); assert.ok(!['one', 'place'].includes(R.see(press(R, whole, 'card:none')).asks), 'nothing is asked where he has nothing else')
})
test('whoever has taken two things that go together finds more of them, wherever something is drawn, and the deck she sets out with counts for nothing', () => {
  for (const family of full.ROAD.families) {
    const mine = family.filter((id) => full.ROAD.cards[id] && (full.ROAD.from?.[id] ?? 1) === 1).slice(0, 2), part = (more) => { let n = 0, all = 0; for (let seed = 1; seed <= 25; seed++) { const s = to(R, 'fight', seed * 60), t = ends(R, { ...s, deck: [...s.deck, ...more] }, 9); for (const c of t.here.offer) { all++; n += family.includes(R.plain(c)) } } return n / all }
    if (mine.length > 1) assert.ok(part(mine) >= part([]), `${mine}`); assert.equal(part(mine.slice(0, 1)), part([]))
  }
})
test('a part sits at the bay he names for it, and where one sits already that one comes off, stays behind and is worth no steel; until Go it can be taken back', () => {
  const six = Object.keys(R.PARTS).slice(0, PLACES), more = Object.keys(R.PARTS)[PLACES], s = { ...to(R, 'captain', 7) }, won = { ...ends(R, s, 5) }; won.here = { won: won.here.won, one: { crew: 0, part: more } }
  const places = (q) => has(R, q, 'place:'); assert.deepEqual(places(won), []); assert.equal(places(press(R, won, 'part')).length, PLACES); assert.deepEqual(has(R, press(R, won, 'part'), 'sail'), []); assert.equal(R.see(press(R, won, 'part')).asks, 'place')
  const free = press(R, won, 'part', 'place:4'); assert.deepEqual(R.see(free).then.sits, [null, null, null, null, more, null]); assert.deepEqual(R.see(press(R, won, 'part', 'place:4', 'place:1')).then.sits, [null, more, null, null, null, null]); assert.equal(R.see(press(R, free, 'place:4')).asks, 'place'); assert.deepEqual(R.see(press(R, free, 'none')).then.parts, [])
  const full = { ...won, parts: six, sits: six }; let t = press(R, full, 'part', 'place:4'); const v = R.see(t); assert.equal(v.then.sits[4], more); assert.equal(v.then.parts.length, PLACES); assert.equal(v.then.steel, full.steel); assert.deepEqual(v.seats.off, [six[4]])
  if (R.see(t).asks) t = press(R, t, has(R, t, 'after:')[0]); const on = press(R, t, 'sail'); assert.ok(on.left.includes(six[4]) && !on.left.includes(more)); assert.deepEqual(on.parts, on.sits)
  const old = R.migrate({ ...full, v: 5, parts: [...six, more], sits: undefined }); assert.deepEqual([old.parts, old.sits, old.left.at(-1)], [six, six, more])
})
test('a ship that is lost for good leaves the deck, and a yard builds it again for steel', () => {
  const s = to(R, 'fight'), ship = s.deck[0], n = (q) => q.deck.filter((c) => c === ship).length, after = ends(R, s, 8, [ship]); assert.equal(n(after), n(s) - 1); assert.deepEqual(after.wrecked, [ship])
  const yard = { ...to(R, 'yard', 2), wrecked: [ship], steel: YARD.rebuild }, { then } = R.see(press(R, yard, 'build:0')); assert.equal(n(then), n(yard) + 1); assert.deepEqual([then.wrecked, then.steel], [[], 0]); assert.deepEqual(has(R, { ...yard, steel: YARD.rebuild - 1 }, 'build:'), [])
})
test('in a yard everything has its price, three parts and a card of each kind among it, and the next card struck off is dearer', () => {
  const s = { ...to(R, 'yard', 2), steel: 500 }, card = s.deck[0], buy = has(R, s, 'buy:')[0], t = press(R, s, buy, 'place:3', `strike:${card}`), { then } = R.see(t); assert.equal(then.steel, 500 - s.here.stock[0].price - YARD.strike); assert.equal(then.deck.length, s.deck.length - 1); assert.equal(then.parts.length, s.parts.length + 1); assert.equal(then.struck, s.struck + 1)
  const { goods } = s.here, kind = (id) => full.ROAD.cards[R.plain(id)][0], all = R.see(press(R, s, ...goods.map((q) => `buy:${q.id}`))).then; assert.deepEqual(goods.map((q) => kind(q.id)), [0, 1, 2]); assert.deepEqual(all.deck, [...s.deck, ...goods.map((q) => q.id)]); assert.equal(all.steel, 500 - goods.reduce((n, q) => n + q.price, 0)); assert.equal(R.see(press(R, s, `buy:${goods[0].id}`)).asks === 'place', false); assert.deepEqual(has(R, { ...s, steel: 0 }, 'buy:'), [])
})
test('in quiet water a card is refitted, hull is mended, a jam is cleared, and the watches are counted', () => {
  const D = road(standIn({ ...toys[0].rules, ROAD: { ...toys[0].rules.ROAD, refitted: { [full.DECKS.first?.[0] ?? Object.values(full.DECKS)[0][0]]: Object.keys(full.ROAD.cards).at(-1) } } })), [[a, b]] = Object.entries(D.REFITTED), n = (q, c) => q.deck.filter((d) => d === c).length
  const s = { ...to(D, 'quiet', 2), hull: 5 }, t = press(D, s, `refit:${a}`), v = D.see(t); assert.equal(n(v.then, a), n(s, a) - 1); assert.equal(n(v.then, b), n(s, b) + 1); assert.equal(v.watches.left, QUIET.watches - QUIET.refit.watches); assert.equal(n(D.see(press(D, t, 'not:0')).then, a), n(s, a))
  assert.equal(D.see(press(D, s, 'mend')).then.hull, 5 + QUIET.mend.hull); const j = { ...s, deck: [...s.deck, 'jammed'] }; assert.equal(n(D.see(press(D, j, 'clear')).then, 'jammed'), 0); assert.deepEqual([...has(D, { ...s, hull: s.of }, 'mend'), ...has(D, s, 'clear')], [])
})
test('at the last of her hull there is a way back that costs something: a ship broken up, or plates for steel; and no watch goes into what turning her will cost', () => {
  const s = { ...to(R, 'quiet', 2), hull: 2 }, ship = s.deck.find(R.isShip), { then } = R.see(press(R, s, `strip:${ship}`)); assert.equal(then.hull, 2 + QUIET.strip.hull); assert.equal(then.deck.length, s.deck.length - 1); assert.ok(QUIET.strip.hull < QUIET.mend.hull)
  const whole = R.see(press(R, { ...s, hull: s.of }, `strip:${ship}`)).then; assert.equal(whole.hull, s.of); assert.equal(whole.deck.length, s.deck.length - 1) // a card that is in the way goes, hurt or not
  const y = { ...to(R, 'yard', 2), hull: 2, steel: 2 * YARD.plates.price }, twice = press(R, y, 'plates:more', 'plates:more'), t = R.see(twice).then; assert.deepEqual([t.hull, t.steel], [2 + 2 * YARD.plates.hull, 0]); assert.deepEqual(has(R, twice, 'plates:'), ['plates:less'])
  for (let seed = 1; seed < 60; seed++) { const q = to(R, 'quiet', seed), other = has(R, q, 'next:')[0]; if (!other || q.hull < q.of) continue; assert.deepEqual(has(R, press(R, q, other), 'mend'), []); return }
})
test('what lies in a wreck stands on the map, it costs hull to take it and nothing to leave it, and a part she has by then is steel', () => {
  for (let seed = 1; seed < 30; seed++) for (const q of R.start(seed, 'hard').chart.rows.flat()) if (q.kind === 'wreck') assert.ok(R.isCard(q.card) || R.PARTS[q.part])
  const s = { ...to(R, 'wreck'), hull: 5 }, [price] = WRECK.looks, on = R.stopAt(s), [found] = s.here.finds; assert.deepEqual([found.part, found.card], [on.part, on.card])
  const keep = R.see(press(R, s, 'keep:0')).then, leave = R.see(press(R, s, 'leave:0')).then; assert.deepEqual([keep.hull, leave.hull], [5 - price, 5]); assert.deepEqual(has(R, { ...s, hull: price }, 'keep:0'), []); assert.deepEqual(has(R, { ...s, hull: price }, 'leave:0'), ['leave:0'])
  const [part] = Object.keys(R.PARTS); assert.deepEqual([R.lies({ ...s, parts: [] }, { part }), R.lies({ ...s, parts: [part] }, { part })], [{ part }, { steel: WRECK.steel }])
})
test('a wreck: a look further in is paid with hull at once, and never with the last of it', () => {
  const s = { ...to(R, 'wreck'), hull: WRECK.looks[1] + 1 }, t = press(R, s, 'further'); assert.equal(t.hull, s.hull); const u = press(R, t, 'look'); assert.equal(u.hull, 1); assert.equal(u.here.shown, 2); assert.deepEqual(has(R, { ...s, hull: WRECK.looks[1] }, 'further'), [])
})
test('every choice of a signal costs and gives what the table says', () => {
  const was = to(R, 'signal', 2), T = full.ROAD; let seen = 0
  for (const [signal, { choices }] of Object.entries(SIGNALS)) for (const [id, [, costs, gives]] of Object.entries(choices)) {
    const s = { ...was, hull: 5, steel: 90, here: { signal, part: Object.keys(R.PARTS)[0], card: Object.keys(T.cards)[0] } }; if (!has(R, s, `pick:${id}`).length) continue; seen++
    let t = press(R, s, `pick:${id}`); for (const which of ['refit', 'strike']) if (gives[which]) { assert.equal(R.see(t).asks, which); t = press(R, t, has(R, t, `${which}:`)[0]) }
    if (gives.part) { assert.equal(R.see(t).asks, 'place'); t = press(R, t, 'place:2') }
    const { then } = R.see(t); assert.equal(then.hull, 5 - (costs.hull ?? 0) + (gives.hull ?? 0)); assert.equal(then.steel, 90 - (costs.steel ?? 0) + (gives.steel ?? 0)); assert.equal(then.deck.length, s.deck.length + (gives.card ? 1 : 0) + (costs.jammed ?? 0) - (gives.strike ?? 0)); assert.equal(then.parts.length, s.parts.length + (gives.part ?? 0)); assert.equal(then.next.length, costs.next ? 1 : 0)
  }
  assert.ok(seen >= 20)
})
test('a harder start that is owed already cannot be promised a second time', () => {
  const s = { ...to(R, 'signal', 2), here: { signal: 'convoy', card: null, part: null } }; assert.ok(has(R, s, 'pick:all').length); assert.deepEqual(has(R, { ...s, next: ['tailed'] }, 'pick:'), ['pick:one'])
})
test('what is for a later act is met in none before it', () => {
  const T = full.ROAD, late = Object.fromEntries([...Object.keys(T.cards).filter((_, i) => i % 3 === 0), Object.keys(R.PARTS)[0]].map((id) => [id, 2])), D = road({ ...full, ROAD: { ...T, from: late } })
  for (let seed = 1; seed <= 40; seed++) goes(D, D.start(seed), (v) => v.act === 1, dice(seed, 'from'), (s) => { if (s.act) return; const h = s.here ?? {}; for (const id of [...(h.offer ?? []).map(D.plain), h.part]) assert.notEqual(late[id], 2, `${id} in act 1`) })
})
test('behind the end of an act the next chart lies open: she is whole again, the rarest of his deck lie there, and two stops are ordered', () => {
  for (const act of [0, 1]) {
    const s = to(R, 'end', 5, act), t = ends(R, s, 3); assert.equal(s.fighting, s.chart.end); assert.deepEqual([t.act, t.at, t.way, t.place, t.end], [act + 1, 0, [], 'stop', null]); assert.equal(t.hull, t.of); assert.equal(t.steel - s.steel, END.steel); assert.equal(t.chart.rows.length, ACTS[act + 1].rows)
    const him = R.captain(s.fighting); const rank = (c) => ['plain', 'seldom', 'old'].indexOf(full.ROAD.cards[R.plain(c)][1]); assert.equal(rank(t.here.offer[0]), Math.max(...him.deck.filter((c) => full.ROAD.cards[R.plain(c)]).map(rank))); assert.equal(R.see(t).asks, 'card'); assert.deepEqual(has(R, t, 'crew'), []); assert.equal(R.see(press(R, t, 'card:none', ...has(R, t, 'none'))).asks, 'course')
  }
  const last = ends(R, to(R, 'end', 5, 2), 4); assert.deepEqual([last.end, last.hull, last.log.at(-1).left], ['won', 4, 4]); assert.deepEqual(R.legal(last), [])
  const lost = ends(R, to(R, 'end', 5, 1), 0); assert.deepEqual([lost.end, lost.act, lost.hull], ['lost', 1, 0])
})
test('a new card is in the first hand of the next fight, and only of that one', () => {
  let s = press(R, R.start(4), 'card:0', 'next:0'); assert.equal(s.steel, START.steel); assert.equal(s.hull, HULL.hard); s = press(R, s, ...has(R, s, 'after:').slice(0, 1), 'sail'); assert.ok(full.see(s.fight).hand.some((c) => c.id === s.deck.at(-1))); assert.deepEqual(s.taken, [])
})
test('a run of an older build comes back the same where everything in it is still known, and is null where not', () => {
  const s = to(R, 'fight'), old = (more) => R.migrate({ ...s, ...more }); assert.equal(R.migrate(s), s)
  for (const gone of [{ v: 0 }, { deck: ['nobody'] }, { parts: ['nothing'] }, { chart: { ...s.chart, end: 'gone' } }, { fight: {} }, { chart: undefined }]) assert.equal(old(gone), null, JSON.stringify(gone))
  assert.equal(R.migrate({}), null); assert.equal(R.migrate(null), null)
  const bare = { ...s, v: 6, chart: { ...s.chart, rows: s.chart.rows.map((row) => row.map(({ part, card, ...q }) => q)) } }, on = (q) => q.chart.rows.flat().filter((q) => q.kind === 'wreck'), now = R.migrate(bare); assert.equal(now.v, VERSION); assert.ok(on(now).every((q) => q.part || q.card)); assert.deepEqual(R.migrate(bare), now) // until 6 nobody knew what lay in a wreck
  const won = ends(R, to(R, 'captain', 7), 5), { offer, one, ...here } = won.here, seven = { ...won, v: 7, here: { ...here, one: { cards: offer, ...one } }, want: { one: 'card:1' } }; assert.deepEqual(R.migrate(seven), won) // until 7 he left one thing of all of it
})
test('of a refitted card the page knows what is new and what is gone', () => {
  const only = (was, is, how) => fresh(was, is).filter(([, h]) => h === how).map(([w]) => w).join(' ')
  assert.equal(only('Counts 1. Once a turn.', 'Counts 2. Once a turn.', 1), '2.'); assert.equal(only('Counts 1.', 'Counts 1. Costs no order.', 1), 'Costs no order.')
  const was = 'Calls all back. Once a fight. Free if one is away.', is = 'Calls all back. Free if one is away.'; assert.equal(only(was, is, 1), ''); assert.equal(only(was, is, -1), 'Once a fight.'); assert.equal(only(was, is, 0), is)
})
// (23 December: the deck page's `.over` had laid a dark pane over a fight, whose labels have that class too.)
test('no style of the run reaches past its own sheet', () => {
  const css = readFileSync(new URL('../grid/board/road.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes [\w-]+\{(?:[^{}]*\{[^{}]*\})*\}/g, ''), all = [...css.matchAll(/([^{}]+)\{/g)].flatMap(([, q]) => q.split(/,(?![^(]*\))/)).map((q) => q.trim())
  assert.ok(all.length > 100); assert.deepEqual(all.filter((q) => !/\.road\b|\.on-road\b|\.ends\b/.test(q) && !q.startsWith('@')), [])
})
