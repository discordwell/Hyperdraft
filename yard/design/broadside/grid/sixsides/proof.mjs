// The toy as the players' table plays it: the hard fights with one deck, and each card of the hand once, since two Charges are the same move.
//   DECK=back node players/table.mjs sixsides/proof.mjs        plain | back | two | crowd
export * from './rules.mjs'
import * as R from './rules.mjs'
const deck = process.env.DECK ?? 'back'
export const LINEUPS = R.LINEUPS.filter((l) => !l.soft)
export const start = (seed, lineup, difficulty) => R.start(seed, lineup, difficulty, deck)
export const legal = (s) => R.legal(s).filter((k) => !k.key.includes('#') || k.key.includes('#1:'))
