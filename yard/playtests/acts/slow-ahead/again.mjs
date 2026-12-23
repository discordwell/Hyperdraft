// The same fight once more, with one thing changed: a thing taken away, or one choice turned round.
import { open, ruled } from './build.mjs'
import { turn } from './others.mjs'
import { begin, fight, mind } from './play.mjs'

const sum = (l, f) => l.reduce((n, x) => n + f(x), 0), denied = ({ foes: { most, denied: d } }) => { const { dead, held, other } = most ?? d; return dead + held + other } // the most it can have been, as the ledger books it: the fight once more has nothing else
/** What of a fight is compared: a fight as fight() gives it, or as it stands in a run. */
export const short = ({ how, turns, before, left, his, rows }) => ({ how, turns, cost: before - left, ...(his && { took: his[0] - his[1] }), acts: sum(rows, (r) => r.done + r.self), orders: sum(rows, (r) => r.orders), foes: sum(rows, (r) => r.foes.did), denied: sum(rows, denied) })
const beside = new Map()
/** The build with a rule of its players lifted (LIFTED of build.mjs), loaded once. */
export const lifted = async (B, name) => { const k = `${B.folder} ${name}`; if (!beside.has(k)) beside.set(k, await open(B.folder, name)); return beside.get(k) }
/** { match, who, without: a card or part of hers that is blank, his: the same of his, turn: a name for others.mjs, was: the keys of the fight as it was }. told: the book itself as well. */
export async function again(B, { match, without, his, who = 'strongest', turn: name, was, told = false }) {
  const other = name ? turn(B, name, who, mind, /:home$/.test(name) && ruled(B, 'home') ? await lifted(B, 'home') : null, was) : {}, f = fight(B, begin(B, match, { without, his }), other.she ?? mind(B, who), other.he)
  return { ...short(f), ...(told && { rows: f.rows, told: f.told }) }
}
