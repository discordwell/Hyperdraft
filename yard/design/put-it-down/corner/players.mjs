// Who plays: two lazy plans, one that only minds its breath, and one that looks two turns ahead. All weigh the same plans; what they look at differs.
//   node players.mjs [fights] [fight,..] [deck,..]
import { start, legal, step, forecast, wayOut, toRug, FIGHTS, DECKS } from './rules.mjs'
const key = (s) => [s.s, s.d, s.eff.q, s.eff.s, s.hand.join(), s.guard, s.planted, s.words, s.people.map((p) => p.id + '.' + p.cell + '.' + p.hp + p.hold + p.off), s.chairs.map((c) => c.cell).sort(), JSON.stringify(s.stays), s.helpers].join('|')
const heart = (s) => s.people.reduce((n, p) => n + p.hp + 2, 0)
const worth = (s) => s.over === 'won' ? 1000 + s.hp : s.over === 'lost' ? -1000 : s.hp - 1.6 * wayOut(s) - 1.1 * heart(s) + 1.5 * Math.min(4, toRug(s)) + 4 * s.helpers + 3 * Object.keys(s.stays).length
// The turns one can play from here: a wide front, best first by `eye`, every place on the way counted as a turn that may end there.
export function turns(s, eye, wide) {
  const seen = new Set([key(s)]), all = [{ s, keys: [] }]; let front = all.slice()
  for (let n = 0; n < 9 && front.length; n++) { const next = []
    for (const f of front) for (const l of legal(f.s)) if (l.kind !== 'end') { const t = step(f.s, l.key).state, k = key(t); if (seen.has(k)) continue; seen.add(k); const x = { s: t, keys: [...f.keys, l.key], v: eye(t) }; if (t.over === 'won') return [x]; next.push(x) }
    next.sort((a, b) => b.v - a.v); front = next.slice(0, wide); all.push(...front) }
  return all
}
const best = (list, f) => { let b = null, v = -Infinity; for (const x of list) { const w = f(x); if (w > v) { v = w; b = x } } return b }
const after = (s) => forecast(s).state
const blind = (s, seed) => { const c = { ...s, rng: seed, draw: s.draw.slice() }; let r = seed; for (let i = c.draw.length - 1; i > 0; i--) { r = (r * 1103515245 + 12345) & 0x7fffffff; const j = (r >> 8) % (i + 1); [c.draw[i], c.draw[j]] = [c.draw[j], c.draw[i]] } return c }
export const PLAYERS = {
  stair: (s) => best(turns(s, (t) => -wayOut(t), 8), (x) => (x.s.over ? 99 : -wayOut(x.s) - x.keys.length / 100)), // straight for the stair, whoever is there
  knock: (s) => best(turns(s, (t) => -9 * heart(t) - wayOut(t), 8), (x) => (x.s.over ? 99 : -9 * heart(x.s) - wayOut(x.s) - x.keys.length / 100)), // rid of them first, then the stair
  breath: (s) => best(turns(s, (t) => after(t).hp, 6), (x) => (x.s.over ? 99 : (after(x.s).over === 'lost' ? -99 : after(x.s).hp) - x.keys.length / 100)), // lose least this turn
  two: (s) => { // looks two turns ahead, not at the cards to come
    const first = turns(s, worth, 14); if (first[0].s.over === 'won') return first[0]
    const few = first.map((x) => ({ ...x, v: worth(after(x.s)) })).sort((a, b) => b.v - a.v).slice(0, 7)
    return best(few, (x) => { if (x.v <= -1000) return x.v; let sum = 0; for (const seed of [11, 77]) { const n = step(blind(x.s, seed), 'end').state; sum += n.over ? worth(n) : Math.max(...turns(n, worth, 5).map((y) => (y.s.over ? worth(y.s) : worth(after(y.s))))) } return sum / 2 + x.v / 10 })
  },
}
export function playOut(who, o) { let s = start(o); while (!s.over) { const x = PLAYERS[who](s); for (const k of x.keys) s = step(s, k).state; if (!s.over) s = step(s, 'end').state } return s }
if (process.argv[1]?.endsWith('players.mjs')) {
  const n = +(process.argv[2] ?? 40), fights = process.argv[3]?.split(',') ?? Object.keys(FIGHTS), decks = process.argv[4]?.split(',') ?? Object.keys(DECKS), who = process.argv[5]?.split(',') ?? Object.keys(PLAYERS)
  for (const fight of fights) for (const deck of decks) { let line = `${fight} ${deck}`.padEnd(14)
    for (const w of who) { let rug = 0, won = 0, t = 0, hp = 0, out = 0; for (let seed = 1; seed <= n; seed++) { const s = playOut(w, { seed, fight, deck }); if (s.over === 'won') { won++; t += s.turn; hp += s.hp; if (s.people.length) out++ } else if (s.hp > 0) rug++ } line += ` ${w} ${Math.round(won / n * 100)}% t${(t / won || 0).toFixed(1)} left${Math.round(hp / won || 0)} past${out}/${won} rug${rug}`.padEnd(42) }
    console.log(line) }
}
