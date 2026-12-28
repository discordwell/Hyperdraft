// Six small steps on the real board: one thing to do and one sentence each. A step is a landing set out by hand, and what counts as done.
import { start, cellAt } from './rules.mjs'
const man = (id, kind, cell, plan, hp = 7) => ({ id, kind, cell, hp, max: hp, hold: '', off: false, plan })
const scene = (o) => ({ ...start({ land: 0, seed: 1 }), hand: [], draw: [], gone: [], people: [], chairs: [], rug: null, ...o })
export const LESSON = [
  { say: 'Drag QUICK round. STRONG stays where he is.', grab: 'q', at: () => scene({}), done: (key) => key[0] === 'q' },
  { say: 'Now drag STRONG round her.', grab: 's', at: () => scene({ s: cellAt(2, 3), d: 1 }), done: (key) => key[0] === 's' },
  { say: 'Drag the middle: both walk one step.', grab: 'w', at: () => scene({ s: cellAt(3, 2), d: 1 }), done: (key) => key[0] === 'w' },
  { say: 'Swing STRONG into them, against the wall.', at: () => scene({ s: cellAt(3, 2), d: 1, people: [man(90, 'quiet', cellAt(3, 0), { do: 'argue', at: 's', n: 5 })] }), done: (key, a, ev) => ev.some((e) => e.t === 'hurt' && e.by === 'wall') },
  { say: 'They will pull it onto the rug, and there it stays. Get it away, then END TURN.', at: () => scene({ s: cellAt(4, 3), d: 0, rug: { s: cellAt(4, 1), d: 2 }, people: [man(90, 'rug', cellAt(2, 1), { do: 'pull', n: 1 })] }), done: (key, a) => key === 'end' && !a.over, free: (key) => key !== 'end' },
  { say: 'Line it up with the yellow stair, and walk it out.', at: () => scene({ s: cellAt(9, 2), d: 4, eff: { q: 3, s: 3 } }), done: (key, a) => a.over === 'won', free: () => true },
]
