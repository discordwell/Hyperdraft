// Four fights with the deck and the parts of a person who came through the Harbor on Hard without losing a district (2026-12-23): what do they cost the strong player, as it is and four times as wide?
//   node fullside/count/person.mjs <seeds> [THREE,WIDE]     HAUL=2: how many turns the Anchor is hauled in; NO=anchor: without that part. Each number: districts of 12 a fight costs, and of 100 how many cost nothing
import { fileURLToPath } from 'node:url'
import * as R from '../rules.mjs'
import * as C from '../core.mjs'
import { queue } from './count.mjs'
import { PLAYERS, dice, three } from './minds.mjs'
const { NO = '', FROM = 0 } = process.env, [, , a, b, c, d, e] = process.argv, first = R.DECKS.first, all = [...first.filter((id) => id !== 'breath'), 'double', 'double', 'breath*', 'breath*', 'breath', 'bombers']
const row = R.ROAD.fights.trades[0]
export const FIGHTS = [ // which fight, by the seed; the deck; the parts
  ['the first one', () => 'road.one', [...first, 'double'], []],
  ['a plain one', (i) => row[i % row.length], all, ['anchor', 'passage']],
  ['The Relief Shift', () => 'road.hard.relief', all, ['anchor', 'passage', 'magazine', 'battery']],
  ['the last one then', () => 'road.night', all, ['anchor', 'passage', 'magazine', 'battery']],
  ['the last one now', () => 'road.last.harbor', all, ['anchor', 'passage', 'magazine', 'battery']],
]
const WHO = { ...PLAYERS, WIDE: (s) => three(s, { width: 160, kind: 64 }) }
if (a === 'job') {
  const out = []
  for (let i = +c; i <= +d; i++) {
    const [, fight, deck, parts] = FIGHTS[b]; let s = R.start(+FROM + 40 + i, fight(i), 'hard', { deck, parts: parts.filter((p) => p !== NO), lights: 12, of: 12 }), early = 0; dice(s); const all = new Set(), fired = new Set()
    for (let t = 0; t < 30 && !s.over; t++) { s = WHO[e](s); delete s.did; delete s.log; const ev = []; C.listen(ev); C.end(s); C.listen(null); for (const q of ev) if (q.t === 'shot' && /^f/.test(q.id)) fired.add(q.id); for (const p of s.pieces) if (p.side === 'foe') all.add(C.name(p)) }
    out.push([12 - (s.over === 'won' ? s.hull : 0), fired.size])
  }
  console.log(JSON.stringify(out)); process.exit()
}
const got = {}, jobs = []; for (const who of (b ?? 'THREE,WIDE').split(',')) for (const f of FIGHTS.keys()) for (let i = 1; i <= +a; i += 2) jobs.push([f, i, Math.min(+a, i + 1), who])
await queue(fileURLToPath(import.meta.url), jobs, (out, [f, , , who]) => (got[`${who}.${f}`] ??= []).push(...out))
const mean = (l) => l.reduce((x, y) => x + y, 0) / l.length
for (const who of (b ?? 'THREE,WIDE').split(',')) console.log(`${who}${NO ? `, no ${NO}` : ''}: ${FIGHTS.map(([name], f) => { const l = got[`${who}.${f}`].map((q) => q[0]); return `${name} ${mean(l).toFixed(1)} (${Math.round(100 * l.filter((n) => !n).length / l.length)} nothing, ${Math.round(100 * l.filter((n) => n >= 12).length / l.length)} lost, ${mean(got[`${who}.${f}`].map((q) => q[1])).toFixed(1)} fired)` }).join('; ')}`)
