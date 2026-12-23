// Players that need no eyes. A plan is the keys before 'end'; every player weighs plans the same way made, and only what it looks at differs.
import { legal, step, over, slope, people } from './rules.mjs'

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
export const worth = (e) => {
  if (e.end === 'won') return 1000 - e.turn * 5
  if (e.end === 'lost') return -1000 + e.turn
  let v = 0; const a = e.h[0] - e.floor[0], b = e.h[1] - e.floor[1], lo = Math.min(a, b)
  v += 3 * lo + (a + b) - (lo <= 1 ? 14 : lo === 2 ? 5 : 0)
  for (const w of e.who) v -= w.kind === 'box' ? 0.5 : 6 + w.pat * 1.6
  v += 5 * (e.stay.wax + e.stay.straps + e.stay.rhythm + e.stay.tune + e.stay.round)
  return v
}
const keepUp = (e) => (e.end === 'lost' ? -1000 : e.end === 'won' ? 1000 : 10 * Math.min(e.h[0] - e.floor[0], e.h[1] - e.floor[1]) + e.h[0] + e.h[1])
const steepTo = (sign) => (e, before) => (e.end === 'lost' ? -500 : e.end === 'won' ? 1000 : 4 * sign * slope(before) + 0.2 * keepUp(e))
const pick = (s, w, quiet) => plans(s, w, 8, 6, quiet)[0]
export const players = {
  // lazy: hold it up and wait. Lifts, braces, never minds the people.
  hold: (s) => pick(s, keepUp).keys,
  // lazy: hold it level; never tips it on purpose.
  level: (s) => pick(s, (e, b) => keepUp(e) - 8 * Math.abs(slope(b)) - 8 * Math.abs(slope(e))).keys,
  // lazy: one end down for good, as steep as it goes, always to him, or always to her.
  steep: (s) => pick(s, steepTo(1)).keys,
  steepHer: (s) => pick(s, steepTo(-1)).keys,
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
