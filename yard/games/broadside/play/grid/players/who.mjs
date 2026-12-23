// Every player of the game by name: player('looks', how)(state) -> the keys of a turn, without 'end'.
import { G } from './game.mjs'
import { turn } from './looks.mjs'
import { DULL } from './dull.mjs'
export const PLAYERS = { looks: (s, how) => turn(G, s, how), ...Object.fromEntries(Object.entries(DULL).map(([name, f]) => [name, (s) => f(G, s)])) }
export const player = (who, how) => { const f = PLAYERS[who]; if (!f) throw new Error(`no player ${who}: ${Object.keys(PLAYERS).join(', ')}`); return (s) => f(s, how).keys }
