// The acts of the battleship: one command for one build.
//   node acts.mjs BUILD --out DIR [--runs 30] [--pairs 16] [--turns 32] [--forks 30] [--stops buys,further,nothing] [--workers 6] [--minutes 14] [--first turns] [--only tables]
// BUILD is a laid build (the folder that holds yard/games/broadside). It plays whole runs of the strongest and of the simple player and books every act (DIR/runs.jsonl), plays fights and runs once more with one thing changed (DIR/again.jsonl), and says it all in tables (DIR/acts.txt).
// It goes on where it was: with more runs or more minutes only what is missing is played. Nothing is written into the build.
import { mkdirSync, writeFileSync } from 'node:fs'
import { open } from './build.mjs'
import { pool, read } from './jobs.mjs'
import { jobs } from './plan.mjs'
import { pages } from './pages.mjs'
import { rebook } from './play.mjs'

const flag = (n, or) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? or : process.argv[i + 1] }, build = process.argv[2], out = flag('out'), t = Date.now(), workers = +flag('workers', 6), until = t + 60000 * flag('minutes', 14), secs = () => Math.round((Date.now() - t) / 1000)
if (!build || !out) { console.error('node acts.mjs BUILD --out DIR'); process.exit(1) } mkdirSync(out, { recursive: true })
const B = await open(build), n = +flag('runs', 30), only = flag('only'), say = (k, all, r) => { if (r.error || k % 20 === 0 || k === all) console.log(`${k}/${all} ${r.key} ${r.error ?? ''} ${secs()}s`) }
const first = Array.from({ length: n }, (_, i) => ['strongest', 'simple'].map((player) => ({ key: `${player}-${1 + i}`, do: 'run', player, seed: 1 + i }))).flat()
if (!only) await pool(build, first, `${out}/runs.jsonl`, { workers, until, say }); const ran = secs()
const runs = read(`${out}/runs.jsonl`).filter((r) => r.stops).map((r) => ({ ...r, stops: r.stops.map((s) => rebook(B, s)) })); console.log(`booked, ${secs()}s`)
if (!only) await pool(build, jobs(runs, B, { pairs: +flag('pairs', 16), turns: +flag('turns', 32), forks: +flag('forks', 30), stops: flag('stops', 'buys,further,nothing').split(','), first: flag('first') }), `${out}/again.jsonl`, { workers, until, say })
const text = pages(B, runs, read(`${out}/again.jsonl`)); writeFileSync(`${out}/acts.txt`, `${text}\n`); console.log(text); console.log(`\n${secs()} seconds (runs ${ran})`)
