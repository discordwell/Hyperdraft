// node --test grid/shadow/test.mjs, from play/. What a player can see of the rules: that what is told is what comes, and what her ships do.
import { test } from '../../_bench/parts.mjs'
import assert from 'node:assert/strict'
import { D, RULES, W, breaks, canRing, cell, newFight, ring } from './core.mjs'
import { SIDE, swap, them } from './duel.mjs'
import { rel, shipIn } from './ships.mjs'
import * as rules from './rules.mjs'
import { dull } from './captain.mjs'
import { board } from './lessons.mjs'
import { AGAIN, CAPTAINS, HARDER } from './captains.mjs'
import { CARDS, PARTS } from './cards.mjs'
import { WORDS } from './words.mjs'
import { G } from '../players/game.mjs'
import { acts, rows, ways } from '../board/acts.js'
import { bodies, future } from '../board/future.js'

const dice = (seed) => () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x7fffffff }
const press = (s, ...keys) => keys.reduce((q, key) => rules.step(q, key).state, s)
const ALL = Object.keys(CARDS).filter((id) => CARDS[id].order !== 'none')
/** His orders by random keys, in his own chair. */
function hisKeys(s, die) { const out = []; let t = rules.turned(s); for (let i = 0; i < 9; i++) { const keys = rules.legal(t).filter((k) => k.kind !== 'end'), kinds = [...new Set(keys.map((k) => k.kind))]; if (!kinds.length) break; const kind = kinds[Math.floor(die() * kinds.length)], may = keys.filter((k) => k.kind === kind), { key } = may[Math.floor(die() * may.length)]; t = rules.step(t, key).state; out.push(key) } return out }
/** Fights by random keys, with every card there is: at(state, seen) before each key, done(state, seen, next, events) after each End turn. */
function plays(fights, at, done = () => {}, lineups = Object.keys(rules.FOES_OF).filter((id) => !rules.CAPTAIN_OF[id]), [first, step] = [1, 1]) {
  for (let seed = first; seed <= fights; seed += step) {
    const die = dice(seed * 77), deck = [...rules.DECKS.first, ...Array.from({ length: 12 }, () => ALL[Math.floor(die() * ALL.length)])], parts = Object.keys(PARTS).filter(() => die() < 0.2)
    let s = rules.start(seed, lineups[seed % lineups.length], 'regular', { deck, parts })
    for (let i = 0; i < 160 && !rules.over(s); i++) {
      if (rules.see(s).waits) { s = rules.step(s, `his:${hisKeys(s, die).join(';')}`).state; continue }
      const keys = rules.legal(s), v = rules.see(s), kinds = [...new Set(keys.map((k) => k.kind))], kind = kinds[Math.floor(die() * kinds.length)], may = keys.filter((k) => k.kind === kind), { key } = may[Math.floor(die() * may.length)]
      at(s, v, keys); const { state, events } = rules.step(s, key); if (key === 'end') done(s, v, state, events); s = state
    }
  }
}

test('what the page says End turn will do is what it does: to her ships, to the foes and to her', () => {
  let ships = 0, foes = 0
  plays(90, () => {}, (s, v, next, events) => {
    if (next.over === 'lost') return
    const w = rules.see(next), at = (list, id) => list.find((q) => q.id === id), gone = (id) => events.find((e) => e.t === 'gone' && e.id === id)?.why
    for (const p of v.ships) { ships++; assert.deepEqual(at(w.ships, p.id)?.cell ?? null, p.next, `${p.kind}: next`); assert.equal({ destroyed: 'lost' }[gone(p.id)] ?? gone(p.id) ?? null, p.ends, `${p.kind}: ends`) }
    for (const f of v.foes) { foes++; assert.deepEqual(at(w.foes, f.id)?.cells ?? null, f.next, `${f.kind}: next`); assert.equal(gone(f.id) ?? null, f.ends); assert.equal(events.reduce((n, e) => n + (e.t === 'hit' && e.to === f.id ? e.n : 0), 0), f.reached) }
    const lies = new Set(v.me.shadow.map(String)); assert.ok(w.me.cells.every((c) => lies.has(String(c))), 'she lies in her black'); assert.equal(rules.falls(s), events.reduce((n, e) => n + (e.t === 'hit' && e.to === 'me' ? e.dmg : 0), 0), 'what it costs her')
  })
  assert.ok(ships > 300 && foes > 300, `${ships} ships, ${foes} foes`)
})

test('nobody lies on anybody, a key that is offered can be pressed, and everything on the board has its words', () => {
  plays(60, (s, v, keys) => {
    const cells = [...v.me.cells, ...v.foes.flatMap((f) => f.cells), ...v.ships.map((p) => p.cell)].map(String); assert.equal(new Set(cells).size, cells.length, JSON.stringify(v.ships.map((p) => [p.kind, p.cell])))
    for (const q of [...v.foes, ...v.small]) assert.ok(WORDS.kinds[q.kind]?.text, q.kind)
    assert.ok(v.out[0] <= v.out[1], 'too many are out')
    const { key } = keys[(v.turn * 7 + keys.length) % keys.length], was = JSON.stringify(s); rules.step(s, key); assert.equal(JSON.stringify(s), was, `${key} changed the state it was given`)
    for (const c of v.hand) for (let b = 0; b < 6; b++) { const own = String(v.me.bays[b].cells[0]), took = keys.some((k) => k.card === c.uid && k.to.own?.some((q) => String(q) === own)); assert.ok(took || rules.refuses(s, c.uid).some((r) => String(r.to.own ?? r.to.cell) === own), `${c.id} on bay ${b}: no key and no reason`) }
    for (const q of rules.worth(s)) assert.ok(keys.some((k) => k.key === q.key), q.key)
  })
})

const still = (more = {}) => board([['gunboat', 14, 3, 1, { held: 9 }]], { at: [6, 8], ...more })
const lays = (s, id, b) => press(s, `card:${s.hand.find((c) => c.id === id).uid}:${b}`)
const ship = (s, kind) => rules.see(s).ships.find((p) => p.kind === kind)

test('a ship goes out when the turn ends and goes along beside her; Fighters are out at once', () => {
  let s = lays(lays(still({ hand: ['corvette', 'fighters'] }), 'corvette', 1), 'fighters', 4)
  assert.equal(ship(s, 'corvette'), undefined); assert.ok(ship(s, 'fighters')); assert.deepEqual(rules.see(s).out, [2, 5])
  s = press(s, 'end'); const [x, y] = ship(s, 'corvette').cell; s = press(s, 'end'); assert.deepEqual(ship(s, 'corvette').cell, [x + 2, y])
})

test('sent to a foe it stays with it and works every turn; what arrives in one turn is added up', () => {
  let s = lays(still({ hand: ['fighters', 'fighters'] }), 'fighters', 1); s = lays(s, 'fighters', 0)
  for (const p of rules.see(s).ships) if (p.foes.length) s = press(s, `send:${p.id}:${p.foes[0]}`)
  const [f] = rules.see(s).foes, on = rules.see(s).ships.filter((p) => p.on === f.id); assert.equal(f.reached, on.length); assert.ok(on.length); s = press(s, 'end'); assert.equal(rules.see(s).foes[0].reached, on.length, 'and again next turn')
})

test('a ship sent to a place beside a foe stands in its way: with no way out it is crushed, and the page says so', () => {
  let s = board([['gunboat', 12, 6, 2, { held: 1, count: 1 }]], { at: [6, 8], hand: ['fighters', 'fighters', 'fighters'] }) // it does not fire this turn: one that does may shoot itself a way out
  s = press(lays(lays(lays(s, 'fighters', 0), 'fighters', 3), 'fighters', 1), 'end'); assert.equal(rules.see(s).foes[0].ends, null)
  const [a, b, c] = rules.see(s).ships.map((p) => p.id); s = press(s, `send:${a}:c12,5`, `send:${b}:c14,7`, `send:${c}:c11,6`)
  assert.ok(rules.see(s).ships.every((p) => p.on === null)); assert.equal(rules.see(s).foes[0].ends, 'crushed'); s = press(s, 'end'); assert.equal(rules.see(s).foes.length, 0); assert.equal(rules.see(s).ships.length, 3)
})

test('as a turn begins each of hers that worked on somebody is on its way to the same one again; she can send it elsewhere as often as she likes, no further than from where it was; a flight with one turn of fuel left stays', () => { // the lead, 2026-12-23, of a fresh player: "placing many flights by hand every turn was the tiring part"
  const lies = () => { const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); Object.assign(s, { rubble: [], hand: [], ships: [], torps: [] }); Object.assign(s.him, { hand: [], deck: [], pile: [], ships: [], bays: Array(6).fill(null) }); return s }
  const put = (own, s, card, x, y, more) => { const [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][own.face], [a, b] = [x - own.x, y - own.y], p = { id: s.next++, kind: card, card, x, y, face: 0, hull: CARDS[card].hull, of: CARDS[card].hull, go: CARDS[card].go, fuel: CARDS[card].fuel ?? null, load: 0, guard: 0, sent: 0, on: null, at: null, keep: [a * dx + b * dy, b * dx - a * dy], prey: null, boarded: 0, age: 0, struck: 0, ...more }; own.ships.push(p); return `s${p.id}` }
  const s = lies(), [x, y] = cell(s, 6, 5), his = put(s.him, s, 'corvette', x, y, { hull: 9 }), hers = put(s, s, 'corvette', x, y + 1, { hull: 9 }), low = put(s, s, 'fighters', x, y - 1, { fuel: 2, hull: 9 }), next = press(s, 'end')
  const was = next.ships.find((p) => `s${p.id}` === hers), foe = next.him.ships.find((p) => `s${p.id}` === his), to = [[2, 0], [-2, 0], [0, 2], [0, -2]].map(([a, b]) => [foe.x + a + next.ox, foe.y + b + next.oy]).find(([a, b]) => rules.legal(rules.turned(next)).some((k) => k.key === `send:${his}:c${a},${b}`))
  assert.equal(foe.hull, 9 - CARDS.corvette.hits - CARDS.fighters.hits, 'both worked on it'); assert.ok(to, 'it cannot get away')
  const { state, events } = rules.step(next, `his:send:${his}:c${to}`), q = rules.see(state).ships.find((p) => p.id === hers), f = rules.see(state).ships.find((p) => p.id === low), far = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])
  assert.equal(q.stays, his); assert.ok(!q.sent && events.some((e) => e.t === 'go' && e.id === hers)); assert.deepEqual(q.work.map((w) => w.to), [his], 'and works there when the turn ends'); assert.deepEqual(q.from, [was.x + next.ox, was.y + next.oy])
  assert.equal(f.fuel, 1); assert.equal(f.stays, null); assert.ok(f.idle, 'it lies idle and asks')
  assert.ok(q.cells.length > 5); for (const c of q.cells) assert.ok(far(c, q.from) <= CARDS.corvette.go, `${c} is further than it goes`)
  const [a, b] = [q.cells[0], q.cells.at(-1)], twice = press(state, `send:${hers}:c${a}`, `send:${hers}:c${b}`); assert.deepEqual(rules.see(twice).ships.find((p) => p.id === hers).cell, b); assert.deepEqual(twice.ships, press(state, `send:${hers}:c${b}`).ships, 'sent twice it is where it would be sent once')
  assert.equal(rules.see(twice).ships.find((p) => p.id === hers).stays, null)
  const gone = press(next, 'his:'); assert.equal(gone.ships.find((p) => `s${p.id}` === hers).back, null, 'whoever has not moved needs no way back')
})
test('the space the game chooses beside a foe is not in the way of a torpedo of hers, not under his great ship, and not the only one from which another ship of hers could work on that foe', () => { // the lead, 2026-12-23, of a fresh player
  const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); Object.assign(s, { waits: 0, rubble: [], hand: [], ships: [], torps: [] }); Object.assign(s.him, { hand: [], deck: [], pile: [], ships: [], bays: Array(6).fill(null) })
  const ship = (own, card, x, y) => { const [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][own.face], a = x - own.x, b = y - own.y, K = CARDS[card], p = { id: s.next++, kind: card, card, x, y, face: 0, hull: K.hull, of: K.hull, go: K.go, fuel: K.fuel ?? null, load: 0, guard: 0, sent: 0, on: null, at: null, keep: [a * dx + b * dy, b * dx - a * dy], prey: null, boarded: 0, age: 0, struck: 0 }; own.ships.push(p); return `s${p.id}` }
  const lies = (t, id) => { const p = t.ships.find((q) => `s${q.id}` === id); return [p.x + t.ox, p.y + t.oy] }, [x, y] = cell(s, 1, 8), [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][s.face], his = ship(s.him, 'frigate', x, y), hers = ship(s, 'corvette', x - 2 * dx, y - 2 * dy), on = (a, b) => [a + s.ox, b + s.oy], near = on(x - dx, y - dy)
  assert.deepEqual(lies(press(s, `send:${hers}:${his}`), hers), near, 'with nothing against it, the nearest')
  const torp = { ...s, torps: [{ id: 99, kind: 'torpedo', card: 'torpedo', mine: 1, x: x - 3 * dx, y: y - 3 * dy, face: s.face, n: 4, run: 3, turns: 0, hull: 1 }] }; assert.notDeepEqual(lies(press(torp, `send:${hers}:${his}`), hers), near, 'in the way of her torpedo')
  const other = { ...s, ships: [...s.ships, { ...s.ships[0], id: 77, x: x - 4 * dx, y: y - 4 * dy }] }; assert.notDeepEqual(lies(press(other, `send:${hers}:${his}`), hers), near, 'the only one the other can get to'); assert.ok(rules.legal(press(other, `send:${hers}:${his}`)).some((k) => k.key === `send:s77:${his}`))
  const under = { ...s, him: { ...s.him, face: (s.face + 1) % 4, x: x - 2 * dx + 5 * dy, y: y - 2 * dy - 5 * dx } }; assert.ok(rules.see(under).him.shadow.map(String).includes(String(near))); assert.notDeepEqual(lies(press(under, `send:${hers}:${his}`), hers), near, 'he comes over it')
})
test('at a stern are three places: whoever is sent there first leaves the others theirs, whoever lies there makes room for the next, and for his ships it is the same', () => { // a newcomer, 23 December: "To his stern" picked one of three, and the next ship had none it could reach
  const match = (his, ...ships) => {
    const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); Object.assign(s, { waits: 0, face: 0, rubble: [], hand: [], ships: [], torps: [] }); Object.assign(s.him, { face: 0, x: s.x, y: s.y - 14, hand: [], deck: [], pile: [], ships: [], bays: Array(6).fill(null) })
    const ids = ships.map(([t, o, on]) => { shipIn(s, 'corvette', cell(s.him, t, o)); const p = s.ships.at(-1); Object.assign(p, { go: 3, fuel: null, sent: 0, back: null, ...(on ? { on: 'him', at: 'stern', keep: [t, o] } : { on: null, keep: rel(s, p.x, p.y) }) }); return `s${p.id}` })
    if (his) { swap(s); s.waits = 1 } return { ids, send: (n) => { const keys = ids.slice(ids.length - n).map((id) => `send:${id}:him:stern`), q = his ? press(s, `his:${keys.join(';')}`) : press(s, ...keys), [me, other] = his ? [q.him, q] : [q, q.him]; return ids.map((id) => rel(other, ...['x', 'y'].map((k) => me.ships.find((p) => `s${p.id}` === id)[k])).join()) } }
  }
  for (const his of [false, true]) {
    assert.deepEqual(match(his, [-5, 0], [-6, 1], [-5, 2]).send(3).sort(), ['-4,-1', '-4,0', '-4,1'], 'the nearest place is one of the two that the others can reach')
    assert.deepEqual(match(his, [-4, 0, 1], [-7, 0]).send(1).map((at) => at.slice(0, 2)), ['-4', '-4'], 'the one that lies there goes over')
  }
})
test('a Guard Flight stops the first hit of a turn on the ship it was sent to, goes where that one goes, and does the same for her', () => {
  const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); Object.assign(s, { waits: 0, rubble: [], hand: [], ships: [], torps: [] }); Object.assign(s.him, { hand: [], deck: [], pile: [], ships: [], bays: Array(6).fill(null) })
  const ship = (own, card, x, y) => { const [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][own.face], a = x - own.x, b = y - own.y, K = CARDS[card], p = { id: s.next++, kind: card, card, x, y, face: 0, hull: K.hull, of: K.hull, go: K.go, fuel: K.fuel ?? null, load: 0, guard: K.guards ?? 0, sent: 0, on: null, at: null, keep: [a * dx + b * dy, b * dx - a * dy], prey: null, boarded: 0, age: 0, struck: 0 }; own.ships.push(p); return `s${p.id}` }
  const [x, y] = cell(s, 0, 7), [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][s.face], tug = ship(s, 'frigate', x, y), guard = ship(s, 'guard', ...cell(s, 0, 4)), foes = [[x + dx, y + dy], [x - dx, y - dy]].map((at) => ship(s.him, 'corvette', ...at)); [s.him.x, s.him.y] = cell(s, 0, 14)
  const lost = (t, id) => rules.see(t).ships.find((p) => p.id === id)?.hit ?? null, sent = press(s, `send:${guard}:${tug}`), told = rules.see(sent).ships.find((p) => p.id === guard)
  s.ships[0].hull = 9
  assert.equal(lost(s, tug), 2 * CARDS.corvette.hits); assert.equal(lost(sent, tug), CARDS.corvette.hits, 'the first of two hits is stopped'); assert.deepEqual(told.guards, { n: 1, who: tug }); assert.equal(told.does, 'Stops 2 for your Frigate')
  const away = cell(s, 1, 6), gone = press(sent, `send:${tug}:c${away[0] + s.ox},${away[1] + s.oy}`), [p, q] = [guard, tug].map((id) => rules.see(gone).ships.find((r) => r.id === id).cell); assert.equal(Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]), 1, 'and it goes where that one is sent')
  const s2 = structuredClone(s); s2.ships = s2.ships.filter((r) => `s${r.id}` === guard); s2.him.ships = []; s2.still = 1; const [a, b] = cell(s, 1, 2); s2.torps = [0, 1].map((i) => ({ id: s.next++, kind: 'torpedo', card: 'torpedo', mine: 0, x: cell(s, -1 - 2 * i, -4)[0], y: cell(s, -1 - 2 * i, -4)[1], face: (s.face + 1) % 4, n: 4, run: 3, turns: 0, hull: 1 }))
  const by = press(s2, `send:${guard}:c${a + s.ox},${b + s.oy}`), port = (t) => rules.see(t).me.armor.port.reached; assert.equal(port(s2), 8); assert.equal(port(by), 4, 'beside her, on whatever side, it stops the first hit on her'); assert.equal(press(by, 'end').lights - press(s2, 'end').lights, 4)
})
test('home again it is whole and in the hand; without fuel it is lost, and out of the deck', () => {
  let s = lays(still({ hand: ['fighters'] }), 'fighters', 1), { id, bays } = ship(s, 'fighters'); assert.ok(bays.length)
  const has = (t) => t.hand.some((c) => c.id === 'fighters'); let t = press(s, `send:${id}:b1`); assert.ok(has(t), 'aboard at once'); assert.equal(rules.see(t).ships.length, 0); assert.equal(t.bays[1], null)
  const out = lays(t, 'fighters', 4); assert.equal(out.orders, t.orders - 1); assert.equal(ship(out, 'fighters').fuel, CARDS.fighters.fuel, 'and out again on the other side in the same turn, with full fuel') // the lead, 2026-12-23: "That is deploying"
  t = press(t, 'end'); assert.ok(has(t), 'not played, it lies in the next hand'); t = press(t, 'end'); assert.ok(!has(t) || t.deck.length + t.pile.length === 0)
  const old = rules.now(s); Object.assign(old.ships[0], { bay: 1 }); old.bays[1] = { card: 'fighters', what: 'home', hull: 1, ship: old.ships[0].id }; t = rules.whole(old); assert.ok(has(t) && !t.ships.length && !t.bays[1], 'a save of the build in which it lay in the bay until the turn ended')
  t = press(s, 'end', 'end'); assert.equal(ship(t, 'fighters').fuel, 1); assert.equal(ship(t, 'fighters').ends, 'fuel'); assert.match(ship(t, 'fighters').dry, /for this fight only/); t = press(t, 'end'); assert.deepEqual(rules.see(t).gone, ['fighters']); assert.ok(![...t.hand.map((c) => c.id), ...t.deck, ...t.pile].includes('fighters'))
})

test('far astern nobody is pushed into anybody by the rim of the board', () => { // 22 December: two Freighters lay in the same place
  let s = board([['gunboat', -9, 8, 0, { held: 99 }], ['gunboat', -7, 8, 0, { held: 99 }], ['monitor', 20, 20, 1, { held: 99 }]], { at: [6, 8] })
  for (let i = 0; i < 30; i++) { s = press(s, 'end'); const cells = rules.see(s).foes.flatMap((f) => f.cells).map(String); assert.equal(new Set(cells).size, cells.length, `turn ${s.turn}`) }
})

const alone = (more = {}, deck = {}) => { const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'], ...deck })); Object.assign(s, { waits: 0, rubble: [], ships: [], torps: [], hand: [], ...more }); Object.assign(s.him, { hand: [], deck: [], pile: [], ships: [], bays: Array(6).fill(null) }); return s }
const holds = (...ids) => ids.map((id, i) => ({ uid: `1.${i}`, id }))
test('Barrel Roll: each bay lies across with all it holds, what keeps it shut and the part that hangs there; the better one loads every empty gun', () => {
  const lies = (card, what, more) => ({ card, what, hull: 1, ...more }), gun = lies('gun', 'gun'), mine = lies('mine', 'mine', { far: 3 })
  const s = alone({ hand: holds('roll', 'roll2'), bays: [gun, null, mine, null, null, null], guns: [null, null, null, 'long', null, null], shut: [null, 'hit', null, null, null, 'taken'], shuts: [null, null, null, null, null, 'taken'] }, { parts: ['catapult', 'crew'], sits: [null, 'catapult', null, null, null, 'crew'] })
  const t = press(s, 'card:1.0:me'), v = rules.see(t); assert.deepEqual(t.bays, [null, null, null, gun, null, mine]); assert.equal(t.guns[0], 'long'); assert.equal(t.orders, s.orders, 'for no order')
  assert.deepEqual(v.me.bays.map((c) => c.shut), [null, null, 'taken', null, 'hit', null], 'a bay that he took stays his'); assert.deepEqual(v.me.parts, [{ id: 'crew', bay: 2 }, { id: 'catapult', bay: 4, works: 4 }])
  assert.equal(lays({ ...t, hand: holds('corvette'), shut: Array(6).fill(null) }, 'corvette', 4).ships.length, 1, 'what is laid there leaves at once'); assert.equal(press(t, 'end').shut[2], 'taken')
  assert.deepEqual(press(s, 'card:1.1:me').bays, [{ card: 'long', what: 'gun', hull: 1 }, null, null, gun, null, mine])
  const same = alone({ hand: holds('roll', 'roll2'), bays: [gun, null, null, gun, null, null] }); assert.ok(!rules.legal(same).some((k) => k.kind === 'card')); assert.equal(rules.refuses(same, '1.0')[0].why, 'Both sides hold the same')
  assert.deepEqual(rules.legal({ ...same, bays: Array(6).fill(null), guns: ['gun', null, null, 'gun', null, null] }).filter((k) => k.kind === 'card').map((k) => k.card), ['1.1'], 'two empty guns are something to load')
})
test('under a Barrel Roll a Boarding Pod stays where it lies, holds the bay that comes there and begins its two turns anew', () => {
  const s = alone({ hand: holds('roll'), bays: [null, null, null, null, { card: 'gun', what: 'gun', hull: 1 }, null] }); swap(s); shipIn(s, 'boat', cell(s.him, 0, -2)); Object.assign(s.ships[0], { on: 'him', at: 1, keep: [0, -2] }); swap(s)
  const one = press(s, 'end', 'his:'), held = (t) => rules.see(t).me.bays.map((c) => c.shut); assert.equal(one.him.ships[0].boarded, 1); assert.equal(held(one)[1], 'boarded')
  assert.equal(press(one, 'end').shut[1], 'taken'); const t = press({ ...one, hand: holds('roll') }, 'card:1.0:me'); assert.equal(t.bays[1]?.card, 'gun'); assert.equal(held(t)[1], 'boarded'); const next = press(t, 'end', 'his:'); assert.equal(next.shut[1], null); assert.equal(press(next, 'end').shut[1], 'taken')
})

/** A ship lies there, ahead of her and to her starboard, and stays. his: it is one of his. */
const lie = (s, card, t, o, his = false) => { const at = cell(s, t, o); if (his) swap(s); shipIn(s, card, at); const p = s.ships.at(-1); Object.assign(p, { x: at[0], y: at[1], on: his ? 'here' : null, keep: rel(s, ...at), hull: 4, of: 4 }); if (his) swap(s); return `s${p.id}` }
const thrown = ({ events }) => events.filter((e) => e.t === 'hit' && e.by === 'jettison')
test('Jettison: every other card of the hand flies out of the side she is told, one by one, at the nearest foe that still stands, and it takes all orders of a turn', () => {
  const s = alone({ hand: [...holds('jettison', 'jettison2', 'gun', 'jammed'), { uid: '1.p', id: 'mine', part: 1 }, { uid: 'h9.h0', id: 'corvette', home: 1, free: 0 }] }); s.pile = []; const near = lie(s, 'corvette', -5, 1, true), far = lie(s, 'corvette', -6, -1, true), t = press(s, 'card:1.0:off2')
  assert.deepEqual(rules.legal(s).filter((k) => k.card).map((k) => [k.key, k.to.cells?.length]).filter(([k]) => /^card:1\.[01]:/.test(k)), [['card:1.0:off2', 9], ['card:1.0:off0', 9], ['card:1.0:off3', 21], ['card:1.0:off1', 21], ['card:1.1:off', 60]])
  assert.equal(t.orders, 0); assert.deepEqual(t.hand, []); assert.deepEqual([t.pile.toSorted(), t.gone], [['corvette', 'gun', 'jammed', 'jettison', 'jettison2'], []], 'what a part gave goes to no pile'); assert.deepEqual(t.thrown, { way: 2, n: 5 })
  const late = press(s, 'wheel:1'); for (const uid of ['1.0', '1.1']) { assert.ok(!rules.legal(late).some((k) => k.card === uid)); assert.deepEqual([...new Set(rules.refuses(late, uid).map((r) => r.why))], ['It takes all 3 orders of a turn']) }
  const end = rules.step(t, 'end'); assert.deepEqual(thrown(end).map((e) => [e.to, e.dmg]), [[near, 2], [near, 2], [far, 2], [far, 2]]); assert.equal(end.events.filter((e) => e.t === 'scrap').length, 5, 'the last one flies down the middle'); assert.equal(end.state.thrown, null)
  assert.equal(rules.refuses(alone({ hand: holds('jettison') }), '1.0')[0].why, 'No other card in your hand')
})
test('Jettison+: each card flies out of every side of her at once, and not where a ship of hers fills the side', () => {
  const s = alone({ hand: holds('jettison2', 'gun', 'gun') }), at = [[-5, 0], [5, 0], [0, 3], [0, -3]], foes = at.map(([t, o]) => lie(s, 'corvette', t, o, true))
  const t = press(s, 'card:1.0:off'), { cells } = rules.see(t).me.thrown; assert.deepEqual(cells.map((l) => l.length), [9, 9, 21, 21]); assert.deepEqual(cells.flat(), rules.legal(s).find((k) => k.key === 'card:1.0:off').to.cells, 'told where it was lit'); const end = rules.step(t, 'end'); assert.deepEqual(foes.map((id) => thrown(end).filter((e) => e.to === id).map((e) => e.dmg)), Array(4).fill([2, 2]))
  for (const o of [-1, 0, 1]) lie(s, 'frigate', -4, o); const q = press(s, 'card:1.0:off'); assert.equal(rules.see(q).me.thrown.cells.length, 3); assert.equal(rules.step(q, 'end').events.filter((e) => e.t === 'scrap').length, 6)
})
test('what is thrown overboard flies past Bombers+ that have struck, and hits who is behind them', () => {
  const s = alone({ hand: holds('jettison', 'gun') }), x = lie(s, 'bombers2', 0, 2, true), id = lie(s, 'corvette', 0, 3, true); Object.assign(s.him.ships.find((q) => `s${q.id}` === x), { load: 1, on: 'me' })
  const { events } = rules.step(press(s, 'card:1.0:off1'), 'end'); assert.ok(events.some((e) => e.t === 'hit' && e.by === x), 'they struck first'); assert.deepEqual(thrown({ events }).map((e) => e.to), [id])
})
test('what is thrown overboard passes by a lane in which a ship of hers lies, adds up against his armor like any blow, and a Magazine does nothing for it', () => {
  const s = alone({ hand: holds('jettison', 'torpedo', 'torpedo', 'torpedo') }, { parts: ['magazine'] }); Object.assign(s.him, { x: cell(s, -9, 0)[0], y: cell(s, -9, 0)[1], face: s.face }) // his bow two spaces off
  lie(s, 'corvette', -4, 0); const hits = thrown(rules.step(press(s, 'card:1.0:off2'), 'end')); assert.deepEqual(hits.map((e) => [e.to, e.n]), Array(3).fill(['him', 2])); assert.equal(hits[0].side, 'bow'); assert.equal(hits.reduce((n, e) => n + e.armor, 0), 4)
  for (const o of [-1, 1]) lie(s, 'frigate', -4, o); assert.deepEqual(rules.legal(s).filter((k) => k.card === '1.0').map((k) => k.key), ['card:1.0:off0', 'card:1.0:off3', 'card:1.0:off1']); assert.deepEqual([...new Set(rules.refuses(s, '1.0').map((r) => r.why))], ['Your Corvette lies there', 'This goes on the spaces beside her'])
})
test('rubble stops what is thrown and loses that block, and a Close Gun of his stops one piece of it', () => {
  const s = alone({ hand: holds('jettison', 'gun', 'gun', 'gun') }), [x, y] = cell(s, -5, 0), on = (t) => t.rubble.map((n) => [n % W, Math.floor(n / W)]); s.rubble = [y * W + x]; const id = lie(s, 'corvette', -6, 0, true), end = rules.step(press(s, 'card:1.0:off2'), 'end')
  assert.deepEqual(thrown(end).map((e) => e.to), [id, id]); assert.equal(on(end.state).length, 0)
  const q = alone({ hand: holds('jettison', 'gun', 'gun') }); Object.assign(q.him, { x: cell(q, 0, 4)[0], y: cell(q, 0, 4)[1], face: q.face, bays: [null, { card: 'close', what: 'gun', hull: 1 }, null, null, null, null] }); assert.equal(thrown(rules.step(press(q, 'card:1.0:off1'), 'end')).length, 1)
})
test('in a fight without a captain Jettison adds up to the size of a small foe', () => {
  const s = still(), [f] = s.foes; s.hand = holds('jettison', 'gun', 'gun', 'gun'); Object.assign(f, { x: cell(s, -5, 0)[0], y: cell(s, -5, 0)[1] }); const { size } = rules.see(s).foes[0], end = rules.step(press(s, 'card:1.0:off2'), 'end')
  assert.deepEqual(thrown(end).map((e) => e.took), [2, 4, 6].filter((n) => n < size + 2)); assert.ok(end.events.some((e) => e.t === 'gone' && e.id === `f${f.id}` && e.why === 'destroyed'))
})

/** Where she lies then against where she lay: [ahead, to her starboard]. */
const gone = (s, t) => rel(s, t.x + t.ox - s.ox, t.y + t.oy - s.oy)
test('Sidestep: she goes three spaces to that side and none ahead, and whoever small of theirs lay right beside her there is crushed, a flight too', () => {
  const s = alone({ hand: holds('side') }), near = [lie(s, 'corvette', 1, 2, true), lie(s, 'fighters', -2, 2, true)], [far, other] = [lie(s, 'fighters', 0, 4, true), lie(s, 'corvette', 0, -2, true)], mine = lie(s, 'tug', 3, 2); s.ships[0].on = null
  assert.deepEqual(rules.legal(s).filter((k) => k.card).map((k) => [k.key, k.to.cells.length, k.undo]), [['card:1.0:go-1', 21, 'Sidestep, to port'], ['card:1.0:go1', 21, 'Sidestep, to starboard']])
  const t = press(s, 'card:1.0:go1'), v = rules.see(t), ends = (id) => v.ships.find((p) => p.id === id).ends, end = rules.step(t, 'end'); assert.deepEqual([...near, far, other].map(ends), ['crushed', 'crushed', null, null]); assert.deepEqual(v.me.then.cells, rules.legal(s).find((k) => k.key === 'card:1.0:go1').to.cells)
  assert.deepEqual(gone(s, end.state), [0, 3]); assert.deepEqual(end.events.filter((e) => e.t === 'gone' && e.why === 'crushed').map((e) => e.id).sort(), near.toSorted()); const [tug] = end.state.ships; assert.equal(`s${tug.id}`, mine); assert.deepEqual(rel(end.state, tug.x, tug.y), [3, 2], 'hers go along')
  assert.deepEqual(gone(end.state, press(end.state, 'his:', 'end')), [RULES.ahead, 0], 'for one turn')
})
test('Sidestep in a fight without a captain: a small foe beside her that would have left cannot any more', () => {
  const s = still(), [f] = s.foes, beside = cell(s, 0, 3); s.hand = holds('side'); Object.assign(f, { x: Math.min(beside[0], cell(s, 1, 2)[0]), y: Math.min(beside[1], cell(s, 1, 2)[1]), held: 0, to: { x: 0, y: 0, face: 0, count: 0 } })
  const t = press(s, 'card:1.0:go1'); assert.equal(rules.see(t).foes[0].ends, 'crushed'); assert.equal(rules.see(s).foes[0].ends, null); assert.equal(press(t, 'end').over, 'won')
})
test('Sidestep: the other great ship in the way stops her; the better one takes it along, 1 hull a space past any armor, and neither lies still after it', () => {
  const beside = (card, o, more = {}) => { const s = alone({ hand: holds(card) }); Object.assign(s.him, { x: cell(s, 0, o)[0], y: cell(s, 0, o)[1], face: s.face, still: 1, helm: null, ...more }); return s }, went = (s) => { const t = press(s, 'card:1.0:go1'), v = rules.see(t), { state, events } = rules.step(t, 'end'); return { she: gone(s, state)[1], he: s.him.lights - state.him.lights, told: v.him.armor && v.me.then.cells, him: gone(s, { ...state, ...state.him, ox: state.ox, oy: state.oy })[1], still: state.still + state.him.still, ram: events.some((e) => e.t === 'ram') } }
  const plain = went(beside('side', 4)); assert.deepEqual([plain.she, plain.him, plain.he], [1, 4, 0]); const better = went(beside('side2', 4)); assert.deepEqual([better.she, better.him, better.he, better.still, better.ram], [3, 6, 2, 0, false])
  assert.equal(went(beside('side2', 3)).he, 3); assert.equal(went(beside('side2', 3, { parts: ['bulkheads', 'plates'] })).he, 3); const firm = went(beside('side2', 3, { bound: { firm: 1 } })); assert.deepEqual([firm.she, firm.he], [0, 0])
})
test('Sidestep takes her out from before a bow that comes at her', () => {
  const s = alone({ hand: holds('side') }); Object.assign(s.him, { x: cell(s, 9, 0)[0], y: cell(s, 9, 0)[1], face: (s.face + 2) % 4, still: 0, helm: null })
  const met = (s) => !!rules.see(s).ram; assert.ok(met(s)); for (const key of ['card:1.0:go1', 'card:1.0:go-1']) { const t = press(s, key); assert.ok(!met(t)); assert.ok(!met(press(t, 'end', 'his:')), 'nor in the turn after') }
})
test('Sidestep says where it cannot go and why, and a swing waits a turn for it', () => {
  const why = (more) => [...new Set(rules.refuses(alone({ hand: holds('side'), ...more }), '1.0').map((r) => r.why))]
  assert.deepEqual([why({ grip: 1 }), why({ dash: 4 }), why({ still: 1 }), why({ orders: 0 })], [['The Grapple holds her'], ['She burns ahead already'], ['She lies still after the ram'], ['No orders left']])
  const s = alone({ hand: holds('side', 'ahead') }), dark = { ...s, mass: cell(s, 0, 5) }, keys = (q) => rules.legal(q).filter((k) => k.card === '1.0').map((k) => k.key); assert.deepEqual(keys(dark), ['card:1.0:go-1', 'card:1.0:go1'], 'a space is left'); assert.deepEqual(keys({ ...s, mass: cell(s, 0, 3) }), ['card:1.0:go-1']); assert.ok(rules.refuses({ ...s, mass: cell(s, 0, 3) }, '1.0').some((r) => r.why === 'The dark mass is in the way'))
  assert.deepEqual(gone(dark, press(dark, 'card:1.0:go1', 'end')), [0, 2]); const t = press({ ...s, delay: 2 }, 'card:1.0:go1', 'wheel:1'), then = press(t, 'end'); assert.deepEqual([t.helm.in, then.helm.in, then.face], [2, 1, s.face]); assert.ok(!rules.legal(t).some((k) => k.card === '1.1'), 'and no Full Burn')
  const due = press({ ...s, helm: { by: 1, in: 1 } }, 'card:1.0:go1'), later = press(due, 'end'); assert.deepEqual([due.helm.in, gone(due, later), later.face, press(later, 'end').face], [2, [0, 3], s.face, (s.face + 1) % 4], 'one that was due this turn comes in the next')
  const { slide, ...old } = s; assert.equal(rules.whole(old).slide, 0, 'a save from before goes on')
})
test('to swing into rubble costs her 2 hull, whatever armor she has, and so does the side she goes to with a Sidestep, once', () => { // until 24 December 2026 her armor stopped it in every match, and the page said "To swing into it costs her 2 hull"
  const on = (s, ...at) => { s.rubble = at.map((c) => cell(s, ...c)).map(([x, y]) => y * W + x); return s }, cost = (s, ...keys) => { const t = press(s, ...keys); return [s.lights - press(t, 'end').lights, rules.losses(t, 1)[0].n] }
  assert.deepEqual(cost(on(alone({ helm: { by: 1, in: 1 } }), [2, 2])), [2, 2]); const s = on(alone({ hand: holds('side') }), [0, 2], [1, 3], [3, 4]); assert.deepEqual(cost(s, 'card:1.0:go1'), [2, 2]); assert.equal(press(s, 'card:1.0:go1', 'end').rubble.length, 0); assert.deepEqual(cost(s, 'card:1.0:go-1'), [0, 0])
})

/** A turn in which so many hits come out of her stern (two a card), after the cards that are named, for which she has orders besides: what lies there is put back behind her first. */
const hits = (s, n, q, at, ...first) => { const [x, y] = cell(s, ...at); Object.assign(q(s), { x, y }, q(s).kind ? { face: s.face, held: 9 } : { still: 9, helm: null, hand: [], deck: [], pile: [] }); s.rubble = []; s.hand = holds(...first, 'jettison', ...Array(n / 2).fill('gun')); const t = press(s, ...first.map((_, i) => `card:1.${i}:me`)); t.orders = t.crew; return rules.step(press(t, ...(n ? [`card:1.${first.length}:off2`] : [])), 'end').state }
test('No Time to Weld: a small foe that was hit goes on from there in the next turn, and with the + for as long as it is hit', () => {
  const small = (...turns) => turns.reduce((s, [n, ...first]) => (s.over ? s : hits(s, n, (q) => q.foes[0], [-5, 0], ...first)), still()), open = (s) => rules.see(s).foes[0].open // a Gunship, that breaks at five
  assert.equal(open(small([4, 'seam'])), 1); assert.equal(small([4, 'seam'], [2]).over, 'won'); assert.equal(small([4], [4]).over, null, 'without it all of it is whole again')
  assert.equal(open(small([4, 'seam'], [0])), null, 'a turn without a hit'); assert.equal(small([4, 'seam'], [0], [2]).over, null); assert.equal(small([2, 'seam'], [2], [2]).over, null, 'one turn more, and no other'); assert.equal(small([2, 'seam2'], [2], [2]).over, 'won')
  const s = still(); s.hand = holds('seam', 'seam'); assert.equal(rules.refuses(press(s, 'card:1.0:me'), '1.1')[0].why, 'What you hit stays open already')
})
test('No Time to Weld: his armor that was used up is used up in the next turn as well, his bow loses its plate in both, and what shutters stop uses up nothing', () => {
  const him = (q) => q.him, start = (turn = 0) => { const s = alone(); s.him.face = (s.face + turn) % 4; return s }, bow = [-9, 0], side = [-6, 0], of = (s, at) => rules.see(s).him.armor[at]
  const a = hits(start(1), 2, him, side, 'seam'), at = Object.keys(rules.see(a).him.open)[0]; assert.deepEqual([rules.see(a).him.open, of(a, at).armor], [{ [at]: 0 }, 0]); assert.equal(hits(structuredClone(a), 2, him, side).him.lights, a.him.lights - 2); assert.equal(of(hits(structuredClone(a), 0, him, side), at).armor, 2)
  const b = hits(start(), 2, him, bow, 'seam'); assert.deepEqual([of(b, 'bow').plates, of(b, 'bow').armor], [3, 2], 'two of four were used up, and one of them is gone for good'); const c = hits(structuredClone(b), 4, him, bow); assert.equal(c.him.lights, b.him.lights - 2); assert.equal(of(c, 'bow').plates, 2)
  const f = structuredClone(b); f.him.lights = 1; f.torps = []; const [x, y] = cell(f, -6, 0); Object.assign(f.him, { x, y, face: f.face }); assert.deepEqual([Object.keys(rules.see(f).him.open), rules.see(f).him.stays], [['bow'], {}], 'nothing is said of a turn that does not come')
  const d = start(1); d.him.seal = 1; assert.equal(of(hits(d, 2, him, side, 'seam'), at).armor, 2)
  const e = alone(); e.him.seam = 1; e.took = { port: 2 }; e.waits = 0; assert.deepEqual(rules.see(rules.step(e, 'end').state).me.open, { port: 0 }, 'he can lay it too')
})

const inBay = (card) => ({ card, what: 'gun', hull: 1 }), beside = (s, o = -7) => Object.assign(s.him, { x: cell(s, 2, o)[0], y: cell(s, 2, o)[1], face: s.face }) // he lies along her port side
const goes = (s, ...keys) => press(s, `card:1.0:${rules.legal(s).find((k) => k.card === '1.0').key.split(':')[2]}`, ...keys), to = (s, i = 0, at = 4) => `send:s${s.ships[i].id}:him:${at}`
test('Wrecking Ball: it hangs in the tube for the whole fight, and each swing brings 4 to every foe that lies up to three spaces past her bow in that quarter when all have gone, past any armor', () => {
  const s = alone({ hand: holds('ball', 'ball', 'torpedo') }), end = (q) => rules.step(q, 'end'), put = (q, t, o) => { [q.x, q.y] = cell(s, t, o); q.still = 9; q.helm = null }; put(s.him, 9, 6); s.him.face = s.face
  assert.deepEqual(rules.legal(s).filter((k) => k.card === '1.0').map((k) => k.key), ['card:1.0:bow']); const laid = press(s, 'card:1.0:bow'); assert.deepEqual([laid.gone, laid.orders], [['ball'], s.orders - 2])
  const why = (id) => [...new Set(rules.refuses({ ...laid, orders: 3 }, id).map((r) => r.why))].filter((w) => /hangs/.test(w)); assert.deepEqual([why('1.1'), why('1.2')], [['A Wrecking Ball hangs there'], ['A Wrecking Ball hangs there']])
  const by = (more, ...at) => { const q = { ...structuredClone(laid), helm: { by: 1, in: 1 }, ...more }; for (const [kind, t, o] of at) lie(q, kind, t, o, true); return q }
  const swung = by({ rubble: [cell(s, 5, 2), cell(s, 5, -2)].map(([x, y]) => y * W + x) }, ['corvette', 6, 0], ['frigate', 0, 6], ['corvette', 4, 4], ['corvette', 5, 5], ['corvette', 4, -2], ['corvette', -4, 0]), seen = rules.see(swung), { state, events } = end(swung)
  assert.deepEqual(events.filter((e) => e.t === 'hit' && e.by === 'ball').map((e) => rel(s, e.cell[0] - s.ox, e.cell[1] - s.oy)).sort(), [[0, 6], [4, 4], [6, 0]]); assert.deepEqual(seen.ships.filter((p) => !p.mine).map((p) => p.ends), ['lost', 'lost', 'lost', null, null, null]); assert.equal(state.rubble.length, 1); assert.equal(state.tube.card, 'ball')
  assert.equal(events.filter((e) => e.t === 'sweep').length, 1); assert.ok(!end({ ...swung, helm: null }).events.some((e) => e.t === 'sweep'), 'only when she swings')
  const him = by({ him: { ...structuredClone(laid.him), x: cell(s, 0, 7)[0], y: cell(s, 0, 7)[1], face: s.face, seal: 1, lights: 12, lightsMax: 12 } }); assert.deepEqual([him.him.lights - end(him).state.him.lights, rules.see(him).him.armor.port.hull], [4, 0], 'whoever goes along beside her, seven spaces off'); assert.equal(press(him, 'end', 'his:', 'end').him.lights, end(him).state.him.lights, 'once a swing')
  const astern = (id) => { const q = by({ tube: { card: id, what: 'ball', hull: 1 } }, ['corvette', -5, 0], ['corvette', 0, -5], ['corvette', 0, 5]); return end(q).events.filter((e) => e.t === 'hit' && e.by === 'ball').length }; assert.deepEqual([astern('ball'), astern('ball2')], [1, 3])
})
test('Wrecking Ball in a fight without a captain: 4 toward the size of a small foe, and it stays in the tube when nothing else does', () => {
  const s = still(), [f] = s.foes; s.tube = { card: 'ball', what: 'ball', hull: 1 }; s.helm = { by: 1, in: 1 }; Object.assign(f, { x: cell(s, 4, 3)[0], y: cell(s, 4, 3)[1], held: 9 }); const { state, events } = rules.step(s, 'end'); assert.deepEqual(events.filter((e) => e.t === 'hit' && e.by === 'ball').map((e) => [e.to, e.n]), [[`f${f.id}`, 4]]); assert.ok(state.over || state.tube.card === 'ball')
})
test('Hauler: what it takes along lies where it was set down, does its work from there, and the next turn it can go on; sent anew it all goes back', () => {
  const s = alone({ hand: [] }), at = (q, t, o) => { const [x, y] = cell(s, t, o); return `c${x + q.ox},${y + q.oy}` }, put = (t, o, more) => { const [x, y] = cell(s, t, o), p = { id: s.next++, kind: 'mine', card: 'mine', x, y, face: s.face, mine: 1, n: CARDS.mine.hits, run: 0, turns: 0, hull: 1, ...more }; s.torps.push(p); return `s${p.id}` }
  const h = lie(s, 'hauler', 0, 4), other = lie(s, 'hauler', -3, 4), slow = lie(s, 'frigate', 2, 4), m = put(0, 8), far = put(0, 11); [s.him.x, s.him.y] = cell(s, 3, 14); Object.assign(s.him, { face: (s.face + 3) % 4, helm: null, still: 0, lights: 40, lightsMax: 40 })
  const mine = (q) => q.torps.find((p) => `s${p.id}` === m), keys = rules.legal(s).filter((k) => k.key.startsWith(`send:${h}:`) && k.to.along); assert.ok(keys.some((k) => k.to.along === m) && !keys.some((k) => k.to.along === far), 'what it can get beside'); assert.deepEqual(rules.see(s).ships.find((p) => p.id === h).hauls.map((t) => t.id).sort(), [m, `s${other.slice(1)}`, slow].sort())
  const set = press(s, `send:${h}:${m}:${at(s, 3, 9)}`), told = rules.see(set).him.hull; assert.deepEqual([mine(set).x, mine(set).y], cell(s, 3, 9)); assert.equal(set.orders, s.orders)
  assert.throws(() => press(set, `send:${other}:${m}:${at(s, 1, 9)}`), /cannot/, 'once a turn'); const home = press(set, `send:${h}:${at(s, 0, 5)}`); assert.deepEqual([mine(home).x, mine(home).y], cell(s, 0, 8)); assert.deepEqual(rules.see(press(set, `send:${h}:${m}:${at(s, 1, 8)}`)).me, rules.see(press(s, `send:${h}:${m}:${at(s, 1, 8)}`)).me)
  assert.equal(told - press(set, 'end').him.lights, CARDS.mine.hits, 'he comes over it, past any armor'); const next = press(s, `send:${h}:${m}:${at(s, -4, 8)}`, 'end', 'his:'), v = rules.see(next).ships.find((p) => p.id === h); assert.ok(v.hauls.some((t) => t.id === m && t.cells.length))
  const laid = press({ ...s, orders: 1, hand: [{ uid: '9.1', id: 'hauler' }] }, 'card:9.1:4'); assert.ok(rules.legal(laid).some((k) => k.to?.along === slow && k.ship === `s${laid.ships.at(-1).id}`), 'in the turn it is laid')
})
test('Hauler: a ship it sets down beside him works there and stays with him, a held one does not go along, and rubble goes too', () => {
  const s = alone({ hand: [] }), key = (q, t, o) => { const [x, y] = cell(s, t, o); return `c${x + q.ox},${y + q.oy}` }; Object.assign(s.him, { x: cell(s, 0, 11)[0], y: cell(s, 0, 11)[1], face: s.face, helm: null, still: 0 }); const h = lie(s, 'hauler', 0, 3), slow = lie(s, 'frigate', 0, 5), [x, y] = cell(s, 2, 4); s.rubble = [y * W + x]
  const set = press(s, `send:${h}:${slow}:${key(s, 0, 9)}`), q = set.ships.find((p) => `s${p.id}` === slow); assert.deepEqual([q.on, q.at], ['him', 1]); assert.ok(!rules.legal(set).some((k) => k.kind === 'send' && k.ship === slow), 'it is not sent on afterwards'); assert.match(rules.refuses(set, slow)[0].why, /Hauler/)
  { const why = (t, o) => { const [x, y] = cell(s, t, o); return rules.refuses(s, h, slow).find((r) => String(r.to.cell) === String([x + s.ox, y + s.oy]))?.why }; assert.equal(why(0, 9), undefined); assert.equal(why(5, 5), 'Out of reach: goes 4', 'from where the thing lies'); assert.equal(why(0, 1), 'No room for both') } const after = press(set, 'end'); assert.equal(rules.see(after).ships.find((p) => p.id === slow).on, 'him')
  const held = structuredClone(s); held.ships.find((p) => `s${p.id}` === slow).held = 2; assert.ok(rules.refuses(held, h).some((r) => r.why === 'It is held')); assert.ok(!rules.legal(held).some((k) => k.to?.along === slow))
  const block = `r${x + s.ox},${y + s.oy}`, moved = press(s, `send:${h}:${block}:${key(s, 1, 6)}`), [a, b] = cell(s, 1, 6); assert.deepEqual(moved.rubble, [b * W + a]); assert.deepEqual(press(moved, `send:${h}:${key(s, 0, 4)}`).rubble, s.rubble)
})
test('Hauler+: a mine and a torpedo of his are hers then, and the torpedo flies back the way it came', () => {
  const s = alone({ hand: [] }), key = (t, o) => { const [x, y] = cell(s, t, o); return `c${x + s.ox},${y + s.oy}` }; Object.assign(s.him, { x: cell(s, 0, 12)[0], y: cell(s, 0, 12)[1], face: s.face, helm: null, still: 0 }); const [x, y] = cell(s, 1, 6), face = (s.face + 3) % 4; s.torps.push({ id: 700, kind: 'torpedo', card: 'torpedo', x, y, face, mine: 0, n: 4, run: 4, turns: 0, hull: 1 })
  const plain1 = structuredClone(s), h = lie(s, 'hauler2', 0, 4); lie(plain1, 'hauler', 0, 4); assert.ok(!rules.legal(plain1).some((k) => k.to?.along)); const set = press(s, `send:${h}:s700:${key(1, 7)}`), t = set.torps[0]; assert.deepEqual([t.mine, t.face], [1, (face + 2) % 4]); const back = press(set, `send:${h}:${key(0, 5)}`).torps[0]; assert.deepEqual([back.mine, back.face, back.x, back.y], [0, face, x, y])
  assert.ok(rules.see(set).him.armor.port.reached > 0 || press(set, 'end').him.lights < s.him.lights)
})
// Wait for It: a turn in which nothing small of theirs does anything, and one in which it all comes twice
const waits = (id, more = {}) => { const s = alone({ hand: holds(id, 'wait'), lights: 40, lightsMax: 40, ...more }); beside(s, -7); s.him.lights = s.him.lightsMax = 40; Object.assign(s.him, { helm: null, still: 0, parts: [] }); return s }
const costs = (r) => r.events.reduce((n, e) => n + (e.t === 'hit' && e.to === 'me' ? e.n ?? e.dmg : 0), 0) // before any armor
test('Wait for It: his small ships, torpedoes and guns do nothing that turn, his great ship goes on; the next turn they do everything twice', () => {
  const s = waits('wait'), his = lie(s, 'corvette', 0, -2, true); s.him.ships[0].on = 'him'; const [x, y] = cell(s, 3, 6); s.torps.push({ id: s.next++, kind: 'torpedo', card: 'torpedo', x, y, face: (s.face + 3) % 4, mine: 0, n: 4, run: 3, turns: 0, hull: 1 }); s.him.bays[0] = inBay('gun'); s.him.fire = 1
  const was = rules.step(s, 'end'), laid = press(s, 'card:1.0:me'), v = rules.see(laid), t = rules.step(laid, 'end'), at = (q, id) => rules.see(q).small.find((b) => b.id === id)?.at
  assert.ok(costs(was) > 0); assert.equal(costs(t), 0); assert.deepEqual([at(t.state, his), t.state.torps[0].x, t.state.torps[0].y], [at(laid, his), x, y]); assert.notDeepEqual([t.state.him.x, t.state.him.y], [s.him.x, s.him.y], 'he goes on'); assert.ok(t.state.him.bays[0], 'the gun stays loaded')
  assert.deepEqual([v.wait.ids.includes(his), v.wait.bays, v.small.find((b) => b.id === his).rests], [true, [0], 'told']); assert.equal(rules.refuses(laid, '1.1')[0].why, 'They wait already'); assert.deepEqual([laid.gone.length, laid.pile.length], [1, s.pile.length], 'once a fight')
  const next = structuredClone(t.state); next.waits = 0; next.him.helm = null; const plain = structuredClone(next); plain.wait = 0; Object.assign(plain.him, { again: 0, rerun: 0, salvo: 0 }); const strikes = (q) => rules.step(q, 'end').events.filter((e) => e.t === 'work' && e.id === his).length, runs = (q) => { const p = press(q, 'end').torps[0]; return p ? Math.abs(p.x - x) + Math.abs(p.y - y) : 99 }
  assert.ok(rules.see(next).twice); assert.equal(strikes(plain), 1); assert.equal(strikes(next), 2); assert.ok(runs(next) > runs(plain)); next.him.fire = plain.him.fire = 1; next.him.ships = []; plain.him.ships = []; next.torps = []; plain.torps = []
  const guns = (q) => rules.step(q, 'end').events.find((e) => e.t === 'brings' && e.his).n[0]; assert.ok(guns(plain) > 0); assert.equal(guns(next), 2 * guns(plain)); assert.equal(press(next, 'end').wait, 0, 'and then it is over')
})
test('Wait for It: a flight that waits in her way is crushed and not carried aside, a Close Gun of his strikes nobody, and a Grapple hangs on', () => {
  const s = waits('wait'), id = lie(s, 'fighters', 4, 0, true), end = (q) => rules.step(q, 'end').events.find((e) => e.t === 'gone' && e.id === id)?.why
  assert.notEqual(end(s), 'crushed'); assert.equal(end(press(s, 'card:1.0:me')), 'crushed')
  const q = waits('wait'); beside(q, -5); q.him.bays[4] = inBay('close'); const p = lie(q, 'corvette', 1, -2); q.ships[0].hull = 1; const to = press(q, `send:${p}:him:4`), gone = (r) => r.events.some((e) => e.t === 'gone' && e.id === p); assert.ok(gone(rules.step(to, 'end'))); assert.ok(!gone(rules.step(press(to, 'card:1.0:me'), 'end')))
  const h = waits('wait'), claw = lie(h, 'claw', 0, -2, true), boat = lie(h, 'corvette', 3, -2, true); assert.deepEqual(rules.see(press(h, 'card:1.0:me')).wait.ids, [boat]); assert.ok(claw)
})
test('Wait for It+: hers do everything twice the next turn as well; it may be laid again in the turn of the double, and then they wait once more', () => {
  const run = (id) => { const s = waits(id); beside(s, -5); const p = lie(s, 'corvette', 1, -2); lie(s, 'corvette', 5, 6, true); s.him.ships[0].on = null; const t = press(s, `send:${p}:him:4`, 'card:1.0:me', 'end'); return { p, s: Object.assign(structuredClone(t), { waits: 0, hand: holds('wait', 'wait') }) } }, works = ({ s, p }) => rules.step(s, 'end').events.filter((e) => e.t === 'work' && e.id === p).length
  const a = run('wait'), b = run('wait2'); a.s.him.helm = b.s.him.helm = null; assert.equal(works(a), 1); assert.equal(works(b), 2); const more = press(a.s, 'card:1.0:me'); assert.equal(more.wait, 1); assert.equal(press(more, 'end').wait, -1)
})
test('Wait for It in a fight without a captain: a small foe neither goes nor fires nor counts on, a told shot waits a turn, and then all of it comes twice', () => {
  let s = rules.start(1, 'road.battery', 'hard', { deck: ['gun'], parts: [] }); for (let t = 1; t < 4; t++) s = press(s, 'end'); s = Object.assign(structuredClone(s), { hand: holds('wait'), lights: 40, lightsMax: 40, bays: Array(6).fill(null), torps: [] })
  const v = rules.see(s), laid = press(s, 'card:1.0:me'), w = rules.see(laid), t = rules.step(laid, 'end'), at = (q) => q.foes.map((f) => [f.id, f.x, f.y, f.count]); assert.deepEqual(v.falls.map((c) => c.in), [1]); assert.deepEqual(w.falls.map((c) => c.in), [2]); assert.ok(w.wait.falls.includes(w.falls[0].id)); assert.ok(rules.falls(s) > 0); assert.equal(rules.falls(laid), 0); assert.equal(costs(t), 0); assert.deepEqual(at(t.state).slice(0, s.foes.length), at(s))
  const fell = t.state.chains[0], hit = rules.step(t.state, 'end').events.filter((e) => e.t === 'hit' && e.by === `f${fell.by}`); assert.equal(hit[0]?.dmg, 2 * fell.n); assert.equal(rules.see(t.state).falls[0].in, 1)
  const none = still({ hand: ['wait'] }); none.foes[0].hull = 9; assert.ok(rules.legal(none).some((k) => k.key.startsWith('card:'))); const q = alone({ hand: holds('wait') }); assert.equal(rules.refuses(q, '1.0')[0].why, 'Nothing of theirs is out')
})
test('Loose Cannon: a loaded gun goes out at once as a ship of three spaces, goes off at whoever it lies at when she fires, stays there, and an order loads it again', () => {
  const s = alone({ hand: holds('loose'), bays: [inBay('gun'), null, null, null, { card: 'corvette', what: 'ship', hull: 2 }, null], guns: [null, null, 'gun', null, null, null] }); beside(s)
  assert.deepEqual(rules.legal(s).filter((k) => k.card === '1.0').map((k) => k.key), ['card:1.0:gun0'], 'an empty gun and a ship are no loaded gun'); const out = goes(s), [p] = rules.see(out).ships
  assert.deepEqual([out.orders, out.bays[0], p.move, p.hull, p.does], [s.orders, null, 3, 2, 'Waits for Fire']); const lies = press(out, to(out)), side = (t) => rules.see(t).him.armor.starboard.reached
  assert.equal(side(lies), 0, 'without Fire it does nothing'); assert.equal(side(press(lies, 'fire')), CARDS.gun.brings + CARDS.gun.alone, 'it lies alone out there'); assert.equal(side(goes(s, 'fire')), 0, 'and at nobody it has nothing to go off at')
  const then = press(lies, 'fire', 'end', 'his:'), id = `s${then.ships[0].id}`; assert.equal(then.ships[0].load, 0); assert.ok(!rules.legal(then).some((k) => k.key === 'fire')); assert.ok(rules.see(then).ships[0].on, 'it stays with him')
  const full = press(then, `load:${id}`); assert.equal(full.orders, then.orders - 1); assert.ok(rules.legal(full).some((k) => k.key === 'fire')); assert.ok(!rules.legal(full).some((k) => k.key === `load:${id}`))
})
test('Loose Cannon: what goes out is the gun it was, and that card is what comes home or is lost', () => {
  const s = (card, deck) => beside2(alone({ hand: holds('loose'), bays: [inBay(card), null, null, null, null, null] }, deck)), beside2 = (t) => (beside(t), t), at = (t) => { const o = goes(t); return press(o, to(o)) }, side = (t) => rules.see(t).him.armor.starboard.reached
  assert.equal(side(press(at(s('long')), 'fire')), CARDS.long.brings); assert.equal(side(at(s('close'))), CARDS.close.brings, 'a Close Gun by itself'); assert.equal(press(at(s('close')), 'end').ships[0].load, 1, 'and it stays loaded')
  const deck = at(s('gun', { parts: ['gundeck'] })); assert.equal(side(deck), CARDS.gun.brings + CARDS.gun.alone, 'with a Gun Deck every one of them'); assert.equal(press(deck, 'end').ships[0].load, 1)
  const out = goes(s('long')), home = press(out, `send:s${out.ships[0].id}:b0`); assert.deepEqual([home.hand.map((c) => c.id), home.ships.length], [['long'], 0]); const shot = structuredClone(out); shot.ships[0].hull = 1; lie(shot, 'corvette', ...rel(shot, shot.ships[0].x, shot.ships[0].y).map((n, i) => n - (i ? 1 : 0)), true); const [his] = shot.him.ships
  Object.assign(his, { on: shot.ships[0].id }); const { state, events } = rules.step(shot, 'end'); assert.ok(events.some((e) => e.t === 'gone' && e.id === `s${out.ships[0].id}` && e.why === 'destroyed')); assert.deepEqual(rules.see(state).gone, ['long'])
})
test('Loose Cannon+: all the loaded guns of one side, and a loose gun is not counted among the ships that may be out', () => {
  const s = alone({ hand: holds('loose2'), bays: ['gun', 'long', 'gun', 'gun', null, null].map((c) => c && inBay(c)) }); beside(s); assert.deepEqual(rules.legal(s).filter((k) => k.card === '1.0').map((k) => k.key), ['card:1.0:guns0', 'card:1.0:guns3'])
  const t = goes(s); assert.deepEqual(t.ships.map((p) => p.gun), ['gun', 'long', 'gun']); assert.deepEqual(t.bays.map((c) => c?.card ?? null), [null, null, null, 'gun', null, null])
  for (let i = 0; i < 5; i++) lie(s, 'corvette', -8 - i, 0); const full = goes(s); assert.equal(full.ships.length, 8); assert.deepEqual([rules.see(s).out, rules.see(full).out, rules.see(t).out], [[5, 5], [5, 5], [0, 5]])
  assert.equal(rules.refuses(alone({ hand: holds('loose') }), '1.0')[0].why, 'No loaded gun there')
})
test('in a fight without a captain a loose gun goes off at the small foe it was sent to', () => {
  const s = still({ hand: ['loose'] }), [f] = s.foes; s.bays[0] = inBay('gun'); Object.assign(f, { x: cell(s, 2, -4)[0], y: cell(s, 2, -4)[1] }); const out = press(s, `card:${s.hand[0].uid}:gun0`), at = press(out, `send:s${out.ships[0].id}:f${f.id}`)
  assert.equal(rules.see(at).foes[0].reached, 0); assert.equal(rules.see(press(at, 'fire')).foes[0].reached, CARDS.gun.brings + CARDS.gun.alone)
})

const rich = (id = 'burglar') => { const s = alone(); beside(s, -5); s.him.lights = s.him.lightsMax = 40; s.him.bays = [null, null, null, inBay('gun'), null, { card: 'torpedo', what: 'torpedo', hull: 1 }]; return { s, p: lie(s, id, 3, -2) } }, hisBays = (s) => s.him.bays.map((c) => c?.card ?? null)
test('Burglar: it is sent to a bay of his that holds something, takes that card and is home with it, and both lie in her hand; he has it no more in this fight', () => {
  const { s, p } = rich(), to = (t) => rules.legal(t).filter((k) => k.key.startsWith(`send:${p}:him`)).map((k) => k.key.split(':')[3]), why = (t) => rules.refuses(t, p).map((r) => r.why); assert.deepEqual(to(s), ['3', '5'], 'not the empty one, and no bow'); assert.ok(why(s).includes('Nothing lies there'))
  assert.deepEqual(rules.see(s).ships[0].loot, { him: [[3, 'gun'], [5, 'torpedo']], foes: [] }); const asleep = structuredClone(s); asleep.him.shut[3] = 2; assert.deepEqual(to(asleep), ['5']); assert.ok(why(asleep).includes('That bay sleeps'))
  const sent = press(s, `send:${p}:him:3`), [q] = rules.see(sent).ships; assert.deepEqual([q.does, q.ends, q.canTwice, sent.orders], ['Steals the Gun from his starboard bow bay and comes home', 'home', false, s.orders]); const t = press(sent, 'end')
  assert.deepEqual(t.hand.map((c) => c.id).filter((id) => ['burglar', 'gun'].includes(id)).slice(0, 2).sort(), ['burglar', 'gun']); assert.deepEqual([hisBays(t)[3], t.him.gone, t.ships.length], [null, ['gun'], 0])
  const mine = t.hand.find((c) => c.id === 'gun' && /h/.test(c.uid)), then = press(t, 'his:'), laid = press(then, `card:${mine.uid}:${rules.legal(then).find((k) => k.card === mine.uid).key.split(':')[2]}`); assert.equal(laid.orders, then.orders - CARDS.gun.cost, 'it is played as any card of hers')
  const part = structuredClone(sent); part.him.bays[3].part = 1; assert.deepEqual(press(part, 'end').him.gone, [], 'what a part of his gave him is in no deck')
})
test('Burglar: what it steals does nothing any more that turn, and a Close Gun of his beside that bay hits it first', () => {
  const { s, p } = rich(), keys = [`send:${p}:him:5`, 'end'], runs = (t, ...k) => rules.step(press(t, ...k), 'end').events.some((e) => e.t === 'new' && e.his); assert.ok(runs(s)); assert.ok(!runs(s, keys[0]), 'the torpedo does not leave')
  s.ships[0].hull = 1; s.him.bays[4] = inBay('close'); const sent = press(s, keys[0]); assert.equal(rules.see(sent).ships[0].ends, 'lost'); const t = press(sent, 'end'); assert.deepEqual([t.him.gone, t.gone, t.hand.some((c) => c.id === 'torpedo')], [[], ['burglar'], false])
})
test('Burglar+: what it took costs no order, and stays in the hand until it is laid', () => {
  const { s, p } = rich('burglar2'), t = press(s, `send:${p}:him:3`, 'end', 'his:'), mine = (q) => rules.see(q).hand.find((c) => c.id === 'gun' && c.cost === 0); assert.ok(mine(t)); assert.equal(rules.see(t).hand.find((c) => c.id === 'burglar2').cost, CARDS.burglar2.cost)
  const later = press(t, 'end', 'his:', 'end', 'his:'), c = mine(later); assert.ok(c); const laid = press(later, `card:${c.uid}:${rules.legal(later).find((k) => k.card === c.uid).key.split(':')[2]}`); assert.equal(laid.orders, later.orders); assert.ok(!mine(press(laid, 'end', 'his:')))
})
test('in a fight without a captain a Burglar steals the next shot of a small foe that aims, and nothing from one that does not', () => {
  const s = still({ at: [14, 6] }), [f] = s.foes, hit = (t) => rules.step(t, 'end').events.filter((e) => e.t === 'hit' && e.to === 'me').length, p = lie(s, 'burglar', 0, -2), key = `send:${p}:f${f.id}`; f.aims = 0
  assert.ok(!rules.legal(s).some((k) => k.key === key)); assert.ok(rules.refuses(s, p).some((r) => r.why === 'It aims at nobody this turn')); f.aims = 1; assert.ok(hit(s) > 0)
  const sent = press(s, key); assert.equal(rules.see(sent).ships[0].does, 'Steals the Gun of the Gunship and comes home'); assert.equal(hit(sent), 0); assert.ok(press(sent, 'end').hand.some((c) => c.id === 'gun'))
})

test('Hit and Run: her ships strike at once, then each can go its whole way from where it is, and End turn finds nothing more for them to do', () => {
  const s = alone({ hand: holds('hitrun', 'hitrun') }); beside(s, -5); s.him.lights = s.him.lightsMax = 40; const p = lie(s, 'corvette', 1, -2), hit = (events) => events.filter((e) => e.t === 'hit' && e.to === 'him' && e.by === p).length
  assert.equal(rules.refuses(alone({ hand: holds('hitrun') }), '1.0')[0].why, 'No ship has anything to do')
  const at = press(s, `send:${p}:him:4`), { state, events } = rules.step(at, 'card:1.0:me'), q = rules.see(state).ships[0]
  assert.equal(hit(events), 1); assert.equal(hit(rules.step(state, 'end').events), 0); assert.deepEqual([q.does, q.idle, state.orders], ['Has done its work, and can go once more', false, s.orders - CARDS.hitrun.cost])
  assert.equal(rules.refuses(state, '1.1')[0].why, 'No ship has anything to do'); assert.equal(Math.max(...q.cells.map(([x, y]) => Math.abs(x - q.cell[0]) + Math.abs(y - q.cell[1]))), CARDS.corvette.go)
  const next = press(state, 'end', 'his:'); assert.ok(hit(rules.step(next, 'end').events), 'it goes on with him in the next turn')
})
test('Hit and Run: only hers work; a ship that had nobody to strike still strikes when the turn ends; a Close Gun of his is faster all the same', () => {
  const s = alone({ hand: holds('hitrun') }); beside(s, -5); s.him.lights = s.him.lightsMax = 40; const a = lie(s, 'corvette', 1, -2), b = lie(s, 'corvette', 0, 2); let theirs; them(s, () => { theirs = lie(s, 'corvette', 0, 2) })
  const { events, state } = rules.step(press(s, `send:${a}:him:4`), 'card:1.0:me'); assert.ok(!events.some((e) => e.t === 'work' && e.id === theirs)); assert.deepEqual(state.ships.map((q) => !!q.done), [true, false]); assert.ok(b)
  const shot = structuredClone(s); shot.him.bays[4] = inBay('close'); shot.ships[0].hull = 1; const t = rules.step(press(shot, `send:${a}:him:4`), 'card:1.0:me'); assert.ok(t.events.some((e) => e.t === 'gone' && e.id === a)); assert.ok(!t.events.some((e) => e.t === 'hit' && e.to === 'him'))
})
test('Hit and Run: a captain it breaks is beaten there and then, and a fight whose last foe it breaks is won; Hit and Run+ gives an order for every foe', () => {
  const s = alone({ hand: holds('hitrun') }); beside(s, -5); s.him.lights = 1; s.him.took = {}; s.him.lightsMax = 40; const p = lie(s, 'bombers', 1, -2); assert.equal(rules.over(press(s, `send:${p}:him:4`, 'card:1.0:me')), 'won')
  const f = still({ hand: ['hitrun2'] }), q = lie(f, 'bombers', 0, -2); Object.assign(f.foes[0], { x: cell(f, 2, -4)[0], y: cell(f, 2, -4)[1], hull: 1 }); const at = press(f, `send:${q}:f${f.foes[0].id}`), t = press(at, `card:${f.hand[0].uid}:me`); assert.equal(rules.over(t), 'won'); assert.equal(t.orders, f.orders - CARDS.hitrun2.cost + 1)
})
test('Hit and Run: what it took of a side of his or of a small foe is gone until the turn ends, the rest is seen, and the next blow in the same turn begins there', () => {
  const s = alone({ hand: holds('hitrun') }); beside(s, -5); s.him.lights = s.him.lightsMax = 40; const p = lie(s, 'corvette', 1, -2), next = lie(s, 'corvette', 3, -2), at = press(s, `send:${p}:him:4`), had = rules.see(at).him.armor.starboard.armor
  const t = press(at, 'card:1.0:me'); assert.ok(had > 0); assert.equal(rules.see(t).him.open.starboard, Math.max(0, had - CARDS.corvette.hits)); assert.deepEqual(rules.see(at).him.open, {}); assert.deepEqual(rules.see(press(t, 'end')).him.open, {})
  const more = (q) => rules.step(q, 'end').events.filter((e) => e.t === 'hit' && e.by === next && e.to === 'him').reduce((n, e) => n + e.dmg, 0); assert.equal(more(press(t, `send:${next}:him:4`)), CARDS.corvette.hits)
  const f = still({ hand: ['hitrun'] }), q = lie(f, 'corvette', 0, -2), foe = f.foes[0]; Object.assign(foe, { x: cell(f, 1, -3)[0], y: cell(f, 1, -3)[1] }); const v = rules.see(press(press(f, `send:${q}:f${foe.id}`), `card:${f.hand[0].uid}:me`)).foes[0]; assert.deepEqual([v.hull, v.open], [v.size - CARDS.corvette.hits, v.size - CARDS.corvette.hits])
})
test('Hit and Run: Bombers strike, come aboard and go out loaded in the same turn; with Again a ship works now and once more at End turn', () => {
  const s = alone({ hand: holds('hitrun', 'again') }); beside(s, -5); s.him.lights = s.him.lightsMax = 40; const p = lie(s, 'bombers', 1, -2), works = (r) => r.events.filter((e) => e.t === 'work' && e.id === p).length
  const t = press(s, `send:${p}:him:4`, 'card:1.0:me'); assert.equal(t.ships[0].load, 0); assert.ok(rules.legal(t).some((k) => k.key.startsWith(`send:${p}:b`)))
  const c = lie(s, 'corvette', 2, -2), n = (r) => r.events.filter((e) => e.t === 'work' && e.id === c).length, both = press(s, `send:${c}:him:4`, 'card:1.1:me'), now = rules.step(both, 'card:1.0:me'); assert.equal(n(now), 1); assert.equal(n(rules.step(now.state, 'end')), 1); assert.ok(works)
})

/** The first turn of a match in which he has sealed that swing, or none, and she holds both of the card. */
const calledOn = (by) => ({ ...rules.step(rules.start(3, MATCHES[0]), `his:${by ? `wheel:${by}` : ''}`).state, hand: [{ uid: 'c', id: 'call' }, { uid: 'd', id: 'call2' }] })
test('Called It: where the next swing of his is to the side she named he has no orders in that turn, and the better card gives her as many again', () => {
  for (const by of [-1, 1]) {
    const s = calledOn(by), right = press(s, `card:c:call${by}`, 'end'), wrong = press(s, `card:c:call${-by}`, 'end'), more = press(s, `card:d:call${by}`, 'end')
    assert.deepEqual([right, wrong, more].map((q) => [q.him.orders, q.orders]), [[0, s.crew], [s.him.crew, s.crew], [0, 2 * s.crew]]); assert.deepEqual([right, wrong].map((q) => rules.see(q).him.called), [{ by, right: true }, { by: -by, right: false }])
    const then = press(right, 'his'); assert.equal(then.him.orders, 0); assert.deepEqual(then.him.bays, right.him.bays, 'he lays nothing'); const next = press(then, 'end'); assert.equal(next.him.orders, next.him.crew); assert.equal(rules.see(next).him.called, undefined)
  }
})
test('Called It stands until he swings, however long that is, through a Grapple, and when he does it with his Bow Thrusters', () => {
  let s = press(calledOn(0), 'card:c:call1', 'end'); assert.deepEqual([s.him.orders, rules.see(s).him.called.by, rules.see(s).him.called.right], [s.him.crew, 1, undefined]); s = press(s, 'his:', 'end'); s = press(s, 'his:wheel:1'); assert.equal(rules.see(s).him.called.right, undefined); assert.equal(press(s, 'end').him.orders, 0)
  s = press(calledOn(1), 'card:c:call1'); s.him.grip = 3; s = press(s, 'end'); assert.deepEqual([s.him.orders, s.call.right], [s.him.crew, undefined]); for (let i = 0; i < 4 && s.call.right === undefined; i++) s = press(s, 'his:', 'end'); assert.deepEqual([s.call.right, s.him.orders], [true, 0])
  s = calledOn(0); s.him.parts = ['bowTugs']; s = press(s, 'card:d:call1', 'end'); const [port, starboard] = [-1, 1].map((by) => press(s, `his:tugs:${by}`)); assert.deepEqual([port, starboard].map((q) => [q.call.right, q.him.orders, q.orders]), [[false, s.him.crew, s.crew], [true, 0, 2 * s.crew]])
})
test('Called It: until the turn ends nothing on the page says whether it is right', () => {
  const [port, starboard] = [-1, 1].map((by) => calledOn(by)); for (const key of ['card:c:call-1', 'card:d:call1']) { const [a, b] = [port, starboard].map((s) => press(s, key)); assert.deepEqual(rules.see(a), rules.see(b)); assert.deepEqual(rules.losses(a), rules.losses(b)); assert.deepEqual(rules.see(a).him.called, rules.see(press(calledOn(0), key)).him.called); assert.deepEqual(rules.veiled(a), rules.veiled(b)) }
})
test('Called It goes to either side of his bow, whatever he has ordered; another one takes the place of the first, and it says why where it cannot', () => {
  const s = calledOn(1), whys = (q, uid = 'c') => [...new Set(rules.refuses(q, uid).map((r) => r.why))], at = (q, uid) => rules.legal(q).filter((k) => k.key.startsWith(`card:${uid}:`)), places = at(s, 'c'); assert.deepEqual(places.map((k) => k.key), ['card:c:call-1', 'card:c:call1'])
  const [a, b] = places.map((k) => new Set(k.to.cells.map(String))); assert.ok(a.size && a.size === b.size); assert.ok(![...a].some((c) => b.has(c)), 'no space is of both')
  const better = press(s, 'card:d:call1'), plainly = press(s, 'card:c:call1'); assert.deepEqual([at(better, 'c'), at(plainly, 'd')].map((l) => l.map((k) => k.key.slice(7))), [['call-1'], ['call-1', 'call1']]); assert.ok(whys(better).includes('Called already')); assert.equal(rules.see(press(better, 'card:c:call-1')).him.called.by, -1)
  const spent = structuredClone(s); spent.him.orders = 0; spent.him.helm = null; assert.equal(at(spent, 'c').length, 2); const f = still({ hand: ['call'] }); assert.deepEqual(whys(f, f.hand[0].uid), ['Only a captain seals a swing'])
  const falls = { ...rules.step(rules.start(3, 'match.fall'), 'his:').state, hand: [{ uid: 'c', id: 'call' }] }; assert.deepEqual(at(falls, 'c'), []); assert.ok(whys(falls).includes('He never swings'))
})

test('a card says the numbers it plays by', () => {
  const COUNT = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, eight: 8 }
  for (const [id, K] of Object.entries(CARDS)) { const { text } = WORDS.cards[id], says = (re) => { const m = text.match(re)?.[1]; return m === undefined ? undefined : COUNT[m] ?? Number(m) }
    if (K.go && K.ship) assert.equal(says(/Goe?s? (\d+)/), K.go, id); if (K.fuel) assert.equal(says(/Fuel (\d)/), K.fuel, id); if (K.ship && !K.fly) assert.equal(says(/Hull (\d)/), K.hull, id)
    if (K.run && !K.of) assert.equal(says(/run (\w+) spaces|Runs (\w+) spaces/) ?? COUNT[text.match(/Runs (\w+)/)[1]], K.run, id); if (K.brings) assert.match(text, new RegExp(`${K.brings} to the first (foe|thing)`), id) }
})

const MATCHES = Object.keys(rules.CAPTAIN_OF)
/** Who holds the end of an act is drawn along when she is too far away: the one time a great ship lies where nothing said it would. */
const kept = (s) => s.captain.stays && Math.max(Math.abs(s.x - s.him.x), Math.abs(s.y - s.him.y)) >= RULES.kept
for (const third of [1, 2, 3]) test(`a match: what the page says End turn will do is what it does, to both great ships and to every ship of both, whatever is sealed (${third} of 3)`, () => { // it takes a minute: its thirds run side by side
  let turns = 0, rams = 0, crushed = 0, told = 0, swept = 0, taken = 0
  plays(2 * MATCHES.length + 16, (s, v) => {
    const cells = [...v.me.cells, ...v.him.cells, ...v.foes.flatMap((f) => f.cells), ...v.ships.map((p) => p.cell)].map(String); assert.equal(new Set(cells).size, cells.length, `turn ${v.turn}: somebody lies on somebody: ${JSON.stringify(v.ships.map((p) => [p.id, p.kind, p.cell]))}`)
  }, (s, v, next, events) => {
    turns++; const w = rules.see(next), at = (list, id) => list.find((q) => q.id === id), gone = (id) => events.find((e) => e.t === 'gone' && e.id === id)?.why ?? null, lost = (id) => events.reduce((n, e) => n + (e.t === 'hit' && e.to === id || e.t === 'breaks' && e.id === id ? e.dmg : 0) + (e.t === 'ram' ? (e.to === id || (e.by === 'both' && id === 'me') ? e.dmg : e.cost) : 0), 0)
    if (next.over !== 'lost') for (const p of v.ships) { assert.deepEqual(at(w.ships, p.id)?.cell ?? null, p.next, `${p.kind}: next`); assert.equal(gone(p.id) === 'destroyed' ? 'lost' : gone(p.id), p.ends, `${p.kind}: ends`); if (p.ends === 'crushed') crushed++ }
    for (const id of ['me', 'him']) { assert.equal(Math.max(events.some((e) => e.t === 'holds' && e.id === id) ? 1 : 0 /* both fell, and she stands with her last one */, v[id].hull - lost(id)), w[id].hull, `${id}: hull`); if (next.over !== 'lost') for (const [side, a] of Object.entries(v[id].armor)) assert.equal(events.reduce((n, e) => n + (e.t === 'hit' && e.to === id && e.side === side ? e.n : 0), 0), a.reached, `${id}: ${side}`)
      // 23 December: the badge said −1 of a shot that a card in the bay took, and he stood there whole
      for (const [side, a] of next.over === 'lost' ? [] : Object.entries(v[id].armor)) { const hits = events.filter((e) => e.t === 'hit' && e.to === id && e.side === side && e.n > e.armor); assert.equal(hits.reduce((n, e) => n + e.dmg, 0), a.hull, `${id}: ${side}, hull`); assert.deepEqual([...new Set(hits.flatMap((e) => e.card ?? []))], a.takes, `${id}: ${side}, taken by`); if (a.through > a.hull) taken++ }
    }
    for (const id of ['me', 'him']) if (next.over !== 'lost') assert.deepEqual(w[id].cells, v[id].then.cells, `${id}: then`)
    if (v.ram) rams++; const stops = s.slide && events.some((e) => e.t === 'held' && e.id === 'me') /* a Sidestep that he stops ends short of its way, as a ram does: `then` holds it to the cell */; if (!v.ram && !stops && !next.over && !kept(next)) for (const id of v.him.end?.id === 'fall' ? [] /* in Free Fall she comes to lie a space beside her way: arrows show it, and `then` above holds it to the cell */ : ['me', 'him']) { const lies = new Set(v[id].shadow.map(String)); assert.ok(w[id].cells.every((c) => lies.has(String(c))), `${id}: lies in the way that was told, turn ${v.turn} with ${s.captain.name}, ${s.captain.id}`) }
    if (!v.ram && !next.over) { // where he can lie the turn after: in his cone, or there with an order he gives in the open. 
      const now = rules.step(next, `his:${hisKeys(next, dice(turns)).join(';')}`).state, last = rules.step(now, 'end'), t = last.state, lies = (cells) => cells.map(String).sort().join()
      if (!rules.see(now).ram && !t.over && !kept(t) && !last.events.some((e) => e.id === 'him' && (e.t === 'held' || (e.t === 'shove' && e.by[0] === 's')))) { told++; if (last.events.some((e) => e.id === 'me' && e.t === 'shove' && e.by[0] === 's')) return /* a Pusher moved her */; const way = rules.see(now), there = rules.see(t); for (const id of v.him.end?.id === 'fall' ? ['him'] /* she goes ahead there and is thrown back over the same spaces */ : ['me', 'him']) { const q = v[id].cone.filter((c) => lies(c.cells) === lies(there[id].cells)); if (q.length) { swept++; assert.ok(q.some((c) => lies(c.sweeps) === lies(way[id].shadow)), `turn ${v.turn}, ${id}: the pane is what it passes over`) } } assert.ok([...v.him.cone, ...v.him.also].some((q) => lies(q.cells) === lies(rules.see(t).him.cells)), `turn ${v.turn} with ${s.captain.name}: he lies where he could`) }
    }
  }, [...MATCHES, ...Array(8).fill('match.crossing')], [third, 3]) // that one begins close: the captains begin far off, and played at random hardly anybody was ever crushed
  assert.ok(turns > 50 && crushed > 1 && told > 33 && swept > 66 && taken > 1, `${taken} taken by cards, ${swept} swept, ${turns} turns, ${rams} rams, ${crushed} crushed, ${told} cones`)
})

test('no hint of a captain holds a number that belongs to a part or a card: hull, spaces, armor, plates or orders', () => { // 23 December: "two plates" and "at most 3 hull" stood there after both had changed
  for (const c of [...CAPTAINS.flat(), ...AGAIN, ...HARDER]) for (const said of [c.does, c.asks]) assert.doesNotMatch(said.replace('falls one space toward him', '') /* his own rule, ends/fall.mjs, and no part's */, /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+(more\s+)?(hull|spaces?|armor|plates?|orders?)\b/i, c.id)
})
test('a match knows which captain sits there, also when he has the ship of another', () => { // 24 December: the box of Ice Wall and of the one with the ship she lost last said what The Other One asks of her
  for (const c of [...CAPTAINS.flat(), ...AGAIN, ...HARDER]) { const { who, form } = rules.see(rules.start(1, `match.${c.id}`, 'hard', { deck: ['gun'] })).him; assert.equal(`${who}${form > 1 ? form : ''}`, c.id) }
  const ids = rules.ROAD.lineups.map((l) => l.id); assert.equal(new Set(ids).size, ids.length)
})
test('whoever is held stays where it is, and nobody who goes along with her is carried onto it', () => { // 23 December: a Pusher ended on a Corvette that a Grapple held
  const s = rules.now(rules.start(1, 'match.fullside', 'hard', { deck: ['gun'] })), at = (k) => cell(s, k, 5), ship = (kind, k, held) => { const [x, y] = at(k); return { id: s.next++, kind, card: kind, x, y, face: s.face, hull: 2, of: 2, go: 2, fuel: null, load: 0, guard: 0, sent: 0, on: null, keep: [k, 5], bay: null, prey: null, boarded: 0, age: 1, struck: 0, held } }
  Object.assign(s, { waits: 0, hand: [], rubble: [], ships: [ship('tug', 0, 0), ship('corvette', 2, 2)] }); Object.assign(s.him, { hand: [], ships: [], fire: 0 }); [s.him.x, s.him.y] = cell(s, 0, -10)
  const held = at(2), t = rules.step(s, 'end').state, [tug, corvette] = t.ships; assert.deepEqual([corvette.x, corvette.y], held); assert.notDeepEqual([tug.x, tug.y], held)
})

test('a turn of a match in the order in which it is seen: nothing is left out or seen twice, and what befell one and the same is seen as it happened', () => { // the lead, 23 December: "the order on the screen may differ from the order in the rules only where the result is the same"
  let other = 0, together = 0; const great = (id) => ['me', 'him'].includes(id), about = (a) => [a.id, a.piece?.id, a.on, ...a.with.map((w) => w.id), ...a.does.map((d) => d.to ?? d.id), ...(a.same ? about(a.same) : [])].filter((id) => id != null)
  for (const [n, id] of MATCHES.entries()) for (let i = 0, s = rules.start(n + 1, id, 'hard', { deck: ['fighters', 'bombers', 'drones', 'frigate', 'tug', 'torpedo', 'gun', 'corvette', 'fighters', 'mine'] }); i < 10 && !rules.over(s); i++) {
    if (rules.see(s).waits) s = rules.step(s, `his:${dull(rules.veiled(rules.turned(s))).filter((k) => k !== 'end').join(';')}`).state; for (const k of dull(rules.veiled(s))) { if (k === 'end') break; s = rules.step(s, k).state }
    const v = rules.see(s), { state, events } = rules.step(s, 'end'); s = state
    const list = acts(events, bodies(v)), seen = rows(list, great), nth = new Map(list.map((a, i) => [a, i])), small = [...new Set(list.flatMap(about))].filter((id) => !great(id)); if (seen.some((a, i) => a !== list[i])) other++
    assert.deepEqual(seen.map((a) => nth.get(a)).sort((a, b) => a - b), list.map((_, i) => i))
    for (const id of small) { const his = seen.filter((a) => about(a).includes(id)).map((a) => nth.get(a)); assert.deepEqual(his, his.toSorted((a, b) => a - b), `turn ${v.turn}: ${id}`) }
    for (const id of ['me', 'him']) { const hits = (order) => order.flatMap((a) => a.does.filter((d) => d.t === 'hit' && d.to === id)); assert.deepEqual(hits(seen), hits(list), `turn ${v.turn}: the hits on ${id}`) }
    for (let i = 0; i < seen.length;) { const side = ways(seen, i, great); if (!side) { i++; continue } together++
      assert.deepEqual(side.all.flat().map((a) => nth.get(a)).sort((a, b) => a - b), seen.slice(i, i + side.n).map((a) => nth.get(a)).sort((a, b) => a - b))
      for (const id of small) assert.ok(side.all.filter((way) => way.some((a) => about(a).includes(id))).length < 2, `turn ${v.turn}: ${id} goes two ways at once`); i += side.n }
  }
  assert.ok(other > 20 && together > 40, `${other} turns in another order, ${together} times side by side`)
})

test('a match that ends with one of the two at the rim of the window can still be looked at', () => { // 23 December: The Salvo made off at four spaces a turn as it ended, and the page stopped
  const s = rules.now(rules.start(1, 'match.salvo', 'hard', { deck: ['gun'] })); Object.assign(s, { waits: 0, x: 8, y: 6, face: 3 }); Object.assign(s.him, { x: 40, y: 36, face: 0, speed: 4, helm: null })
  for (const over of ['won', 'lost', 'away']) assert.deepEqual(rules.see({ ...s, over }).him.shadow, [], over)
})

test('a Decoy draws the guns of a captain, all that bear on its side, and none when it lies behind her', () => { // 23 December: in a match nobody aimed at it
  const lost = (off) => {
    const s = rules.now(rules.start(1, 'match.fullside', 'hard', { deck: ['gun'] })), h = s.him, [x, y] = cell(s, 0, off), gun = () => ({ card: 'gun', what: 'gun', hull: 1 })
    h.face = s.face; [h.x, h.y] = cell(s, 0, 6); Object.assign(h, { fire: 1, hand: [], bays: [gun(), gun(), gun(), null, null, null] }); Object.assign(s, { waits: 0, hand: [], rubble: [], ships: [{ id: s.next++, kind: 'decoy', card: 'decoy', x, y, face: s.face, hull: 1, of: 1, go: 2, fuel: null, load: 0, guard: 0, sent: 0, on: null, keep: [0, off], bay: null, prey: null, boarded: 0, age: 1, struck: 0 }] })
    const t = rules.step(s, 'end').state; return [s.lights - t.lights, t.ships.length]
  }
  assert.deepEqual(lost(2), [0, 0]); assert.deepEqual(lost(-2), [10, 1])
})

test('Scramble brings the same flights whatever order the deck lies in', () => {
  const s = rules.start(1, 'match.twice', 'hard'), t = { ...rules.turned(s), hand: [{ uid: 'x', id: 'scramble' }] }, brings = (deck) => rules.step({ ...t, deck }, 'card:x:me').state.hand.map((c) => c.id)
  assert.equal(brings(t.deck).length, 2); assert.deepEqual(brings(t.deck), brings(t.deck.slice().reverse())); assert.deepEqual(brings(t.deck), brings(t.deck.slice().sort()))
})

test('his sealed swing is nowhere in what anybody can see or know, and his chair is the same game', () => {
  const s = rules.start(3, MATCHES[0]), one = (by) => rules.step(s, `his:${by ? `wheel:${by}` : ''}`), port = one(-1), starboard = one(1), a = rules.see(port.state)
  assert.deepEqual(a, rules.see(starboard.state)); assert.deepEqual(port.events, starboard.events); assert.deepEqual(rules.losses(port.state), rules.losses(starboard.state)); assert.deepEqual(rules.veiled(port.state), rules.veiled(starboard.state)); assert.equal(a.him.cone.length, 3); assert.equal(rules.see(one(0).state).him.cone.length, 3); assert.ok(!JSON.stringify(a).includes('"hand":[{"uid":"1.0"') || a.him.hand === undefined)
  assert.deepEqual(rules.turned(rules.turned(port.state)), port.state); assert.deepEqual(rules.turned(rules.step(rules.turned(port.state), 'end').state), rules.step(port.state, 'end').state); assert.deepEqual(rules.veiled(rules.turned(s)).him.hand, [])
})

test('what is told of his orders is what he orders, and not what he thought of', () => { // 23 December: thousands of events, his sealed swing among them
  const s = rules.start(3, 'match.headlong'), keys = rules.minds.captain(rules.veiled(rules.turned(s)), s.captain.temper).filter((k) => k !== 'end')
  assert.deepEqual(rules.step(s, 'his').events, rules.step(s, `his:${keys.join(';')}`).events)
})

test('where a torpedo in a bay is told to meet him is where it meets him, for each way he may have sealed, and when he sails into it as well', () => { // 23 December: one that lay before a bow was told to pass
  const deck = ['torpedo', 'torpedo', 'torpedo', 'torpedo', 'slow', 'slow', 'slow'], next = (s) => rules.step(s.waits ? press(s, 'his:') : s, 'end'); let met = 0
  for (const id of ['headlong', 'spearhead', 'closing']) for (const seed of [1, 4]) for (const by of [-1, 1]) for (let s = rules.start(seed, `match.${id}`, 'hard', { deck }), t = 0; t < 9 && !rules.over(s); t++) {
    let u = press(s, rules.legal(rules.turned(s)).some((k) => k.key === `wheel:${by}`) ? `his:wheel:${by}` : 'his:')
    for (let n = 0; n < 3; n++) { const keys = rules.legal(u).filter((k) => k.kind === 'card'); if (keys.length) u = press(u, keys[(seed * 3 + t + n) % keys.length].key) }
    const says = rules.see(u).me.bays.filter((b) => b.windows), way = u.him.helm?.in === 2 ? by : 0, first = rules.step(u, 'end'), hits = new Map(); let q = first, ends = Infinity
    for (let i = 1; i <= 4 /* the turn it leaves, and three of its way */; i++) { for (const e of q.events) if (e.t === 'hit' && e.to === 'him' && !hits.has(e.by)) hits.set(e.by, i); if (rules.over(q.state)) { ends = i; break } if (i < 4) q = next(q.state) }
    for (const { bay, windows } of says) { const w = windows.find((k) => k.by === way), torp = first.events.find((e) => e.t === 'new' && e.bay === bay)?.piece.id; if (!w || w.in > ends /* another blow ends the match before it is there */) continue; assert.equal(w.in, hits.get(torp) ?? null, `${id} ${seed}, turn ${u.turn}, bay ${bay}, he swings ${way}`); if (w.in) met++ }
    s = first.state
  }
  assert.ok(met > 5, `${met}`)
})

test('one ship that is out can be told to work twice: both blows are told together, the next turn it rests, and coming home or Again gives the order back', () => {
  let s = rules.now(rules.start(2, 'match.headlong', 'hard', { deck: ['corvette', 'again', 'again', 'again', 'again', 'again', 'again'] })); const [x, y] = cell(s.him, 0, 2)
  s.rubble = []; s.ships = ['corvette', 'fighters'].map((id, i) => ({ id: s.next++, kind: id, card: id, x: x + (s.him.face % 2 ? 0 : i), y: y + (s.him.face % 2 ? i : 0), face: 0, hull: CARDS[id].hull, of: CARDS[id].hull, go: CARDS[id].go, fuel: CARDS[id].fuel ?? null, load: 0, guard: 0, sent: 0, on: 'him', keep: [0, 2], bay: null, prey: null, boarded: 0, age: 1, struck: 0 }))
  const [c, f] = s.ships.map((p) => `s${p.id}`), at = (q, id) => rules.see(q).ships.find((p) => p.id === id), brings = (q, id) => at(q, id).work.reduce((n, w) => n + w.n, 0)
  assert.deepEqual([at(s, c).canTwice, brings(s, c)], [true, 2]); const on = press(s, `twice:${c}`); assert.deepEqual([at(on, c).twice, at(on, c).canTwice, brings(on, c), brings(on, f), s.orders - on.orders], [true, false, 4, 1, RULES.twice])
  const then = rules.now(press(on, 'end')), later = rules.now(press(then, 'end')); assert.deepEqual([at(then, c).rests, at(then, c).canTwice, brings(then, c), at(then, f).rests, at(later, c).rests], [true, false, 0, false, false])
  const again = (q) => press(q, `card:${q.hand.find((k) => k.id === 'again').uid}:me`); assert.equal(again(on).orders, again(s).orders); assert.deepEqual([brings(again(on), c), at(again(then), c).rests], [4, false])
  const flew = press(s, `twice:${f}`); assert.equal(press(flew, 'end').ships.find((p) => p.card === 'fighters').fuel, CARDS.fighters.fuel - 1)
  const home = rules.legal(flew).find((k) => k.key.startsWith(`send:${f}:b`)); if (home) assert.equal(press(flew, home.key).orders, s.orders)
})

// Sent to another foe while it rested, a ship went back to the old one by itself in the turn after. (Found 2026-12-24; the lead: "The game may never overrule an order.")
for (const his of [false, true]) test(`a ship of ${his ? 'his' : 'hers'} that rests stays where it is sent, and without an order it goes on with the one it worked on before`, () => {
  const s = rules.start(2, 'match.headlong', 'hard', { deck: ['gun'] }); Object.assign(s, { rubble: [], foes: [], ships: [], torps: [], hand: [] }); [s.him.x, s.him.y] = cell(s, 0, 9); Object.assign(s.him, { ships: [], hand: [], face: s.face })
  /** A Corvette beside the great ship of the other side, and one of the other side three spaces from it. */
  const mine = (q) => (his ? q.him : q), other = (q) => (his ? q : q.him), put = (great, at, on) => { shipIn(s, 'corvette', at); const p = Object.assign(s.ships.pop(), { hull: 9, of: 9, on }); p.keep = rel(on === 'him' ? other(s) : great, p.x, p.y); return p }
  const c = put(mine(s), cell(other(s), 0, his ? 2 : -2), 'him'), prey = put(other(s), cell(other(s), 2, his ? 4 : -4), null); mine(s).ships = [c]; other(s).ships = [prey]
  const id = `s${c.id}`, turn = (q, ...keys) => (his ? press(q, `his:${keys.join(';')}`, 'end') : press(q, 'his:', ...keys, 'end')), it = (q) => mine(q).ships.find((p) => p.id === c.id), beside = (q) => rel(mine(q), it(q).x, it(q).y)
  const rests = turn(s, `twice:${id}`); assert.equal(it(rests).rests, 1); assert.equal(it(turn(turn(rests))).on, 'him')
  const sent = turn(rests, `send:${id}:s${prey.id}`); assert.equal(it(sent).on, prey.id); assert.equal(it(turn(sent)).on, prey.id, 'it is with whom it was sent to')
  const { key } = rules.legal(his ? rules.turned(rests) : press(rests, 'his:')).find((k) => k.ship === id && /:c/.test(k.key) && !k.to.with), lone = turn(rests, key); assert.equal(it(lone).on, null); assert.deepEqual([beside(turn(lone)), it(turn(lone)).on], [beside(lone), null], 'it keeps the place it was sent to')
  if (his) return
  for (const [order, on] of [[`send:${id}:s${prey.id}`, `s${prey.id}`], [key, null]]) { // what the page tells of the turn after this one, before End turn is pressed
    const now = press(rests, 'his:', order), told = future(rules, now).turns[1].after.ships.find((p) => p.id === id), is = rules.see(press(now, 'end', 'his:', 'end')).ships.find((p) => p.id === id); assert.deepEqual([told.on, told.cell], [on, is.cell])
  }
})
test('in a short fight too, a ship that rests stays with the foe it is sent to', () => {
  const s = board([['gunboat', 14, 3, 1, { held: 9 }], ['gunboat', 14, 9, 1, { held: 9 }]], { at: [6, 8], ships: [['corvette', 12, 6]] }), [f, g] = s.foes.map((q) => `f${q.id}`), id = `s${s.ships[0].id}`
  const rests = press(s, `send:${id}:${f}`, `twice:${id}`, 'end'), with1 = (q) => `f${q.ships[0].on}`; assert.deepEqual([rests.ships[0].rests, with1(press(rests, 'end')), with1(press(rests, `send:${id}:${g}`, 'end'))], [1, f, g]) // the next turn has begun, and whoever goes on by itself has gone
})

test('what fails leaves something behind: a torpedo breaks the block it runs into, a flight without fuel lies there as rubble, a Pod holds the bay shut from its first turn', () => { // the lead, 23 December
  const begin = () => { const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); s.rubble = []; s.torps = []; s.him.bays.fill(null); s.him.ships = []; return s }, lies = (s) => rules.see(s).rubble.length, quiet = (s) => press(s, 'end')
  const put = (s, id, [x, y], more) => { const p = { id: s.next++, kind: id, card: id, x, y, face: 0, hull: 1, of: 1, go: CARDS[id].go, fuel: CARDS[id].fuel ?? null, load: 0, guard: 0, sent: 0, on: null, keep: null, bay: null, prey: null, boarded: 0, age: 1, struck: 0, ...more }; s.ships.push(p); return p }
  const s = begin(), [a, b] = cell(s, 0, 4); for (const d of [5, 6]) { const [x, y] = cell(s, 0, d); s.rubble.push(y * W + x) }
  s.torps = [{ id: s.next++, kind: 'torpedo', card: 'torpedo', mine: 1, x: a, y: b, face: (s.face + 1) % 4, n: 4, run: 3, turns: 0, hull: 1 }]; assert.deepEqual([lies(s), lies(quiet(s))], [2, 1], 'one block, and not both')
  const t = begin(), f = put(t, 'fighters', cell(t, 0, 6), { fuel: 1, keep: [0, 6] }), end = quiet(t); assert.ok(!end.ships.length && lies(end) === 1); assert.equal(rules.see(t).ships.find((p) => p.id === `s${f.id}`).ends, 'fuel')
  const is = (s) => rules.see(s).wrecks.map((w) => [w.kind, w.mine, rules.see(s).rubble.some((c) => String(c) === String(w.at))]), moves = { ...end, drift: [1, 0] }, on = quiet(moves); assert.deepEqual(is(end), [['fighters', true, true]], 'one sees whose it was'); assert.deepEqual([is(on), rules.see(on).wrecks[0].at[0] - rules.see(end).wrecks[0].at[0]], [[['fighters', true, true]], 1], 'and it goes where its block goes'); breaks(on, () => true); assert.deepEqual(is(on), [])
  const u = begin(); put(u, 'boat', cell(u.him, 0, 2), { on: 'him', keep: [0, 2] }); assert.equal(rules.see(u).him.bays.filter((c) => c.shut === 'boarded').length, 1)
})

test('a mine under a great ship brings what its card says, past the armor of the bow that comes over it', () => { // 23 December: four of its five were stopped there
  const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })), [x, y] = cell(s.him, 4, 0); s.him.lights = s.him.lightsMax = 40 /* alone as he is, he would break at half */; s.rubble = []; s.torps = [{ id: s.next++, kind: 'mine', card: 'mine', mine: 1, x, y, face: 0, n: CARDS.mine.hits, run: 0, turns: 0, hull: 1 }]
  assert.equal(s.him.lights - press(s, 'his:', 'end').him.lights, CARDS.mine.hits)
  // 23 December: a mine that cost a ship with Bulkheads nothing more read 'undefined held'
  s.him.parts = ['bulkheads']; s.torps.push({ ...s.torps[0], id: s.next++, x: cell(s.him, 4, 1)[0], y: cell(s.him, 4, 1)[1] }); assert.deepEqual(rules.step(press(s, 'his:'), 'end').events.filter((e) => e.t === 'hit').map((e) => [e.dmg, e.n]), [[PARTS.bulkheads.most, CARDS.mine.hits], [0, CARDS.mine.hits]])
})

test('a mine lies as far out from its bay as she chooses, up to three spaces, and where that was told, also when she swings', () => { // the lead, 23 December 2026
  for (const swing of [false, true]) for (const b of [0, 1, 4, 5]) {
    const s = press(rules.start(2, 'match.headlong', 'hard', { deck: ['mine'] }), 'his:'); s.rubble = []; if (swing) s.helm = { by: 1, in: 1 }
    const uid = s.hand[0].uid, keys = rules.legal(s).filter((k) => k.key.startsWith(`card:${uid}:${b}:`)), places = keys.map((k) => String(k.to.cell)); assert.equal(new Set(places).size, 3); assert.throws(() => press(s, `card:${uid}:${b}:4`))
    for (const [i, k] of keys.entries()) { const laid = press(s, k.key); assert.equal(String(rules.see(laid).me.bays[b].lies), places[i]); assert.equal(String(rules.see(press(laid, 'end')).small.find((q) => q.kind === 'mine' && q.mine).at), places[i]) }
  }
})
test('whoever passes over a mine sets it off: a ship or a small foe that cannot go round it, and one that goes along beside its great ship; not a flight, and not who can go round', () => { // the lead, 23 December 2026: "over it, not only at the end of a turn"
  const mine = (s, x, y) => s.torps.push({ id: s.next++, kind: 'mine', card: 'mine', mine: 1, x, y, face: 0, n: CARDS.mine.hits, run: 0, turns: 0, hull: 1 }), left = (s) => s.torps.filter((q) => q.kind === 'mine').length
  const ship = (card, x, y) => ({ id: 902, kind: card, card, x, y, face: 0, hull: 9, of: 9, go: 3, fuel: null, load: 0, guard: 0, sent: 0, on: null, keep: null, bay: null, prey: null, boarded: 0, age: 1, struck: 0 })
  const lies = (card, still = 1) => { const s = rules.start(5, 'match.headlong'), h = s.him; Object.assign(s, { rubble: [], ships: [], torps: [], hand: [], deck: [] }); Object.assign(h, { helm: null, hand: [], deck: [], dash: 0, still, x: s.x + 14, y: s.y + 12, face: 2 }); const p = ship(card, h.x, h.y - 5); p.keep = rel(h, p.x, p.y); h.ships = [p]; return [s, p] }
  for (const [card, to, off] of [['corvette', [3, 0], 1], ['corvette', [2, 0], 1], ['corvette', [1, 0], 1], ['corvette', [1, 1], 0], ['fighters', [3, 0], 0]]) {
    const [s, p] = lies(card); s.him.still = 2; mine(s, p.x + 1, p.y); const t = press(s, `his:send:s902:c${p.x + to[0] + s.ox},${p.y + to[1] + s.oy}`, 'end'); assert.equal(left(t), 1 - off, `${card} to ${to}`); assert.equal(t.him.ships[0].hull, 9 - (off && CARDS.mine.hits))
  }
  { const [s, p] = lies('corvette', 0), [dx, dy] = D[s.him.face]; mine(s, p.x + dx, p.y + dy); const t = press(s, 'his:', 'end'); assert.equal(left(t), 0, 'he goes two, and it with him over the first of them') }
  { const s = board([['chaser', 9, 6, 0]]), [f] = s.foes; mine(s, f.x + 1, f.y); f.to = { x: f.x + 2, y: f.y, face: f.face, count: 0 }; const { state, events } = rules.step(s, 'end'); assert.equal(left(state), 0); assert.ok(events.some((e) => e.by === 'mine')) }
})

test('a bow loses one of its plates in every turn in which they stop something, his and hers, and the page says it before the turn ends', () => { // the owner, 2026-12-23: "successive damage to the front should strip armor."
  for (const who of ['him', 'me']) {
    const own = (s) => (who === 'me' ? s : s.him), bow = (s) => rules.see(s)[who].armor.bow
    const shoot = (s, n) => { const [x, y] = cell(own(s), 5, 0); s.rubble = []; s.torps = n ? [{ id: s.next++, kind: 'torpedo', card: 'torpedo', mine: who === 'me' ? 0 : 1, x, y, face: (own(s).face + 2) % 4, n, run: 3, turns: 3, hull: 1 }] : []; return s }
    const begin = (parts = []) => { const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); [s.him.x, s.him.y] = cell(s, 0, 16); s.him.face = s.face; for (const q of [s, s.him]) { q.lights = q.lightsMax = 40; q.bays = Array(6).fill(null); q.hand = []; q.deck = []; q.pile = []; q.parts = [] } own(s).parts = parts; s.captain = { ...s.captain, stays: 1 }; return s }
    let s = begin()
    for (const [left, hull] of [[4, 0], [3, 1], [2, 2], [1, 3], [0, 4], [0, 4]]) {
      shoot(s, 4); const a = bow(s), was = own(s).lights; assert.deepEqual([a.armor, a.of, a.off, a.hull], [left, 4, left ? 1 : 0, hull], `${who}, ${left} left`)
      s = rules.now(press(s, 'end')); assert.equal(was - own(s).lights, hull); shoot(s, 0)
    }
    s = rules.now(press(shoot(begin(), 0), 'end')); assert.equal(bow(s).armor, 4, 'nothing came, nothing is gone')
    s = begin(['ram']); assert.deepEqual([bow(s).armor, bow(s).of], [4, 4], 'a Ram takes nothing from a bow')
    const old = shoot(begin(), 4); delete old.worn; delete old.him.worn; assert.equal(bow(press(old, 'end')).armor, 3, 'a fight that was saved before goes on')
    s = shoot(begin(), 3); own(s).seal = 1; assert.equal(bow(s).off, 0, 'what the shutters stop leaves the plates whole'); s = shoot(begin(), 4); own(s).seal = 1; assert.equal(bow(s).off, 1)
  }
})

test('when both great ships fall in one turn, hers holds together with 1 hull and his is gone', () => { // the lead, 2026-12-23
  const begin = () => { const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); [s.him.x, s.him.y] = cell(s, 0, 6); s.him.face = s.face; s.rubble = []; s.speed = s.him.speed = 0; for (const q of [s, s.him]) { q.lights = 1; q.parts = []; q.bays = Array(6).fill(null) } return s }
  const at = (s, own, mine) => { const [x, y] = cell(own, -5, 0); s.torps.push({ id: s.next++, kind: 'torpedo', card: 'torpedo', mine, x, y, face: own.face, n: 4, run: 3, turns: 3, hull: 1 }) }
  let s = begin(); at(s, s, 0); at(s, s.him, 1); assert.equal(rules.see(s).me.hull, 1); let e = press(s, 'end'); assert.deepEqual([e.over, e.lights], ['won', 1], 'two torpedoes, at once')
  s = begin(); at(s, s, 0); s.bays[4] = { card: 'gun', what: 'gun', hull: 1 }; e = press(s, 'fire', 'end'); assert.deepEqual([e.over, e.lights], ['won', 1], 'a torpedo, and her last side')
  s = begin(); at(s, s, 0); assert.equal(press(s, 'end').over, 'lost'); s = begin(); at(s, s.him, 1); s.him.bays[1] = { card: 'gun', what: 'gun', hull: 1 }; s.him.fire = 1; e = press(s, 'end'); assert.deepEqual([e.over, e.lights], ['won', 1], 'he is gone before his guns go off')
  s = begin(); at(s, s, 0); at(s, s.him, 1); assert.equal(rules.turned(press(s, 'end')).over, 'lost', 'and from his chair it is lost')
})

test('with as many ships out as may be, one more is laid and waits in its bay, and goes when there is room', () => { // 2026-12-23: a hand of ship cards could only be thrown away
  let s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); s.rubble = []; [s.him.x, s.him.y] = cell(s, 0, 14); s.him.face = s.face; s.hand = [{ uid: 'a', id: 'corvette' }, { uid: 'b', id: 'fighters' }]
  for (let i = 0; i < 5; i++) { const [x, y] = cell(s, 2 - i, -3); s.ships.push({ ...rules.see(s) && { id: s.next++, kind: 'corvette', card: 'corvette', x, y, face: s.face, hull: 2, of: 2, go: 3, fuel: null, load: 0, guard: 0, sent: 0, on: null, keep: [2 - i, -3], bay: null, prey: null, boarded: 0, age: 0, struck: 0 } }) }
  s = press(s, 'card:a:4', 'card:b:5'); const v = rules.see(s); assert.deepEqual([v.out, v.me.bays[4].waits, v.me.bays[5].waits, v.me.bays[5].holds], [[5, 5], true, true, 'out'], 'a flight that would go at once waits as well')
  s = rules.now(press(s, 'end')); assert.deepEqual([s.ships.length, s.bays[4]?.card, s.bays[5]?.card], [5, 'corvette', 'fighters']); s.ships.pop(); assert.equal(rules.see(s).me.bays[4].waits, undefined)
  s = press(s, 'end'); assert.deepEqual([s.ships.length, s.bays[4], s.bays[5]?.card], [5, null, 'fighters'])
})

test('a ship that is out and does nothing is idle as long as there is somebody it could work on, and no longer when it is sent', () => {
  let s = rules.start(3, 'match.heldfire', 'hard'), found = 0
  for (let n = 0; n < 8 && !rules.over(s); n++) { if (s.waits) s = press(s, 'his:'); for (const q of rules.see(s).ships.filter((q) => q.mine)) {
      const can = rules.legal(s).filter((k) => k.kind === 'send' && k.ship === q.id), works = can.filter((k) => rules.see(press(s, k.key)).ships.find((r) => r.id === q.id)?.work.length)
      if (q.idle) { found++; assert.equal(q.work.length, 0); assert.ok(works.length, 'it is called idle and could do nothing'); assert.equal(rules.see(press(s, works[0].key)).ships.find((r) => r.id === q.id).idle, false); assert.deepEqual(rules.see(press(s, works[0].key)).crew, rules.see(s).crew, 'to send it costs an order') }
      else if (!q.sent && !q.work.length && !q.rests && /^(corvette|frigate|destroyer|fighters)/.test(q.card)) assert.equal(works.length, 0, `${q.card} could work and is not called idle`) }
    for (const _ of [1, 2]) { const k = rules.legal(s).find((k) => k.kind === 'card' && /^card:[^:]+:\d$/.test(k.key)); if (k) s = press(s, k.key) } s = press(s, 'end') }
  assert.ok(found, 'no idle ship was met')
})
test('whoever points at a torpedo of his is told every card, bay and ship that can still take it out', () => {
  const s = rules.now(rules.start(5, 'match.fuse', 'hard', { deck: ['gun'] })); Object.assign(s, { rubble: [], ships: [], helm: null, waits: 0 }); s.him.ships = []; const [x, y] = cell(s, 6, 1)
  s.hand = [{ uid: 'f', id: 'fighters' }, { uid: 'g', id: 'gun' }]; s.torps = [{ id: s.next++, kind: 'torpedo', card: 'torpedo', mine: 0, x, y, face: (s.face + 2) % 4, n: 9, run: 3, turns: 3, hull: 1 }]
  const [q] = rules.stops(s), flights = q.by.filter((d) => d.card === 'f' && !d.left); assert.ok(q.hurts > 0, 'it comes through'); assert.ok(flights.length, 'Fighters can take it out')
  assert.ok(flights.length < 6 && flights.every((d) => d.keys.length === 2), `not from every bay, and they are sent at it: ${flights.map((d) => d.keys.join('+'))}`)
  for (const d of q.by) { const took = rules.step(press(s, ...d.keys), 'end').events.filter((e) => e.t === 'hit' && e.to === 'me' && e.by === q.id).reduce((n, e) => n + e.dmg, 0); assert.equal(took, d.left, `${d.keys}: what is left of it`) }
  assert.ok(rules.stops(press(s, ...flights[0].keys)).every((r) => r.id !== q.id), 'and once it is stopped it is no longer named')
})
test('what could be brought to a side of his is what comes there when it is sent', () => {
  let asked = 0
  plays(MATCHES.length, (s, v) => {
    const all = rules.brings(s); if (!all) return
    for (const [side, q] of Object.entries(all)) { assert.equal(q.now, v.him.armor[side].reached); for (const c of q.can) {
      const then = rules.see(press(s, c.id === 'fire' ? 'fire' : c.key)), at = then.him.armor[side]; asked++
      if (c.id === 'fire') assert.equal(at.reached, q.now + c.n); else assert.deepEqual([at.by.find((b) => b.id === c.id)?.n ?? 0, then.ships.find((p) => p.id === c.id).ends], [c.n, c.ends], `${c.card} to ${side}`) } }
  }, () => {}, MATCHES)
  assert.ok(asked > 20, `${asked}`)
})
test('what an order to a ship would do to one of his, told before it is given, is what the turn then does', () => { // the sign at hers while his is pointed at, and the sign at his while hers is in the hand
  const met = { hits: 0, stopped: 0, breaks: 0, lost: 0 }
  plays(60, (s, v, keys) => {
    if (s.turn % 3 !== 1) return
    const was = new Set(rules.step(s, 'end').events.filter((e) => e.t === 'gone' && e.why === 'destroyed').map((e) => e.id))
    for (const { key, ship, to } of keys.filter((k) => k.kind === 'send' && k.to.id)) {
      const told = rules.does(s, key), { state, events } = rules.step(press(s, key), 'end'), id = to.id, gone = events.filter((e) => e.t === 'gone'), torpedo = id !== 'him' && ![...v.foes, ...v.ships].some((q) => q.id === id)
      const blows = told.work.filter((w) => w.to === id && w.lands !== undefined), hit = events.filter((e) => e.t === 'hit' && e.by === ship && e.to === id)
      if (!torpedo) assert.equal(blows.reduce((n, w) => n + w.lands, 0), hit.reduce((n, e) => n + (e.side || e.took !== undefined ? e.n : e.dmg), 0), `${key}: what comes to him`) // a side of a great ship and a foe that breaks by its size count all that comes in one turn
      assert.deepEqual(told.breaks, gone.filter((e) => e.why === 'destroyed' && e.id !== ship && e.id !== 'me' /* what is told takes her to come through it */ && !was.has(e.id)).map((e) => e.id), `${key}: who breaks of it`)
      const why = gone.find((e) => e.id === ship)?.why ?? null; if (state.over !== 'lost' || why) assert.equal(told.ends, why === 'destroyed' ? 'lost' : why, `${key}: how it ends`)
      met.hits += hit.length > 0; met.stopped += blows.some((w) => !w.lands); met.breaks += told.breaks.includes(id); met.lost += told.ends === 'lost'
    }
  }, () => {}, [...MATCHES.filter((id) => !rules.CAPTAIN_OF[id].was) /* nobody's form for Hard: which fights are drawn hangs on how many there are, and with two more of them no blow was stopped in any (24 December 2026) */, 'road.vanguard', 'road.launchers'])
  for (const [what, n] of Object.entries(met)) assert.ok(n > 5, `${what}: only ${n}`)
})
test('what a ship of hers does from a space, told before it is let go there, is what comes in this turn and the next', () => { // (2026-12-24: "stops it" stood over spaces from which it stopped nothing, as soon as a torpedo came through)
  const met = { stops: 0, later: 0, next: 0, nothing: 0 }, taken = (s) => { const { state, events } = rules.step(rules.afloat(s), 'end'), by = new Map(); for (const e of events) { const id = CARDS[e.by]?.gun ? 'guns' : e.by; if (e.t === 'hit' && e.to === 'me') by.set(id, (by.get(id) ?? 0) + e.dmg); if (e.t === 'ram' && e.by !== 'me') by.set('ram', (by.get('ram') ?? 0) + e.dmg) } return { by, state } }
  for (const [seed, id] of ['match.first', 'match.ambush', 'match.salvo', 'match.boarder', 'road.vanguard', 'road.launchers'].entries()) for (let s = rules.start(seed + 1, id, 'hard', { deck: ['corvette', 'fighters', 'bombers', 'guard', 'tug', 'drones', 'corvette', 'fighters', 'frigate'], parts: [], lights: 60, of: 60 }), n = 0; n < 6 && rules.over(s) === null; n++, s = press(s, 'end')) {
    if (rules.see(s).waits) s = press(s, 'his'); if (rules.over(s) !== null) break; for (let i = 0; i < 3; i++) { const k = rules.legal(s).find((k) => /^card:.*:\d$/.test(k.key)); if (k) s = press(s, k.key) } if (s.him?.helm /* what he has sealed is not told */) continue
    const keys = rules.legal(s)
    const now = taken(s), on = (state) => (rules.over(state) !== null ? null : rules.see(state).waits ? press(state, 'his:') : state), far = on(now.state)
    for (const { key, ship } of keys.filter((k, i) => k.kind === 'send' && k.to.cell && !k.again && (i % 11 === 0 /* what it does not tell */ || rules.stands(s, k.key).stops.some((o) => o.in === 1) /* every one that it tells: they are few */))) {
      const told = rules.stands(s, key), then = taken(press(s, key)), q = on(then.state), later = [far, q].map((r) => r && taken(r).by); for (const o of told.stops) assert.ok(o.left <= (o.of ?? 0), `${key}: ${JSON.stringify(o)}`)
      for (const [turn, was, is] of [[1, now.by, then.by], [2, ...later]]) if (was && is) for (const [id, n] of was) { const left = is.get(id) ?? 0, o = told.stops.find((o) => o.id === id && o.in === turn); if (left < n) { assert.deepEqual([o?.left, o?.of], [left, n], `${key}: what is left of ${id} in turn ${turn}`); met[turn === 1 ? 'stops' : 'later']++ } else if (n) assert.ok(!o || o.left === o.of /* a card in her bay is saved, and no hull */, `${key}: it stops nothing of ${id} in turn ${turn}`) }
      if (!told.stops.length && !told.next.length) met.nothing++
      for (const d of told.next) { const id = d.to.split(':')[0], { events } = rules.step(press(q, `send:${ship}:${d.to}`), 'end'), hit = events.filter((e) => e.t === 'hit' && e.by === ship && e.to === id); if (!d.work.some((w) => w.to === id && w.lands !== undefined) || q.torps.some((p) => `s${p.id}` === id)) continue
        assert.equal(d.work.reduce((n, w) => n + (w.to === id ? w.lands ?? 0 : 0), 0), hit.reduce((n, e) => n + (e.side || e.took !== undefined ? e.n : e.dmg), 0), `${key} and then ${d.to}`); met.next++ }
    }
  }
  for (const [what, n] of Object.entries(met)) assert.ok(n > 5, `${what}: only ${n}`)
})

test('a swing that a ram stops is told as stopped, and one that comes is told as coming', () => { // the lead, 23 December: "She swings to port" stood there, and she never swung
  let said = 0
  for (const [ahead, off, by, face] of [[4, 3, 1, 0], [4, -3, -1, 0], [9, 0, -1, 2], [7, 1, 1, 2], [11, 0, -1, 2]]) {
    let s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); s.rubble = []; [s.him.x, s.him.y] = cell(s, ahead, off); s.him.face = (s.face + face) % 4; s.delay = 2
    s = press(s, 'his:', `wheel:${by}`); const told = rules.see(s).me.orders.find((o) => o.in === 2).text; s = press(s, 'end', 'his:')
    const swung = rules.step(s, 'end').events.some((e) => e.t === 'turn' && e.id === 'me'); assert.equal(/^she swings/.test(told), swung, told); if (!swung) { assert.equal(told, 'the ram stops her swing'); said++ }
  }
  assert.equal(said, 2)
})

test('Headlong comes round when he has gone past her, hurt and with a worn bow too', () => { // a stranger, 23 December 2026: "he came for two turns, turned aside on the third and ran until the end"; the map says he comes straight at her
  for (const seed of [1, 2, 3]) {
    let s = rules.start(seed, 'match.headlong'); while (s.turn < 5) s = rules.step(press(s, 'his'), 'end').state
    Object.assign(s, { rubble: [], helm: null, ships: [], torps: [] }); const [dx, dy] = D[s.face]; Object.assign(s.him, { x: s.x + 10 * dx, y: s.y + 10 * dy, face: s.face, helm: null, speed: 2, lights: 3, lightsMax: 5, worn: 3, ships: [] })
    const sees = () => (s.x - s.him.x) * D[s.him.face][0] + (s.y - s.him.y) * D[s.him.face][1] > 0; let n = 0
    s.lights = s.lightsMax = 40 /* she lives to see it */; while (!rules.over(s) && !sees() && n < 9) { s = rules.step(press(s, 'his'), 'end').state; n++ }
    assert.ok(sees() && n <= 5, `seed ${seed}: his back was to her for ${n} turns`)
  }
})
test('a captain who stays comes to whoever keeps away', () => { // 23 December: one stood at turn 40
  let s = rules.now(rules.start(1, 'match.carrier', 'regular', { deck: ['gun'] })), near = 99; s.rubble = []; s.turn = 13; s.lights = s.lightsMax = 400; s.waits = 1; [s.him.x, s.him.y] = cell(s, -14, 0); s.him.face = s.face // he is behind her, she runs straight away, and both are as fast
  for (; !rules.over(s) && s.turn < 28; s = press(s, 'his', 'end')) near = Math.min(near, Math.max(Math.abs(s.x - s.him.x), Math.abs(s.y - s.him.y)))
  assert.ok(near <= 8, `${near} apart at the nearest`)
})

test('a gun that has fired stays in its bay, empty, until one order loads it or a card is laid there, and a gun that stays loaded is loaded still', () => { // 23 December: the line that shut it had slipped behind a comment
  const at = (bay, card) => { const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); s.rubble = []; s.him.face = s.face; [s.him.x, s.him.y] = cell(s, 0, 4); s.bays[bay] = { card, what: 'gun', hull: 1 }; s.waits = 1; return press(s, 'his:') }
  const next = press(at(4, 'gun'), 'fire', 'end', 'his:'), bay = (s) => rules.see(s).me.bays[4], fired = bay(next); assert.deepEqual([fired.id, fired.empty, fired.shut, fired.load], [null, 'gun', null, true])
  const again = press(next, 'load:4'); assert.deepEqual([bay(again).id, bay(again).empty, again.orders], ['gun', undefined, next.orders - 1])
  const over = press({ ...next, hand: [{ uid: 'x', id: 'torpedo' }] }, 'card:x:4'); assert.deepEqual([bay(over).id, over.pile.filter((id) => id === 'gun').length], ['torpedo', next.pile.filter((id) => id === 'gun').length + 1])
  const held = at(4, 'gun'); held.aimed = 2; assert.equal(rules.see(press(held, 'fire', 'end')).me.bays[4].id, 'gun')
})

test('after Hold Fire a gun reaches eight spaces and brings 1 more, for that one turn', () => { // the lead, 2026-12-23: a card one never orders
  const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); Object.assign(s, { rubble: [], hand: [{ uid: 'x', id: 'hold' }], waits: 1 }); s.him.face = s.face; [s.him.x, s.him.y] = cell(s, 0, 9); s.him.speed = s.speed; s.him.hand = []; s.him.lights = s.him.lightsMax = 40; s.bays[4] = { card: 'gun', what: 'gun', hull: 1 }
  const now = press(s, 'his:'), shots = (t) => rules.step(t, 'end').events.filter((e) => e.t === 'hit' && e.to === 'him' && e.by === 'gun').map((e) => e.n); assert.deepEqual(shots(press(now, 'fire')), [], 'eight spaces off no gun reaches him')
  const held = press(now, 'card:x:me'); assert.ok(!rules.legal(held).some((k) => k.key === 'fire')); assert.match(rules.see(held).me.orders.map((o) => o.text).join(), /eight spaces and bring 1 more/)
  const next = press(held, 'end'); next.him.face = next.face; [next.him.x, next.him.y] = cell(next, 0, 9); next.him.helm = null; const then = press(next, 'his:', 'fire'); assert.deepEqual(shots(then), [CARDS.gun.brings + CARDS.gun.alone + 1]); assert.equal(press(then, 'end').aimed, 0)
})

test('what lies in a bay that a Boarding Pod holds stays inside until it lets go, hers and his', () => { // the lead, 2026-12-23: a torpedo went out through the arms of the Pod
  for (const his of [false, true]) for (const id of ['torpedo', 'corvette', 'mine']) {
    let s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); s.rubble = []; s.waits = 1; if (his) swap(s)
    s.bays[4] = { card: id, what: { torpedo: 'torpedo', corvette: 'out', mine: 'mine' }[id], hull: 1 }; them(s, () => shipIn(s, 'boat', cell(s.him, 0, 2))); const [p] = s.him.ships; p.on = 'him'; p.keep = [0, 2]; if (his) swap(s)
    const lies = (q) => (his ? q.him : q).bays[4]?.card; s = press(s, 'his:'); const now = rules.see(s)[his ? 'him' : 'me'].bays[4]; if (!his) { assert.equal(now.next, undefined, id); assert.equal(now.shut, 'boarded') }
    const held = press(s, 'end'); assert.equal(lies(held), id, `${id} went out`); const free = rules.now(held); (his ? free : free.him).ships = []; assert.equal(lies(press(free, 'his:', 'end')), undefined, `${id} stays in for good`)
  }
})

test('her bow has a tube and his has one: one torpedo a turn and nothing else, straight ahead, at once when the bows touch, past any Pod, and what is told of it is what comes', () => { // the lead, 2026-12-23: bow against bow, three Torpedoes in the hand could only leave sideways
  const cards = ['torpedo', 'slow2', 'spread', 'gun', 'mine', 'corvette', 'hold'], at = (gap, his) => { const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); s.rubble = []; [s.him.x, s.him.y] = cell(s, 7 + gap, 0); s.him.face = (s.face + 2) % 4; s.still = s.him.still = 1; s.him.parts = []; s.him.lights = s.him.lightsMax = 40; s.hand = []; s.him.hand = []; (his ? s.him : s).hand = cards.map((id) => ({ uid: id, id })); s.waits = 1; return s }
  for (const his of [false, true]) for (const [id, gap, hull, worn] of [['torpedo', 0, 0, 1], ['slow2', 0, 4, 1], ['spread', 0, 2, 1], ['torpedo', 2, 0, 0], ['spread', 2, 0, 0]]) {
    const s = at(gap, his), of = (q) => (his ? q.him : q), to = (q) => (his ? q : q.him), key = `card:${id}:bow`, chair = his ? { ...rules.turned(s), waits: 0 } : press(s, 'his:'), had = to(s).lights, bows = (q) => rules.legal(q).filter((k) => k.key.endsWith(':bow')).map((k) => k.card)
    assert.deepEqual(bows(chair), ['torpedo', 'slow2', 'spread']); assert.deepEqual(bows(press(chair, key)), [], 'two in one tube')
    const laid = his ? press(s, `his:${key}`) : press(s, 'his:', key), v = rules.see(laid), { tube } = v[his ? 'him' : 'me'], { bow } = v[his ? 'me' : 'him'].armor, { state: next, events } = rules.step(laid, 'end')
    assert.equal(tube.id, id); assert.equal(of(next).tube, null); assert.equal([...of(next).pile, ...of(next).deck, ...of(next).hand.map((c) => c.id)].filter((q) => q === id).length, 1, 'the card is in the deck once')
    assert.deepEqual([had - to(next).lights, to(next).worn], [hull, worn], `${id} at ${gap}`); assert.deepEqual([bow.hull, bow.off], [hull, worn])
    const went = events.filter((e) => e.t === 'go' && /^s/.test(e.id)).map((e) => String(e.at)); assert.equal(went.length, gap ? (id === 'spread' ? 3 : 1) : 0); assert.ok(went.every((c) => tube.run[0].cells.map(String).includes(c))); if (!gap) assert.equal(tube.run[0].meets, his ? 'me' : 'him')
  }
  const s = at(2, false); them(s, () => shipIn(s, 'boat', cell(s.him, 5, 1))); s.him.ships[0].on = 'him'; s.him.ships[0].keep = [3, 2]; assert.equal(press(s, 'his:', 'card:torpedo:bow', 'end').tube, null, 'a Pod held the tube')
})

test('with a Gun Deck every loaded gun goes off by itself within three spaces and stays loaded; told to fire it goes off further out and is empty; his does the same', () => { // the lead, 2026-12-23: what works every turn without an order decides a match
  for (const his of [false, true]) for (const [gap, fire, parts, hull, loaded] of [[5, 0, ['gundeck'], 5, true], [5, 1, ['gundeck'], 5, true], [6, 0, ['gundeck'], 0, true], [6, 1, ['gundeck'], 5, false], [5, 0, [], 0, true], [5, 1, [], 5, false]]) {
    const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'], parts: his ? [] : parts })), of = (q) => (his ? q.him : q), to = (q) => (his ? q : q.him); Object.assign(s, { rubble: [], torps: [], ships: [], hand: [], waits: 1, still: 1 }); [s.him.x, s.him.y] = cell(s, 0, gap); Object.assign(s.him, { face: s.face, ships: [], hand: [], still: 1, parts: his ? parts : [] })
    of(s).bays[his ? 1 : 4] = { card: 'gun', what: 'gun', hull: 1 }; const order = fire ? ['fire'] : [], ready = his ? press(s, `his:${order}`) : press(s, 'his:', ...order), told = rules.see(ready)[his ? 'me' : 'him'].armor[his ? 'starboard' : 'port'], next = press(ready, 'end')
    assert.deepEqual([told.reached, !!of(next).bays[his ? 1 : 4]], [hull, loaded], `${gap - 2} spaces, ${fire ? 'told' : 'not told'} to fire, ${parts}`); assert.equal(to(s).lights - to(next).lights, Math.max(0, hull - 2))
  }
})

test('drilled Bombers are loaded and fueled again within two spaces of her, without a bay or an order, and nobody else is', () => { // the lead, 2026-12-23: two loads were taken 53 of 54 times
  for (const his of [false, true]) for (const [card, o, load, fuel] of [['bombers2', 2, 1, 4], ['bombers2', 3, 1, 4], ['bombers2', 4, 0, 2], ['bombers', 2, 0, 2]]) {
    const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); Object.assign(s, { rubble: [], torps: [], ships: [], hand: [], waits: 1 }); [s.him.x, s.him.y] = cell(s, 0, 16); Object.assign(s.him, { ships: [], hand: [], parts: [] })
    const put = (q) => { shipIn(q, card, cell(q, 0, o)); Object.assign(q.ships[0], { load: 0, fuel: 3 }) }; if (his) them(s, () => put(s)); else put(s)
    const ready = press(s, 'his:'), next = press(ready, 'end'), [p] = his ? next.him.ships : next.ships; assert.deepEqual([p.load, p.fuel], [load, fuel], `${card} at ${o}`); if (!his) assert.equal(rules.see(ready).ships[0].does, load ? 'Loads near her' : card === 'bombers' ? 'Empty: it loads aboard' : 'Empty: it loads aboard or near her')
  }
})

test('nothing hits drilled Bombers once they have struck, not Deck Guard and not a ship, hers and his; the plain ones are gone', () => { // 23 December: 42 of 57 that struck were gone the same turn, and so nobody took them
  for (const his of [false, true]) for (const card of ['bombers', 'bombers2']) for (const by of ['rail', 'corvette']) {
    const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })), own = (q) => (his ? q.him : q), other = (q) => (his ? q : q.him), put = (mine, ...a) => (mine === his ? them(s, () => shipIn(s, ...a)) : shipIn(s, ...a)); Object.assign(s, { rubble: [], torps: [], ships: [], hand: [], waits: 1 }); [s.him.x, s.him.y] = cell(s, 0, 16); Object.assign(s.him, { ships: [], hand: [], parts: [] })
    if (by === 'rail') other(s).parts = ['rail']; put(true, card, cell(other(s), 0, 2)); if (by !== 'rail') put(false, by, cell(other(s), 0, 3)); const [p] = own(s).ships; p.on = 'him'; for (const q of other(s).ships) q.on = p.id
    const { state, events } = rules.step(press(s, 'his:'), 'end'), at = `${his ? 'his' : 'her'} ${card}, ${by}`; assert.ok(events.some((e) => e.t === 'work' && e.id === `s${p.id}` && e.how === 'hit'), `${at}: they strike`); assert.equal(own(state).ships.length, card === 'bombers2' ? 1 : 0, at)
  }
})
test('a Grapple closes in the turn it is laid and holds for the two after it, hers and his: the way of that turn is still made, a swing waits while it holds, and whoever breaks it lets that ship go the same turn', () => { // the lead, 2026-12-23: a sailor who wants the ram gets there 0.2 times a match, for nothing holds him; and letter 40 of the same day: it held at once, and with none of her ships out 20 of 33 holds that cost her 3 or more had no answer
  const begin = (his, card, gap = 6) => { const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); Object.assign(s, { rubble: [], torps: [], ships: [], hand: [], waits: 1 }); [s.him.x, s.him.y] = cell(s, 2, gap); Object.assign(s.him, { face: s.face, ships: [], hand: [], parts: [] }); (his ? s : s.him).parts = ['rail'] /* no Deck Guard gets at what hangs on the hull: it broke every Grapple of act 3 at once (23 December) */; (his ? s.him : s).hand = [{ uid: 'g', id: card }]; (his ? s : s.him).helm = { by: his ? -1 : 1, in: 2 }; return s }
  const to = (s, his) => (his ? s : s.him), of = (s, his) => (his ? s.him : s), on = (s, his) => (his ? press(s, 'his:card:g:him') : press(s, 'his:', 'card:g:him')), at = (q) => [q.x, q.y, q.face], end = (s) => press(s.waits ? press(s, 'his:') : s, 'end')
  for (const his of [false, true]) for (const card of ['grapple', 'grapple2']) {
    const who = his ? 'me' : 'him', touches = (q) => rules.see(q)[who].shadow.some(([x, y]) => Math.abs(x - q.ox - of(q, his).ships[0].x) + Math.abs(y - q.oy - of(q, his).ships[0].y) === 1)
    let s = on(begin(his, card), his), was = at(to(s, his)); assert.equal(of(s, his).ships.length, 1); assert.ok(rules.see(s)[who].orders.some((o) => /Grapple holds/.test(o.text) && o.in === 2), 'said for the next turn'); assert.deepEqual(rules.see(s)[who].then.at[0] - rules.see(s)[who].at[0], to(s, his).speed)
    s = end(s); assert.deepEqual(at(to(s, his)), [was[0] + to(s, his).speed, was[1], was[2]], 'it still goes in the turn in which the Grapple closes'); assert.ok(touches(s), 'and the Grapple hangs at its side'); was = at(to(s, his))
    for (let turn = 1; turn <= 2; turn++) { if (s.waits) s = press(s, 'his:'); const { at: here, then, shadow } = rules.see(s)[who]; assert.deepEqual(then.at, [here[0], here[1] + (card === 'grapple' ? 0 : his ? 1 : -1)]); assert.ok(then.cells.every((c) => shadow.map(String).includes(String(c))), `turn ${turn}: the way that is told is where it is drawn to` /* 23 December: the pull was left out */); s = press(s, 'end'); assert.deepEqual(at(to(s, his)), [was[0], was[1] + (card === 'grapple' ? 0 : his ? turn : -turn), was[2]], `turn ${turn}`) }
    assert.deepEqual([to(s, his).grip, of(s, his).ships.length, to(s, his).helm?.in], [0, 0, 1]); s = press(s, 'his:'); const last = rules.step(s, 'end').events; if (card === 'grapple') assert.ok(last.some((e) => e.id === who && e.t === 'turn'), `${who}: and then it swings`) /* drawn near, the other's hull is in the way */
    for (const wait of [0, 1]) { // broken while it closes, and broken while it holds
      let f = on(begin(his, card), his); to(f, his).helm = null; if (wait) f = press(end(f), 'his:'); const x = to(f, his).x, claw = of(f, his).ships[0], own = (g) => (his ? g(f) : them(f, () => g(f))); own((q) => { shipIn(q, 'corvette', [claw.x + 1, claw.y]); const p = q.ships.at(-1); Object.assign(p, { on: claw.id, age: 1 }) }); f.waits = 0
      const { state, events } = rules.step(f, 'end'); assert.ok(events.some((e) => e.t === 'gone' && e.id === `s${claw.id}` && e.why === 'destroyed')); assert.equal(to(state, his).grip, 0); assert.equal(to(state, his).x, x + to(f, his).speed, 'broken, it lets go at once')
    }
  }
  assert.ok(!rules.legal(press(begin(false, 'grapple', 8), 'his:')).some((k) => k.key === 'card:g:him'), 'five spaces are too far')
})

test('a Grapple on a foe or on a small ship of his lets it go once more, and then it lies still for two turns', () => { // the lead, letter 40, 23 December 2026: "it holds for hers as for his, by the same rule"
  for (const captain of [false, true]) {
    let s = captain ? rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })) : board([['chaser', 9, 8, 0]]), id; Object.assign(s, { rubble: [], torps: [], hand: [{ uid: 'g', id: 'grapple' }], waits: 1 })
    if (captain) { Object.assign(s, { ships: [] }); s.him.ships = []; s.him.hand = []; s.him.deck = []; s.him.face = s.face; [s.him.x, s.him.y] = cell(s, 0, 14); const by = cell(s, 0, 4); them(s, () => shipIn(s, 'corvette', by)); s = press(s, 'his:'); id = `s${s.him.ships[0].id}` }
    else id = `f${s.foes[0].id}`
    s.lights = s.lightsMax = 40; s = press(s, `card:g:${id}`); const it = (q) => (captain ? q.him.ships : q.foes).find((p) => id.slice(1) === String(p.id)); assert.ok(!it(s).held && it(s).hook, 'it is not held yet'); assert.ok(!rules.legal({ ...s, hand: [{ uid: 'h', id: 'grapple' }], orders: 3 }).some((k) => k.key === `card:h:${id}`), 'and no second one is laid on it')
    s = press(s, 'end'); assert.equal(it(s).held, 2); const where = (q) => [it(q).x + q.ox, it(q).y + q.oy], lies = where(s)
    for (let turn = 1; turn <= 2; turn++) { if (captain) assert.ok(!rules.legal(s).some((k) => k.key.startsWith(`his:send:${id}`))); s = captain ? press(s, 'his:', 'end') : press(s, 'end'); assert.deepEqual(where(s), lies, `turn ${turn}`) }
    assert.ok(!it(s).held)
  }
})

test('a Long Gun goes on through a loaded bay it breaks and into the hull, hers and his, and a Gun stops there', () => { // 23 December: the card has said so from the first, and against a great ship it stopped at whatever lay in the bay
  for (const his of [false, true]) for (const [id, more] of [['long', CARDS.long.brings - RULES.armor.port - 1 /* what lay there */], ['gun', 0]]) {
    const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })), card = () => ({ card: 'corvette', what: 'gun', hull: 1 }); Object.assign(s, { rubble: [], torps: [], ships: [], hand: [], waits: 1, helm: null }); [s.him.x, s.him.y] = cell(s, 0, 5); Object.assign(s.him, { face: s.face, ships: [], hand: [], parts: [], helm: null, speed: s.speed, bays: Array(6).fill(null) }); s.bays = Array(6).fill(null)
    const [who, whom] = his ? [s.him, s] : [s, s.him]; for (const b of his ? [3, 4, 5] : [0, 1, 2]) whom.bays[b] = card(); who.bays[his ? 1 : 4] = { card: id, what: 'gun', hull: 1 }
    const hit = rules.step(press(s, his ? 'his:fire' : 'his:', ...(his ? [] : ['fire'])), 'end').events.filter((e) => e.t === 'hit' && e.to === (his ? 'me' : 'him')); assert.deepEqual(hit.map((e) => [e.by, e.lost, e.dmg]), [[id, true, more]])
  }
})

test('under Hold Fire each loaded gun stops one torpedo or small ship at its side, hers and his, and stays loaded', () => { // the lead, 2026-12-23: a card laid in 2 of 100 turns has to do something at once
  const begin = () => { const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); Object.assign(s, { rubble: [], torps: [], ships: [], hand: [{ uid: 'x', id: 'hold' }], waits: 1 }); [s.him.x, s.him.y] = cell(s, 0, 14); s.him.ships = []; s.him.hand = [{ uid: 'y', id: 'hold' }]; return s }
  const gun = () => ({ card: 'gun', what: 'gun', hull: 1 }), arm = (s, own, mine) => { own.bays[3] = gun(); own.bays[4] = gun(); for (const t of [3, 0, -3]) { const [x, y] = cell(own, t, 4); s.torps.push({ id: s.next++, kind: 'torpedo', card: 'torpedo', mine, x, y, face: (own.face + 3) % 4, n: 4, run: 3, turns: 0, hull: 1 }) } }
  const hits = (s, to) => rules.step(s, 'end').events.filter((e) => e.t === 'hit' && e.to === to).map((e) => e.bay)
  const s = begin(); arm(s, s, 0); const now = press(s, 'his:'), held = press(now, 'card:x:me'); assert.deepEqual(hits(now, 'me'), [3, 4, 5]); assert.deepEqual(hits(held, 'me'), [5], 'two guns, two torpedoes')
  const next = press(held, 'end'); assert.deepEqual([3, 4].map((b) => next.bays[b]?.what), ['gun', 'gun']); assert.ok(rules.stops(now).some((q) => q.by.some((d) => d.card === 'x' || d.keys[0] === 'card:x:me')), 'the board lights the card')
  const h = begin(); arm(h, h.him, 1); assert.deepEqual(hits(press(h, 'his:'), 'him'), [3, 4, 5]); assert.deepEqual(hits(press(h, 'his:card:y:me'), 'him'), [5], 'his guns do it too')
  const f = begin(); f.bays[1] = gun(); them(f, () => shipIn(f, 'fighters', cell(f.him, 0, -2))); const there = press(f, 'his:'), id = `s${there.him.ships[0].id}`; assert.deepEqual(hits(there, 'me'), [1]); const r = rules.step(press(there, 'card:x:me'), 'end'); assert.ok(r.events.some((e) => e.t === 'gone' && e.id === id)); assert.ok(!r.events.some((e) => e.t === 'hit' && e.to === 'me'))
  const g = begin(); g.bays[1] = gun(); them(g, () => shipIn(g, 'frigate', cell(g.him, 0, -2))); g.him.ships[0].hull = g.him.ships[0].of = 9; const near = press(g, 'his:'), t = rules.step(press(near, 'card:x:me'), 'end'); assert.deepEqual(hits(near, 'me'), [1]); assert.ok(!t.events.some((e) => e.t === 'hit' && e.to === 'me'), 'a Frigate lives and does not strike'); assert.equal(t.state.him.ships[0].hull, 9 - CARDS.gun.brings - CARDS.gun.alone)
})

test('a Close Gun goes off by itself at three spaces, not at four, stays loaded, and waits like every gun under Hold Fire', () => { // the lead, 2026-12-23: with a reach of one it was worth nothing
  const at = (off, ...keys) => { const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); Object.assign(s, { rubble: [], hand: [{ uid: 'x', id: 'hold' }], waits: 1 }); s.him.face = s.face; [s.him.x, s.him.y] = cell(s, 0, off); s.him.speed = s.speed; s.him.hand = []; s.bays[4] = { card: 'close', what: 'gun', hull: 1 }; const r = rules.step(press(s, 'his:', ...keys), 'end'); return [r.events.filter((e) => e.t === 'hit' && e.to === 'him' && e.by === 'close').length, r.state.bays[4]?.card] }
  assert.deepEqual(at(5), [1, 'close']); assert.deepEqual(at(6), [0, 'close']); assert.deepEqual(at(5, 'card:x:me'), [0, 'close'])
})

test('a Close Gun hits whoever strikes within three spaces of its bay before the strike, torpedoes, flights and ships, once a turn, with no order, hers and his; further along the side it does not', () => { // the lead, 23 December 2026: "hits the first thing that comes within three", torpedoes and flights too, before they strike
  const close = (id = 'close') => ({ card: id, what: 'gun', hull: 1 }), begin = () => { const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); Object.assign(s, { rubble: [], torps: [], ships: [], hand: [], waits: 1 }); [s.him.x, s.him.y] = cell(s, 0, 14); s.him.ships = []; s.him.hand = []; return s }
  const torp = (s, own, mine, t) => { const [x, y] = cell(own, t, 4); s.torps.push({ id: s.next++, kind: 'torpedo', card: 'torpedo', mine, x, y, face: (own.face + 3) % 4, n: 4, run: 3, turns: 0, hull: 1 }) }, hits = (r, to) => r.events.filter((e) => e.t === 'hit' && e.to === to).map((e) => e.bay)
  for (const [who, mine] of [['me', 0], ['him', 1]]) for (const [bay, left] of [[4, [3]], [3, [5]]]) { // from the middle bay it covers her side, from the bow bay not her stern bay
    const s = begin(), own = mine ? s.him : s; own.bays[bay] = close(); torp(s, own, mine, bay === 4 ? 0 : 3); torp(s, own, mine, bay === 4 ? 3 : -3)
    const r = rules.step(press(s, 'his:'), 'end'); assert.deepEqual(hits(r, who), left, `${who} ${bay}`); assert.equal((mine ? r.state.him : r.state).bays[bay]?.card, 'close')
  }
  for (const [card, id, hull] of [['fighters', 'close', null], ['bombers', 'close', null] /* with their one load they went by it (24 December) */, ['frigate', 'close', CARDS.frigate.hull - 3], ['frigate', 'close2', CARDS.frigate.hull - 3]]) {
    const s = begin(); s.bays[1] = close(id); them(s, () => shipIn(s, card, cell(s.him, 0, -2))); const now = press(s, 'his:'), bare = structuredClone(now); bare.bays[1] = null; assert.equal(hits(rules.step(bare, 'end'), 'me').length, 1, `${card} strikes`)
    const r = rules.step(now, 'end'); assert.deepEqual(hits(r, 'me'), [], `${card} does not strike`); assert.equal(r.state.him.ships[0]?.hull ?? null, hull); if (id === 'close2') assert.ok(r.state.him.ships[0].held, 'held')
  }
  const s = begin(); s.bays[1] = close(); them(s, () => shipIn(s, 'fighters', cell(s.him, 0, -5))); s.him.ships[0].on = null; const [q] = s.him.ships, r = rules.step(press(s, 'his:'), 'end'); if (Math.abs(q.y - s.y) <= 4 && Math.abs(q.x - s.x) <= 1) assert.ok(r.events.some((e) => e.t === 'gone' && e.id === `s${q.id}`), 'a flight that only lies there')
})

test('a small ship that a Frigate or a bettered Close Gun hits and does not break cannot be sent the next turn, one that ran over a bettered Mine not for two, hers and his', () => { // 23 December: each of them let it go a turn too soon, the first two before it could have been sent at all
  for (const his of [false, true]) for (const [by, turns] of [['frigate', 1], ['close2', 1], ['mine2', 2]]) {
    const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); Object.assign(s, { rubble: [], torps: [], ships: [], hand: [], waits: 1 }); [s.him.x, s.him.y] = cell(s, 0, 14); Object.assign(s.him, { ships: [], hand: [] })
    const holder = his ? s.him : s, a = (fn) => (his ? them(s, fn) : fn(s)), b = (fn) => (his ? fn(s) : them(s, fn)); b(() => shipIn(s, 'corvette', cell(s.him, 0, -4))); const [q] = (his ? s : s.him).ships; q.hull = q.of = 9
    if (by === 'frigate') a(() => shipIn(s, 'frigate', cell(s, 0, -3))); else if (by === 'close2') holder.bays[1] = { card: 'close2', what: 'gun', hull: 1 }; else s.torps.push({ id: s.next++, kind: 'mine', card: 'mine2', mine: his ? 0 : 1, x: q.x, y: q.y, face: 0, n: 4, run: 0, turns: 0, hull: 1 })
    const goes = (t) => rules.legal(his ? press(t, 'his:') : rules.turned(t)).some((k) => k.key.startsWith(`send:s${q.id}:`)), told = `${by} ${his ? 'his' : 'hers'}`
    let t = press(s, 'his:', 'end'); assert.equal((his ? t : t.him).ships.find((p) => p.id === q.id).hull, 9 - (by === 'mine2' ? 4 : 3), `${told}: hit`); { const h = his ? t.him : t; h.ships = []; h.bays = Array(6).fill(null) }
    for (let i = 0; i < turns; i++) { assert.ok(!goes(t), `${told}: held, turn ${i + 1}`); t = press(t, 'his:', 'end') } assert.ok(goes(t), `${told}: free again`)
  }
})

test('with a Magazine every torpedo of hers brings 2 more, and his only if he has one', () => { // the lead, 2026-12-23
  const brings = (parts, id = 'torpedo') => { const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'], parts })); Object.assign(s, { bays: Array(6).fill(null), hand: [{ uid: 'x', id }], waits: 1 }); return press(s, 'his:', 'card:x:4', 'end').torps.find((p) => p.mine) }
  assert.equal(brings(['magazine']).n, brings([]).n + 2); assert.deepEqual([brings([]), brings(['magazine']), brings([], 'slow2'), brings(['magazine'], 'slow2')].map((p) => p.turns), [1, 2, 1, 2], 'its turn and the one of the card add up')
})
test('a drilled Torpedo turns toward the other great ship once, his by the same rule, and the way told is the way it goes; one that a turn does not help goes straight on', () => { // the lead, 2026-12-23
  const lies = (dx, dy) => { const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); Object.assign(s, { waits: 0, still: 1, helm: null, rubble: [], hand: [], bays: Array(6).fill(null), ships: [], torps: [] }); Object.assign(s.him, { still: 1, helm: null, parts: [], hand: [], ships: [], bays: Array(6).fill(null) }); [s.him.x, s.him.y] = cell(s, dx, dy); s.him.face = s.face; return s }
  const torp = (s, mine, [x, y], face) => { s.torps.push({ id: 90 + mine, kind: 'torpedo', card: 'torpedo2', mine, x, y, face, n: 6, run: 3, turns: 1, hull: 1 }); return s }, way = (s, id) => rules.see(s).small.find((q) => q.id === id).run
  for (const mine of [1, 0]) { // it flies along between them, and the one it seeks lies to its side
    const s = torp(lies(0, 10), mine, cell(lies(0, 10), -5, 5), 0), at = mine ? 'him' : 'me', run = way(s, `s${90 + mine}`), met = run.find((r) => r.meets)
    assert.equal(run.flatMap((r) => r.turns ?? []).length, 1, 'once'); assert.equal(met?.meets, at); assert.equal(met.n, 6)
    let t = s; const seen = []; for (const r of run) { const { state, events } = rules.step(t, 'end'); seen.push(events.some((e) => e.t === 'turn' && e.id === `s${90 + mine}`) === !!r.turns); if (r.meets) assert.ok(events.some((e) => e.t === 'hit' && e.to === at && e.by === `s${90 + mine}`)); t = state } assert.ok(seen.every(Boolean), 'in the turn that was told')
  }
  const none = (s, id) => way(s, id).every((r) => !r.turns); assert.ok(none(torp(lies(14, 0), 1, cell(lies(14, 0), 6, 0), 0), 's91'), 'he lies ahead'); assert.ok(none(torp(lies(-6, 10), 1, cell(lies(-6, 10), 5, 3), 0), 's91'), 'he lies behind, and no quarter turn brings it there')
})

test('with a Throttle she goes one space more or less at once, once a turn and for no order, and he may do the same', () => { // the lead, 2026-12-23: what needs no order is what wins
  const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'], parts: ['telegraph'] })); Object.assign(s, { rubble: [], waits: 0, ships: [] }); s.orders = 0
  const goes = (t) => { const [[x, y], [a, b]] = [t.me.at, t.me.then.at]; return Math.abs(a - x) + Math.abs(b - y) }, was = goes(rules.see(s)), keys = (t) => rules.legal(t).map((k) => k.key).filter((k) => k.startsWith('ring:'))
  assert.deepEqual(keys(s).sort(), ['ring:-1', 'ring:1'], 'with no order left'); const t = rules.step(s, 'ring:1').state
  assert.equal(t.orders, 0); assert.equal(goes(rules.see(t)), was + 1); assert.deepEqual(keys(t), []); assert.equal(keys(press(t, 'end', 'his:')).length, 2, 'and again next turn')
  const h = structuredClone(s); h.him.parts = ['telegraph']; h.him.orders = 0; swap(h); assert.ok(canRing(h, 1)); ring(h, 1); assert.equal(h.orders, 0); assert.ok(!canRing(h, 1) && !canRing(h, -1))
})
test('a Spread leaves one bay as three side by side, drilled three more leave the bay across, and the board tells the way of each', () => { // the lead, 2026-12-23: nothing small gets round it
  for (const [id, sides] of [['spread', 1], ['spread2', 2]]) for (const b of [0, 1, 2]) {
    const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); Object.assign(s, { waits: 0, helm: null, rubble: [], hand: [{ uid: 'x', id }], bays: Array(6).fill(null), ships: [] })
    const t = press(s, `card:x:${b}`), { bays } = rules.see(t).me, after = press(t, 'end'), lanes = after.torps.filter((p) => p.mine).map((p) => { const [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][after.face], x = p.x - after.x, y = p.y - after.y; return [x * dx + y * dy, y * dx - x * dy] })
    assert.equal(bays.filter((c) => c.holds).length, sides); assert.ok(bays.filter((c) => c.holds).every((c) => c.runs.length === 3)); assert.equal(lanes.length, 3 * sides)
    for (const o of sides > 1 ? [-2, 2] : [-2]) { const at = lanes.filter((q) => q[1] === o).map((q) => q[0]).sort((x, y) => x - y); assert.deepEqual(at.map((n) => n - at[0]), [0, 1, 2], 'side by side') }
  }
})
test('torpedoes of one side fly past one another: three of a Spread that turn in one turn all reach him, hers and his', () => { // found by hand, 2026-12-23: the one behind ran into the one before it, and two of three were gone
  for (const mine of [1, 0]) {
    const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); Object.assign(s, { waits: 0, still: 1, helm: null, rubble: [], hand: [], bays: Array(6).fill(null), ships: [], torps: [] }); Object.assign(s.him, { still: 1, helm: null, parts: [], hand: [], bays: Array(6).fill(null), ships: [], face: s.face, lights: 40, lightsMax: 40 }); [s.him.x, s.him.y] = cell(s, 0, 9)
    for (const i of [0, 1, 2]) { const [x, y] = cell(s, -7 + i, mine ? 9 : 0); s.torps.push({ id: 90 + i, kind: 'torpedo', card: 'spread', mine, x, y, face: (s.face + 1) % 4, n: 2, run: 3, turns: 1, hull: 1 }) }
    let t = s; const hits = []; for (let i = 0; i < 4 && !rules.over(t); i++) { const { state, events } = rules.step(t, 'end'); hits.push(...events.filter((e) => e.t === 'hit' && e.to === (mine ? 'him' : 'me')).map((e) => e.by)); t = rules.over(state) ? state : press(state, 'his:') }
    assert.deepEqual(hits.sort(), ['s90', 's91', 's92'])
  }
})
test('a Pusher sent to the other great ship moves it a space, and the page has told where to', () => {
  let s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })); s.rubble = []; s.him.face = s.face; [s.him.x, s.him.y] = cell(s, 0, 7); shipIn(s, 'tug', cell(s, 0, 4)); s.waits = 1; s = press(s, 'his:')
  const way = rules.legal(s).find((k) => k.kind === 'send' && k.key.includes(':him:')); s = press(s, way.key); const v = rules.see(s), next = rules.see(press(s, 'end'))
  assert.deepEqual(next.him.cells, v.him.then.cells); const [dx, dy] = v.me.facing, off = (q) => -(q.at[0] - v.me.at[0]) * dy + (q.at[1] - v.me.at[1]) * dx; assert.equal(Math.abs(off(next.him)) - Math.abs(off(v.him)), 1)
})

test('whoever changes chairs takes everything along that is their own', () => {
  const s = { him: {}, foes: [], mates: [], torps: [], chair: 0, over: null }; for (const k of SIDE) { s[k] = `hers ${k}`; s.him[k] = `his ${k}` }
  swap(s); for (const k of SIDE) assert.deepEqual([s[k], s.him[k]], [`his ${k}`, `hers ${k}`], k)
})

test('orders thought out with another deal than the one that lies there are given as far as they can be', () => { // a captain's turn broke off on 2026-12-23: Scramble had drawn him a Guard Flight where he had counted on Fighters
  const s = rules.step(rules.start(1, MATCHES[0], 'hard', { deck: ['scramble2', 'fighters', 'guard', 'gun', 'gun', 'gun', 'gun'] }), 'his:').state, uid = 's.0'
  Object.assign(s, { hand: [{ uid, id: 'scramble2' }], deck: ['guard', 'fighters'], pile: [] }); const [fighters, guard] = G.marksOf(s, 'scramble2').length ? [s.next, s.next + 1] : assert.fail('nothing to scramble'), n = `${s.turn}.s`
  assert.deepEqual(G.real(s, [`card:${uid}:me`, `card:${n}${guard}:2`, `card:${n}${fighters}:2`]), [`card:${uid}:me`, `card:${n}${guard}:2`])
})

test('a flight whose way home closes is told while it can still come home, and to where; and when it cannot, no bay is named', () => { // a fresh player, 2026-12-23: "Send it to an open bay now, or it is lost" came when no bay was in reach any more, and cost them the card
  const home = (s) => rules.legal(s).some((k) => /^send:s\d+:b/.test(k.key)), end = (s) => rules.step(s, 'end').state, met = { bays: 0, nearer: 0, late: 0, quiet: 0 }
  for (const fuel of [1, 2]) for (const by of [0, 1]) for (let x = 1; x < 17; x += 3) for (let y = 0; y < 17; y += 2) {
    const s = board([['chaser', 16, 16, 0, { held: 3 }]], { ships: [['fighters', x, y, { fuel }]], helm: by ? { by, in: 1 } : null }); s.ships[0].on = 'here'; if (!rules.see(s).ships.length || rules.see(s).me.cells.some((c) => c[0] === x && c[1] === y)) continue
    const [q] = rules.homeward(s), id = rules.see(s).ships[0].id
    if (!q) { met.quiet++; assert.ok(home(end(s)), `${x},${y}, fuel ${fuel}: nothing is said, and next turn it cannot come home`) }
    else if (q.bays.length) { met.bays++; assert.ok(!end(s).ships.length || !home(end(s))); for (const b of q.bays) assert.ok(end(rules.step(s, `send:${id}:b${b}`).state).hand.some((c) => c.id === 'fighters'), `${x},${y}: sent to bay ${b} it is not aboard`) }
    else if (q.nearer.length) { met.nearer++; assert.ok(!home(s)); for (const c of q.nearer) assert.ok(home(end(rules.step(s, `send:${id}:c${c}`).state)), `${x},${y}: sent to ${c} it cannot come home next turn`) }
    else { met.late++; assert.ok(!home(s)) }
  }
  assert.ok(Object.values(met).every((n) => n > 3), JSON.stringify(met))
})
test('what a part has ready when a fight begins is there, for him as for her, and is no card of the deck', () => {
  const has = (parts, lineup = rules.LINEUPS[0].id) => rules.start(3, lineup, 'hard', { deck: rules.DECKS.first, parts }), all = (s) => [...s.hand.map((c) => c.id), ...s.deck, ...s.pile].sort(), bare = has([])
  const p = has(['patrol']), c = has(['escort']); assert.deepEqual(p.ships.map((q) => [q.kind, q.fuel]), [['fighters', CARDS.fighters.fuel + 1]]); assert.deepEqual(c.ships.map((q) => q.kind), ['frigate']); assert.deepEqual(all(p), all(bare))
  const his = Object.keys(rules.CAPTAIN_OF).find((id) => rules.CAPTAIN_OF[id].parts.includes('patrol')); assert.deepEqual(has([], his).him.ships.map((q) => q.kind), ['fighters'])
  for (const parts of [[], ['patrol'], ['escort'], ['deck2'], ['patrol', 'escort', 'deck2']]) { const most = parts.reduce((n, id) => n + (PARTS[id].out ?? 0), 5) // and it takes no place from the five of her deck (the lead, 23 December)
    const s = rules.now(has(parts)); while (s.ships.length < most) shipIn(s, 'corvette', cell(s, 0, 4)); assert.deepEqual(rules.see(s).out, [most, most]); s.bays[0] = { card: 'corvette', what: 'out', hull: 2 }; assert.equal(rules.step(s, 'end').state.ships.length, most, `${parts}: no more than ${most}`)
    const less = rules.now(has(parts)); while (less.ships.length < most - 1) shipIn(less, 'corvette', cell(less, 0, 4)); less.bays[0] = { card: 'corvette', what: 'out', hull: 2 }; assert.equal(rules.step(less, 'end').state.ships.length, most)
  }
})
test('Bulkheads: no turn takes more than so much hull, by whatever comes in it, his as hers, and the page says so', () => {
  const most = PARTS.bulkheads.most, end = (parts, his, bow = false) => {
    const s = rules.now(rules.start(1, 'match.fullside', 'hard', { deck: ['gun'], parts })); Object.assign(s, { waits: 0, hand: [], rubble: [], ships: [], bays: Array(6).fill(null) }); Object.assign(s.him, { hand: [], ships: [], parts: his, lights: 16, lightsMax: 16, fire: 0, bays: Array(6).fill(null) }); [s.him.x, s.him.y] = cell(s, bow ? 0 : 1, 9); s.him.face = s.face
    const torp = (o, n, mine) => { const [x, y] = cell(s, 0, o); return { id: s.next++, kind: 'torpedo', x, y, face: (s.face + (mine ? 1 : 3)) % 4, run: 3, n, mine } }
    s.torps = bow ? [torp(3, 9, false)] : [torp(5, 9, true), torp(4, 9, true)]; const v = rules.see(s), t = rules.step(s, 'end').state; return { v, t }
  }
  const with3 = end([], ['bulkheads']), without = end([], []); assert.equal(16 - with3.t.him.lights, most); assert.ok(16 - without.t.him.lights > most, `without: ${16 - without.t.him.lights}`)
  assert.equal(with3.v.him.armor.port.hull + with3.v.him.armor.starboard.hull, most); assert.equal(with3.v.him.most, most); assert.equal(without.v.him.most, undefined)
  const hers = end(['bulkheads'], [], true), bare = end([], [], true), had = hers.v.me.hull; assert.equal(had - hers.t.lights, most); assert.ok(had - bare.t.lights > most); assert.equal(hers.v.me.most, most)
})

test('with a Repair Crew a hit shuts no bay and breaks nothing that lies in it, his as hers', () => { // letter 42 of the lead, 2026-12-23
  for (const his of [false, true]) for (const parts of [[], ['crew']]) {
    const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'], parts: [] })), hit = his ? s.him : s; Object.assign(s, { rubble: [], waits: 0, torps: [], ships: [] }); s.him.ships = []; for (const q of [s, s.him]) Object.assign(q, { hand: [], parts: [], bays: Array(6).fill(null) })
    hit.parts = parts; hit.bays = Array(6).fill(null).map(() => ({ card: 'gun', what: 'gun', hull: 1 }))
    const strike = () => { const [x, y] = cell(s, 0, 2); s.torps.push({ id: s.next++, kind: 'torpedo', x, y, face: (s.face + 3) % 4, mine: 0, card: 'torpedo', n: 9, run: 3, turns: 0, hull: 1 }) }; if (his) them(s, strike); else strike()
    const t = press(s, 'end'), q = his ? t.him : t, there = q.bays.slice(3).filter(Boolean).length, shut = q.shut.slice(3).filter(Boolean).length; assert.deepEqual([there, shut], parts.length ? [3, 0] : [2, 1], `${his ? 'his' : 'hers'} ${parts}`); assert.equal(q.lights, hit.lights)
  }
})

test('with a Repair Crew a ship sent home goes out again the same turn for no order, whole and loaded, his as hers', () => { // the lead, 2026-12-23: that gives going home its reason
  const spent = (parts, his) => {
    const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'], parts })), own = his ? s.him : s; Object.assign(s, { rubble: [], waits: his ? 1 : 0 }); s.him.parts = parts
    for (const q of [s, s.him]) Object.assign(q, { hand: [], ships: [], bays: Array(6).fill(null), orders: 3 })
    const there = () => { shipIn(s, 'bombers', cell(s, 0, -3)); s.ships[0].load = 0 }; if (his) them(s, there); else there()
    const h = press(s, his ? `his:send:s${own.ships[0].id}:b1` : `send:s${own.ships[0].id}:b1`), q = his ? h.him : h; assert.equal(q.ships.length, 0); assert.equal(q.hand.length, 1)
    return q
  }
  for (const parts of [[], ['crew']]) { const s = spent(parts, false), t = press(s, `card:${s.hand[0].uid}:4`, 'end'); assert.equal(press(s, `card:${s.hand[0].uid}:4`).orders, parts.length ? 3 : 2); assert.equal(t.ships.find((p) => p.card === 'bombers').load, CARDS.bombers.loads) }
  const his = (parts) => spent(parts, true).hand[0].free; assert.deepEqual([his([]), his(['crew'])], [0, 1])
})
test('the Launch Rail works on the bay it hangs at and says which one, his on his port bow bay, and so does hers in a match that began before that', () => {
  const begin = (deck, bay) => { const sits = Array(6).fill(null); sits[bay] = 'catapult'; return { ...rules.start(3, 'match.headlong', 'hard', { deck: Array(9).fill(deck), parts: ['catapult'], sits }), waits: 0 } }
  const at = (s, b) => { const { uid } = s.hand.find((c) => !c.part), key = `card:${uid}:${b}`; return rules.legal(s).some((k) => k.key === key) ? rules.step(s, key).state : null }
  const works = (s) => [0, 1, 2, 3, 4, 5].filter((b) => at(s, b)?.ships.length > s.ships.length), barred = (s) => [0, 1, 2, 3, 4, 5].filter((b) => !at(s, b))
  for (let bay = 0; bay < 6; bay++) {
    const s = begin('corvette', bay), { works: own, ...old } = s, [hung] = rules.see(s).me.parts, says = (b) => WORDS.hung('catapult', b).text; assert.deepEqual([works(s), barred(begin('gun', bay)), works(old)], [[bay], [bay], [0]])
    assert.deepEqual([hung.bay, hung.works, rules.see(old).me.parts[0].works], [bay, bay, 0]); assert.deepEqual(rules.whole({ ...old, launch: bay }), s) /* a match saved in the hours when only this part had a bay of its own */; assert.match(says(bay), new RegExp(`her ${rules.ROAD.bays[bay]} bay`)); const both = at(begin('spread2', bay), (bay + 3) % 6); assert.deepEqual(both.bays.flatMap((c, b) => (c ? [b] : [])), [(bay + 3) % 6], 'what comes to it from the bay across leaves as well')
  }
  const his = rules.now(begin('corvette', 4)); his.him.parts = ['deck2', 'catapult']; his.him.hand = [{ uid: 'x', id: 'corvette' }]; const t = rules.turned(his); assert.deepEqual([0, 1, 4].map((b) => rules.step(t, `card:x:${b}`).state.ships.length - t.ships.length), [1, 0, 0])
})
test('Standing Patrol and Standing Escort have their ship out beside the bay they hang at and say which one; his lies where it always did', () => {
  const side = (s, p) => { const [t, o] = rel(s, p.x, p.y); return [o < 0 ? 0 : 3, t] }
  for (const [part, card] of [['patrol', 'fighters'], ['escort', 'frigate']]) {
    const begin = (sits) => rules.start(3, 'match.interceptor', 'hard', { deck: rules.DECKS.first, parts: [part], sits }), ahead = []
    for (let bay = 0; bay < 6; bay++) { const s = begin(Array(6).fill(null).with(bay, part)), [p] = s.ships, [hung] = rules.see(s).me.parts, [at, t] = side(s, p); assert.deepEqual([s.ships.length, p.card, at, hung.bay, hung.works], [1, card, bay - (bay % 3), bay, bay]); ahead.push(t); assert.match(WORDS.hung(part, bay).text, new RegExp(`her ${rules.ROAD.bays[bay]} bay`)); assert.match(WORDS.hung(part, bay).brief, /her .* bay/) }
    for (const b of [0, 3]) assert.ok(ahead[b] > ahead[b + 1] && ahead[b + 1] > ahead[b + 2], `${part}: ${ahead}`)
    const { works, ...old } = begin(Array(6).fill(null).with(5, part)); assert.equal(rules.see(old).me.parts[0].works, PARTS[part].bay) // a match that began before that says where its ship did come out
    const [a, b] = [0, 5].map((bay) => begin(Array(6).fill(null).with(bay, part)).him.ships.map((q) => [q.card, q.x, q.y])); assert.deepEqual(a, b); assert.equal(a.length, 1); if (part === 'patrol') { const h = rules.turned(begin(Array(6).fill(null).with(5, part))); assert.deepEqual(side(h, h.ships[0]), [0, ahead[1]], 'his, at his port middle bay') }
  }
})
test('Side Plates, Mine Rack and Deck Guard do what they say', () => {
  const has = (part) => rules.start(3, rules.LINEUPS[0].id, 'regular', { deck: [], parts: [part] }); assert.deepEqual(['port', 'starboard', 'bow', 'stern'].map((q) => rules.see(has('plates')).me.armor[q].armor), [1, 1, 0, 0])
  let s = has('rack'); for (let i = 1; i <= 6 && !rules.over(s); i++) { // hers and his: every second turn a Mine beside the five; laid it goes out, and laid or not it comes into no pile (the lead, 23 December: "one has to feel it")
    const more = (q) => q.hand.filter((c) => c.part).map((c) => c.id); assert.deepEqual(more(s), (i - 1) % PARTS.rack.every ? [] : ['mine'], `turn ${i}`); const at = rules.legal(s).filter((q) => q.key.startsWith(`card:${i}.p:`)); if (i === 1) { assert.equal(at.filter((q) => q.to.own).length, 6); assert.ok(at.some((q) => rules.step(rules.step(s, q.key).state, 'end').state.torps.some((r) => r.kind === 'mine' && r.mine)), 'laid, it goes out'); s = rules.step(s, at[0].key).state }
    const { state } = rules.step(s, 'end'); assert.ok(![...state.pile, ...state.deck].includes('mine')); s = state
  }
  assert.deepEqual(rules.start(1, 'match.ambush', 'hard', { deck: ['gun'] }).him.hand.filter((c) => c.part).map((c) => c.id), ['mine'])
  const guard = board([['chaser', 8, 8, 0]]), [f] = guard.foes, cells = rules.see(guard).me.cells, bare = rules.step(guard, 'end').events, beside = rules.see(guard).foes[0].cells.some(([x, y]) => cells.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) === 1)); assert.ok(beside, `${f.kind} lies beside her`)
  assert.equal(rules.step({ ...guard, parts: ['rail'] }, 'end').events.filter((e) => e.t === 'hit' && e.by === 'rail').length, 1); assert.ok(!bare.some((e) => e.by === 'rail'))
})

test('whoever has rammed lies still the whole next turn: no Full Burn takes him into her again before a swing of hers is done', () => { // the lead by hand and a fresh player, 2026-12-23: rammed for 7, he burned, rammed for 7, lost from whole in two turns, and no order could save her
  const s = rules.start(3, 'match.headlong'), h = s.him; Object.assign(s, { helm: null, rubble: [], face: 0 }); Object.assign(h, { face: 1, x: s.x, y: s.y - 6, hand: [], deck: ['ahead', 'ahead2', 'ahead', 'ahead2', 'ahead'], pile: [] })
  let { state, events } = rules.step(press(s, 'his'), 'end'); assert.ok(events.some((e) => e.t === 'ram' && e.by === 'him' && e.to === 'me'))
  const his = rules.turned(state), at = [state.him.x + state.ox, state.him.y + state.oy]; assert.ok(his.hand.length && his.hand.every((c) => c.id.startsWith('ahead')))
  assert.ok(!rules.legal(his).some((k) => (k.key ?? k).startsWith('card:')), 'he cannot burn'); assert.ok(rules.refuses(his, his.hand[0].uid).every((q) => /lies still/.test(q.why)), 'and it says why')
  const next = rules.step(press(state, 'his'), 'end'); assert.ok(!next.events.some((e) => e.t === 'ram')); assert.deepEqual([next.state.him.x + next.state.ox, next.state.him.y + next.state.oy], at)
})

test('under the upgraded Full Burn a ram does not stop her: she pushes him on, and the preview says what it takes; his is the same', () => { // 23 December: the deck of the ram had no turn that makes one laugh
  const begin = (t, face, who, stuck) => { const s = rules.now(rules.start(1, 'match.headlong', 'hard', { deck: ['gun'] })), at = cell(s, t, 0); Object.assign(s, { rubble: [], torps: [], ships: [], hand: [], waits: 0, helm: null, speed: 0 }); Object.assign(s.him, { x: at[0], y: at[1], face: (s.face + face) % 4, ships: [], hand: [], parts: [], helm: null, speed: 0, bays: Array(6).fill(null), lights: 30, lightsMax: 30 }); s.lights = s.lightsMax = 30
    const [a, b] = who === 'me' ? [s, s.him] : [s.him, s]; if (who === 'him') { [a.x, a.y, a.face, b.x, b.y, b.face] = [b.x, b.y, b.face, a.x, a.y, a.face] } Object.assign(a, { dash: 4, stuck }); b.speed = face === 2 ? 2 : 0; return s } // bow against bow only while both of them go
  for (const who of ['me', 'him']) for (const [t, face, stuck, takes, on, she] of [[6, 1, 0, 9, 3, 4], [6, 1, 1, 5, 1, 1], [5, 3, 0, 11, 4, 4], [7, 2, 0, 8, 4, 4], [7, 2, 1, 1, 0, 0]] /* so far off, how he lies, plain or not: what it takes, how far he is pushed, how far she goes */) {
    const s = begin(t, face, who, stuck), v = rules.see(s), { state } = rules.step(s, 'end'), other = who === 'me' ? state.him : state, own = who === 'me' ? state : state.him, was = who === 'me' ? [s.him, s] : [s, s.him], far = (q, p) => Math.abs(q.x + state.ox - p.x - s.ox) + Math.abs(q.y + state.oy - p.y - s.oy), told = `${who} ${t} ${face} ${stuck}`
    assert.equal(30 - other.lights, takes, told); assert.equal(v.ram.to, takes, told); assert.deepEqual([far(other, was[0]), far(own, was[1])], [on, she], told); assert.equal(own.still, 1, `${told}: it lies still the next turn`) }
})

test('whoever lies in wait comes, from the turn he has or as soon as she is near', () => { // the players hand, 2026-12-23: Ambush went along behind his rubble and got away in 10 of 18 matches
  const { then } = rules.CAPTAIN_OF['match.ambush'], far = rules.start(3, 'match.ambush'), near = rules.start(3, 'match.ambush'); far.him.x = far.x; far.him.y = far.y + (far.y < 22 ? 18 : -18); near.him.x = near.x + then.near; near.him.y = near.y; assert.ok(then.from > 2)
  const on = (s) => rules.step(press(s, 'his'), 'end').state; assert.notDeepEqual(rules.see(on(far)).him.temper, then.temper); assert.deepEqual(rules.see(on(near)).him.temper, then.temper)
  let s = far; while (s.turn < then.from) s = on(s); assert.deepEqual(rules.see(s).him.temper, then.temper)
})

test('a captain who comes for her makes one space more than she does from the turn he has, and she sees it the turn before', () => { // the lead, 2026-12-23: a third of the matches of act 1 were ended by the clock, for of two that are as fast the one who runs is never met
  const { chase } = rules.CAPTAIN_OF['match.fullside'], on = (s) => rules.step(press(s, 'his'), 'end').state; let s = rules.start(3, 'match.fullside'); const run = (s) => { s.him.hand = []; s.him.deck = []; s.him.pile = []; s.him.helm = null; s.rubble = []; return s } // he has nothing to do but go
  while (s.turn < chase - 1) s = on(run(s))
  s = press(run(s), 'his'); assert.equal(s.him.speed, s.speed); const told = rules.see(s).him.cone.find((c) => !c.by).cells.map(String).sort(), next = rules.step(s, 'end').state
  assert.equal(next.him.speed, next.speed + 1); assert.deepEqual(rules.see(press(run(next), 'his')).him.then.cells.map(String).sort(), told)
})
test('who comes later to a captain comes on the turn it is due, and is told for two turns before', () => { // 23 December: with nobody else out it came at once, as in a fight with small foes alone
  let s = rules.start(2, 'match.crossing'); const seen = []; while (s.turn < 4) { seen.push([s.foes.length, rules.see(s).comes[0]?.in ?? 0]); s = rules.step(press(s, 'his:'), 'end').state }
  assert.deepEqual(seen, [[0, 2], [0, 1], [1, 0]])
})
test('the mines a captain has laid before the match lie there on turn one, turned about as he is, and none is his to meet at once', () => {
  const sides = new Set(); for (let seed = 1; seed <= 8; seed++) { const s = rules.start(seed, 'match.belt'), lie = rules.see(s).small.filter((q) => q.kind === 'mine'), at = lie.map((q) => rel(s, q.at[0] - s.ox, q.at[1] - s.oy)), m = Math.sign(rel(s, s.him.x, s.him.y)[1]); sides.add(m)
    assert.equal(lie.length, rules.CAPTAIN_OF['match.belt'].laid.length); assert.ok(lie.every((q) => !q.mine)); assert.equal(Math.sign(at[0][1]), m, 'the first lies on the side he comes from'); assert.equal(rules.losses(s, 1)[0].n, 0) }
  assert.equal(sides.size, 2)
})
test('the torpedoes a captain has sent before the match are on their way on turn one, turned about as he is, and nothing of them costs her that turn', () => { // 24 December: `sent`
  const sides = new Set(); for (let seed = 1; seed <= 8; seed++) { const s = newFight(seed, [], { deck: Array(8).fill('gun'), captain: { hull: 12, deck: ['gun'], at: [8, -8, 0], sent: [['slow', 8, 8, 3], ['torpedo2', 14, -2, 2]] } }), [, his] = rel(s, s.him.x, s.him.y), m = -Math.sign(his); sides.add(m)
    assert.deepEqual(s.torps.map((q) => { const [t, o] = rel(s, q.x, q.y); return [q.card, q.mine, t, (o - his) * m, (q.face - s.face + 4) % 4] }), [['slow', 0, 8, 16, m > 0 ? 3 : 1], ['torpedo2', 0, 14, 6, 2]]); assert.equal(rules.losses(s, 1)[0].n, 0) }
  assert.equal(sides.size, 2)
})
test('what a captain has from a later turn on is told from the first turn, at his ship two turns before, and is his from that turn on and not before, also when she left it lying', () => { // The Other One, letter 36 of the lead, 2026-12-23: "what grows, grows from turn five on", "one thing one can see coming"
  const { later: { from, parts: [part] } } = rules.CAPTAIN_OF['match.other'], seen = []; let s = rules.start(4, 'match.other', 'hard', { deck: ['gun'], parts: [], left: [part, 'rack', 'catapult', 'telegraph'] }); assert.ok(s.him.parts.length > 6 && !s.him.parts.includes(part))
  while (s.turn <= from) { const { him } = rules.see(s); seen.push([him.later?.in ?? 0, !!him.later?.told, him.parts.some((p) => p.id === part)]); assert.deepEqual(him.parts.map((p) => p.id), s.him.parts); const { state, events } = rules.step(press(s, 'his:'), 'end'); assert.equal(events.some((e) => e.what === 'part' && e.id === part && e.his), s.turn === from - 1); s = state }
  assert.deepEqual(seen, Array.from({ length: from }, (_, i) => [from - 1 - i, i >= from - 3 && i < from - 1, i === from - 1]))
})
test('what a side hits is told when the guns of that bay have fired, one bay after the other', () => { // 2026-12-23: how strong a shot was stood in the place of when it lands, and three bays of his were hit in one moment
  const s = rules.start(5, 'match.headlong'), h = s.him, gun = { card: 'gun', what: 'gun', hull: 1 }; Object.assign(s, { helm: null, rubble: [], face: 0, bays: [null, null, null, { ...gun }, { ...gun }, { ...gun }] }); Object.assign(h, { helm: null, face: 2, x: s.x, y: s.y + 5, bays: [null, null, null, { card: 'torpedo', what: 'torpedo', hull: 1 }, { card: 'corvette', what: 'out', hull: 2 }, { ...gun }], hand: [], deck: [], dash: 0 })
  const before = press(press(s, 'his'), 'fire'), side = acts(rules.step(before, 'end').events, bodies(rules.see(before))).find((a) => a.do === 'side' && a.id === 'me'), hits = side.does.filter((d) => d.t === 'hit')
  assert.deepEqual(hits.map((d) => [Math.round(d.f * side.lines.length), d.open]), [[2, true], [5, true], [7, true]]); assert.deepEqual(side.lines.map((l) => l.bay), [3, 3, 4, 4, 4, 5, 5])
})
test('a small ship that is lost while it shoots shoots in the same moment, and is not on the board again after it', () => { // 2026-12-23: two Corvettes shot at each other, the one that was lost first stood up again to shoot and stayed there until the turn was over
  const s = rules.start(5, 'match.headlong'), h = s.him, corvette = (id, y) => ({ id, kind: 'corvette', card: 'corvette', x: s.x, y, face: 0, hull: 2, of: 2, go: 3, fuel: null, load: 0, guard: 0, sent: 0, on: null, keep: [0, 2], bay: null, prey: null, boarded: 0, age: 1, struck: 0 })
  Object.assign(s, { helm: null, rubble: [], ships: [corvette(901, s.y + 4)] }); Object.assign(h, { helm: null, face: 2, x: s.x, y: s.y + 12, hand: [], deck: [], dash: 0, ships: [corvette(902, s.y + 5)] })
  const before = press(s, 'his'), told = acts(rules.step(before, 'end').events, bodies(rules.see(before))), work = told.filter((a) => a.do === 'work'), ends = (a) => a.does.filter((d) => d.t === 'gone').map((d) => d.id)
  assert.equal(work.length, 1); assert.deepEqual([work[0].id, work[0].same.id].sort(), ['s901', 's902']); assert.deepEqual([...ends(work[0]), ...ends(work[0].same)].sort(), ['s901', 's902']); assert.deepEqual([...work[0].does, ...work[0].same.does].map((d) => d.f), [1, 1, 1, 1])
})
test('a great ship that is lost, his or hers, is told as the last thing of the turn and lies there afterwards', () => { // the lead and two players, 2026-12-23: a beaten captain was simply gone, and her own end was not told at all
  for (const who of ['him', 'me']) {
    const s = rules.start(3, 'match.headlong'), h = s.him, [a, b] = who === 'him' ? [s, h] : [h, s]; s.helm = null; s.rubble = []; h.hand = []; h.deck = [] /* he sends nobody between the two */; a.face = 0; b.face = 1; b.x = a.x + 6; b.y = a.y; b.lights = 1; b.still = 2 // one bow goes into the other's side
    const before = press(s, 'his'), { state, events } = rules.step(before, 'end'), told = acts(events, bodies(rules.see(before)))
    assert.equal(rules.over(state), who === 'him' ? 'won' : 'lost'); assert.deepEqual([told.at(-1).do, told.at(-1).id], ['dies', who]); assert.ok(bodies(rules.see(state)).some((q) => q.id === who && q.hull <= 0))
  }
})
test('what he does next turn with what lies open is not more than the most that is told, but in one turn of a hundred and by a little', () => { // a fresh player, 2026-12-23: "next turn -1", and it was 7
  const names = Object.keys(rules.CAPTAIN_OF), kinds = ['send', 'twice', 'fire', 'load'], open = (q) => kinds.includes(q.kind) || /^(ring|tugs):/.test(q.key); // everything but his cards and the Combat Mass: those stand in `laid` and at the way that needs them
  let turns = 0, worse = 0; const low = [] // a turn that was told too low: the worst of it
  for (let seed = 1; turns < 200; seed++) {
    const die = dice(seed * 31), deck = Array.from({ length: 14 }, () => ALL[Math.floor(die() * ALL.length)]), pick = (list) => list[Math.floor(die() * list.length)]
    let s = rules.start(seed, names[seed % names.length], 'hard', { deck, parts: Object.keys(PARTS).filter(() => die() < 0.1) })
    for (let i = 0; i < 120 && !rules.over(s); i++) {
      if (s.waits) { s = press(s, `his:${hisKeys(s, die).join(';')}`); continue }
      const { key } = pick(rules.legal(s).filter((q) => !q.again)); if (key !== 'end') { s = press(s, key); continue }
      const { sure, most, by } = rules.see(s).later ?? {}, next = press(s, 'end'); if (most === undefined || rules.over(next)) { s = next; continue }
      turns++; assert.ok(most >= sure); assert.equal(by.reduce((n, q) => n + q.hull, 0), most)
      let over = null; for (let j = 0; j < 6; j++) {
        const keys = []; let t = rules.turned(next); for (let k = 0; k < 9; k++) { const may = rules.legal(t).filter((q) => open(q) && !q.again); if (!may.length) break; const q = pick(may); keys.push(q.key); t = press(t, q.key) }
        const { events } = rules.step(rules.afloat(press(next, `his:${keys.join(';')}`)), 'end'), n = events.reduce((a, e) => a + (e.t === 'hit' && e.to === 'me' ? e.dmg : e.t === 'ram' ? (e.to === 'him' ? e.cost : e.dmg) : 0), 0)
        const by = Math.min(n, next.lights) - most /* the count stops at her end */; if (by > (over?.by ?? 0)) over = { by, says: `${seed}, turn ${s.turn}: told ${sure} to ${most}, came ${n} by ${keys.join(' ')}` }; if (n > sure) worse++
      }
      if (over) low.push(over)
      s = next
    }
  }
  // It is a search: of 1000 turns two or three are told too low (later.mjs), by one or two. More of them, or further off, is a kind of order that it does not know
  assert.ok(low.length <= turns / 100 && low.every((q) => q.by <= 3), `${low.length} of ${turns} turns: ${low.map((q) => q.says).join('; ')}`)
  assert.ok(worse > 20, `more than what was sure came ${worse} times`)
})
// A fight in which he has only what is given here: what later says is played through, and has to come out so.
const only = (more, his) => { const s = rules.now(rules.start(1, 'match.onepass', 'hard', { deck: ['gun'] })); Object.assign(s, { waits: 0, helm: null, face: 0, rubble: [], ships: [], torps: [], hand: [], ...more }); Object.assign(s.him, { helm: null, hand: [], deck: [], pile: [], ships: [], bays: Array(6).fill(null), ...his }); return s }
const guarding = (id, x, y) => ({ id, kind: 'corvette', card: 'corvette', x, y, face: 2, hull: 2, of: 2, go: 3, fuel: null, load: 0, guard: 0, sent: 0, on: null, keep: [0, 2], bay: null, prey: null, boarded: 0, age: 1, struck: 0 })
const abeam = (more = {}, his = {}) => only({ x: 19, y: 23, speed: 2, lights: 16, lightsMax: 30, ...more }, { face: 2, x: 23, y: 27, speed: 3, bays: [null, null, null, null, { card: 'gun2', what: 'gun', hull: 2 }, null], deck: ['gun2'], ships: [guarding(901, 20, 25), guarding(902, 20, 29), guarding(903, 23, 29)], ...his })
test('what he can do only by his Throttle is told at that way, with what he needs for it, and comes to just that', () => { // 2026-12-24: the reckoning beside the rules knew nothing of the Throttle, and he ran into her stern for 5 where it had said 0
  const s = only({ speed: 2 }, { face: 0, x: 0, y: 0, speed: 2 }); s.him.x = s.x - 7; s.him.y = s.y
  const { most, sure, ways: all } = rules.see(s).later, way = all.find((w) => w.go === 3), next = press(s, 'end')
  assert.deepEqual([sure, ...all.filter((w) => !w.needs).map((w) => w.most)].filter(Boolean), []); assert.deepEqual([way.needs, way.who.map((q) => [q.id, q.side])], [['telegraph'], [['ram', 'stern']]]); assert.ok(way.most > 0); assert.equal(most, way.most)
  assert.equal(next.lights - press(next, 'his:ring:1', 'end').lights, way.most); assert.equal(press(next, 'his:', 'end').lights, next.lights)
})
test('a mine that a Minelayer of his leaves right under her is told the turn before, and the Minelayer is who brings it', () => { // 2026-12-24: with one lying before her bow it said 0, and 4 came
  for (const [card, o] of [['layer', 0], ['layer2', 0], ['layer2', 2]]) { // a bettered one leaves three, across the way it goes: also from beside her way
    const s = only({ speed: 2, lights: 12 }, { face: 0, speed: 1 }); s.him.x = s.x - 12; s.him.y = s.y - 9; s.him.ships = [{ ...guarding(901, ...cell(s, 6, o)), kind: card, card, hull: 1, of: 1, on: 'here' }]
    const { sure, most, by } = rules.see(s).later, next = press(s, 'end'), all = rules.legal(rules.turned(next)).filter((q) => q.key.startsWith('send:s901:c')).map((q) => next.lights - press(next, `his:${q.key}`, 'end').lights)
    assert.equal(sure, 0); assert.ok(most > 0); assert.equal(most, Math.max(...all)); assert.deepEqual(by.map((q) => [q.id, q.hull]), [['s901', most]])
  }
})
test('what his Hauler can bring to her is told the turn before: a torpedo that would run past her, a mine on her way, and with a Hauler that he lays', () => { // 2026-12-24: of 55 turns of The Other One with a Hauler and something to haul, five were told too low, by up to four
  const s = only({ speed: 2, lights: 12 }, { face: 0, speed: 1 }), thing = (kind, at) => ({ id: 902, kind, card: kind, x: at[0], y: at[1], face: s.face, n: 4, run: 3, turns: 0, hull: 1, mine: 0 }), astern = thing('torpedo', cell(s, -8, 3)) /* it runs past her side */; Object.assign(s.him, { x: s.x - 12, y: s.y - 9 })
  const comes = (t, ...keys) => { const next = press(t, 'end'); return next.lights - press(next, `his:${keys.join(';')}`, 'end').lights }, hauls = (t, id) => rules.legal(rules.turned(press(t, 'end'))).filter((q) => q.to?.along === 's902' && q.key.startsWith(id)).map((q) => comes(t, q.key))
  for (const [q, at] of [[astern, [-8, 5]], [thing('mine', cell(s, 6, 4)), [6, 6]]]) {
    const t = { ...s, torps: [q], him: { ...s.him, ships: [{ ...guarding(901, ...cell(s, ...at)), kind: 'hauler', card: 'hauler', go: 4, on: 'here' }] } }, { sure, most, by } = rules.see(t).later
    assert.equal(sure, 0); assert.ok(most > 0); assert.equal(most, Math.max(...hauls(t, 'send:s901:'))); assert.deepEqual(by.map((r) => [r.id, r.hull]), [['s902', most]])
  }
  const [x, y] = cell(s, -7, 8), t = { ...s, torps: [astern], him: { ...s.him, x, y, face: s.face, speed: 1, deck: ['hauler'] } }, { most, laid } = rules.see(t).later, next = press(t, 'end'), { uid } = next.him.hand[0]
  const best = Math.max(...[0, 1, 2, 3, 4, 5].flatMap((b) => { const out = press(rules.turned(next), `card:${uid}:${b}`); return rules.legal(out).filter((q) => q.to?.along === 's902').map((q) => comes(t, `card:${uid}:${b}`, q.key)) }))
  assert.equal(most, 0); assert.ok(best > 0); assert.deepEqual([laid.n, laid.cards], [best, ['hauler']])
})
test('a ship of hers that lies before his gun is told as no shelter when one of his can take it away first, also where neither the shot nor that one does anything alone', () => { // 2026-12-24: a Pod took the Decoy before his gun and he fired, 6 came, and it had said 0
  const s = abeam({ ships: [{ ...guarding(77, 20, 25), kind: 'decoy2', card: 'decoy2', hull: 3, of: 3, on: 'here' }] }, { parts: [], deck: [], ships: [{ ...guarding(901, 19, 25), kind: 'boat', card: 'boat', hull: 1, of: 1, on: 'here' }] })
  const { most } = rules.see(s).later, next = press(s, 'end'), took = (keys) => next.lights - press(next, `his:${keys}`, 'end').lights
  assert.equal(took('fire'), 0); assert.equal(took('send:s901:s77;twice:s901'), 0); const n = took('send:s901:s77;twice:s901;fire'); assert.ok(n > 0); assert.ok(most >= n, `told ${most}, came ${n}`)
})
test('her Guard Flight stops the first of two shots, and what the second does is told, also where each of them alone does nothing', () => { // 2026-12-24: two guns that both had to be loaded, 5 came, and it had said 0
  const s = abeam({ ships: [{ ...guarding(77, 19, 21), kind: 'guard', card: 'guard', hull: 1, of: 1, guard: 1, on: 'here', keep: [0, -2] }] }, { parts: [], deck: [], ships: [], bays: Array(6).fill(null), guns: [null, null, null, 'long2', 'long2', null] })
  const { most } = rules.see(s).later, next = press(s, 'end'), took = (keys) => next.lights - press(next, `his:${keys}`, 'end').lights
  assert.equal(took('load:3;fire'), 0); assert.equal(took('load:4;fire'), 0); const n = took('load:3;load:4;fire'); assert.ok(n > 0); assert.ok(most >= n, `told ${most}, came ${n}`)
})
test('one of his that a Grapple holds is told with what it does where it lies, also twice', () => { // 2026-12-24: a Corvette at her side was held, worked twice, and was in no number
  const s = only({ speed: 2, lights: 12 }, { face: 0, speed: 1 }); s.him.x = s.x - 12; s.him.y = s.y - 9; s.him.ships = [{ ...guarding(901, ...cell(s, 0, 2)), held: 3, on: 'him', last: { id: 'him', at: 4 } }]
  const { most } = rules.see(s).later, next = press(s, 'end'); assert.ok(most > 0); assert.equal(next.lights - press(next, 'his:twice:s901', 'end').lights, most)
})
test('her end by a card he may lay is told the turn before, apart from what lies open, with the card', () => { // 2026-12-24: a gun laid and fired in the same turn was in no number at all
  const s = abeam(), { most, left, laid } = rules.see(s).later, next = press(s, 'end'), [{ uid }] = next.him.hand
  assert.ok(most < left); assert.ok(laid.n >= left); assert.deepEqual(laid.cards, ['gun2']); assert.equal(left, next.lights)
  assert.equal(rules.over(press(next, 'his:twice:s901', 'end')), null); assert.equal(rules.over(press(next, `his:card:${uid}:5;twice:s901`, 'end')), 'lost')
})
test('what is told of next turn stops at what her Bulkheads let through', () => { // 2026-12-24: it said 24 where 4 came
  const bare = rules.see(abeam()).later, kept = rules.see(abeam({ parts: ['bulkheads'] })).later
  assert.ok(bare.most > PARTS.bulkheads.most); assert.equal(kept.most, PARTS.bulkheads.most); assert.ok(kept.ways.every((w) => (w.most ?? 0) <= PARTS.bulkheads.most))
})
test('what is told of next turn says nothing of what he holds: the same cards in his hand, his deck or his pile give the same', () => {
  const told = [{ deck: ['gun2', 'guard2'] }, { deck: ['guard2'], pile: ['gun2'] }, { deck: ['guard2'], hand: [{ uid: '9.1', id: 'gun2' }] }].map((his) => JSON.stringify(rules.see(abeam({}, his)).later))
  assert.match(told[0], /"cards":\["gun2"\]/); assert.equal(told[1], told[0]); assert.equal(told[2], told[0])
})
test('what is told of next turn can be thought out bit by bit, and is kept for the state', () => {
  const s = abeam(); assert.equal(rules.loomed(s), undefined); let bits = 0; for (const _ of rules.looming(s)) bits++
  assert.ok(bits > 3); assert.equal(rules.loomed(s), rules.see(s).later)
})
