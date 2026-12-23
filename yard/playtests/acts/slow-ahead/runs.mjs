// node runs.mjs BUILD --out DIR [--runs 40] [--from 1] [--workers 6]: whole runs of the strongest and of the simple player, booked. Goes on where it was.
import { mkdirSync } from 'node:fs'
import { pool } from './jobs.mjs'
const flag = (n, or) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? or : process.argv[i + 1] }, out = flag('out'), from = +flag('from', 1), n = +flag('runs', 40), t = Date.now(); mkdirSync(out, { recursive: true })
const jobs = Array.from({ length: n }, (_, i) => ['strongest', 'simple'].map((player) => ({ key: `${player}-${from + i}`, do: 'run', player, seed: from + i }))).flat()
await pool(process.argv[2], jobs, `${out}/runs.jsonl`, { workers: +flag('workers', 6), say: (k, all, r) => console.log(`${k}/${all} ${r.key} ${r.end ?? r.error} act ${r.act} ${r.seconds}s, ${Math.round((Date.now() - t) / 1000)}s`) })
