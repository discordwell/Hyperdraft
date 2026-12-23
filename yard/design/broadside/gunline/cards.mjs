// What each card gives when the search player uses it: node cards.mjs <deck> [runs] [fights]. Damage is counted per load; helm is how often it was steered with.
import * as T from './rules.mjs'
import { plans } from '../_bench/bench.mjs'
const [deck = 'gunline', runs = '4', fights = 'hard,boss'] = process.argv.slice(2)
const n = {}, at = (c) => n[c] ||= { load: 0, helm: 0, dmg: 0, hits: 0, seen: 0 }
let lost = 0, turns = 0, fightsN = 0, burst = 0
for (const fight of fights.split(',')) for (let seed = 1; seed <= +runs; seed++) {
  let s = T.start({ seed: seed + 50, fight, deck: T.DECKS[deck] })
  while (!T.over(s) && s.turn < 20) {
    for (const c of s.hand) at(c).seen++
    const p = plans(T, s, { beam: 8, keep: 1 })[0]
    let sum = 0
    for (const a of p.line) { if (a.kind === 'card') at(a.card).load++; if (a.kind === 'helm') at(a.card).helm++; const r = T.step(s, a); for (const e of r.events) if (e.t === 'hit' && (e.by === 'me' || e.by === 'fire')) { const c = at(e.card); c.dmg += e.dmg; c.hits++; sum += e.dmg } s = r.state }
    burst = Math.max(burst, sum)
  }
  lost += T.K.HEALTH - s.hp; turns += s.turn; fightsN++
}
console.log(`${deck}: lost ${(lost / fightsN).toFixed(1)}, turns ${(turns / fightsN).toFixed(1)}, best turn ${burst}`)
for (const [c, v] of Object.entries(n).sort((a, b) => b[1].dmg / (b[1].load || 1) - a[1].dmg / (a[1].load || 1))) console.log(' ', c.padEnd(9), `drawn ${v.seen}`.padEnd(10), `loaded ${v.load}`.padEnd(11), `helm ${v.helm}`.padEnd(9), `damage a load ${(v.dmg / (v.load || 1)).toFixed(1)}`)
