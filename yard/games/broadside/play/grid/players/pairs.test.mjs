// The census of pairs is asked whether it finds what was put there to be found. (The lead, 2026-12-23: another game's census missed three planted pairs at first.)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { census } from './pairs.mjs'
import { CARDS, FOES } from '../shadow/core.mjs'
import { FOES_OF } from '../shadow/rules.mjs'
import { pair } from '../shadow/count.mjs'
import { dice } from '../../run/dice.mjs'

const key = ({ a, b }) => `${a} + ${b}`

test('of two hundred pairs it names the one that holds a foe still and the one that is the same turn every time, and takes a pair that only mends for neither', async () => {
  const things = [...'abcdefghijklmnopqrst'].map((id) => ({ id, what: 'card' })), PLANTED = { 'c + j': 'holds', 'e + r': 'repeats', 'h + m': 'mends' }
  /** A fight that is nothing but luck, and what the planted pairs do to it. */
  const play = async (jobs) => jobs.map(({ a, b, f, seed }) => {
    const die = dice(seed, `${a}${b}${f}`), is = PLANTED[`${a} + ${b}`], cost = Math.floor(die() * 7)
    return { won: true, cost: is === 'mends' ? Math.max(0, cost - 4) : cost, turns: 4 + Math.floor(die() * 5), still: is === 'holds' ? 5 : die() < 0.1 ? 3 : 1, same: is === 'repeats' ? 0.8 : die() < 0.2 ? 0.3 : 0 }
  })
  const { loops, holds, second } = await census({ things, play, job: (a, b, f, seed) => ({ a, b, f, seed }) }, { fights: ['one', 'two', 'three', 'four'], seeds: 1, more: 4, say: () => {} })
  assert.deepEqual([loops.map(key), holds.map(key)], [['e + r'], ['c + j']]); assert.ok(second.found.some((p) => key(p) === 'h + m' && p.saves > 2), 'the pair that mends is seen as strong')
})

test('in a fight by the rules, a foe that is held for four turns is counted as held', () => {
  // A foe of its own, that nobody brings down in six turns and that shoots at nobody: with one of the game's this failed whenever a fight got shorter (the lead, 2026-12-23).
  CARDS.grip = { ...CARDS.grapple, id: 'grip', of: 'grapple', cost: 0, within: 99, turns: 4 }; FOES_OF['test.target'] = [[0, 'minelayer', 11, 5]]; const { size } = FOES.minelayer; FOES.minelayer.size = 60
  const still = (two) => pair({ lineup: 'test.target', seed: 2, deck: ['gun', 'gun', 'gun', 'torpedo', 'torpedo', 'torpedo', 'corvette', 'corvette', 'fighters', 'boat', ...two], taken: two, parts: [], who: 'looks' }).still
  const none = still(['gun', 'gun']), both = still(['grip', 'grip']); delete CARDS.grip; FOES.minelayer.size = size; delete FOES_OF['test.target']
  assert.ok(both >= 3 && none < 3, `${none} without, ${both} with both`)
})
