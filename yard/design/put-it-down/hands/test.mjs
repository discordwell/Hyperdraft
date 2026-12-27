// node test.mjs. What must hold on any board: about 400 random fights, a second or two.
import assert from 'node:assert/strict'
import { start, legal, step, forecast, over, FIGHTS, DECKS, CARDS, MOVERS, SEAL, LET_GO, HOLD } from './rules.mjs'

let r = 12345; const rnd = (n) => { r = Math.imul(r ^ r >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; return (r >>> 0) % n }
const freeze = (o) => { if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); Object.values(o).forEach(freeze) } return o }
const say = (t) => console.log('ok  ' + t)

let turns = 0, won = 0, drops = 0, steps = 0
for (let i = 1; i <= 400; i++) {
  const opt = { seed: i, fight: Object.keys(FIGHTS)[i % 3], deck: Object.keys(DECKS)[i % 4] }
  let s = freeze(start(opt)), cards = s.hand.length + s.draw.length, guard = 0
  while (!over(s)) {
    assert(guard++ < 3000, 'a fight locks up: ' + JSON.stringify(opt))
    const l = legal(s); assert.equal(l.filter((a) => a.kind === 'end').length, 1); assert.equal(new Set(l.map((a) => a.key)).size, l.length)
    const some = l.filter((a) => a.kind !== 'end'), key = some.length && rnd(6) ? some[rnd(some.length)].key : 'end'
    if (key === 'end') { turns++; const f = forecast(s), n = step(s, 'end').state; assert.deepEqual(f.after, n); assert.equal(s.nerve + f.nerve, n.nerve); assert.deepEqual(f.arms, n.arms); if (f.dropped) drops++ }
    const plain = step(s, key), seen = step(s, key, true); assert.deepEqual(plain.state, seen.state, 'watching changes the fight')
    s = freeze(plain.state); steps++
    for (const m of MOVERS) { assert(s.arms[m] >= 0 && s.arms[m] <= s.armsMax[m]); assert(s.hands[m] >= 0) }
    assert(s.things >= 0 && s.seals >= 0 && s.nerve >= 0 && s.nerve <= s.nerveMax); assert(s.people.every((p) => p.want > 0 && p.want <= p.wantMax))
    const stays = s.stays.straps + s.stays.tea + s.stays.louder; assert.equal(s.hand.length + s.draw.length + s.discard.length + stays, cards)
    if (s.up) assert(!s.sitting, 'lifted with somebody on it')
  }
  won += over(s) === 'won'; assert.deepEqual(legal(s), [])
}
say(`${turns} random turns in 400 fights: the forecast is what happens, nothing is changed in place, no fight locks up (${won} won by chance, ${drops} drops)`)

const play = () => { let s = start({ seed: 77, fight: 'hard' }), log = []; for (let i = 0; i < 60 && !over(s); i++) { const l = legal(s); s = step(s, l[(i * 7) % l.length].key).state; log.push(JSON.stringify(s)) } return log.join() }
assert.equal(play(), play()); say('the same seed gives the same fight')

for (const fight of Object.keys(FIGHTS)) for (const deck of Object.keys(DECKS)) for (let seed = 1; seed <= 25; seed++) {
  const s = start({ seed, fight, deck }), a = step(step(s, 'down').state, 'end').state, b = step(s, 'end').state
  assert(s.nerve - Math.max(a.nerve, b.nerve) <= (fight === 'boss' ? 1 : 0), `turn one hurts whatever you do: ${fight}`)
}
say('turn one can be brought to no loss at all, before a card is played (boss: 1)')

// The two states are paid for in two ways.
{
  let s = start({ seed: 1, fight: 'first' }); s.hand = [{ id: 'x', card: 'no' }, { id: 'y', card: 'no' }]
  const up = step(s, 'play:x:p0').state; assert.equal(up.arms.ida, s.arms.ida - LET_GO); assert(!legal(up).some((l) => l.key.startsWith('play:y')), 'only one hand comes off in the air')
  s = step(s, 'down').state; const two = step(step(s, 'play:x:p0').state, 'play:y:p0').state; assert.equal(two.arms.ida, s.arms.ida); assert.equal(two.hands.ida, 0); assert(!legal(two).some((l) => l.key === 'lift'), 'lifting takes a hand of each')
  s = start({ seed: 1, fight: 'hard' }); s.up = false; s.seals = 2; assert.equal(step(s, 'lift').state.nerve, s.nerve - 2 * SEAL)
  s = start({ seed: 1, fight: 'hard' }); s.arms = { ida: 0, bo: 12 }; const d = step(s, 'end'); assert(d.events.some((e) => e.t === 'drop')); assert.equal(d.state.up, false)
  s.arms = { ...HOLD }; assert.equal(step(s, 'end').state.up, true, 'exactly enough is enough')
}
say('in the air arms, on the floor hands')

let s = start({ seed: 5, fight: 'hard' }), n = 0; const t0 = performance.now()
while (performance.now() - t0 < 400) { const l = legal(s); s = step(s, l[n % l.length].key).state; n++; if (over(s)) s = start({ seed: n, fight: 'hard' }) }
const rate = Math.round(n / (performance.now() - t0) * 1000); assert(rate > 10000); say(`${rate} moves a second`)
