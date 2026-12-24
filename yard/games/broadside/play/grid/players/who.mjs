// Every player of the game by name: player('looks', how)(state) -> the keys of a turn, without 'end'.
import { G } from './game.mjs'
import { turn } from './looks.mjs'
import { answer } from './captain.mjs'
import { REGULAR } from './match.mjs'
import { veiled } from '../shadow/duel.mjs'
import { DULL } from './dull.mjs'
import { PLAIN } from './tempers.mjs'
/** `looks` against a captain sits in her chair of the match (match.mjs) and knows what a person there would know. how.match: how she thinks there (HARD of match.mjs, or less); how.temper: what she wants there (tempers.mjs). */
/** As a person plays in the first runs: what this turn does and nothing of what comes of it, on a few plans. */
const NOW = { ...REGULAR, far: 1 }
/** Whoever forgets the ships that are out: what lies in a bay goes, and then it stays where it is. (The lead, 2026-12-23: how much of the game is that?) */
const still = (s) => ({ ...s, ships: s.ships.map((p) => ({ ...p, sent: 1 })) })
/** Whoever fells every small ship of his first: while one of them is left, out or in a bay, they weigh much and his hull less than nothing. It looks no further than a captain on Regular. */
const FELLS = { ...PLAIN, bite: -3, hunt: 6, ram: 0, stern: 0 }
const fells = (s, how) => (s.him ? { keys: answer(veiled(s), s.him.ships.some((p) => p.card !== 'claw') || s.him.bays.some((c) => c?.what === 'out') ? { ...FELLS, ...how?.temper } : PLAIN, how?.match ?? REGULAR) } : turn(G, s))
export const PLAYERS = { fells, forgets: (s, how) => (s.him ? { keys: answer(veiled(still(s)), how?.temper, how?.match) } : turn(G, s, { ...how, sends: (l) => l.slice(0, 1) })), now: (s) => (s.him ? { keys: answer(veiled(s), undefined, NOW) } : turn(G, s, { far: 0 })), looks: (s, how) => (s.him ? { keys: answer(veiled(s), how?.temper, how?.match) } : turn(G, s, how)), ...Object.fromEntries(Object.entries(DULL).map(([name, f]) => [name, (s) => f(G, s)])) }
/** A whole turn: when a card came up that nobody could know, the rest is thought over again with it in the hand. */
export function player(who, how) {
  const f = PLAYERS[who]; if (!f) throw new Error(`no player ${who}: ${Object.keys(PLAYERS).join(', ')}`)
  return (s) => { const keys = []; let c = s; for (let i = 0; i < 4; i++) { const p = f(c, how); keys.push(...p.keys); if (!p.more) break; c = G.clone(c); for (const k of p.keys) G.act(c, k) } return keys }
}
