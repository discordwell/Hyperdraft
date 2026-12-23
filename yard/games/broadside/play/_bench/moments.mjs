// moments.mjs: the game as it stands in the middle of fights and at the stops of a run, brought there by the repository's own players. For whoever looks at the page or goes over it: words.mjs, ../grid/board/icons.check.mjs.
import { captain } from '../grid/players/captain.mjs'
import { REGULAR } from '../grid/players/match.mjs'
import { player } from '../grid/players/who.mjs'
import * as rules from '../grid/shadow/rules.mjs'
import { road } from '../run/road.mjs'

const thinks = player('looks', { match: REGULAR }), his = (s) => (s.waits ? rules.step(s, `his:${captain(rules.veiled(rules.turned(s)), s.captain.temper, REGULAR).join(';')}`).state : s)
/** That fight as the turn `at` begins, and with her orders given but End turn: { begins, given }. Null when it was over sooner. lineup: 'match.headlong', or the id of a short fight. */
export function fight(lineup, at, { seed = 3, hard = 'hard' } = {}) {
  let s = his(rules.start(seed, lineup, hard)), given = s
  for (;;) { given = s; for (const k of thinks(s)) if (!rules.over(given) && rules.legal(given).some((q) => q.key === k)) given = rules.step(given, k).state; if (s.turn >= at || rules.over(given)) break; const next = rules.step(given, 'end').state; if (rules.over(next)) return null; s = his(next) }
  return { begins: s, given: rules.over(given) ? s : given }
}
/** A run that stands where `there(state, R)` says yes, whoever sails it: at every fork one way by the dice, and every fight is won. */
export function run(there, { seeds = 60, hard = 'hard' } = {}) {
  const R = road(rules)
  for (let seed = 1; seed < seeds; seed++) {
    let n = seed, s = R.start(seed, hard); const die = () => (n = (n * 1103515245 + 12345) % 2147483648) / 2147483648
    for (let i = 0; i < 300 && !s.end; i++) { if (there(s, R)) return s; const keys = R.legal(s), go = keys.filter((k) => k.kind === 'go'), all = go.length ? go : keys, sail = keys.some((k) => k.key === 'sail'); s = R.step(s, sail ? 'sail' : all[Math.floor(die() * all.length)].key).state; if (s.place === 'fight') s = R.stands(s, { ...structuredClone(s.fight), over: 'won' }, true) }
  }
  return null
}
const kind = (s, R) => (s.place === 'fight' ? null : R.see(s).stop.kind)
/** Fights of the three acts, with a captain and without, near their beginning and near their end; and every kind of stop. [name, state] */
export const FIGHTS = [['act 1, against small ones, turn 3', 'road.picket', 3], ['act 1, a match, turn 4', 'match.headlong', 4], ['act 1, a match, turn 10', 'match.fuse', 10], ['act 2, a match, turn 5', 'match.salvo', 5], ['act 2, the one who stays, turn 7', 'match.carrier', 7], ['act 3, a match, turn 6', 'match.twice', 6], ['act 3, the last one, turn 4', 'match.other', 4]]
export const STOPS = ['won', 'wreck', 'yard', 'quiet', 'signal'].flatMap((what) => [0, 1, 2].map((act) => [`${what}, act ${act + 1}`, (s, R) => s.act === act && (what === 'won' ? kind(s, R) === 'captain' : kind(s, R) === what)]))
