// The captain of a match: captain(state, temper, how) -> his orders for one turn, the sealed swing among them. state: what he may know, in his own chair: rules.veiled(rules.turned(state)). temper: a name of tempers.mjs, or weights.
// How he thinks: match.mjs. The same state gives the same keys everywhere. In a page: captaining(), a few milliseconds of it at a time (../shadow/page.js).
import { M } from './chairs.mjs'
import { HARD, REGULAR, thinking } from './match.mjs'
import { PLAIN, TEMPERS } from './tempers.mjs'

const weights = (t) => (typeof t === 'object' ? { ...PLAIN, ...t } : (TEMPERS[t] ?? PLAIN))
/** How somebody thinks who looks so many turns ahead; 1, on Regular: until the swing he orders now has come round, on a few plans. */
export const looking = (far) => (far > 1 ? { ...HARD, far } : REGULAR)
/** What stands in the state says who he is and how far he looks, when nothing is given here. */
export function* captaining(state, temper = state.captain.temper, how = looking(state.captain.far)) { return (yield* thinking(M, state, weights(temper), how, true)).keys }
export function captain(...of) { const it = captaining(...of); for (;;) { const r = it.next(); if (r.done) return r.value } }
/** The one in her chair: she has seen his open orders and does not know his swing. */
export function* answering(state, temper = PLAIN, how = HARD) { return (yield* thinking(M, state, weights(temper), how, false)).keys }
export function answer(...of) { const it = answering(...of); for (;;) { const r = it.next(); if (r.done) return r.value } }
/** A whole turn of a match through the door of the rules, both chairs: his orders, her answer, End turn. Gives the state after it. how: how far she looks, and his: how far he does. */
export function* turning(rules, s, { temper = PLAIN, how = HARD, his = how } = {}) {
  if (s.waits) s = rules.step(s, `his:${(yield* captaining(rules.veiled(rules.turned(s)), s.captain.temper, his)).join(';')}`).state
  for (const k of [...(yield* answering(rules.veiled(s), temper, how)), 'end']) if (!rules.over(s)) s = rules.step(s, k).state
  return s
}
