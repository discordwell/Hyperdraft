// The players. All weigh the same bars; what differs is what each looks at.
import { step, bar, legal, CARDS, start } from './rules.mjs'

// Every bar worth weighing: each card skipped or laid, LIFT or not, hands off where somebody grabs. At most `most`, spread evenly.
export function bars(s, most = 2500) {
  const out = [], seen = new Set()
  const go = (st, i, ids) => {
    if (i === ids.length) { out.push(st); return }
    go(st, i + 1, ids)
    const at = new Set()
    for (const l of legal(st)) if (l.key.startsWith(ids[i] + '@') && !at.has(l.key)) { at.add(l.key); go(step(st, l.key).state, i + 1, ids) }
  }
  const twins = {}, hand = s.hand.filter((c) => { twins[c.card] = (twins[c.card] || 0) + 1; return true })
  const grabs = s.marks.filter((m) => m.kind === 'grab').map((m) => 'off@' + m.row + m.beat)
  const all = []
  go(s, 0, ['lift', ...hand.map((c) => c.id)])
  for (const st of out) {
    const k = st.lays.map((l) => l.card + l.row + l.beat).sort().join()
    if (seen.has(k)) continue; seen.add(k); all.push(st)
    for (const g of grabs) if (legal(st).some((l) => l.key === g)) all.push(step(st, g).state)
  }
  if (all.length <= most) return all
  const cut = []; for (let i = 0; i < most; i++) cut.push(all[Math.floor(i * all.length / most)]); return cut
}
export function worth(s, r) {
  if (r.over === 'won') return 1000 + r.health * 3
  if (r.over === 'lost') return -1000 + r.pos
  let v = r.health * 2 + 60 * r.pos / s.goal
  s.people.forEach((f, i) => { const w = r.will[i]; v += (f.will - w) * 1.1; if (f.will > 0 && w <= 0) v += 8 + f.n })
  for (const l of [...s.stays, ...s.lays]) if (CARDS[l.card].stays) v += 5 + 3 * ((l.plus || 0) + (r.grown.get(l) || 0))
  return v
}
const best = (list, f) => { let b = list[0], w = -Infinity; for (const x of list) { const v = f(x); if (v > w) { w = v; b = x } } return b }
const lays = (s, keys) => keys.reduce((st, k) => legal(st).some((l) => l.key === k) ? step(st, k).state : st, s)

export const MINDS = {
  // lazy: count to LIFT on the best beat, and nothing else
  lift: (s) => best([s, ...[1, 2, 3].map((b) => step(s, 'lift@0' + b).state)], (x) => { const r = bar(x); return r.pos * 10 + r.health }),
  // lazy: LIFT on four, whatever they do
  four: (s) => step(s, 'lift@03').state,
  // lazy: heave as much as the bar takes, whoever is hurt
  heave: (s) => best(bars(s, 900), (x) => { const r = bar(x); return (r.over === 'won') * 1e4 + r.pos * 100 + r.health }),
  // lazy: lose as little health as can be, never mind the stairs
  safe: (s) => best(bars(s, 900), (x) => { const r = bar(x); return (r.over === 'won') * 1e4 + r.health * 100 + r.pos }),
  // lazy: one of them does everything, the other only holds
  one: (s) => best(bars(s, 900).filter((x) => x.lays.every((l) => l.row === 0 && !CARDS[l.card].both)), (x) => worth(x, bar(x))),
  // waits: holds, and does nothing
  wait: (s) => s,
  // looks at this bar only
  near: (s) => best(bars(s, 1500), (x) => worth(x, bar(x))),
  // looks two turns ahead: the best few bars, each followed by three possible next hands
  far: (s, rnd) => {
    const list = bars(s, 1500).map((x) => { const r = bar(x); return { x, v: worth(x, r), over: r.over } }).sort((a, b) => b.v - a.v).slice(0, 8)
    if (list[0].over === 'won') return list[0].x
    return best(list, ({ x, v, over }) => { if (over) return v; let sum = 0; for (let k = 0; k < 2; k++) { const n = step({ ...x, rng: Math.floor(rnd() * 1e9), pile: [...x.pile].sort(() => rnd() - .5) }, 'end').state; sum += Math.max(...bars(n, 250).map((y) => worth(y, bar(y)))) } return sum / 2 }).x
  },
}
export function play(mind, opt, cap = 20) {
  let s = start(opt), q = (opt.seed || 1) * 7919 % 2147483647
  const rnd = () => (q = q * 48271 % 2147483647) / 2147483647
  while (!s.over && s.turn < cap) s = step(MINDS[mind](s, rnd), 'end').state
  return s
}
