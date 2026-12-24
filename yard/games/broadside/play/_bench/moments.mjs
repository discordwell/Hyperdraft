// moments.mjs: the game as it stands in the middle of fights and at the stops of a run, brought there by the repository's own players. For whoever looks at the page or goes over it: words.mjs, ../grid/board/icons.check.mjs.
import { captain } from '../grid/players/captain.mjs'
import { REGULAR } from '../grid/players/match.mjs'
import { player } from '../grid/players/who.mjs'
import * as rules from '../grid/shadow/rules.mjs'
import { road } from '../run/road.mjs'

const thinks = player('looks', { match: REGULAR }), his = (s) => (s.waits ? rules.step(s, `his:${captain(rules.veiled(rules.turned(s)), s.captain.temper, REGULAR).join(';')}`).state : s)
/** Turn by turn through a fight: { begins, given }, the state as the turn begins, and with her orders given but End turn. lineup: 'match.headlong', or the id of a short fight. */
export function* turns(lineup, { seed = 3, hard = 'hard' } = {}) {
  for (let s = his(rules.start(seed, lineup, hard)); ;) { let given = s; for (const k of thinks(s)) if (!rules.over(given) && rules.legal(given).some((q) => q.key === k)) given = rules.step(given, k).state; yield { begins: s, given: rules.over(given) ? s : given }; const next = rules.over(given) ? given : rules.step(given, 'end').state; if (rules.over(next)) return; s = his(next) }
}
/** That fight in that turn, or null when it was over sooner. */
export function fight(lineup, at, how) { for (const q of turns(lineup, how)) if (q.begins.turn >= at) return q; return null }
/** The first turn of any fight in which test(state) gives something, as the turn begins or with her orders given: [state, what it gave]. */
export function moment(test, { seeds = 12, of = rules.LINEUPS.map((l) => l.id), hard } = {}) { for (let seed = 1; seed <= seeds; seed++) for (const lineup of of) for (const { begins, given } of turns(lineup, { seed, hard })) for (const s of [begins, given]) { const found = test(s, rules); if (found) return [s, found] } return null }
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
