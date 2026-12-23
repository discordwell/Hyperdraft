// The same fight once more, with one thing changed: a thing taken away, or one choice turned round.
import { begin, fight, mind } from './play.mjs'

/** What of a fight is compared. */
const short = ({ how, turns, before, left, his, rows }) => {
  const add = (f) => rows.reduce((n, r) => n + f(r), 0), foes = add((r) => r.foes.did)
  return { how, turns, cost: before - left, ...(his && { took: his[0] - his[1] }), acts: add((r) => r.done + r.self), orders: add((r) => r.orders), foes, hisOrders: add((r) => r.him?.orders ?? 0) }
}
/** { match, without, his, who }: the fight with that thing blank. */
export function again(B, { match, without, his, who = 'strongest' }) { return short(fight(B, begin(B, match, { without, his }), mind(B, who))) }
export function played() { throw new Error('not written yet') }
