// The captain of a match: captain(state, temper, how) -> his orders for one turn, the sealed swing among them. state: what he may know, in his own chair: rules.veiled(rules.turned(state)). temper: a name of tempers.mjs, or weights.
// How he thinks: match.mjs. The same state gives the same keys everywhere. In a page: captaining() is the same in slices, a few milliseconds at each next().
import { M } from './chairs.mjs'
import { HARD, REGULAR, thinking } from './match.mjs'
import { PLAIN, TEMPERS } from './tempers.mjs'

const weights = (t) => (typeof t === 'object' ? { ...PLAIN, ...t } : (TEMPERS[t] ?? PLAIN))
/** how: 'hard' looks as far ahead as a good player, 'regular' until this turn's swing has come round. */
export function* captaining(state, temper, how = 'hard') { return (yield* thinking(M, state, weights(temper), how === 'hard' ? HARD : how === 'regular' ? REGULAR : how, true)).keys }
export function captain(...of) { const it = captaining(...of); for (;;) { const r = it.next(); if (r.done) return r.value } }
/** The one in her chair: she has seen his open orders and does not know his swing. */
export function* answering(state, temper = PLAIN, how = HARD) { return (yield* thinking(M, state, weights(temper), how, false)).keys }
export function answer(...of) { const it = answering(...of); for (;;) { const r = it.next(); if (r.done) return r.value } }
/** What is said next in a match, as keys for the door of the rules: his orders while it waits for them, else her turn up to End turn. how: how far she looks, and his: how far he does. */
export function* saying(rules, s, { temper = PLAIN, how = HARD, his = { ...HARD, far: s.captain.far ?? HARD.far } } = {}) {
  return s.waits ? [`his:${(yield* captaining(rules.veiled(rules.turned(s)), s.captain.temper, his)).join(';')}`] : [...(yield* answering(rules.veiled(s), temper, how)), 'end']
}
export function says(...of) { const it = saying(...of); for (;;) { const r = it.next(); if (r.done) return r.value } }
/** A whole turn, both chairs: the state after it. */
export function* turning(rules, s, hows) {
  do { for (const k of yield* saying(rules, s, hows)) if (!rules.over(s)) s = rules.step(s, k).state } while (!s.waits && !rules.over(s))
  return s
}
