// Does what one takes do anything? The same voyages on Hard, once with nothing taken and once with each card or part.
//   node fullside/count/taken.mjs cards <voyages> [ids]     each card after the first fight: how often its own words happen in the second, and how many voyages come home
//   node fullside/count/taken.mjs parts <voyages> [ids]     each part before the last fight: the same
//   node fullside/count/taken.mjs tail <voyages>            for how many turns at the end nothing can go wrong any more
// WHO=THREE. FROM: the first seed, 0. A use is counted for each copy in the deck, for the first deck has some of these cards already.
import { fileURLToPath } from 'node:url'
import * as C from '../core.mjs'
import * as R from '../rules.mjs'
import * as V from '../../board/voyage.js'
import { PLAYERS, dice } from './minds.mjs'
import { play, queue } from './count.mjs'

const { WHO = 'THREE', FROM = 0 } = process.env, OF = { port: 'L', starboard: 'R' }, other = { L: 'R', R: 'L' }
const hits = (by) => ({ events }) => events.filter((e) => e.t === 'hit' && e.by === by && e.dmg > 0).length
/** on a shot: the ready cards of this kind that count at least n for it */
const strong = (id, n) => ({ was, side }) => (side ? was.guns[side].filter((c) => c?.ready && c.card === id && C.value(was, c) >= n).length : 0)
/** What it means that its own words have happened, in one press: { was: the state before, key, side: of a shot, events, now, laid: the guns loaded this turn }. */
const USES = {
  double: (q) => strong('double', 3)(q) + (q.key.startsWith('card:') && q.was.helm && q.was.hand.find((c) => c.uid === q.key.split(':')[1])?.id === 'double' ? 1 : 0), breath: strong('breath', 3), grudge: strong('grudge', 2),
  lamp: (q) => (strong('lamp', 0)(q) && C.away(q.was) ? 1 : 0),
  trap: hits('trap'), bombers: hits('bombers'), torpedo: hits('torpedo'),
  shutter: ({ events }) => events.filter((e) => e.t === 'hit' && e.to === 'me' && e.card === 'shutter' && e.stopped).length,
  fighters: ({ events }) => events.filter((e) => e.t === 'hit' && (e.to === 'fighters' || e.by === 'fighters')).length,
  barge: ({ was, events }) => events.filter((e) => e.t === 'hit' && was.pieces.some((p) => p.kind === 'barge' && C.name(p) === e.to)).length,
  tow: ({ key }) => (key.includes(':#') && /:-?\d$/.test(key) ? 1 : 0),
  battery: ({ was, events }) => { let ahead = false, n = 0; for (const e of events) if (e.t === 'gun') ahead = e.gun === 0 && e.face === was.face; else if (ahead && e.t === 'hit' && e.dmg) n++; return n },
  passage: ({ was, side }) => { const c = side && was.guns[other[side]][2]; return c?.ready && C.CARDS[c.card].shoots ? 1 : 0 },
  deck: ({ key }) => (/^card:\d+d:/.test(key) ? 1 : 0),
  magazine: ({ side, laid }) => (side && laid.has(`${side}1`) ? 1 : 0),
  anchor: ({ key, was }) => (key.startsWith('wheel') && was.delay === 1 ? 1 : 0), fires: ({ key }) => (key === 'fires' ? 1 : 0),
}
/** One fight, press by press, so that what happens can be read. Gives how often each thing did what it says, and the states at the start of each turn. */
export function watch(s, who) {
  const uses = {}, turns = []; dice(s)
  while (!s.over && turns.length < 30) {
    turns.push(s); const laid = new Set()
    for (const key of [...(PLAYERS[who](s).log ?? []), 'end']) {
      if (s.over) break
      const { state, events } = R.step(s, key), side = key.startsWith('fire:') ? OF[key.slice(5)] : null
      for (const [id, f] of Object.entries(USES)) uses[id] = (uses[id] ?? 0) + f({ was: s, key, side, events, now: state, laid })
      const to = key.match(/^card:[^:]+:([LR]\d)$/); if (to) laid.add(to[1]); s = state
    }
  }
  return { won: s.over === 'won', end: s, uses, turns }
}
const rate = (n, of) => Math.round(100 * n / Math.max(1, of))
function job(what, a, z, ids) {
  const out = []
  for (let seed = a; seed <= z; seed++) {
    const one = watch(V.fight(R, V.sail(R, seed, 'hard')), WHO); if (what === 'tail') out.push(['1', tail(one)]); if (!one.won) continue
    const v1 = V.beaten(R, V.sail(R, seed, 'hard'), one.end), part = (v) => v.offer.parts[0]
    const second = (card) => { const v = V.take(v1, card), f = watch(V.fight(R, v), WHO); return [v, f, f.won && V.beaten(R, v, f.end)] }
    const third = (v2, p) => watch(V.fight(R, V.take(v2, null, p)), WHO)
    if (what === 'cards') for (const id of ids) { const [v, f, v2] = second(id === 'none' ? null : id); out.push([id, { use: (f.uses[id] ?? 0) / Math.max(1, v.deck.filter((c) => c === id).length), next: f.won, lights: f.end.hull, home: v2 && third(v2, part(v2)).won }]) }
    else { const [, f, v2] = second(null); if (what === 'tail') out.push(['2', tail(f)]); if (v2) for (const id of what === 'tail' ? [part(v2)] : ids) { const g = third(v2, id === 'none' ? null : id); out.push(what === 'tail' ? ['3', tail(g)] : [id, { use: g.uses[id] ?? 0, next: g.won, lights: g.end.hull, home: g.won }]) } }
  }
  return out
}
/** For how many turns at the end nobody loses a light any more, however the cards fall (four shuffles; with one, luck counted as safety): safe, if this turn is played well (PLAIN), idle, if it is played carelessly. And how long the last foe stood alone. */
function tail({ won, turns, end }) {
  if (!won) return { won }
  const from = (who) => { let n = 0; for (const s of turns.slice().reverse()) { if ([0, 1, 2, 3].some((k) => { const p = play(k ? R.guess(s, k) : C.clone(s), who); return !p.won || p.end.hull < s.hull })) break; n++ } return n }
  return { won, turns: turns.length, safe: from('PLAIN'), idle: from('CARELESS'), alone: turns.filter((s) => C.last(s)).length, left: end.hull }
}
const [, , a, b, c, d] = process.argv
if (a === 'job') { console.log(JSON.stringify(job(b, +c, +d, process.argv[6].split(',')))); process.exit() }
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const ids = (c?.split(',') ?? (a === 'parts' ? R.VOYAGE.parts.map((p) => p.id) : [...new Set(R.VOYAGE.cards.flat())])), got = {}, jobs = []
  for (let i = 1; i <= +b; i += 2) jobs.push([a, +FROM + i, +FROM + Math.min(+b, i + 1), ['none', ...ids]])
  await queue(fileURLToPath(import.meta.url), jobs, (out) => { for (const [id, q] of out) (got[id] ??= []).push(q) })
  const av = (l, k) => l.reduce((n, q) => n + q[k], 0) / Math.max(1, l.length)
  if (a === 'tail') for (const [leg, l] of Object.entries(got).sort()) { const w = l.filter((q) => q.won); const say = (k, n) => `${av(w, k).toFixed(1)}, more than ${n} in ${rate(w.filter((q) => q[k] > n).length, w.length)} of 100`; console.log(`fight ${leg}: ${av(w, 'turns').toFixed(1)} turns (${w.length} fights won). Turns at the end in which no light is lost any more: played well ${say('safe', 2)}, carelessly ${say('idle', 2)}; the last one alone ${say('alone', 2)}`) }
  else for (const [id, l] of Object.entries(got).sort((x, y) => av(y[1], 'home') - av(x[1], 'home'))) console.log(`${id.padEnd(9)} used ${av(l, 'use').toFixed(1)} times in the next fight, at least once in ${rate(l.filter((q) => q.use > 0).length, l.length)} of 100; that fight won ${rate(l.filter((q) => q.next).length, l.length)}, ${av(l.filter((q) => q.next), 'lights').toFixed(1)} lights left; home ${rate(l.filter((q) => q.home).length, l.length)} of 100 (${l.length})`)
}
