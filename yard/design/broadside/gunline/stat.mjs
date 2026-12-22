// How tight is the net? For every turn the search player meets: which share of her card-free courses ends unhurt. node stat.mjs <fight> <deck> <runs>
import * as T from './rules.mjs'
import { plans } from '../_bench/bench.mjs'
const [fight = 'hard', deck = 'starter', runs = '6'] = process.argv.slice(2)
Object.assign(T.K, JSON.parse(process.env.GK || '{}'))
let turns = 0, none = 0, share = 0, lost = 0, len = 0, won = 0, passes = 0, quiet = 0, helm = 0, cards = 0, lens = 0
const by = {}
for (let seed = 1; seed <= +runs; seed++) {
  let s = T.start({ seed, fight, deck: T.DECKS[deck] })
  while (!T.over(s) && s.turn < 25) {
    const r = T.reach(s); let safe = 0, n = 0
    for (let l = r.lo; l <= r.hi; l += 1) { const m = T.most(s, l); for (let t = -m; t <= m; t += 10) { const f = T.forecast(T.step(s, { kind: 'move', len: l, turn: t }).state); n++; if (f.health >= s.hp) safe++ } }
    turns++; share += safe / n; if (!safe) none++
    const p = plans(T, s, { beam: 6, keep: 1 })[0]
    let q = s; for (const a of p.line) { const x = T.step(q, a); if (a.kind === 'helm') helm++; if (a.kind === 'card') cards++; if (a.kind === 'end') { const c = x.events.filter((e) => e.t === 'pass').length; passes += c; if (!c) quiet++; lens += q.plan.len; for (const e of x.events) if (e.t === 'hit') { const k = e.by === 'me' ? e.card + (e.wake ? '~' : '') : e.by === 'fire' ? 'fire' : 'friend'; by[k] = (by[k] || 0) + e.dmg } } q = x.state }
    s = q
  }
  lost += T.K.HEALTH - s.hp; len += s.turn; won += T.over(s) === 'won'
}
console.log(process.env.GK || '', `${fight}/${deck}: won ${won}/${runs} lost ${(lost / runs).toFixed(1)} turns ${(len / runs).toFixed(1)} | card-free courses that end unhurt ${(100 * share / turns).toFixed(0)}%, none at all in ${none}/${turns} turns | passes a turn ${(passes / turns).toFixed(1)}, turns with none ${quiet}/${turns}, run ${(lens / turns).toFixed(1)}, helm ${(helm / turns).toFixed(1)} loads ${(cards / turns).toFixed(1)}`)
console.log('  damage by', Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', '))
