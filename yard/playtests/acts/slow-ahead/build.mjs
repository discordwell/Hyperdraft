// A build of the battleship, laid in a folder of its own: open('<folder>/yard') loads its rules and its own players by import, and says plainly what is missing.
import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export async function open(folder) {
  const at = [folder, join(folder, 'yard')].map((f) => join(resolve(f), 'games/broadside/play')).find(existsSync); if (!at) throw new Error(`no build in ${folder}: games/broadside/play is not there`)
  const load = async (file, ...names) => { const m = await import(pathToFileURL(join(at, file)).href); for (const n of names) if (!(n in m)) throw new Error(`${file} of this build has no ${n}`); return m }
  const R = await load('grid/shadow/rules.mjs', 'start', 'step', 'over', 'legal', 'veiled', 'turned', 'minds', 'ROAD', 'NAMES', 'CAPTAIN_OF', 'FOES_OF')
  const { CARDS, FOES, PARTS, RULES } = await load('grid/shadow/core.mjs', 'CARDS', 'FOES', 'PARTS')
  const { player } = await load('grid/players/who.mjs', 'player'), { answer, captain } = await load('grid/players/captain.mjs', 'answer', 'captain'), { HURRY } = await load('grid/players/guess.mjs', 'HURRY')
  const { road } = await load('run/road.mjs', 'road'), { sailor } = await load('run/sailor.mjs', 'sailor'), { VALUES } = await load('grid/players/plans.mjs', 'VALUES')
  return { at, R, CARDS, FOES, PARTS, RULES, player, answer, captain, HURRY, road, sailor, VALUES }
}
/** What lies in a hand and does nothing: what stands in a card's place when the card is taken away. */
export const BLANK = 'jammed'
