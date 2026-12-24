// The door of one captain: the matches of whole runs that stood before him, begun again from there on any build, with the deck, the parts, the hull and the dice they came with.
//   node door.mjs cut RUNS.jsonl match.other > doors/other-1a08ca6d0.jsonl
//   node door.mjs play BUILD doors/other-1a08ca6d0.jsonl [--out FILE] [--dice 1] [--workers 6] [--late 5]
// BUILD is a folder that holds yard/games/broadside. The strongest plays her, the captain is the build's own: a change to his deck, parts or mind is met at once. --dice 3 plays every door three times, the first time with the dice of its run.
import { readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { pool } from './jobs.mjs'
import { begin, fight, his, mind } from './play.mjs'

/** One match from its door: how it ended, and the hull she had at the end of every turn. */
export function door(B, { match, who = 'strongest' }) {
  const { state, keys, ...f } = fight(B, begin(B, match), mind(B, who), his(B), { book: false }), hull = []; let s = begin(B, match)
  for (const key of keys) { s = B.R.step(s, key).state; if (key === 'end' || s.over) hull.push(s.over === 'lost' ? 0 : Math.max(0, s.lights)) }
  return { ...f, hull }
}
/** The matches with this captain in rows of whole runs, one line each; `was`: how it went there. */
export const cut = (rows, id) => rows.flatMap((r) => (r.stops ?? []).filter((s) => s.case === id).map(({ match, how, before, left, turns, act }) => ({ run: r.seed, act, match, was: { how, before, left, turns } })))
/** The same door with other dice: the first are those of the run. */
const thrown = (match, n) => (n ? { ...match, seed: match.seed + n * 1000003 } : match)

const mean = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0).toFixed(1)
/** What a tuner asks: how many she lost, what he took and in which turns. late: from this turn on he is to get heavy. */
export function tell(rows, late) {
  const n = rows.length, lost = rows.filter((r) => r.how === 'lost'), p = lost.length / n, by = (r, t) => r.before - (r.hull[Math.min(t, r.hull.length) - 1] ?? r.before)
  return [`${n} matches: lost ${lost.length}, ${Math.round(100 * p)} of 100 (error ${Math.round(100 * Math.sqrt(p * (1 - p) / n))}); got away ${rows.filter((r) => r.how === 'away').length}`, `hull he took: ${mean(rows.map((r) => r.before - r.left))} a match, ${mean(rows.map((r) => by(r, late - 1)))} of it before turn ${late}; ${mean(rows.map((r) => r.turns))} turns; ${rows.filter((r) => r.turns >= late).length} of ${n} came to turn ${late}`, `the lost ones ended in turn ${lost.map((r) => r.turns).sort((a, b) => a - b).join(', ') || '-'}`].join('\n')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [what, ...rest] = process.argv.slice(2), flag = (name, or) => { const i = rest.indexOf(`--${name}`); return i < 0 ? or : rest[i + 1] }, lines = (f) => readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l))
  if (what === 'cut') for (const d of cut(lines(rest[0]), rest[1])) console.log(JSON.stringify(d))
  else if (what === 'play') {
    const [build, file] = rest, doors = lines(file), dice = +flag('dice', 1), late = +flag('late', 5), jobs = Array.from({ length: dice }, (_, n) => doors.map((d) => ({ key: `door ${d.run} ${n}`, do: 'door', match: thrown(d.match, n) }))).flat()
    const rows = (await pool(build, jobs, flag('out', join(tmpdir(), `doors-${process.pid}.jsonl`)), { workers: +flag('workers', 6) })).filter((r) => jobs.some((j) => j.key === r.key)), bad = rows.filter((r) => r.error), good = rows.filter((r) => !r.error)
    for (const r of bad) console.log(`${r.key} broke: ${r.error.split('\n')[0]}`)
    if (good.length) console.log(`from ${doors.length} doors:\n${tell(good, late)}`); console.log(`where they were cut: ${doors.filter((d) => d.was.how === 'lost').length} of ${doors.length} lost, ${mean(doors.map((d) => d.was.before - d.was.left))} hull a match, ${mean(doors.map((d) => d.was.turns))} turns`)
  } else console.log('door.mjs cut RUNS.jsonl CASE | play BUILD DOORS.jsonl [--out FILE] [--dice 1] [--workers 6] [--late 5]')
}
