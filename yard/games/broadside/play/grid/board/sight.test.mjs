// node --test grid/board/sight.test.mjs, from play/. What stands on the board, on both hulls and on End turn is read from one table (sight.js): it has to say what End turn then does.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as rules from '../shadow/rules.mjs'
import { dull } from '../shadow/captain.mjs' // he gives plain orders
import { CARDS } from '../shadow/cards.mjs'
import { whole } from '../shadow/duel.mjs'
import { bodies, future } from './future.js'
import { sight } from './sight.js'

const dice = (seed) => () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x7fffffff }, sum = (l, f) => l.reduce((n, q) => n + f(q), 0)
const ALL = Object.keys(CARDS).filter((id) => !['jammed', 'claw'].includes(id)), HERS = new Set(['card', 'send', 'fire', 'helm', 'twice', 'load'])
const SMALL = Object.keys(rules.FOES_OF).filter((id) => !rules.CAPTAIN_OF[id]), LARGE = Object.keys(rules.CAPTAIN_OF)
/** Every state before an End turn in fights by random keys of hers, with any card there is in her deck. */
function* ends(n, lineups) {
  for (let seed = 1; seed <= n; seed++) {
    const die = dice(seed * 91), deck = [...rules.DECKS.first, ...Array.from({ length: 10 }, () => ALL[Math.floor(die() * ALL.length)])]; let s = rules.start(seed, lineups[seed % lineups.length], 'hard', { deck })
    for (let i = 0; i < 200 && !rules.over(s); i++) {
      if (s.waits) { s = rules.step(s, `his:${dull(rules.veiled(rules.turned(s))).filter((k) => k !== 'end').join(';')}`).state; continue }
      const keys = rules.legal(s).filter((k) => HERS.has(k.kind) && !k.again); if (!keys.length || die() < 0.16) { yield s; s = rules.step(s, 'end').state } else s = rules.step(s, keys[Math.floor(die() * keys.length)].key).state
    }
  }
}
const table = (s, f = future(rules, s, 3)) => sight(f, rules.loomed(s) ?? null, rules.losses(s))

// The promise of the page (22 December 2026): what it foretells is what End turn does.
test('the numbers on her and on him, whoever goes, by whom, and where everybody lies then, are what End turn does', () => {
  const met = { hits: 0, his: 0, gone: 0, torpedoes: 0, pale: 0, later: 0, doomed: 0 }
  for (const s of [...ends(6, SMALL), ...ends(8, LARGE)]) { const f = future(rules, s, 3), q = table(s, f), was = rules.see(s), { state, events } = rules.step(s, 'end'), is = rules.see(state), at = `${s.lineup ?? ''} turn ${s.turn}`
    if (rules.over(state) !== 'lost') { const back = sum(events, (e) => (e.t === 'gone' && e.id === 'me' ? 0 : e.lights ?? 0)); assert.equal(sum(q.now, (m) => m.n), Math.max(0, was.me.hull - is.me.hull + back), `${at}: her hull`); met.hits += q.now.length
      if (was.him && is.him && !events.some((e) => e.t === 'breaks')) { const goes = Math.max(0, was.him.hull - is.him.hull), told = sum(q.his, (m) => m.n); assert.ok(is.him.hull > 0 ? told === goes : told >= goes /* a blow can be larger than all he has left */, `${at}, his hull: ${told} for ${goes}`); met.his += q.his.length } }
    for (const m of q.now) assert.ok(m.by.length && m.by.every((by) => ['rubble', 'cable', 'me:bow'].includes(by) || q.heat.get(by) === 'now'), `${at}: ${m.part} loses ${m.n}, and nobody is shown who does it`)
    for (const e of q.gone) { met.gone++; assert.ok(e.why !== 'destroyed' || e.id === 'him' || q.blows.some((b) => b.to === e.id && b.kills), `${at}: ${e.id} is destroyed by nobody`) }
    // 24 December: none of hers had its line to whom it strikes, for the rules tell a torpedo by its card and not which one it was
    const now = new Map(bodies(was).map((b) => [b.id, b])); for (const b of q.blows) if (b.how === 'torpedo' || b.how === 'mine') { met.torpedoes++; assert.ok(b.start || !now.has(b.id), `${at}: ${b.by} strikes from nowhere`) }
    if (rules.over(state)) continue
    // 24 December, three newcomers: nobody could tell whose the number of a later turn was, and where she would lie then was "always a guess"
    for (const m of q.next) for (const by of m.does) { met.later++; assert.ok(q.heat.has(by), `${at}: ${by} strikes her next turn, and nothing shows it`) } for (const e of q.doomed) if (e.bay === null) { met.doomed++; assert.ok(f.turns[1].gone.some((g) => g.id === e.id && g.why === 'crushed'), `${at}: ${e.id} is not crushed next turn`) }
    const pale = new Map(q.pale.filter((p) => !p.dead).map((p) => [p.id, p])), then = bodies(is); for (const b of then) { const p = pale.get(b.id) ?? now.get(b.id); assert.ok(p, `${at}: ${b.id} is new and was not shown`); assert.deepEqual([p.at, p.face], [b.at, b.face], `${at}: ${b.id} lies elsewhere`) } for (const id of pale.keys()) assert.ok(then.some((b) => b.id === id), `${at}: ${id} was shown and is not there`); met.pale += pale.size }
  assert.ok(Object.values(met).every((n) => n > 1), JSON.stringify(met))
})
// He laid a gun AND put a small ship into the lane of the torpedo that would have shot it out. The number for the turn after knew the one and the other and never both together: it said 1, and 6 came, all she had. (A newcomer against Full Side, 24 December 2026.)
test('a gun that he lays behind a ship of his is told the turn before, with the card it takes', () => {
  const s = whole(JSON.parse(readFileSync(new URL('./laid-gun.json', import.meta.url)))); for (const _ of rules.looming(s)) ; const { top } = table(s); assert.ok(top.lost && top.card, JSON.stringify(top))
})
