// node --test run/road.test.mjs, from yard/design/broadside. What whoever sails the road can see, with every toy that brings ROAD (README.md). A few seconds.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dice } from './dice.mjs'
import { on } from './chart.mjs'
import { fresh, road } from './road.mjs'
import { choice, DISTRICTS, FIGHT, HARD, QUIET, REFUSED, STOPS, TAKEN_BACK, told, WALL, WRECK } from './table.mjs'
import { ALONG, WHO, WORDS as SAID } from './words.mjs'
import { along, heard, meets, reads, said, says, unheard, unread } from '../grid/board/voices.mjs'

const TOYS = ['fullside', 'sixsides', 'shadow'], ROADS = 200, MOST = 6000
const toys = await Promise.all(TOYS.map(async (id) => ({ id, rules: await import(`../grid/${id}/rules.mjs`), words: (await import(`../grid/${id}/words.mjs`)).WORDS })))
/** The toy with a stand-in who can end any fight, won with `lights` left or lost: the road is what is sailed here, and the fights have tests of their own. */
const standIn = (toy) => ({ ...toy, over: (f) => (f.ended === undefined ? toy.over(f) : f.ended ? 'won' : 'lost'), see: (f) => { const v = toy.see(f); return f.ended === undefined ? v : { ...v, me: { ...v.me, hull: f.ended } } } })
const ends = (R, s, lights) => R.stands(s, { ...s.fight, ended: lights }, true)
const press = (R, s, ...keys) => keys.reduce((q, key) => R.step(q, key).state, s)
const has = (R, s, start) => R.legal(s).map((k) => k.key).filter((k) => k.startsWith(start))
/** From here to the next stop of this kind, or null: the fights won without a scratch, nothing taken. `sees`: told of every stop. */
function goes(R, from, kind, die, sees = () => {}) {
  let s = from
  for (let n = 0; !R.over(s) && n < MOST; n++) {
    if (R.see(s).stop.kind === kind) return s
    if (s.place === 'fight') { s = ends(R, s, s.districts); sees(s); continue }
    const keys = R.legal(s), go = keys.find((k) => k.key === 'sail'), free = keys.filter((k) => /^(card:none|part:leave|answer:(leave|wait|on)|leave:|next:|after:)/.test(k.key))
    s = R.step(s, go ? 'sail' : die.of(free.length ? free : keys).key).state
  }
  return null
}
function to(R, kind, seed0 = 1, hard = 'hard') {
  for (let seed = seed0; seed < seed0 + 60; seed++) { const s = goes(R, R.start(seed, hard), kind, dice(seed, 'to')); if (s) return s }
  assert.fail(`no ${kind} in sixty roads`)
}

for (const { id, rules, words } of toys) {
  const T = rules.ROAD, all = road(rules)
  test(`${id}: every id its ROAD names is there, and has its words`, () => {
    const cards = [...Object.keys(T.cards), ...Object.entries(T.drilled).flat(), ...Object.values(T.ships), 'petition'], parts = Object.keys(T.parts)
    assert.equal(T.trades.length, 3); assert.equal(T.fights.trades.length, 3)
    for (const c of cards) { assert.ok(rules.NAMES[c], `NAMES has no ${c}`); assert.ok(words.cards[c]?.text, `WORDS.cards has no text for ${c}`) }
    for (const [plain, better] of Object.entries(T.drilled)) { assert.ok(words.cards[better].drilled, `${better} is not marked as drilled`); assert.equal(words.cards[better].name, words.cards[plain].name, `${better} has another name`); assert.ok(fresh(words.cards[plain].text, words.cards[better].text).some(([, how]) => how), `${better} reads like ${plain}`) }
    for (const p of [...parts, ...T.ways]) assert.ok((words.parts?.[p] ?? words.cards[p])?.text, `no words for the part ${p}`)
    for (const [c, [trade, rarity]] of Object.entries(T.cards)) assert.ok([0, 1, 2].includes(trade) && ['plain', 'seldom', 'old'].includes(rarity), `${c} is ${trade}, ${rarity}`)
    for (const p of parts) assert.ok(['small', 'great'].includes(T.parts[p]), p)
    for (const h of T.hard) assert.ok(T.parts[h.part], `a hard fight carries ${h.part}`)
    for (const f of [...T.fights.first, ...T.fights.trades.flat(), ...T.hard.map((h) => h.id), ...T.last]) assert.ok(all.lineup(f), `no fight ${f}`)
    assert.ok(T.fights.first.length && T.last.length && T.hard.length && T.fights.trades.every((t) => t.length), 'somebody waits everywhere')
  })
  test(`${id}: every fight of the road begins with what she brings, whatever part she has`, () => {
    const deck = Object.values(rules.DECKS)[0]
    for (const f of new Set([...T.fights.first, ...T.fights.trades.flat(), ...T.hard.map((h) => h.id), ...T.last])) for (const hard of ['hard', 'regular']) for (const p of [null, ...Object.keys(T.parts), ...T.ways.filter((w) => !all.isCard(w))]) {
      const s = rules.start(3, f, hard, { deck: [...deck, 'petition'], taken: ['petition'], parts: p ? [p] : [], lights: 7, of: 14, next: T.next }), v = rules.see(s)
      assert.ok(rules.legal(s).length, `${f}: nothing can be done`); assert.equal(v.me.hullMax, 14); assert.ok(v.hand.some((c) => c.id === 'petition'), `${f}: what was taken is not in the first hand`)
      if (!T.next.includes('first')) assert.equal(v.me.hull, 7)
    }
    for (const c of new Set([...Object.keys(T.cards), ...Object.values(T.drilled), ...Object.values(T.ships), ...T.ways.filter(all.isCard)])) { const s = rules.start(3, T.fights.first[0], 'hard', { deck: [...deck, c], taken: [c], parts: [], lights: 12, of: 12, next: [] }); assert.ok(rules.see(s).hand.concat(rules.see(s).fleet ?? []).some((q) => q.id === c), `${c} was taken and is not there`); rules.legal(s) }
  })
  test(`${id}: ${ROADS} roads by random keys: no dead end, and every one can be left and opened again`, () => {
    const toy = standIn(rules), R = road(toy), seen = new Set(), out = { won: 0, lost: 0 }
    for (let seed = 1; seed <= ROADS; seed++) {
      const die = dice(seed, 'hand'); let s = R.start(seed, seed % 2 ? 'hard' : 'regular'), n = 0
      while (!R.over(s)) {
        assert.ok(n++ < MOST, `${seed}: she never comes to an end`)
        seen.add(R.see(s).stop.kind)
        if (s.place === 'fight' && die() < 0.2) { s = ends(R, s, die() < 0.01 ? 0 : 1 + Math.floor(die() * s.districts)); continue }
        const keys = R.legal(s); assert.ok(keys.length, `${seed}: nothing can be done at stop ${s.at}, ${s.place}, ${R.see(s).stop.kind}, asked for ${R.see(s).asks}`)
        const go = keys.find((k) => k.kind === 'go'), was = s
        s = R.step(s, go && die() < 0.3 ? go.key : die.of(keys).key).state
        if (n % 40 === 0) { const back = JSON.parse(JSON.stringify(s)); assert.equal(R.opens(back), null); assert.deepEqual(R.legal(back), R.legal(s)) }
        if (was.place === 'stop') { assert.ok(s.districts > 0 || s.end, 'a stop never ends her'); assert.ok(s.goodwill >= 0) }
      }
      out[s.end]++
    }
    for (const kind of ['desk', 'fight', 'hard', 'hail', 'wreck', 'quiet', 'works', 'chain']) assert.ok(seen.has(kind), `nobody came to ${kind}`)
    assert.ok(out.won > ROADS / 4, `the first wall was opened ${out.won} times`)
  })
}

const full = standIn(toys[0].rules), R = road(full)

test('no two stops running begin with the same first blow, as long as the trade has another', () => { // the lead, 2026-12-23: "the same boat every time becomes furniture"
  const { rules } = toys.find((q) => q.id === 'fullside'), { opens, fights } = rules.ROAD; let edges = 0, same = 0
  for (let seed = 1; seed <= ROADS; seed++) {
    const c = road(rules).start(seed, 'hard').chart
    c.rows.forEach((row, r) => row.forEach((q, l) => {
      const near = [...(r ? c.rows[r - 1].filter((_, k) => on(c, r - 1, k).includes(l)).map((o) => o.id) : []), ...(r === c.rows.length - 1 ? [c.last] : [])].map((id) => opens[id]).filter(Boolean); if (!opens[q.id] || !near.length) return
      edges++; if (near.includes(opens[q.id])) { same++; assert.ok(q.kind === 'fight' && fights.trades[q.trade].every((id) => near.includes(opens[id])), `${seed}: stop ${r + 1}, ${q.id} after ${near}`) }
    }))
  }
  assert.ok(edges > 100 && same < edges / 100, `${same} of ${edges}`)
})
test('a press costs nothing: whatever he points at, she has lost nothing until she sails, and all of it can be taken back', () => {
  for (const kind of ['desk', 'fight', 'hard', 'hail', 'wreck', 'quiet', 'works', 'chain']) {
    let s = to(R, kind, 3); if (s.place === 'fight') s = ends(R, s, 6); const die = dice(kind), what = ({ want, ...rest }) => rest, was = what(s)
    for (let i = 0; i < 40; i++) { const keys = R.legal(s).filter((k) => k.kind === 'want'); s = R.step(s, die.of(keys).key).state; assert.deepEqual(what(s), was, kind) }
  }
})
test('her districts are her money: every one still at work pays, and a lost one does not', () => {
  for (const [kind, pays] of [['fight', FIGHT.goodwill], ['hard', HARD.goodwill]]) for (const left of [12, 5, 1]) { const s = to(R, kind), t = ends(R, { ...s, districts: 12 }, left); assert.equal(t.goodwill - s.goodwill, pays * left); assert.equal(t.deck.length - s.deck.length, left <= 6 ? 1 : 0, 'with half of them lost somebody writes') }
})
test('the wheel answers one stop late: two stops at the quay, then the one after the next, and to change the next one costs a petition', () => {
  for (let seed = 1; seed < 30; seed++) {
    let s = press(R, R.start(seed, 'hard'), 'card:none'); assert.equal(R.see(s).asks, 'course'); assert.ok(!has(R, s, 'sail').length)
    s = press(R, s, 'next:1'); const afters = has(R, s, 'after:'); if (afters.length > 1) { assert.equal(R.see(s).asks, 'course'); s = press(R, s, afters.at(-1)) }
    const ordered = R.see(s).course.after; s = press(R, s, 'sail'); assert.deepEqual([s.at, s.way], [1, [1]]); s = press(R, ends(R, s, 12), 'card:none')
    assert.equal(R.see(s).course.next, ordered, 'she is under way to what was ordered at the quay')
    const others = has(R, s, 'next:'); if (!others.length) continue
    const t = press(R, s, others[0]); assert.ok(R.see(t).course.back); assert.equal(R.see(press(R, t, `next:${ordered}`)).course.back, false, 'and back again it costs nothing')
    const u = press(R, ...[t, ...has(R, t, 'after:').slice(0, 1)], 'sail'); assert.equal(u.way[1], +others[0].split(':')[1]); assert.equal(u.deck.length - s.deck.length, TAKEN_BACK.petitions); return
  }
  assert.fail('nowhere another way')
})
test('one road from the quay to the first wall, and what the wall gives', () => {
  let s = to(R, 'chain', 5); s = press(R, s, has(R, s, 'answer:').at(-1), 'sail'); assert.equal(s.place, 'fight'); assert.equal(s.fighting, s.chart.last)
  const t = ends(R, s, 4); assert.equal(t.end, 'won'); assert.equal(t.of, DISTRICTS.hard[0] + WALL.districts); assert.equal(t.districts, 4 + Math.ceil((DISTRICTS.hard[0] - 4) * WALL.mends) + WALL.districts); assert.ok(t.people > 0); assert.deepEqual(R.legal(t), [])
})
test('a new card is in the first hand of the next fight, and the last one of a lost road lies in the drawer', () => {
  let s = press(R, R.start(4, 'hard'), 'card:0', 'next:0'); s = press(R, s, ...has(R, s, 'after:').slice(0, 1), 'sail'); const id = s.deck.at(-1)
  assert.ok(full.see(s.fight).hand.concat(full.see(s.fight).fleet ?? []).some((c) => c.id === id)); assert.deepEqual(s.taken, [], 'and only of the next one')
  const lost = ends(R, s, 0); assert.equal(lost.end, 'lost'); assert.equal(lost.learned, id)
  const next = R.start(5, 'hard', { drawer: lost.learned }); assert.equal(press(R, next, 'card:drawer', 'next:0').deck.length, 12); assert.equal(R.see(press(R, next, 'card:drawer')).then.deck.at(-1), id)
})
test('in quiet water a card is drilled for the drilled one, and what he can drill has one', () => {
  const D = road(standIn({ ...toys[0].rules, ROAD: { ...toys[0].rules.ROAD, drilled: { shell: 'double' } } })), s = to(D, 'quiet', 2), t = press(D, s, 'drill:shell'), n = (q, c) => q.filter((d) => d === c).length
  const { then, watches } = D.see(t); assert.equal(n(then.deck, 'shell'), n(s.deck, 'shell') - 1); assert.equal(n(then.deck, 'double'), n(s.deck, 'double') + 1); assert.equal(watches.left, QUIET.watches - QUIET.drill.watches)
  assert.equal(n(D.see(press(D, t, 'not:0')).then.deck, 'shell'), n(s.deck, 'shell'))
})
test('a wreck: a look further in is paid with districts at once, and never with the last', () => {
  const s = { ...to(R, 'wreck'), districts: WRECK.looks[1] + 1 }, t = press(R, s, 'further'); assert.equal(t.districts, s.districts); const u = press(R, t, 'look'); assert.equal(u.districts, 1); assert.equal(u.here.shown, 2)
  assert.deepEqual(has(R, { ...s, districts: WRECK.looks[1] }, 'further'), [])
})
test('her deck has so many places: with a part too many he says which one goes', () => {
  const s = { ...to(R, 'works', 2), goodwill: 500 }, parts = ['a', 'b', 'c', 'd', 'e'].slice(0, R.HARBOR.places), t = press(R, { ...s, parts, ways: [] }, has(R, s, 'buy:')[0]); assert.equal(R.see(t).asks, 'off')
  assert.deepEqual(R.see(press(R, t, 'off:b')).then.parts.slice(0, -1), parts.filter((p) => p !== 'b')); assert.equal(R.see(press(R, t, 'off:b')).asks === 'off', false)
})
test('what comes with an answer and has a drawback can be left: the price stands, and so does her deck', () => {
  const was = to(R, 'hail', 2); let seen = 0
  for (const [hail, { choices }] of Object.entries(STOPS)) for (const [id, [, gives]] of Object.entries(choices)) {
    const s = { ...was, goodwill: 90, here: { hail, part: Object.keys(full.ROAD.parts)[0], card: Object.keys(full.ROAD.cards)[0] } }; if (!has(R, s, `answer:${id}`).length) continue
    const t = press(R, s, `answer:${id}`), carries = !!(gives.ship || gives.order || gives.machine); assert.equal(has(R, t, 'gift:').length, carries ? 2 : 0, `${hail}, ${id}`); if (!carries) continue
    const takes = R.see(t).then, leaves = R.see(press(R, t, 'gift:leave')).then, own = (q) => q.deck.filter((c) => c !== 'petition').length + q.parts.length; seen++
    assert.equal(own(takes) - own(s), 1, `${hail}, ${id}`); assert.equal(own(leaves), own(s), `${hail}, ${id}`); for (const k of ['districts', 'goodwill', 'next', 'promises']) assert.deepEqual(leaves[k], takes[k], `${hail}, ${id}: ${k}`)
    assert.deepEqual(R.see(press(R, t, 'gift:leave', 'gift:take')).then.deck, takes.deck)
  }
  assert.ok(seen >= 6)
})
test('a road of an older build says what is missing, and never throws', () => {
  const s = to(R, 'fight'), old = (more) => R.opens({ ...s, ...more })
  assert.equal(old({}), null); assert.equal(old({ v: 0 }), 'rules'); assert.equal(old({ deck: ['nobody'] }), 'cards'); assert.equal(old({ parts: ['nothing'] }), 'parts'); assert.equal(old({ chart: { ...s.chart, last: 'gone' } }), 'fights'); assert.equal(R.opens({ v: s.v }), 'rules')
})
test('the stops say what the document says, word for word, and every answer that can be given has its words', () => {
  const doc = readFileSync(new URL('../../../../docs/yard/broadside/world-ship/first-stops.md', import.meta.url), 'utf8').replace(/^>\s?/gm, '')
  for (const [id, { place, says, answers, won }] of Object.entries(SAID)) {
    assert.ok(doc.includes(place), `${id}: ${place}`); for (const [who, what, when] of [...says, ...(won?.says ?? [])]) assert.ok(doc.includes(when ? `**${who},** ${when}: "${what}"` : `**${who}:** "${what}"`), `${id}, ${who}: ${what}`)
    for (const { order, then } of Object.values(answers)) assert.ok(doc.split('\n').some((l) => l.startsWith(`| **${order}**`) && l.includes(then)), `${id}: ${order}. ${then}`)
    if (STOPS[id].choices) assert.deepEqual(Object.keys(answers).sort(), Object.keys(STOPS[id].choices).sort(), id)
  }
})
test('of a drilled card the page knows what is new and what is gone', () => {
  const only = (was, is, how) => fresh(was, is).filter(([, h]) => h === how).map(([w]) => w).join(' ')
  assert.equal(only('Counts 1. Once a turn.', 'Counts 2. Once a turn.', 1), '2.'); assert.equal(only('Counts 1.', 'Counts 1. Costs no order.', 1), 'Costs no order.')
  const was = 'Calls all back. Once a fight. Free if one is away.', is = 'Calls all back. Free if one is away.'; assert.equal(only(was, is, 1), ''); assert.equal(only(was, is, -1), 'Once a fight.'); assert.equal(only(was, is, 0), is)
})
// (23 December: the deck page's `.over` had laid a dark pane over a fight, whose labels have that class too.)
test('no style of the road reaches past its own sheet', () => {
  const css = readFileSync(new URL('../grid/board/road.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes [\w-]+\{(?:[^{}]*\{[^{}]*\})*\}/g, ''), all = [...css.matchAll(/([^{}]+)\{/g)].flatMap(([, q]) => q.split(/,(?![^(]*\))/)).map((q) => q.trim())
  assert.ok(all.length > 200); assert.deepEqual(all.filter((q) => !/\.road\b|\.on-road\b|\.ends\b|\.sailed\b/.test(q)), [])
})
test('an offer after a fight is two cards of the trade the chart has promised, and one of another', () => {
  for (const { id, rules } of toys) { const R = road(standIn(rules)); for (let seed = 1; seed <= 30; seed++) { const s = to(R, 'fight', seed * 60), { trade } = R.see(s).stop, won = s.place === 'fight' ? ends(R, s, s.districts) : s; assert.equal(won.here.offer.map(R.plain).filter((c) => rules.ROAD.cards[c][0] === trade).length, 2, `${id}, road ${seed}`) } }
})
// The first fresh player, 23 December, on what he met at the Chain and in the fights.
test('no answer gives what only a road that is not built can use, and the box of one that gives nothing says so', () => {
  for (const [id, stop] of Object.entries(STOPS)) if (stop.road === 'harbor') for (const answer of Object.keys(stop.choices)) { const [costs, gives] = choice(id, answer), says = told([costs, gives]); assert.ok(!gives.promise, `${id}, ${answer}: ${says.gives}`); assert.ok(says.costs && says.gives) }
})
test('at the Chain: the boilers keep one of them away, what was promised comes and can be left, and the card is drilled and of her own trade', () => {
  for (const { id, rules } of toys) {
    const T = rules.ROAD, toy = standIn(rules), R = road(toy), s = to(R, 'chain', 1), coming = (f) => (f.late ?? f.due).length, plain = press(R, s, 'answer:on', 'sail').fight, fewer = press(R, s, 'answer:boilers', 'sail')
    assert.equal(coming(fewer.fight), coming(plain) - 1, id); assert.equal(fewer.fewer, 0)
    const base = Object.fromEntries(Object.entries(T.drilled).map(([a, b]) => [b, a])), trade = (c) => T.cards[base[c] ?? c]?.[0], count = [0, 1, 2].map((t) => s.deck.filter((c) => trade(c) === t).length); assert.equal(count[trade(s.here.card)], Math.max(...count), id); if (Object.keys(T.drilled).length) assert.ok(base[s.here.card], `${id}: ${s.here.card}`)
    const quiet = to(R, 'quiet', 1), last = (q) => goes(R, q, 'chain', dice(1, 'last'))
    const came = last({ ...quiet, promises: ['six'], districts: 5 }), tug = T.ships.tug, tugs = (q) => q.deck.filter((c) => c === tug).length; assert.deepEqual(came.promises, []); assert.equal(came.here.kept[0].ship, tug)
    assert.equal(tugs(press(R, came, 'answer:on', 'sail')) - tugs(press(R, came, 'kept:leave', 'answer:on', 'sail')), 1, id)
  }
})
test('whoever speaks first is named once, and a line that has been heard waits for the others', () => {
  const who = Object.keys(WHO)[0]; assert.equal(meets(who, 'a'), WHO[who]); assert.equal(meets(who, 'a'), WHO[who]); assert.equal(meets(who, 'b'), ''); assert.equal(meets('The tug', 'a'), '')
  const lines = ['one', { says: 'two' }, 'three'], said = []; for (const n of [0, 0, 0, 2, 2, 2]) { const l = unheard(lines, n); said.push(l.says ?? l) } assert.equal(new Set(said.slice(0, 3)).size, 3); assert.equal(new Set(said.slice(3)).size, 3)
  const once = [{ says: 'first' }]; assert.deepEqual([1, 2].map((n) => unheard(lines, n, once)).map((l) => l.says ?? l), ['first', said[2]], 'what is for the first time comes first, and once'); heard.clear()
})
// The second fresh player, 23 December: the same three refused cards came twice more, a hard fight taught a card of no use to her, goodwill had no use, and he heard nothing of the story before stop 8.
test('no offer shows a card refused at the last two, and where there is nothing else it comes back drilled', () => {
  for (const { id, rules } of toys) {
    const T = rules.ROAD, R = road(standIn(rules)); let again = 0, all = 0
    for (let seed = 1; seed <= 40; seed++) { const s = R.start(seed), lay = [s.here.offer.map(R.plain)]; goes(R, s, 'chain', dice(seed, 'offers'), ({ here }) => {
      const now = here?.offer; if (!now) return; const plain = now.map(R.plain), late = lay.slice(-REFUSED).flat(); lay.push(plain); all += now.length
      for (const [i, c] of plain.entries()) if (late.includes(c)) { again++; assert.ok(Object.keys(T.cards).every((q) => T.cards[q][0] !== T.cards[c][0] || late.includes(q) || plain.includes(q)), `${id}, road ${seed}: ${c} came again, and there were others`); assert.equal(now[i], R.drilled(c), `${id}: ${c}`) }
    }) }
    assert.ok(all > 400); if (id === 'fullside') assert.equal(again, 0)
  }
})
test('three others for goodwill: asked for they are paid at once, none of them lay there before, and the next ask is dearer', () => {
  const s = { ...to(R, 'fight', 7) }, won = { ...ends(R, s, s.districts), goodwill: FIGHT.again.price * 2 + FIGHT.again.more }, asks = press(R, won, 'again'); assert.equal(asks.goodwill, won.goodwill); assert.deepEqual(R.legal(asks).filter((k) => k.kind === 'go').map((k) => k.key), ['ask']); assert.equal(press(R, asks, 'again').want.again, false)
  const more = press(R, asks, 'ask'); assert.equal(more.goodwill, won.goodwill - FIGHT.again.price); assert.equal(more.here.offer.length, 3); assert.ok(!more.here.offer.some((c) => won.here.offer.includes(c))); assert.equal(R.see(more).again, FIGHT.again.price + FIGHT.again.more); assert.equal(more.deck.length, won.deck.length)
  assert.deepEqual(has(R, { ...more, goodwill: FIGHT.again.price }, 'again'), [])
})
// 23 December, my own road: two Bombers, a Spotter and Boats Away in the deck, and the captain taught One Great Side, for three of that trade are in the deck everybody begins with.
test('the captain of a hard fight teaches the trade of the cards he has taken, of two alike the last', () => {
  for (const { id, rules } of toys) { const T = rules.ROAD, R = road(standIn(rules)), of = (t) => Object.keys(T.cards).filter((c) => T.cards[c][0] === t).slice(0, 2)
    for (const t of [0, 1, 2]) for (const more of [of(t).slice(0, 1), [...of((t + 1) % 3).slice(0, 1), ...of(t)], [...of((t + 1) % 3).slice(0, 1), ...of(t).slice(0, 1)]]) for (let seed = 1; seed <= 6; seed++) {
      const s = goes(R, R.start(seed * 60), 'hard', dice(seed, 'to')); if (s?.place !== 'fight') continue
      const [card] = ends(R, { ...s, deck: [...R.start(1).deck, ...more] }, s.districts).here.offer; assert.equal(T.cards[R.plain(card)][0], t, `${id}: with ${more} he taught ${card}`)
    } }
})
test('a machine in the Works is spoken of when one was bought, and another line is said when none was', () => {
  const told = { road: 0 }, was = ALONG.after.works.map(([, l]) => l); assert.ok(!was.includes(along(2, null, told)[1])); assert.ok(was.includes(along(3, 'works', told)[1])); assert.ok(!was.includes(along(4, 'works', told)[1]))
})
test('under way somebody says one line, none twice on a road, and three roads in a row share none', () => {
  const told = { road: 0 }, all = []; for (let seed = 1; seed <= 3; seed++) { const s = goes(R, R.start(seed), 'chain', dice(seed, 'told')), kinds = Array.from({ length: s.at }, (_, at) => R.stopAt(s, at).kind); assert.equal(kinds.length, 10); kinds.forEach((kind, i) => all.push(along(i, kind, told)[1])); told.road++; told.kinds = [] }
  assert.equal(new Set(all).size, 30, all.filter((l, i) => all.indexOf(l) !== i).join('; ')); for (const thread of ALONG.threads) assert.deepEqual(Object.keys(thread), ['1', '5', '9', 'wall'])
})
// The third fresh player, 23 December: "nothing to mend and one watch thrown away"; "they go first" was four districts, and nobody had said so.
test('in quiet water a watch always buys something, with nothing lost and nothing to answer', () => {
  let s = to(R, 'quiet', 2); s = { ...s, districts: s.of, deck: s.deck.filter((c) => c !== 'petition') }; assert.deepEqual([...has(R, s, 'mend'), ...has(R, s, 'answer')], []); const day = Array(QUIET.watches / QUIET.ice.watches).fill('ice'), t = press(R, s, ...day); assert.equal(R.see(t).watches.left, 0)
  assert.equal(R.see(t).then.goodwill - s.goodwill, day.length * QUIET.ice.goodwill); assert.deepEqual(has(R, t, 'ice'), []); assert.equal(R.see(press(R, t, 'not:0')).watches.left, QUIET.ice.watches)
})
test('at the Chain it is said what it costs when they go first, and that is what it costs', () => {
  for (const { id, rules } of toys) {
    const toy = standIn(rules), R = road(toy), s = to(R, 'chain', 1), { early } = R.see(s), hull = (f) => toy.see(f).me.hull, [plain, first] = ['on', 'ask'].map((a) => press(R, s, `answer:${a}`, 'sail').fight), over = (f) => hull(toy.step(f, 'end').state)
    assert.equal(early.at, hull(plain) - hull(first), id); assert.equal(early.end, over(plain) - over(first), id); if (id === 'fullside') assert.ok(early.end > 0); assert.equal(s.place, 'stop'); assert.equal(R.see(to(R, 'quiet', 2)).early, undefined)
  }
})
test('what was said last can be read again, and a line is unread until it could be read twice', () => {
  for (let i = 0; i < 9; i++) says(`<b>Una</b> ${i}`, `${i}`); assert.deepEqual(said.map((q) => q.text), ['8', '7', '6', '5', '4', '3']); assert.equal(unread(), said[0]); said[0].at -= 2 * reads('8'); assert.equal(unread(), null); said.length = 0
})
