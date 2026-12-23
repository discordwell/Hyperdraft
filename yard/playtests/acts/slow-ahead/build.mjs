// A build of the battleship, laid in a folder of its own: open('<folder>/yard') loads its rules and its own players by import, and says plainly what is missing.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

/** Rules of the build's own players that can be lifted while it is loaded, in memory: nothing is written into the build. By name: the file, what stands there and what is read instead. A build that no longer says so has no such rule (`ruled`), and there is nothing to lift. */
export const LIFTED = {
  /** Every ship may be sent home, not only a flight at the end of its fuel, an empty one or a hurt one: it is weighed like any other place. */
  home: { file: 'grid/players/sends.mjs', was: 'if (!K.stays && (empty || (p.fuel !== null && p.fuel <= 2) || p.hull < K.hull))', now: 'if (!K.stays)' },
  /** Steel left in the hold is worth next to nothing to the one who chooses between fights: at 0.05 hull for one steel a small part would have to be worth 3 hull, and the best is worth 2. */
  steel: { file: 'run/sailor.mjs', was: 'steel: 0.05', now: 'steel: 0.005' },
}
registerHooks({
  resolve(what, from, next) { const r = next(what, from), as = from.parentURL?.split('?lifted=')[1]; return as && r.url.startsWith('file:') && !r.url.includes('?') ? { ...r, url: `${r.url}?lifted=${as}` } : r },
  load(url, from, next) { const r = next(url, from), [file, as] = url.split('?lifted='), L = LIFTED[as]; if (!L || !file.endsWith(L.file)) return r; const text = String(r.source); if (!text.includes(L.was)) throw new Error(`${L.file} of this build no longer says: ${L.was}`); return { ...r, source: text.replace(L.was, L.now) } },
})

const says = (B, file, text) => readFileSync(join(B.at, file), 'utf8').includes(text)
/** Does this build still have that rule of its players? */
export const ruled = (B, name) => says(B, LIFTED[name].file, LIFTED[name].was)
/** Does this build's chooser between fights know that plan? One it does not know it would take for another without a word. */
export const plans = (B, plan) => says(B, 'run/sailor.mjs', `'${plan}'`)
/** lifted: a name of LIFTED. The build is loaded once more beside the plain one. */
export async function open(folder, lifted = null) {
  const at = [folder, join(folder, 'yard')].map((f) => join(resolve(f), 'games/broadside/play')).find(existsSync); if (!at) throw new Error(`no build in ${folder}: games/broadside/play is not there`)
  const load = async (file, ...names) => { const m = await import(pathToFileURL(join(at, file)).href + (lifted ? `?lifted=${lifted}` : '')); for (const n of names) if (!(n in m)) throw new Error(`${file} of this build has no ${n}`); return m }
  const R = await load('grid/shadow/rules.mjs', 'start', 'step', 'over', 'legal', 'veiled', 'turned', 'minds', 'ROAD', 'NAMES', 'CAPTAIN_OF', 'FOES_OF')
  const { CARDS, FOES, PARTS, RULES } = await load('grid/shadow/core.mjs', 'CARDS', 'FOES', 'PARTS')
  const { player } = await load('grid/players/who.mjs', 'player'), { answer, captain } = await load('grid/players/captain.mjs', 'answer', 'captain'), { HURRY } = await load('grid/players/guess.mjs', 'HURRY')
  const { road } = await load('run/road.mjs', 'road'), { sailor } = await load('run/sailor.mjs', 'sailor'), { VALUES } = await load('grid/players/plans.mjs', 'VALUES')
  return { folder, at, R, CARDS, FOES, PARTS, RULES, player, answer, captain, HURRY, road, sailor, VALUES }
}
/** What lies in a hand and does nothing: what stands in a card's place when the card is taken away. */
export const BLANK = 'jammed'

/** Lays a commit's build (its rules and its own players, which need no package) in a folder and gives that folder. repo: a clone that has the commit or can fetch it. */
export function laid(commit, into, repo = fileURLToPath(new URL('.', import.meta.url))) {
  const git = (...of) => execFileSync('git', ['-c', 'gc.auto=0', '-C', repo, ...of], { maxBuffer: 1 << 30, stdio: ['ignore', 'pipe', 'pipe'] }); let sha
  try { sha = String(git('rev-parse', '--verify', `${commit}^{commit}`)).trim() } catch { git('fetch', '-q', 'origin'); sha = String(git('rev-parse', '--verify', `${commit}^{commit}`)).trim() }
  const to = join(resolve(into), sha.slice(0, 9)); if (existsSync(join(to, 'yard/games/broadside/play'))) return to
  const top = String(git('rev-parse', '--show-toplevel')).trim(), tar = git('-C', top, 'archive', sha, 'yard/package.json', 'yard/games/broadside'); mkdirSync(to, { recursive: true }); execFileSync('tar', ['-x', '-C', to], { input: tar }); return to
}
