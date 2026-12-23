// The acts of the battleship: one command for one build.
//   node acts.mjs COMMIT|BUILD --out DIR [--runs 30] [--players strongest,simple,quick,hoarder] [--pairs 12] [--turns 40] [--forks 20] [--stops buys,nothing,refused:3,take:guard,lean] [--workers 6] [--minutes 14] [--first turns|hers] [--things again2,his:drones] [--answers she:homes,he:fire] [--only tables|again] [--repo CLONE]
// COMMIT is laid under DIR/builds and never touched again; BUILD is a folder that holds yard/games/broadside already.
// It plays whole runs of the strongest and of the simple player and books every act (DIR/runs.jsonl), plays fights and runs once more with one thing changed (DIR/again.jsonl), asks both chairs in the positions laid by hand, and says it all in tables (DIR/acts.txt).
// The runs get less than half of the minutes, so that something is left for the rest. It goes on where it was: with more runs or more minutes only what is missing is played. Whatever time leaves out is missing from all comparisons alike, and each line says its count. Nothing is written into a build.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { laid, open } from './build.mjs'
import { pool, read } from './jobs.mjs'
import { jobs } from './plan.mjs'
import { pages } from './pages.mjs'
import { rebook } from './play.mjs'
import { asked } from './positions.mjs'

const flag = (n, or) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? or : process.argv[i + 1] }, what = process.argv[2], out = flag('out'), t = Date.now(), workers = +flag('workers', 6), until = t + 60000 * flag('minutes', 14), secs = () => Math.round((Date.now() - t) / 1000)
if (!what || !out) { console.error('node acts.mjs COMMIT|BUILD --out DIR'); process.exit(1) } mkdirSync(out, { recursive: true })
const build = existsSync(what) ? what : laid(what, `${out}/builds`, flag('repo')), B = await open(build), n = +flag('runs', 30), only = flag('only'), say = (k, all, r) => { if (r.error || k % 20 === 0 || k === all) console.log(`${k}/${all} ${r.key} ${r.error ?? ''} ${secs()}s`) }
const first = Array.from({ length: n }, (_, i) => flag('players', 'strongest,simple').split(',').map((player) => ({ key: `${player}-${1 + i}`, do: 'run', player, seed: 1 + i }))).flat()
if (!only) await pool(build, first, `${out}/runs.jsonl`, { workers, until: t + 0.45 * (until - t), say }); const ran = secs()
const lost = [], runs = read(`${out}/runs.jsonl`).flatMap((r) => { try { if (r.error) throw r.error; return [{ ...r, stops: r.stops.map((s) => rebook(B, s)) }] } catch (e) { lost.push(`${r.key}: ${String(e?.message ?? e).split('\n')[0]}`); return [] } })
if (only !== 'tables') await pool(build, jobs(runs, B, { pairs: +flag('pairs', 12), turns: +flag('turns', 40), forks: +flag('forks', 20), stops: flag('stops', 'buys,nothing,refused:3').split(','), first: flag('first'), only: flag('things')?.split(','), answers: flag('answers')?.split(',') }), `${out}/again.jsonl`, { workers, until, say })
const positions = () => { try { return asked(B).join('\n') } catch (e) { return `  COULD NOT BE TOLD of this build: ${String(e?.message ?? e)}` } }
const text = `build ${build.split('/').filter((x) => x !== 'yard').at(-1)}, ${runs.length} runs${lost.length ? `; ${lost.length} MORE BROKE OFF and are in none of the tables: ${lost.slice(0, 5).join('; ')}` : ''}\n${pages(B, runs, read(`${out}/again.jsonl`))}\n\n   positions laid by hand, one line plainly the best\n${positions()}`; writeFileSync(`${out}/acts.txt`, `${text}\n`); console.log(text); console.log(`\n${secs()} seconds in all (runs ${ran}), ${Math.round(process.cpuUsage().user / 1e6)} of processor`)
