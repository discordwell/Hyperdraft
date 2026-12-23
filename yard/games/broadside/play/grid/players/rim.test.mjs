// Near the rim of the window: what lies two turns ahead lies outside of it, for the window goes with both ships only when a turn has ended.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as rules from '../shadow/rules.mjs'
import { D, H, W } from '../shadow/core.mjs'
import { captain, looking } from './captain.mjs'
import { M } from './chairs.mjs'
import { look } from './sends.mjs'
import { player } from './who.mjs'

/** Who holds the end of act 2, so that the match goes on however far apart they are. */
const lies = (hers, his, seed = 21) => { const s = rules.start(seed, 'match.salvo', 'hard'); s.rubble = []; s.turn = 10; Object.assign(s, hers); Object.assign(s.him, his); return s }

test('a captain whose bow points out of the window gives orders', () => { // The Salvo at 10,36 of 44 by 44, facing down at speed 4 and she 28 away, asked where he lies after his next turn: row 44, "cannot read nums of null", and he gave no orders that turn (a whole run of the test players, 2026-12-23)
  const s = lies({ x: 10, y: 8, face: 3 }, { x: 10, y: 36, face: 1, speed: 4, helm: null }), keys = captain(rules.veiled(rules.turned(s)))
  assert.ok(keys.length, 'no orders'); rules.step(s, `his:${keys.join(';')}`)
})

/** Every place of one ship from the nearest to a rim that `follow` leaves to three turns' way from it, with every heading, speed and swing, along the rim and in its corners; the other lies as far off as may be.
 *  The nearest is 7 and not 8: at 28 apart they lie in rows 8 and 36 of 0 to 43. */
const NEAREST = 7
function* places() {
  let n = 0; for (let rim = 0; rim < 4; rim++) for (let far = NEAREST; far <= 12; far++) for (let face = 0; face < 4; face++) for (let speed = 1; speed <= 4; speed++) for (const helm of [null, { by: 1, in: 1 }, { by: -1, in: 1 }, { by: 1, in: 2 }, { by: -1, in: 2 }]) {
    const [dx, dy] = D[rim], beside = [22, NEAREST, W - 1 - NEAREST][n++ % 3], at = (q) => ({ x: dx ? (dx > 0 ? W - 1 - q : q) : beside, y: dy ? (dy > 0 ? H - 1 - q : q) : beside }), swung = helm ? (face + helm.by + 4) % 4 : face
    yield { a: { ...at(far), face, speed, helm: helm && { ...helm } }, b: { ...at(Math.min(far + 28, W - 1 - NEAREST)), face: rim, speed: 2, helm: null }, out: swung === rim, near: far === NEAREST, worst: far === NEAREST && speed === 4 && !helm && swung === rim, name: `${far} from rim ${rim}, beside ${beside}, face ${face}, speed ${speed}, swing ${helm ? `${helm.by} in ${helm.in}` : 'none'}` }
  }
}
const tried = (name, f) => { try { return f() } catch (e) { assert.fail(`${name}: ${e.message}`) } }

test('near every rim, with every heading, speed and swing, both can look ahead and the page can tell the turn', () => {
  let n = 0; for (const { a, b, name } of places()) for (const [who, s] of [['she', lies(a, b)], ['he', lies(b, a)]]) {
    n++; tried(`${who} ${name}, look`, () => look(M, who === 'she' ? rules.veiled(s) : rules.veiled(rules.turned(s))))
    s.waits = 0; tried(`${who} ${name}, see`, () => rules.see(s)); tried(`${who} ${name}, legal`, () => rules.legal(s)); tried(`${who} ${name}, end`, () => rules.step(s, 'end'))
  }
  assert.equal(n, 3840)
})

test('whoever points out of the window gives orders: the captain, the simple player and the strong one', () => {
  let n = 0, deep = 0; for (const { a, b, out, near, worst, name } of places()) { if (!out || (!near && n++ % 9)) continue // all of the nearest, of the others every ninth; at full depth where the next turn leads out
    const how = looking(worst ? 3 : 1), simple = player('now'), strong = player('looks', { match: how }), his = lies(b, a); if (worst) deep++
    const keys = tried(`he ${name}`, () => captain(rules.veiled(rules.turned(his)), undefined, how)); tried(`he ${name}, done`, () => rules.step(his, `his:${keys.join(';')}`))
    const hers = lies(a, b); hers.waits = 0; for (const [who, plays] of [['simple', simple], ['strong', strong]]) { let s = hers; for (const k of [...tried(`${who} ${name}`, () => plays(hers)), 'end']) if (!rules.over(s)) s = tried(`${who} ${name}, ${k}`, () => rules.step(s, k)).state }
  }
  assert.equal(deep, 4)
})
