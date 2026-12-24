// The toy as the players' table plays it: the hard fights, each with the deck the menu gives it, and each card of the hand once, since two Charges are the same move.
//   node players/table.mjs fullside/proof.mjs
//   DECK=boats node players/table.mjs fullside/proof.mjs        first | great | boats | anvil
export * from './rules.mjs'
import * as R from './rules.mjs'
const deck = process.env.DECK
export const LINEUPS = R.LINEUPS.filter((l) => l.id !== 'quay')
export const start = (seed, lineup, difficulty) => R.start(seed, lineup, difficulty, deck)
export const legal = (s) => { const id = new Map(s.hand.map((c) => [String(c.uid), c.id])), seen = new Set(); return R.legal(s).filter((k) => { if (!k.card) return true; const move = `${id.get(String(k.card))}:${k.key.split(':').slice(2).join(':')}`; return !seen.has(move) && seen.add(move) }) }
