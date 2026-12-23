// The dull players, who must lose. Each plays its one dull idea as well as that idea can be played: the same search as looks.mjs with something left out.
// When one of them wins, the rules are at fault and not the player: say which fight (COUNTS.md).
import { turn, worth } from './looks.mjs'

const only = (f) => (l) => l.filter((c) => f(c.id)), stay = (l) => l.slice(0, 1)
/** The foe nearest to a ship. */
const nearest = (G, s, p) => s.foes.map((f) => ({ f, d: Math.min(...G.cellsOf(f).map(([x, y]) => Math.abs(x - p.x) + Math.abs(y - p.y))) })).sort((a, b) => a.d - b.d)[0]?.f
const ROUND = ['stays', 'in the line', 'in its way', 'takes it out', 'beside her', 'home']

export const DULL = {
  /** This turn only: whatever takes least now. */
  hide: (G, s) => turn(G, s, { far: 0, value: (c) => (c.over === 'won' ? 1e4 : c.over ? -1e4 : (c.lights - s.lights) * 20 + worth(G, c, 0) * 0.1) }),
  /** Never touches the wheel; everything else it does well. */
  park: (G, s) => turn(G, s, { far: 1, ways: [''] }),
  /** Every ship goes to the nearest foe and is forgotten there. Nothing but ships leaves the hand, and she sails straight on. */
  cloud: (G, s) => turn(G, s, { far: 0, ways: [''], hand: only(G.isShip), sends: (l, p, now) => { const f = p.on == null && nearest(G, now, p), k = f && l.find((q) => q.key.endsWith(`:${G.fid(f)}`)); return k ? [k] : stay(l) } }),
  /** Every ship stays round her, in the way of what comes, and she waits. */
  turtle: (G, s) => turn(G, s, { far: 1, ways: [''], sends: (l) => l.filter((q) => ROUND.includes(q.why)) }),
  /** Never launches anything: guns, the wheel, and orders. */
  guns: (G, s) => turn(G, s, { far: 2, hand: only((id) => G.gunOf(id) || G.CARDS[id].now), sends: stay }),
}
