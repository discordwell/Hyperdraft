// The players on the stand-in rules (small.mjs): is the search wide enough, and what does a turn with five ships out cost in time?
//   node grid/players/try.mjs '{"wide":1}' '{"wide":4}' [seeds=10] [from=1] [cores=4]
//   each {} is one player: what turn() takes, or {"who":"park"} for a dull one, and all play the same fights
import { fileURLToPath } from 'node:url'
import { isMainThread } from 'node:worker_threads'
import * as G from './small.mjs'
import { turn } from './looks.mjs'
import { DULL } from './dull.mjs'
import { answers, pool } from './pool.mjs'

answers(({ how, lineup, seed }) => {
  let s = G.start(seed, lineup), ms = 0, five = 0, fives = 0, most = 0, turns = 0; const went = {}
  while (!s.over && s.turn < 20) { const a = performance.now(), out = s.ships.length, { keys } = how.who ? DULL[how.who](G, s) : turn(G, s, how), d = performance.now() - a; ms += d; turns++; most = Math.max(most, d); if (out >= 4) { five += d; fives++ } s = G.clone(s); s.tally = []; for (const k of keys) if (!G.act(s, k)) throw new Error(`cannot ${k}`); G.act(s, 'end'); for (const y of s.tally) went[y] = (went[y] ?? 0) + 1 }
  return { won: s.over === 'won' ? 1 : 0, lights: Math.max(0, s.lights), turns, ms, five, fives, most, went }
})
if (isMainThread) {
  const args = process.argv.slice(2), hows = args.filter((a) => a[0] === '{'), o = { seeds: 10, from: 1, cores: 4, ...Object.fromEntries(args.filter((a) => a[0] !== '{').map((a) => a.split('='))) }, ups = Object.keys(G.LINEUPS)
  const jobs = Array.from({ length: +o.seeds }, (_, i) => ups.flatMap((lineup) => hows.map((h) => ({ h, how: JSON.parse(h), lineup, seed: +o.from + i })))).flat(), out = await pool(fileURLToPath(import.meta.url), jobs, +o.cores)
  for (const h of hows) {
    const mine = out.filter((_, i) => jobs[i].h === h), sum = (k, l = mine) => l.reduce((a, r) => a + r[k], 0), n = mine.length, went = {}; for (const r of mine) for (const k in r.went) went[k] = (went[k] ?? 0) + r.went[k]
    console.log(`${h.padEnd(28)} wins ${sum('won')} of ${n} (${ups.map((u) => `${u} ${mine.filter((r, i) => jobs.filter((j) => j.h === h)[i].lineup === u && r.won).length}`).join(', ')}), ${(sum('lights') / n).toFixed(1)} left, ${(sum('turns') / n).toFixed(1)} turns, ${(sum('ms') / n / 1000).toFixed(1)} s a fight, ${(sum('ms') / sum('turns')).toFixed(0)} ms a turn, ${(sum('five') / (sum('fives') || 1)).toFixed(0)} with four or five out, ${Math.max(...mine.map((r) => r.most)).toFixed(0)} the longest; ${JSON.stringify(went)}`)
  }
}
