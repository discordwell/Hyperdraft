import assert from 'node:assert/strict'
import * as T from './rules.mjs'

const fights = T.FIGHTS.map((f) => f.id)
const decks = Object.keys(T.DECKS)
const stable = (x) => JSON.stringify(x)

// Same seed and deck are exactly the same JSON state.
for (const fight of fights) for (const deck of decks) {
  assert.deepEqual(T.start({ seed: 77, fight, deck: T.DECKS[deck] }), T.start({ seed: 77, fight, deck: T.DECKS[deck] }), `seed ${fight}/${deck}`)
}

let checks = 0
for (const fight of fights) for (const deck of decks) for (let seed = 1; seed <= 35; seed++) {
  let s = T.start({ seed, fight, deck: T.DECKS[deck] })
  // The opening turn is never an unavoidable hit. The untouched forecast is a legal line.
  const opening = T.forecast(s)
  assert.ok(opening.health >= s.player.hp - 8, `opening damage ${fight}/${deck}/${seed}`)
  for (let turn = 0; turn < 10 && !T.over(s); turn++) {
    const actions = T.legal(s)
    assert.ok(actions.some((a) => a.kind === 'end'), `end exists ${fight}/${deck}/${seed}`)
    // Check each sampled action is pure and that the forecast is the same resolution.
    for (const a of actions.slice(0, 12)) {
      const before = stable(s)
      const r = T.step(s, a)
      assert.equal(stable(s), before, `step mutated input ${fight}/${deck}/${seed}`)
      if (a.kind === 'end') {
        const f = T.forecast(s), hs = T.health(r.state)
        assert.equal(f.health, r.state.player.hp, `forecast health ${fight}/${deck}/${seed}`)
        for (const pf of f.foes) {
          const sf = r.state.foes.find((x) => x.id === pf.id)
          assert.ok(sf && sf.hp > 0, `forecast foe ${pf.id}`)
          assert.equal(pf.health, sf.hp, `forecast foe hp ${pf.id}`)
          assert.equal(pf.x, sf.x, `forecast foe x ${pf.id}`)
          assert.equal(pf.y, sf.y, `forecast foe y ${pf.id}`)
        }
        assert.equal(f.health, hs.you)
        assert.deepEqual(f.ordnance.map((o) => [o.id, o.kind, o.x, o.y]), r.state.ordnance.map((o) => [o.id, o.kind, o.x, o.y]), `forecast ordnance ${fight}/${deck}/${seed}`)
        checks++
      }
    }
    // Take a deterministic legal line so every fight can be advanced without a lock.
    const nonEnd = actions.filter((a) => a.kind !== 'end')
    const pick = nonEnd.length ? nonEnd[(seed + turn) % nonEnd.length] : actions[0]
    s = T.step(s, pick).state
    if (s.ap === 0 || turn % 2 === 1) s = T.step(s, T.legal(s).find((a) => a.kind === 'end')).state
  }
  assert.ok(T.over(s) || s.turn <= s.maxTurns + 1, `lockup ${fight}/${deck}/${seed}`)
}


// The four shipped artifacts are real effects, not labels.
{
  const noCoil = T.start({ seed: 9, fight: 'first', deck: { cards: T.DECKS.wake.cards, artifacts: [] } })
  const coil = T.start({ seed: 9, fight: 'first', deck: T.DECKS.wake })
  for (const q of [noCoil, coil]) { q.player.x = -1; q.player.y = 0; q.player.vx = 2; q.player.vy = 0; q.foes = [{ ...q.foes[0], x: -1, y: 4, vx: 0, vy: 0 }]; q.hand = []; q.draw = []; q.discard = [] }
  const noCoilAfter = T.step(noCoil, { kind: 'end' }).state, coilAfter = T.step(coil, { kind: 'end' }).state
  assert.ok(coilAfter.foes[0].hp < noCoilAfter.foes[0].hp, 'Wake Coil boosts the side gun')
  const noSeed = T.start({ seed: 10, fight: 'first', deck: { cards: T.DECKS.minefield.cards, artifacts: [] } })
  const seed = T.start({ seed: 10, fight: 'first', deck: T.DECKS.minefield })
  noSeed.hand = ['mine']; seed.hand = ['mine']
  assert.ok(T.step(seed, { kind: 'card', card: 'mine' }).state.ordnance[0].damage > T.step(noSeed, { kind: 'card', card: 'mine' }).state.ordnance[0].damage, 'Seed Vault boosts mines')
  const noEcho = T.start({ seed: 11, fight: 'first', deck: { cards: T.DECKS.wellrunner.cards, artifacts: [] } })
  const echo = T.start({ seed: 11, fight: 'first', deck: T.DECKS.wellrunner })
  noEcho.hand = ['torpedo']; echo.hand = ['torpedo']
  assert.ok(T.step(echo, { kind: 'card', card: 'torpedo' }).state.ordnance[0].damage > T.step(noEcho, { kind: 'card', card: 'torpedo' }).state.ordnance[0].damage, 'Echo Chamber boosts torpedoes')
  const keel = T.start({ seed: 12, fight: 'first', deck: T.DECKS.minefield })
  const keelAfter = T.step(keel, { kind: 'end' }).state
  assert.equal(keelAfter.player.guard, 2, 'Heavy Keel starts the next turn guarded')
  const jobs = Object.values(T.CARDS).map((c) => c.job)
  assert.equal(new Set(jobs).size, jobs.length, 'every card has a distinct job')
}

assert.ok(checks > 1000, `only ${checks} forecast checks`)
console.log(`drift tests passed ${checks} forecast checks`)
