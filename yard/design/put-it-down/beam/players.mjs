// Players that need no eyes. A plan is the keys before 'end'; every player weighs plans the same way made, and only what it looks at differs.
import { legal, step, over, slope, people, loadOf } from './rules.mjs'

// The plans of one turn worth weighing: a search over keys that keeps the `wide` best by `worth` at each length.
export function plans(s, worth, wide = 14, long = 7, quiet = () => true) {
  const seen = new Set(), all = []
  let front = [{ keys: [], s }]
  const see = (p) => { const e = step(p.s, 'end').state; p.after = e; p.v = worth(e, p.s); all.push(p) }
  see(front[0])
  for (let d = 0; d < long && front.length; d++) {
    const next = []
    for (const p of front) for (const m of legal(p.s)) {
      if (m.kind === 'end' || !quiet(m, p.s)) continue
      const t = step(p.s, m.key).state, sig = [t.h, t.str, t.hold, t.stop, t.hand.slice().sort(), t.who.map((w) => [w.id, w.place, w.side, w.pat, +!!w.loose])].join('|')
      if (seen.has(sig)) continue; seen.add(sig)
      const q = { keys: [...p.keys, m.key], s: t }
      if (over(t)) { q.after = t; q.v = worth(t, t); all.push(q); continue }
      see(q); next.push(q)
    }
    front = next.sort((a, b) => b.v - a.v).slice(0, wide)
  }
  return all.sort((a, b) => b.v - a.v)
}
// The weights were found by letting five hundred random ones play the hard fight and the boss.
export const worth = (e) => {
  if (e.end === 'won') return 1000 - e.turn * 5
  if (e.end === 'lost') return -1000 + e.turn
  // where the ends would be a turn later if nobody lifted a finger: that is how near the floor one really is
  const n = step(e, 'end').state, low = (s) => Math.min(s.h[0] - s.floor[0], s.h[1] - s.floor[1])
  let v = 2.3 * low(e) + 0.6 * (e.h[0] - e.floor[0] + e.h[1] - e.floor[1]) + (n.end === 'lost' ? -11 : 4.9 * low(n)) - 7 * Math.abs(slope(e))
  for (const w of e.who) v -= w.kind === 'box' ? 0.3 : 0.8 + w.pat * 0.4
  return v + 4 * (e.stay.wax + e.stay.straps + e.stay.rhythm + e.stay.tune + e.stay.round)
}
const pick = (s, w, quiet) => plans(s, w, 8, 6, quiet)[0]
// Does it stand at the end of the turn, by what weighs on it now? The people are only weight here: this player never thinks of throwing them.
const stands = (b) => { const l = loadOf(b), m = [0, 1].map((e) => b.h[e] - b.floor[e] - Math.max(0, l[e] - b.str[e] - b.hold[e])); return 10 * Math.min(...m) + m[0] + m[1] }
const lean = (sign) => (e, b) => (e.end === 'won' ? 1000 : 6 * Math.min(3, sign * slope(b)) + stands(b))
export const players = {
  // lazy: hold it up and wait. All strength goes into lifting and holding.
  hold: (s) => pick(s, (e, b) => (e.end === 'won' ? 1000 : stands(b))).keys,
  // lazy: hold it level. Never tips it by more than one.
  level: (s) => pick(s, (e, b) => (e.end === 'won' ? 1000 : stands(b) - 4 * Math.abs(slope(b))), (m, s) => Math.abs(slope(step(s, m.key).state)) <= Math.max(1, Math.abs(slope(s)) - 1)).keys,
  // lazy: tip it one way and leave it so: to him, to her.
  steep: (s) => pick(s, lean(1)).keys,
  steepHer: (s) => pick(s, lean(-1)).keys,
  // takes the most from them this turn and looks no further
  greedy: (s) => pick(s, (e) => (e.end === 'lost' ? -1000 : e.end === 'won' ? 1000 : -people(e).reduce((n, w) => n + w.pat, 0))).keys,
  one: (s) => plans(s, worth, 14)[0].keys,
  // looks two turns ahead: the best few plans of this turn, each with the best answer of the next
  two: (s) => { const ps = plans(s, worth, 14).slice(0, 10); let best = ps[0], bv = -1e9; for (const p of ps) { const v = p.after.end ? p.v : plans(p.after, worth, 6, 5)[0].v; if (v > bv) { bv = v; best = p } } return best.keys },
}
export function playOut(start, who, most = 25) {
  let s = start, turns = 0
  while (!over(s) && turns < most) { for (const k of players[who](s)) { if (over(s)) break; s = step(s, k).state } if (!over(s)) s = step(s, 'end').state; turns++ }
  return { end: over(s) ?? 'long', turns, s }
}
