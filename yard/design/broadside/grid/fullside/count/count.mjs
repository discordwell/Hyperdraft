// How often a deck wins, by player and fight, eight fights at a time.
//   node fullside/count/count.mjs <deck> <players> <seeds>       one line per player; each seed is played in each of the four hard fights
//   node fullside/count/count.mjs first THREE,ATEASE 24
//   LIGHTS=6 L=three,behind node fullside/count/count.mjs first+2double-1fighters,great THREE 48
// <deck>: one of DECKS, with cards added or taken out, and @part~part for the parts. LIGHTS: what she starts with, 12. FOES: hard, or regular (before 2026-12-22 11:45 a fight on Hard was the one on Regular with 12 lights). L: which fights. FROM: the first seed, 0.
// A THREE takes about a second a fight on one core. 96 fights can be 5 of 100 off either way, 192 fights 3: compare on the same seeds.
import { execFile } from 'node:child_process'
import { cpus } from 'node:os'
import { fileURLToPath } from 'node:url'
import * as C from '../core.mjs'
import * as R from '../rules.mjs'
import { PLAYERS, dice } from './minds.mjs'

export function deckOf(spec) {
  const [cards, parts] = spec.split('@'), [, name, rest] = cards.match(/^(\w+)(.*)$/), deck = [...R.DECKS[name]]
  for (const [, sign, n, id] of rest.matchAll(/([+-])(\d+)([a-z]+)/g)) { if (!C.CARDS[id]) throw Error(`no card ${id}`); for (let i = 0; i < +n; i++) if (sign === '+') deck.push(id); else deck.splice(deck.indexOf(id), 1) }
  return { deck, parts: parts !== undefined ? parts.split('~').filter(Boolean) : (R.PARTS[name] ?? []).filter(Boolean) }
}
/** One fight to its end, or to turn 30: { won, open: it was not over by then, turns, wheel: in how many turns the wheel was put over, end: the state it ended in }. */
export function play(s, who) {
  let turns = 0, wheel = 0; dice(s)
  while (!s.over && turns++ < 30) { const t = PLAYERS[who](s); if ((t.helm && !s.helm) || t.now) wheel++; delete t.did; delete t.log; C.listen(null); C.end(t); s = t }
  return { won: s.over === 'won', open: !s.over, turns, wheel, end: s }
}
/** Runs `file job ...args` for every job, one for each core, and gives what each printed. */
export async function queue(file, jobs, each) {
  const left = jobs.slice()
  await Promise.all(Array.from({ length: cpus().length }, async () => { for (let j; (j = left.shift());) await new Promise((ok, no) => execFile('node', [file, 'job', ...j.map(String)], (e, out) => (e ? no(e) : ok(each(JSON.parse(out), j))))) }))
}

const HERE = fileURLToPath(import.meta.url), LIGHTS = +(process.env.LIGHTS ?? 12), FOES = process.env.FOES ?? 'hard'
if (process.argv[1] === HERE) {
  if (process.argv[2] === 'job') {
    const [, , , spec, who, lineup, a, z] = process.argv, out = []
    for (let seed = +a; seed <= +z; seed++) { const { end, ...q } = play(R.start(seed, lineup, FOES, { ...deckOf(spec), lights: LIGHTS }), who); out.push(q) }
    console.log(JSON.stringify(out)); process.exit()
  }
  const [, , decks, whos, seeds] = process.argv, L = (process.env.L ?? 'ice,night,three,behind').split(','), from = +(process.env.FROM ?? 0), got = {}, jobs = []
  for (const d of decks.split(',')) for (const w of whos.split(',')) for (const l of L) for (let a = 1; a <= +seeds; a += 4) jobs.push([d, w, l, from + a, from + Math.min(+seeds, a + 3)])
  await queue(HERE, jobs, (out, [d, w, l]) => ((got[`${d}  ${w}`] ??= {})[l] ??= []).push(...out))
  const pc = (a) => Math.round(100 * a.filter((q) => q.won).length / a.length), sum = (a, k) => a.reduce((n, q) => n + q[k], 0)
  for (const [k, by] of Object.entries(got)) { const all = Object.values(by).flat(); console.log(`${k}: ${pc(all)} of 100, ${all.length} fights;`, L.map((l) => `${l} ${pc(by[l])}`).join(', '), `${all.some((q) => q.open) ? `; ${all.filter((q) => q.open).length} not over by turn 30` : ''}; ${(sum(all, 'turns') / all.length).toFixed(1)} turns, the wheel put over in ${Math.round(100 * sum(all, 'wheel') / sum(all, 'turns'))} of 100`) }
}
