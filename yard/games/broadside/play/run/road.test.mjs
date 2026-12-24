// node --test run/road.test.mjs, from play/. What whoever sails a run can see, with every toy that brings ROAD (README.md). A few seconds.
import { test } from '../_bench/parts.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dice } from './dice.mjs'
import { on, ways } from './chart.mjs'
import { fresh, pairs, road, struck, VERSION } from './road.mjs'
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
  test(`${id}: every id its ROAD names is there, and has its words`, () => {
    const cards = [...Object.keys(T.cards), ...Object.entries(all.REFITTED).flat(), 'jammed'], parts = Object.keys(all.PARTS); assert.equal(T.trades.length, 3)
    for (const c of cards) { assert.ok(rules.NAMES[c], `NAMES has no ${c}`); assert.ok(words.cards[c]?.text, `WORDS.cards has no text for ${c}`) }
    for (const [plain, better] of Object.entries(all.REFITTED)) { assert.equal(words.cards[better].name, `${words.cards[plain].name}+`, `${better} has another name`); /* the owner, 2026-12-24: "Little + next to the card title!" */ assert.ok(fresh(words.cards[plain].text, words.cards[better].text).some(([, how]) => how), `${better} reads like ${plain}`) }
    for (const p of parts) { assert.ok((words.parts?.[p] ?? words.cards[p])?.text, `no words for the part ${p}`); assert.ok(['small', 'great'].includes(all.PARTS[p]), p) }
    for (const [c, [kind, rarity]] of Object.entries(T.cards)) assert.ok([0, 1, 2].includes(kind) && ['plain', 'seldom', 'old'].includes(rarity), `${c} is ${kind}, ${rarity}`)
    for (const [n, a] of acts.entries()) { for (const id of [...a.captains, ...a.end, ...(n ? Object.values(T.again ?? {}) : [])].flatMap((id) => [id, T.harder?.[id]].filter(Boolean))) { const c = all.captain(id); assert.ok(c.name && c.hull > 0, id); assert.ok(new Set(c.deck).size >= CAPTAIN.cards && c.deck.every((q) => rules.NAMES[q]), `the deck of ${id}`); assert.ok(c.parts.every((p) => all.PARTS[p]), `the parts of ${id}`); for (const q of c.deck /* a part of his can be ahead of its act: Held Fire has a Throttle in act 1 and leaves it (the lead, letter 44, 24 December 2026) */) assert.ok((T.from?.[q] ?? 1) <= n + 1, `${id} brings ${q} in act ${n + 1}`) } assert.ok(a.kinds.length === 3 && a.kinds.every((k) => k.length) && a.captains.length && a.end.length, 'somebody waits everywhere') }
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
  test(`${id}: an act may have several who hold its end: one is drawn for each run, it is known from the first step, and it is whom she meets`, () => { // the owner, 2026-12-23: "multiple act bosses to give players some variety"
    const lasts = [...new Set(T.acts.flatMap((a) => a.end))].filter((id) => !T.heirs?.includes(id)) /* those wait only where a ship was lost before */, R = road({ ...rules, ROAD: { ...T, acts: T.acts.map((a) => ({ ...a, end: lasts })) } }), met = new Set()
    for (let seed = 1; seed <= 48; seed++) {
      const s = R.start(seed, 'hard'), end = s.chart.end; met.add(end); assert.ok(lasts.includes(end)); assert.equal(road({ ...rules, ROAD: { ...T, acts: T.acts.map((a) => ({ ...a, end: lasts })) } }).start(seed, 'hard').chart.end, end, 'the same run has the same one')
      if (seed < 4) { const there = goes(R, s, (v) => v.stop.kind === 'end', dice(seed, 'end')); if (there) { assert.equal(there.chart.end, end); assert.equal(R.stopAt(there).id, end) } }
    }
    assert.equal(met.size, lasts.length, 'each of them comes up')
  })
  test(`${id}: what a fight took from her hull is kept with it, and a run without it still opens`, () => {
    let hurt = 0
    for (let seed = 1; seed < 9; seed++) {
      const R = road(rules), die = dice(seed, 'hurt'); let s = goes(R, R.start(seed, 'hard'), (v) => v.place === 'fight', die); const begun = s.hull
      while (s.place === 'fight') s = R.step(s, die.of(R.legal(s)).key).state
      const last = s.log.at(-1), sum = (last.hurt ?? []).reduce((n, q) => n + q.n, 0); hurt += sum
      if (last.left) assert.equal(sum, begun - last.left, `seed ${seed}`); else assert.ok(sum >= begun, `seed ${seed}: ${sum} of ${begun}`)
      for (const q of last.hurt ?? []) assert.ok(q.by && q.turn && q.at.length === 2, JSON.stringify(q))
      const old = JSON.parse(JSON.stringify(s)); for (const q of old.log) delete q.hurt; assert.ok(R.migrate(old), 'an old run opens')
    }
    assert.ok(hurt > 0)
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
test('no captain waits twice on one way or abreast, in any act, and nobody comes again whom she has met; whoever is met an act later than his own comes in his later form, and on Hard, and only there, in the one he has there', () => {
  const later = full.ROAD.again, harder = full.ROAD.harder, as = (forms, id) => Object.keys(forms).find((q) => forms[q] === id) ?? id, first = (id) => as(later, as(harder, id)); let grown = 0, sharper = 0; assert.ok(![0, 1, 2].some((n) => R.act(n).end.some((id) => harder[id])), 'nobody deals the one at an end in another form')
  for (let seed = 1; seed <= 12; seed++) for (const hard of seed > 8 ? ['hard', 'regular'] : ['hard']) goes(R, R.start(seed, hard), (v) => v.act === 2, dice(seed, 'faces'), (s) => {
    if (s.at || s.place !== 'stop') return; const rows = s.chart.rows.map((row) => row.map((q) => q.kind === 'captain' && q.id)), met = s.log.map((q) => first(q.id)), alike = (l) => { const ids = l.filter(Boolean).map(first); assert.equal(new Set(ids).size, ids.length, `seed ${seed}, act ${s.act + 1}: ${ids}`) }
    rows.forEach(alike); for (const way of ways(s.chart)) alike(way.map((l, r) => rows[r][l])); assert.ok(!rows.flat().some((q) => q && met.includes(first(q))), `seed ${seed}, act ${s.act + 1}`)
    for (const { id } of s.chart.rows.flat().filter((q) => q.id)) { assert.ok(hard === 'hard' ? !harder[id] : as(harder, id) === id, `${id} on ${hard}`); if (as(harder, id) !== id) sharper++ } // captains and short fights
    for (const q of rows.flat().filter((q) => q && !R.act(s.act).captains.includes(as(harder, q)))) { assert.ok(!later[q], `${q} in act ${s.act + 1} as he was`); if (first(q) !== q) grown++ }
  })
  assert.ok(grown, 'in twelve runs nobody was met later than in his own act'); assert.ok(sharper || !Object.keys(harder).length, 'nobody came in the form for Hard')
})
test('a captain who is beaten leaves one card of three or none, uncommon, rare or refitted, and besides that his part, his yard crew, or neither; whoever has got away leaves steel and no choice', () => {
  const good = (c) => full.ROAD.cards[R.plain(c)][1] !== 'plain' || R.plain(c) !== c
  for (let seed = 1; seed <= 20; seed++) for (const hard of ['hard', 'regular']) {
    const s = { ...to(R, 'captain', seed * 60), hard }, him = R.captain(s.fighting), won = ends(R, s, 5), { offer, one } = won.here; assert.equal(s.fighting, R.see(s).stop.id)
    assert.equal(won.steel - s.steel, CAPTAIN.steel); assert.equal(won.hull, 5); assert.equal(R.see(won).asks, 'card'); assert.equal(new Set(offer.map(R.plain)).size, CAPTAIN.cards); assert.ok(offer.every(good), `${offer}`); assert.ok(offer.every((c) => him.deck.map(R.plain).includes(R.plain(c))), `${offer} of ${him.deck}`); assert.deepEqual(one.parts, him.parts.filter((p) => !s.parts.includes(p)).slice(0, 1)); const [part] = one.parts; assert.equal(one.crew, Math.ceil((s.hull - 5) * (hard === 'hard' ? CAPTAIN.crew : REGULAR.crew)), 'a share of what the match took')
    const got = (...keys) => { const { deck, parts, hull } = R.see(press(R, won, ...keys)).then; return [deck.slice(won.deck.length), parts.slice(s.parts.length), hull] }
    assert.equal(R.see(press(R, won, 'card:none')).asks, 'one'); assert.deepEqual(got('card:none', 'none'), [[], [], 5]); assert.deepEqual(got('card:1', 'crew'), [[offer[1]], [], 5 + one.crew]); if (part) { assert.deepEqual(got('part:0', 'crew'), [[], [], 5 + one.crew]); assert.deepEqual(got('card:1', 'part:0'), [[offer[1]], [part], 5]) }
    const sails = (...keys) => { let t = press(R, won, ...keys); if (R.see(t).asks) t = press(R, t, has(R, t, 'after:')[0]); return press(R, t, 'sail').left.slice(won.left.length) }; assert.deepEqual(sails('card:1', 'crew'), [offer[0], offer[2], ...one.parts]); assert.deepEqual(sails('card:none', 'none'), [...offer, ...one.parts])
    const away = ends(R, s, 7, [], true); assert.deepEqual([away.place, away.end, away.hull, away.steel - s.steel, away.deck, away.here.offer, away.here.one, R.see(away).asks], ['stop', null, 7, CAPTAIN.steel, s.deck, undefined, undefined, R.see(away).course.set ? null : 'course']); assert.ok(away.here.won.away && away.log.at(-1).away); assert.deepEqual(away.here.won.his, [him.hull, him.hull])
  }
  const bare = to(R, 'captain', 7), whole = ends(R, { ...bare, parts: R.captain(bare.fighting).parts }, bare.of); assert.equal(whole.here.one, undefined); const hurt = ends(R, { ...bare, parts: R.captain(bare.fighting).parts }, 5); const mends = Math.ceil((bare.hull - 5) * CAPTAIN.crew); assert.deepEqual([hurt.here.one, hurt.hull, hurt.here.won.mended], [undefined, 5 + mends, mends], 'his crew comes without asking where there is no part to weigh it against'); assert.equal(ends(R, { ...bare, hull: 5 }, 5).here.one?.crew ?? 0, 0, 'what she had lost before the match is not his to mend'); assert.ok(!['one', 'place'].includes(R.see(press(R, whole, 'card:none')).asks), 'nothing is asked where he has nothing else')
})
test('whoever has taken two things that go together finds more of them, wherever something is drawn, and the deck she sets out with counts for nothing', () => {
  for (const family of full.ROAD.families) {
    const mine = family.filter((id) => full.ROAD.cards[id] && (full.ROAD.from?.[id] ?? 1) === 1).slice(0, 2), part = (more) => { let n = 0, all = 0; for (let seed = 1; seed <= 25; seed++) { const s = to(R, 'fight', seed * 60), t = ends(R, { ...s, deck: [...s.deck, ...more] }, 9); for (const c of t.here.offer) { all++; n += family.includes(R.plain(c)) } } return n / all }
    if (mine.length > 1) assert.ok(part(mine) >= part([]), `${mine}`); assert.equal(part(mine.slice(0, 1)), part([]))
  }
})
test('a part hangs at the first free bay, or where he would rather have it; with all six full he says which one comes off for it, and that one stays behind and is worth no steel; until Go it can be taken back', () => {
  const none = Array(PLACES).fill(null), away = Object.keys(R.PARTS).filter((id) => full.ROAD.seats?.[id] === undefined), all = [...away, ...Object.keys(R.PARTS).filter((id) => !away.includes(id))], more = all[0], six = all.slice(1, PLACES + 1), s = { ...to(R, 'captain', 7) }, won = { ...ends(R, s, 5) }; won.here = { won: won.here.won, one: { crew: 0, parts: [more] } }
  const places = (q) => has(R, q, 'place:'), sits = (q) => R.see(q).then.sits, at = (b, id = more) => none.with(b, id); assert.deepEqual(places(won), []); const took = press(R, won, 'part:0'); assert.notEqual(R.see(took).asks, 'place'); assert.deepEqual(sits(took), at(0)); assert.equal(places(took).length, PLACES)
  const free = press(R, took, 'place:4'); assert.deepEqual(sits(free), at(4)); assert.deepEqual(sits(press(R, free, 'place:1')), at(1)); assert.deepEqual(sits(press(R, free, 'place:4')), at(0)); assert.deepEqual(R.see(press(R, free, 'none')).then.parts, [])
  for (const [id, b] of Object.entries(full.ROAD.seats ?? {})) assert.deepEqual(sits(press(R, { ...won, here: { ...won.here, one: { crew: 0, parts: [id] } } }, 'part:0')), at(b, id), 'where its work is')
  const whole = { ...won, parts: six, sits: six }, asks = press(R, whole, 'part:0'); assert.equal(R.see(asks).asks, 'place'); assert.deepEqual(sits(asks), six); assert.deepEqual(has(R, asks, 'sail'), [])
  let t = press(R, asks, 'place:4'); const v = R.see(t); assert.deepEqual(v.then.sits, six.with(4, more)); assert.equal(v.then.steel, whole.steel); assert.deepEqual(v.seats.off, [six[4]]); assert.equal(R.see(press(R, t, 'place:4')).asks, 'place'); assert.deepEqual(sits(press(R, t, 'place:2')), six.with(2, more))
  if (R.see(t).asks) t = press(R, t, has(R, t, 'after:')[0]); const on = press(R, t, 'sail'); assert.ok(on.left.includes(six[4]) && !on.left.includes(more)); assert.deepEqual(on.parts, on.sits)
  const old = R.migrate({ ...whole, v: 5, parts: [...six, more], sits: undefined }); assert.deepEqual([old.parts, old.sits, old.left.at(-1)], [six, six, more])
})
test('a ship that is lost for good leaves the deck, and a yard builds it again for steel', () => {
  const s = to(R, 'fight'), ship = s.deck[0], n = (q) => q.deck.filter((c) => c === ship).length, after = ends(R, s, 8, [ship]); assert.equal(n(after), n(s) - 1); assert.deepEqual(after.wrecked, [ship])
  const yard = { ...to(R, 'yard', 2), wrecked: [ship], steel: YARD.rebuild }, { then } = R.see(press(R, yard, 'build:0')); assert.equal(n(then), n(yard) + 1); assert.deepEqual([then.wrecked, then.steel], [[], 0]); assert.deepEqual(has(R, { ...yard, steel: YARD.rebuild - 1 }, 'build:'), [])
})
test('in a yard everything has its price, three parts and a card of each kind among it, and the next card struck off is dearer', () => {
  const s = { ...to(R, 'yard', 2), steel: 500 }, card = s.deck[0], buy = has(R, s, 'buy:')[0], t = press(R, s, buy, `strike:${card}`), { then } = R.see(t); assert.equal(then.steel, 500 - s.here.stock[0].price - YARD.strike); assert.equal(then.deck.length, s.deck.length - 1); assert.equal(then.parts.length, s.parts.length + 1); assert.equal(then.struck, s.struck + 1)
  const { goods } = s.here, kind = (id) => full.ROAD.cards[R.plain(id)][0], all = R.see(press(R, s, ...goods.map((q) => `buy:${q.id}`))).then; assert.deepEqual(goods.map((q) => kind(q.id)), [0, 1, 2]); assert.deepEqual(all.deck, [...s.deck, ...goods.map((q) => q.id)]); assert.equal(all.steel, 500 - goods.reduce((n, q) => n + q.price, 0)); assert.deepEqual(has(R, { ...s, steel: 0 }, 'buy:'), [])
})
test('in quiet water a card is refitted, hull is mended, a jam is cleared, and the watches are counted', () => {
  const D = road(standIn({ ...toys[0].rules, ROAD: { ...toys[0].rules.ROAD, refitted: { [full.DECKS.first?.[0] ?? Object.values(full.DECKS)[0][0]]: Object.keys(full.ROAD.cards).at(-1) } } })), [[a, b]] = Object.entries(D.REFITTED), n = (q, c) => q.deck.filter((d) => d === c).length
  const s = { ...to(D, 'quiet', 2), hull: 5 }, t = press(D, s, `refit:${a}`), v = D.see(t); assert.equal(n(v.then, a), n(s, a) - 1); assert.equal(n(v.then, b), n(s, b) + 1); assert.equal(v.watches.left, QUIET.watches - QUIET.refit.watches); assert.equal(n(D.see(press(D, t, 'not:0')).then, a), n(s, a))
  assert.equal(D.see(press(D, s, 'mend')).then.hull, 5 + QUIET.mend.hull); const j = { ...s, deck: [...s.deck, 'jammed'] }; assert.equal(n(D.see(press(D, j, 'clear')).then, 'jammed'), 0); assert.deepEqual([...has(D, { ...s, hull: s.of }, 'mend'), ...has(D, s, 'clear')], [])
  const once = press(D, s, 'mend'); assert.equal(QUIET.mend.times, 1); assert.deepEqual(has(D, once, 'mend'), [], 'it is mended once in one Cover'); assert.ok(has(D, once, 'refit:').length, 'and the other hour is there for something else'); assert.ok(has(D, press(D, once, 'not:0'), 'mend').length, 'taken back, it can be mended again')
})
test('at the last of her hull there is a way back that costs something: a ship broken up, or steel at a foundry, as much at once as one likes; and no watch goes into what turning her will cost', () => {
  const s = { ...to(R, 'quiet', 2), hull: 2 }, ship = s.deck.find(R.isShip), { then } = R.see(press(R, s, `strip:${ship}`)); assert.equal(then.hull, 2 + QUIET.strip.hull); assert.equal(then.deck.length, s.deck.length - 1); assert.ok(QUIET.strip.hull < QUIET.mend.hull)
  const whole = R.see(press(R, { ...s, hull: s.of }, `strip:${ship}`)).then; assert.equal(whole.hull, s.of); assert.equal(whole.deck.length, s.deck.length - 1) // a card that is in the way goes, hurt or not
  const y = { ...to(R, 'yard', 2), hull: 2, steel: 2 * YARD.plates.price }, twice = press(R, y, 'plates:more', 'plates:more'), t = R.see(twice).then; assert.deepEqual([t.hull, t.steel], [2 + 2 * YARD.plates.hull, 0]); assert.deepEqual(has(R, twice, 'plates:'), ['plates:less', 'plates:0', 'plates:1']); assert.deepEqual(press(R, y, 'plates:2').want, twice.want)
  for (let seed = 1; seed < 60; seed++) { const q = to(R, 'quiet', seed), other = has(R, q, 'next:')[0]; if (!other || q.hull < q.of) continue; assert.deepEqual(has(R, press(R, q, other), 'mend'), []); return }
})
test('what lies in a wreck stands on the map, it costs hull to take it and nothing to leave it, and a part she has by then is never offered: a card lies there', () => {
  for (let seed = 1; seed < 30; seed++) for (const q of R.start(seed, 'hard').chart.rows.flat()) if (q.kind === 'wreck') assert.ok(R.isCard(q.card) || R.PARTS[q.part])
  const s = { ...to(R, 'wreck'), hull: 5 }, [price] = WRECK.looks, on = R.stopAt(s), [found] = s.here.finds; assert.deepEqual([found.part, found.card], [on.part, on.card])
  const keep = R.see(press(R, s, 'keep:0')).then, leave = R.see(press(R, s, 'leave:0')).then; assert.deepEqual([keep.hull, leave.hull], [5 - price, 5]); assert.deepEqual(has(R, { ...s, hull: price }, 'keep:0'), []); assert.deepEqual(has(R, { ...s, hull: price }, 'leave:0'), ['leave:0'])
  const [part] = Object.keys(R.PARTS); assert.deepEqual([R.lies({ ...s, parts: [] }, { part }), R.lies({ ...s, parts: [part] }, { part })], [{ part }, { steel: WRECK.steel }], 'a map of before 23 December has no card beside it')
  let n = 0; for (let seed = 1; seed < 30; seed++) { const t = R.start(seed, 'hard'); for (const q of t.chart.rows.flat()) if (q.part) { n++; const has = { ...t, parts: [q.part] }; assert.deepEqual(R.lies(t, q), { part: q.part }); assert.ok(R.isCard(R.lies(has, q).card)) } } assert.ok(n > 3)
})
test('a wreck: a look further in is paid with hull at once, and never with the last of it', () => {
  const s = { ...to(R, 'wreck'), hull: WRECK.looks[1] + 1 }, t = press(R, s, 'further'); assert.equal(t.hull, s.hull); const u = press(R, t, 'look'); assert.equal(u.hull, 1); assert.equal(u.here.shown, 2); assert.deepEqual(has(R, { ...s, hull: WRECK.looks[1] }, 'further'), [])
})
test('every choice of a signal costs and gives what the table says', () => {
  const was = to(R, 'signal', 2), T = full.ROAD; let seen = 0
  for (const [signal, { choices }] of Object.entries(SIGNALS)) for (const [id, [, costs, gives]] of Object.entries(choices)) {
    const s = { ...was, hull: 5, steel: 90, here: { signal, part: Object.keys(R.PARTS)[0], card: Object.keys(T.cards)[0] } }; if (!has(R, s, `pick:${id}`).length) continue; seen++
    let t = press(R, s, `pick:${id}`); for (const which of ['refit', 'strike']) if (gives[which]) { assert.equal(R.see(t).asks, which); t = press(R, t, has(R, t, `${which}:`)[0]) }
    const { then } = R.see(t); assert.equal(then.hull, 5 - (costs.hull ?? 0) + (gives.hull ?? 0)); assert.equal(then.steel, 90 - (costs.steel ?? 0) + (gives.steel ?? 0)); assert.equal(then.deck.length, s.deck.length + (gives.card ? 1 : 0) + (costs.jammed ?? 0) - (gives.strike ?? 0)); assert.equal(then.parts.length, s.parts.length + (gives.part ?? 0)); assert.equal(then.next.length, costs.next ? 1 : 0)
  }
  assert.ok(seen >= 20)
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
test('a harder start that is owed already cannot be promised a second time', () => {
  const s = { ...to(R, 'signal', 2), here: { signal: 'convoy', card: null, part: null } }; assert.ok(has(R, s, 'pick:all').length); assert.deepEqual(has(R, { ...s, next: ['tailed'] }, 'pick:'), ['pick:one'])
})
test('what is for a later act is met in none before it', () => {
  const T = full.ROAD, late = Object.fromEntries([...Object.keys(T.cards).filter((_, i) => i % 3 === 0), Object.keys(R.PARTS)[0]].map((id) => [id, 2])), D = road({ ...full, ROAD: { ...T, from: late } })
  for (let seed = 1; seed <= 40; seed++) goes(D, D.start(seed), (v) => v.act === 1, dice(seed, 'from'), (s) => { if (s.act) return; const h = s.here ?? {}; for (const id of [...(h.offer ?? []).map(D.plain), h.part]) assert.notEqual(late[id], 2, `${id} in act 1`) })
})
test('behind the end of an act the next chart lies open: half of what she lacks is mended, on Regular all of it, the rarest of his deck lie there, and two stops are ordered', () => {
  for (const act of [0, 1]) {
    const s = to(R, 'end', 5, act), t = ends(R, s, 3); assert.equal(s.fighting, s.chart.end); assert.deepEqual([t.act, t.at, t.way, t.place, t.end], [act + 1, 0, [], 'stop', null]); assert.equal(t.hull, 3 + Math.ceil((t.of - 3) * END.mends)); assert.equal(ends(R, { ...s, hard: 'regular' }, 3).hull, s.of); assert.equal(t.steel - s.steel, END.steel); assert.equal(t.chart.rows.length, ACTS[act + 1].rows)
    const him = R.captain(s.fighting); const rank = (c) => ['plain', 'seldom', 'old'].indexOf(full.ROAD.cards[R.plain(c)][1]); assert.equal(rank(t.here.offer[0]), Math.max(...him.deck.filter((c) => full.ROAD.cards[R.plain(c)]).map(rank))); assert.equal(R.see(t).asks, 'card'); assert.deepEqual(has(R, t, 'crew'), []); assert.equal(R.see(press(R, t, 'card:none', ...has(R, t, 'none'))).asks, 'course')
  }
  const last = ends(R, to(R, 'end', 5, 2), 4); assert.deepEqual([last.end, last.hull, last.log.at(-1).left], ['won', 4, 4]); assert.deepEqual(R.legal(last), [])
  const lost = ends(R, to(R, 'end', 5, 1), 0); assert.deepEqual([lost.end, lost.act, lost.hull], ['lost', 1, 0])
})
test('at the end of an act he holds out three parts, his own and two she has not, other ones in other runs; she takes one or none, and a run saved before that keeps the one it was offered', () => {
  for (const act of [0, 1]) {
    const all = new Set(), of = (seed, parts = []) => { const s = { ...to(R, 'end', seed, act), parts, sits: Array.from({ length: PLACES }, (_, b) => parts[b] ?? null) }; return [s, ends(R, s, 3)] }
    for (let seed = 1; seed <= 12; seed++) { const [s, t] = of(seed * 5), { parts, crew } = t.here.one, [his] = R.captain(s.fighting).parts; assert.equal(parts[0], his); assert.equal(new Set(parts).size, END.parts); assert.equal(crew, 0); assert.ok(parts.every((id) => R.PARTS[id] && (full.ROAD.from[id] ?? 1) <= act + 2)); all.add(parts.slice(1).sort().join()) }
    assert.ok(all.size > 6, `${[...all]}`)
    const [, t] = of(5), { parts } = t.here.one, hers = of(5, [parts[0], parts[1]])[1].here.one.parts; assert.equal(new Set(hers).size, END.parts); assert.ok(!hers.includes(parts[0]) && !hers.includes(parts[1]))
    assert.equal(R.see(press(R, t, 'card:none', 'part:2', 'place:1')).then.sits[1], parts[2]); assert.deepEqual(R.see(press(R, t, 'card:none', 'part:2', 'none')).then.parts, []);
    const eight = { ...t, v: 8, here: { ...t.here, one: { part: parts[0], crew: 0 } }, want: { one: 'part' } }, now = R.migrate(eight); assert.deepEqual([now.v, now.here.one, now.want], [VERSION, { parts: [parts[0]], crew: 0 }, { one: 'part:0' }]); assert.deepEqual(R.see(press(R, now, 'card:none')).then.parts, [parts[0]])
  }
})
test('a new card is in the first hand of the next fight, and only of that one', () => {
  let s = press(R, R.start(4), 'card:0', 'next:0'); assert.equal(s.steel, START.steel); assert.equal(s.hull, HULL.hard); s = press(R, s, ...has(R, s, 'after:').slice(0, 1), 'sail'); assert.ok(full.see(s.fight).hand.some((c) => c.id === s.deck.at(-1))); assert.deepEqual(s.taken, [])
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
// (24 December: a captain sends small ships until the last turn. With a steel for each, whoever had him beaten did best to leave him alive.)
test('the first ship of theirs that is taken brings steel when the fight is won, those after it no more, and nothing when it is lost', () => {
  const s = to(R, 'fight'), has = { deck: ['boat', 'boat'] }, begins = () => { const f = full.start(1, 'road.picket', 'hard', has); for (const q of f.foes) { q.held = 3; shipIn(f, 'boat', [q.x, q.y - 1]); Object.assign(f.ships.at(-1), { on: q.id, boards: q.id, boarded: 1 }) } return f }
  const taken = full.step(begins(), 'end').state; assert.deepEqual(full.see(taken).prizes, ['flight', 'gunboat'])
  const won = (f) => R.stands({ ...s, fighting: 'road.picket' }, { ...f, ended: 9 }, true), two = won(taken), none = won(begins()); assert.equal(two.steel, none.steel + TAKEN.steel); assert.equal(two.here.won.steel, FIGHT.steel + TAKEN.steel); assert.deepEqual(two.here.won.prizes, ['flight'])
  const lost = R.stands(s, { ...taken, ended: 0 }, true); assert.equal(lost.end, 'lost'); assert.equal(lost.steel, s.steel)
})
test('of a refitted card the page knows what is new and what is gone', () => {
  const only = (was, is, how) => fresh(was, is).filter(([, h]) => h === how).map(([w]) => w).join(' ')
  assert.equal(only('Counts 1. Once a turn.', 'Counts 2. Once a turn.', 1), '2.'); assert.equal(only('Counts 1.', 'Counts 1. Costs no order.', 1), 'Costs no order.')
  const was = 'Calls all back. Once a fight. Free if one is away.', is = 'Calls all back. Free if one is away.'; assert.equal(only(was, is, 1), ''); assert.equal(only(was, is, -1), 'Once a fight.'); assert.equal(only(was, is, 0), is)
})
test('where the words of a card change, what lies close together is one change, and of the old text the sentences that lose a word are read whole', () => {
  assert.deepEqual(pairs('4, once. Then they must come aboard to load.', '4, twice. Then they must come aboard to load.'), [['4,'], ['once.', 'twice.'], ['Then they must come aboard to load.']])
  assert.deepEqual(pairs('It hits. Ends there.', 'It hits. Ends there. Fuel 5.'), [['It hits. Ends there.'], ['', 'Fuel 5.']]); assert.deepEqual(pairs('A great one by one space.', 'A small one along.'), [['A'], ['great one by one space.', 'small one along.']])
  assert.deepEqual(pairs('3 to the first foe that passes.', '3 to the first foe that passes, 5 if it lies alone.'), [['3 to the first foe that passes,'], ['', '5 if it lies alone.']])
  const near = ['Aims at it, if it is as near as she is.', 'Aims at it, if it is as near. Hull 3.']; assert.deepEqual(pairs(...near), [['Aims at it, if it is as near.'], ['as she is.', 'Hull 3.']]); assert.equal(struck(...near), near[0])
  assert.equal(struck('3 to a foe beside it. Small ones cannot move.', '3 to a foe beside it. Small ones held. Mends itself.'), 'Small ones cannot move.'); assert.equal(struck('It hits. Ends there.', 'It hits. Ends there. Fuel 5.'), '')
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
