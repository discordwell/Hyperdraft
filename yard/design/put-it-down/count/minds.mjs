// The players. All weigh the same bars; what differs is what each looks at.
import { step, bar, CARDS, PEOPLE, start } from './rules.mjs'

// Every bar worth weighing: each card skipped or laid, LIFT or not, hands off where somebody grabs. At most `most`, spread evenly.
const SPOTS = Object.fromEntries(Object.entries(CARDS).map(([name, c]) => [name, (c.both ? [0] : [0, 1]).flatMap((row) => Array.from({ length: 5 - c.cells.length }, (_, beat) => {
  let mask = 0; for (let k = 0; k < c.cells.length; k++) for (const r of c.both ? [0, 1] : [row]) mask |= 1 << (r * 4 + beat + k)
  return { row, beat, mask }
}))]))
export function bars(s, most = 2500) {
  const out = [], seen = new Set(), cards = [{ card: 'lift' }, ...s.hand], grabs = s.marks.filter((m) => m.kind === 'grab')
  const go = (i, mask, lays) => {
    if (i === cards.length) {
      const k = lays.map((l) => l.card + l.row + l.beat).sort().join(); if (seen.has(k)) return; seen.add(k)
      out.push(lays)
      const can = grabs.filter((g) => !(mask & 1 << (g.row * 4 + g.beat))).map((g) => ({ card: 'off', row: g.row, beat: g.beat }))
      for (const o of can) out.push([...lays, o])
      if (can.length > 1) out.push([...lays, ...can])
      return
    }
    go(i + 1, mask, lays)
    for (const p of SPOTS[cards[i].card]) if (!(mask & p.mask)) go(i + 1, mask | p.mask, [...lays, { ...cards[i], row: p.row, beat: p.beat }])
  }
  go(0, 0, [])
  const pick = out.length <= most ? out : Array.from({ length: most }, (_, i) => out[Math.floor(i * out.length / most)])
  return pick.map((lays) => ({ ...s, lays, hand: s.hand.filter((c) => !lays.some((l) => l.id === c.id)) }))
}
export function worth(s, r) {
  if (r.over === 'won') return 1000 + r.health * 3
  if (r.over === 'lost') return -1000 + r.pos
  // two ways past a floor, up the stairs or everybody talked round: the one that is nearer counts for more
  let all = 0, left = 0; s.people.forEach((f, i) => { all += PEOPLE[f.kind].will; left += r.will[i] })
  const up = r.pos / s.goal, talk = 1 - left / all
  let v = r.health * 2 + 75 * Math.max(up, talk) + 30 * Math.min(up, talk)
  s.people.forEach((f, i) => { if (r.will[i] <= 0) v += 8 + f.n })
  v += r.quiet * 1.5 - 2 * r.alone[0] - r.alone[1]
  for (const l of [...s.stays, ...s.lays]) if (CARDS[l.card].stays) v += 5 + 3 * ((l.plus || 0) + (r.grown.get(l) || 0))
  return v
}
const best = (list, f) => { let b = list[0], w = -Infinity; for (const x of list) { const v = f(x); if (v > w) { w = v; b = x } } return b }

export const MINDS = {
  // lazy: count to LIFT on the best beat, and nothing else
  lift: (s) => best([s, ...[1, 2, 3].map((b) => step(s, 'lift@0' + b).state)], (x) => { const r = bar(x); return r.pos * 10 + r.health }),
  // lazy: LIFT on four, whatever they do
  four: (s) => step(s, 'lift@03').state,
  // lazy: heave as much as the bar takes, whoever is hurt
  heave: (s) => best(bars(s, 4000), (x) => { const r = bar(x); return (r.over === 'won') * 1e4 + r.pos * 100 + r.health }),
  // lazy: lose as little health as can be, never mind the stairs
  safe: (s) => best(bars(s, 4000), (x) => { const r = bar(x); return (r.over === 'won') * 1e4 + r.health * 100 + r.pos }),
  // lazy: one of them does everything, the other only holds
  one: (s) => best(bars(s, 4000).filter((x) => x.lays.every((l) => l.row === 0 && !CARDS[l.card].both)), (x) => worth(x, bar(x))),
  // waits: holds, and does nothing
  wait: (s) => s,
  // looks at this bar only
  near: (s) => best(bars(s, 5000), (x) => worth(x, bar(x))),
  // looks two turns ahead: the best few bars, each followed by three possible next hands
  far: (s, rnd) => {
    const list = bars(s, 5000).map((x) => { const r = bar(x); return { x, v: worth(x, r), over: r.over } }).sort((a, b) => b.v - a.v).slice(0, 8)
    if (list[0].over === 'won') return list[0].x
    return best(list, ({ x, v, over }) => { if (over) return v; let sum = 0; for (let k = 0; k < 2; k++) { const n = step({ ...x, rng: Math.floor(rnd() * 1e9), pile: [...x.pile].sort(() => rnd() - .5) }, 'end').state; sum += Math.max(...bars(n, 500).map((y) => worth(y, bar(y)))) } return sum / 2 }).x
  },
}
export function play(mind, opt, cap = 20) {
  let s = start(opt), q = (opt.seed || 1) * 7919 % 2147483647
  const rnd = () => (q = q * 48271 % 2147483647) / 2147483647
  while (!s.over && s.turn < cap) s = step(MINDS[mind](s, rnd), 'end').state
  return s
}
