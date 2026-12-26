// The captain of a match: captain(state, temper, how) -> his orders for one turn, the sealed swing among them. state: what he may know, in his own chair: rules.veiled(rules.turned(state)). temper: a name of tempers.mjs, or weights.
// How he thinks: match.mjs. The same state gives the same keys everywhere. In a page: captaining(), a few milliseconds of it at a time (../shadow/page.js).
import { M } from './chairs.mjs'
import { HARD, REGULAR, thinking } from './match.mjs'
import { PLAIN, TEMPERS } from './tempers.mjs'

const weights = (t) => (typeof t === 'object' ? { ...PLAIN, ...t } : (TEMPERS[t] ?? PLAIN))
/** How somebody thinks who looks so many turns ahead; 1, on Regular: until the swing he orders now has come round, on a few plans. */
export const looking = (far) => (far > 1 ? { ...HARD, far } : REGULAR)
/** With no small ship left he has nothing to spare himself for: he comes at her with what he has. In his own thoughts he has so many hull more then, for every plan in which he was lost or the clock ran out had the same number, and so the shortest was the best: he gave no order in a fifth of those turns, with cards in hand and guns loaded (24 December 2026).
 *  does: an order that is worth nothing else is still given. Seal the Bays is none of them: it only makes the end longer. */
const LAST = { care: 4, bite: 14, near: 4, pull: 3, ram: 40, guns: 3, alone: 2, does: 0.05, side: 0, wish: { meet: 14 } }, MORE = 99
const shipless = (s) => !M.ships(s, 1).some((p) => p.card !== 'claw') && !s.bays.some((c) => c?.what === 'out') && ![...s.hand.map((c) => c.id), ...s.deck, ...s.pile].some(M.isShip)
const last = (s) => ({ ...s, lights: s.lights + MORE, hand: s.hand.filter((c) => c.id !== 'seal' && c.id !== 'seal2') })
/** What stands in the state says who he is and how far he looks, when nothing is given here. */
export function* captaining(state, temper = state.captain.temper, how = looking(state.captain.far)) {
  const lone = shipless(state), s = lone ? last(state) : state, T = { ...weights(temper), ...(lone && LAST) }, r = yield* thinking(M, s, T, how, true); if (r.plan.keys.length || r.plan.b < 1000) return r.keys
  return (yield* thinking(M, { ...s, him: { ...s.him, lights: s.him.lights + MORE } }, T, how, true)).keys // she would be sunk by what is with her already, if she gave no order: so every plan had won, and the shortest was the best. She gives one each turn, and he looked on for as long: The Rake for twenty turns, with seven Corvettes out and she at 2 hull (counted, 25 December 2026). So he goes on as if she lived through it
}
export function captain(...of) { const it = captaining(...of); for (;;) { const r = it.next(); if (r.done) return r.value } }
/** The one in her chair: she has seen his open orders and does not know his swing. */
export function* answering(state, temper = PLAIN, how = HARD) { return (yield* thinking(M, state, weights(temper), how, false)).keys }
export function answer(...of) { const it = answering(...of); for (;;) { const r = it.next(); if (r.done) return r.value } }
/** A whole turn of a match through the door of the rules, both chairs: his orders, her answer, End turn. Gives the state after it. how: how far each of the two looks. */
export function* turning(rules, s, how) {
  if (s.waits) s = rules.step(s, `his:${(yield* captaining(rules.veiled(rules.turned(s)), s.captain.temper, how)).join(';')}`).state
  for (const k of [...(yield* answering(rules.veiled(s), PLAIN, how)), 'end']) if (!rules.over(s)) s = rules.step(s, k).state
  return s
}
