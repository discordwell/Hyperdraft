// The captain of a match: captain(state, temper, how) -> his orders for one turn, the sealed swing among them. state: what he may know, in his own chair: rules.veiled(rules.turned(state)). temper: a name of tempers.mjs, or weights.
// How he thinks: match.mjs. The same state gives the same keys everywhere. In a page: captaining() is the same in slices, a few milliseconds at each next().
import { M } from './chairs.mjs'
import { HARD, REGULAR, thinking } from './match.mjs'
import { PLAIN, TEMPERS } from './tempers.mjs'

const weights = (t) => (typeof t === 'object' ? { ...PLAIN, ...t } : (TEMPERS[t] ?? PLAIN))
/** far: how many turns he looks ahead, 1 on Regular: until the swing he orders now has come round, on a few plans. What stands in the state says it, when nothing is given here. */
export function* captaining(state, temper = state.captain.temper, far = state.captain.far) { return (yield* thinking(M, state, weights(temper), far > 1 ? { ...HARD, far } : REGULAR, true)).keys }
export function captain(...of) { const it = captaining(...of); for (;;) { const r = it.next(); if (r.done) return r.value } }
/** The one in her chair: she has seen his open orders and does not know his swing. */
export function* answering(state, temper = PLAIN, how = HARD) { return (yield* thinking(M, state, weights(temper), how, false)).keys }
export function answer(...of) { const it = answering(...of); for (;;) { const r = it.next(); if (r.done) return r.value } }
