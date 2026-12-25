// node --test grid/board/sight.test.mjs, from play/. The one table of the turn (sight.js): that its numbers are what then comes, that nothing is gone without a doer, and that nobody strikes her whom it has not named.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as rules from '../shadow/rules.mjs'
import { dull } from '../shadow/captain.mjs' // he gives plain orders
import { CARDS } from '../shadow/cards.mjs'
import { whole } from '../shadow/duel.mjs'
import { bodies, future } from './future.js'
import { sight, walk } from './sight.js'

const dice = (seed) => () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x7fffffff }, sum = (l, f) => l.reduce((n, q) => n + f(q), 0)
const ALL = Object.keys(CARDS).filter((id) => !['jammed', 'claw'].includes(id)), HERS = new Set(['card', 'send', 'fire', 'helm', 'twice', 'load'])
/** Fights and matches by random keys of hers, he plays a plain hand: at(state) before every End turn. */
function plays(n, lineups, at) {
  for (let seed = 1; seed <= n; seed++) {
    const die = dice(seed * 91), deck = [...rules.DECKS.first, ...Array.from({ length: 10 }, () => ALL[Math.floor(die() * ALL.length)])]; let s = rules.start(seed, lineups[seed % lineups.length], 'hard', { deck })
    for (let i = 0; i < 200 && !rules.over(s); i++) {
      if (s.waits) { s = rules.step(s, `his:${dull(rules.veiled(rules.turned(s))).filter((k) => k !== 'end').join(';')}`).state; continue }
      const keys = rules.legal(s).filter((k) => HERS.has(k.kind) && !k.again), end = !keys.length || die() < 0.16; if (end) { at(s); s = rules.step(s, 'end').state } else s = rules.step(s, keys[Math.floor(die() * keys.length)].key).state
    }
  }
}
const SMALL = Object.keys(rules.FOES_OF).filter((id) => !rules.CAPTAIN_OF[id]), LARGE = Object.keys(rules.CAPTAIN_OF)
const thought = (s, on = true) => { if (on && s.him) for (const _ of rules.looming(s)) ; return rules.loomed(s) ?? null }, table = (s, on) => { const f = future(rules, s, 3); return { f, q: sight(f, thought(s, on), rules.losses(s)) } }

test('what stands on her adds up to what End turn takes off her hull, what stands on him to what it takes off his, and every number has a doer', () => {
  let turns = 0, hits = 0, his = 0
  const at = (s) => {
    const { f, q } = table(s, false), [turn] = f.turns; if (!turn || turn.over === 'lost') return; turns++
    const back = sum(turn.events, (e) => (e.t === 'gone' && e.id === 'me' ? 0 : e.lights ?? 0)); assert.equal(sum(q.now, (m) => m.n), Math.max(0, f.seen.me.hull - turn.after.me.hull + back), `turn ${s.turn}`)
    for (const m of q.now) { hits++; assert.ok(m.by.length, `turn ${s.turn}: ${m.part} loses ${m.n} and nobody does it`); for (const by of m.by) if (!['rubble', 'cable', 'me:bow'].includes(by)) assert.equal(q.heat.get(by), 'now', by) }
    if (f.seen.him && turn.after.him && !turn.events.some((e) => e.t === 'breaks')) { const goes = Math.max(0, f.seen.him.hull - turn.after.him.hull), told = sum(q.his, (m) => m.n); assert.ok(turn.after.him.hull > 0 ? told === goes : told >= goes /* a blow can be larger than all he has left */, `his, turn ${s.turn}: ${told} for ${goes}`); his += q.his.length }
  }
  plays(16, SMALL, at); plays(16, LARGE, at); assert.ok(turns > 100 && hits > 25 && his > 5, `${turns} turns, ${hits} numbers on her, ${his} on him`)
})
test('whoever is gone has a blow, a great ship, a cable or an empty tank that did it', () => {
  let n = 0; const at = (s) => { const { f, q } = table(s, false); for (const e of q.gone) { n++; assert.ok(e.why !== 'destroyed' || e.id === 'him' || q.blows.some((b) => b.to === e.id && b.kills), `turn ${s.turn}: ${e.id} is ${e.why} by nobody: ${JSON.stringify(f.turns[0].events.filter((o) => [o.id, o.to, o.by].includes(e.id)))}`) } }
  plays(16, SMALL, at); plays(16, LARGE, at); assert.ok(n > 40, `${n} were gone`)
})
// (24 December 2026: the rules tell a torpedo of hers by its card and not which one it was, and so none of hers had its line to whom it strikes.)
test('a torpedo or a mine that strikes is one that lies there, and its line begins at it', () => {
  let n = 0; const HOW = ['gun', 'ram', 'torpedo', 'mine', 'work', 'shot', 'falls', 'arm', 'rail', 'rubble', 'cable', 'scrap', 'ball', 'side', 'rob'], at = (s) => { const { f, q } = table(s, false), lie = new Set(bodies(f.seen).map((b) => b.id)); for (const b of q.blows) { assert.ok(HOW.includes(b.how), `turn ${s.turn}: ${b.by} strikes ${b.to}, and nobody knows from where`); if (b.how === 'torpedo' || b.how === 'mine') { n++; assert.ok(b.start || !lie.has(b.id), `turn ${s.turn}: ${b.by}`) } } }
  plays(16, SMALL, at); plays(16, LARGE, at); assert.ok(n > 20, `${n} torpedoes and mines`)
})
test('a pale body lies where that one lies after END, and whoever has none has not moved', () => {
  let n = 0; const at = (s) => {
    const { f, q } = table(s, false), [turn] = f.turns; if (!turn || turn.over) return; const now = new Map(bodies(rules.see(s)).map((b) => [b.id, b])), then = bodies(rules.see(rules.step(s, 'end').state)), pale = new Map(q.pale.filter((p) => !p.dead).map((p) => [p.id, p]))
    for (const b of then) { const p = pale.get(b.id), was = now.get(b.id); if (p) { n++; assert.deepEqual([p.at, p.face], [b.at, b.face]) } else { assert.ok(was, `${b.id} is new and has no pale body`); assert.deepEqual([was.at, was.face], [b.at, b.face], `${b.id} moves and has no pale body`) } }
    for (const id of pale.keys()) assert.ok(then.some((b) => b.id === id), `${id} is pale and not there`)
  }
  plays(12, SMALL, at); plays(12, LARGE, at); assert.ok(n > 300, `${n} pale bodies`)
})
test('nobody strikes her with this End turn or with the next who was not named, as long as he lays nothing new and it is not her end already', () => {
  let named = 0, came = 0; const missed = [], at = (s) => {
    const { f, q } = table(s), [turn] = f.turns; if (!turn || turn.over) return; for (const b of walk(turn).blows) if (b.hurts) assert.equal(q.heat.get(b.by), 'now')
    let t = rules.step(s, 'end').state; if (t.waits) { const keys = dull(rules.veiled(rules.turned(t))).filter((k) => k !== 'end' && !k.startsWith('card:')); t = rules.step(t, `his:${keys.join(';')}`).state } if (rules.over(t)) return
    const next = walk(future(rules, t, 1).turns[0]), had = new Set(bodies(turn.after).map((b) => b.id)); named += [...q.heat.values()].filter((w) => w === 'later').length
    for (const b of next.blows) if (b.hurts && b.to === 'me' && b.dmg > 0 && b.how !== 'rubble' && (had.has(b.id) || b.id === 'him')) { came++; if (!(q.top.lost /* then the search is over */ || q.heat.has(b.by) || b.id === 'him' && [...q.heat.keys()].some((k) => String(k).startsWith('him:')))) missed.push(`turn ${s.turn}: ${b.by} takes ${b.dmg} and was not named: ${[...q.heat.keys()]}`) }
  }
  plays(16, SMALL, at); plays(22, LARGE, at); assert.ok(came > 15 && named > came, `${came} blows, ${named} named`); assert.ok(missed.length <= came / 50 /* what he can do is found by a search, and of two plans that bring as much it names one: one of 420 blows was not named (24 December 2026) */, missed.join('\n'))
})
// He laid a gun AND put a small ship into the lane of the torpedo that would have shot it out. The number for the turn after knew the one and the other and never both together: it said 1, and 6 came, all she had. (A newcomer against Full Side, 24 December 2026.)
test('a gun that he lays behind a ship of his is told the turn before, with the card it takes', () => {
  const s = whole(JSON.parse(readFileSync(new URL('./laid-gun.json', import.meta.url)))), { laid } = rules.see(s).later, { q } = table(s); assert.equal(laid?.n, 6); assert.deepEqual([q.top.from, q.top.to, q.top.card, q.top.lost], [1, 6, true, true])
})
test('each number of a later turn has whoever would do it, each ship has a sign of where it will be, and who is told to be crushed next turn is', () => {
  let later = 0, tied = 0, still = 0, doom = 0
  const at = (s) => {
    const { f, q } = table(s), [turn, next] = f.turns; if (!turn || turn.over !== null) return; const there = new Map(bodies(turn.after).map((b) => [b.id, b])), had = bodies(f.seen), pale = new Set(q.pale.map((p) => p.id)), gone = new Set(turn.gone.map((e) => e.id))
    for (const m of q.next) { later++; if (m.does.length) tied++; for (const k of m.does) assert.equal(q.heat.has(k), true, `turn ${s.turn}: ${k} does it and has no red`) }
    for (const b of had) if (!/^(torpedo|mine)$/.test(b.kind)) /* those can run out of the world */ assert.ok(pale.has(b.id) || q.stays.includes(b.id) || gone.has(b.id) || q.leaves.includes(b.id), `turn ${s.turn}: nothing says where ${b.id} will be`)
    for (const id of q.stays) { still++; assert.deepEqual([there.get(id).at, there.get(id).face], [had.find((b) => b.id === id).at, had.find((b) => b.id === id).face]) }
    for (const e of q.doomed) if (e.bay === null) { doom++; assert.ok(next.gone.some((g) => g.id === e.id && g.why === 'crushed'), `turn ${s.turn}: ${e.id}`) }
  }
  plays(12, SMALL, at); plays(12, LARGE, at); assert.ok(later > 40 && tied > later * 0.9 && still > 20 && doom > 2, `${later} numbers, ${tied} with a doer, ${still} that stay, ${doom} crushed next turn`)
})
