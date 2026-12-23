// Every player of the game by name: player('looks', how)(state) -> the keys of a turn, without 'end'.
import { G } from './game.mjs'
import { turn } from './looks.mjs'
import { answer } from './captain.mjs'
import { veiled } from '../shadow/duel.mjs'
import { DULL } from './dull.mjs'
/** `looks` against a captain sits in her chair of the match (match.mjs) and knows what a person there would know. how.match: how she thinks there (HARD of match.mjs, or less). */
export const PLAYERS = { looks: (s, how) => (s.him ? { keys: answer(veiled(s), undefined, how?.match) } : turn(G, s, how)), ...Object.fromEntries(Object.entries(DULL).map(([name, f]) => [name, (s) => f(G, s)])) }
/** A whole turn: when a card came up that nobody could know, the rest is thought over again with it in the hand. */
export function player(who, how) {
  const f = PLAYERS[who]; if (!f) throw new Error(`no player ${who}: ${Object.keys(PLAYERS).join(', ')}`)
  return (s) => { const keys = []; let c = s; for (let i = 0; i < 4; i++) { const p = f(c, how); keys.push(...p.keys); if (!p.more) break; c = G.clone(c); for (const k of p.keys) G.act(c, k) } return keys }
}
