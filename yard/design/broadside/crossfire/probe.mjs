// node probe.mjs <fight> <deck> [seeds] [beam]: how the best player's fights go: what the foes' fire leaves open, who does the harm, what each card does.
import * as T from './rules.mjs'
import { plans } from '../_bench/bench.mjs'
const [fight = 'hard', deck = 'starter', seeds = 4, beam = 10, show] = process.argv.slice(2)
let bear = {}, covered = [], turns = 0, holes = 0, least = 0, coast = 0, res = []
const harm = { 'you>foe': 0, 'foe>foe': 0, 'foe>you': 0, stopped: 0, bump: 0 }, sides = [0, 0, 0, 0], yours = [0, 0, 0, 0], use = {}
for (let seed = 1; seed <= +seeds; seed++) {
  let s = T.start({ seed, fight, deck: T.DECKS[deck] }), n = 0
  while (!T.over(s) && n < 25) {
    const e = [s, ...T.legal(s).filter((a) => a.kind === 'move' && !a.cost).map((a) => T.step(s, a).state)].map((x) => s.you.hp - T.forecast(x).health)
    const m = Math.min(...e); turns++; holes += m <= 0; least += m; coast += s.you.hp - T.forecast(s).health
    { const g = new Set(s.foes.flatMap((f) => { const q = T.ghost(s, f); return [...T.sweep(s, f, q.c, q.h), ...(T.FOES[f.k].ram ? q.way : [])] })), cs = new Set(T.ends(s, s.steps + 1).map((x) => x.c)); (covered[s.foes.length] = covered[s.foes.length] || []).push([...cs].filter((c) => g.has(c)).length / cs.size) }
    for (const f of s.foes) { const q = T.ghost(s, f), g = [...T.sweep(s, f, q.c, q.h), ...(T.FOES[f.k].ram ? q.way : [])], b = bear[f.k] = bear[f.k] || [0, 0, 0]; b[0]++; b[1] += T.ends(s, s.steps + 1).some((x) => g.includes(x.c)); b[2] += T.dist(s.you.c, q.c) }
    const p = plans(T, s, { beam: +beam, depth: 12, keep: 1 })[0]
    if (show === 'show') console.log(T.text(s), '\n  >>', T.shape(s, p.line), '\n')
    if (show === 'plans') console.log(s.turn, 'you', s.you.hp, 'sh', s.you.sh.join(), 'foes', s.foes.map((f) => f.k + f.hp).join(' '), '| hand', s.hand.join(' '), '\n     >>', T.shape(s, p.line))
    for (const a of p.line) {
      const r = T.step(s, a)
      if (a.kind === 'card') use[a.card] = (use[a.card] || 0) + 1
      for (const v of r.events) if (v.e === 'hurt') {
        const k = v.who === 'you' ? 'foe>you' : typeof v.by === 'number' ? 'foe>foe' : 'you>foe'
        harm[k] += v.n; if (v.how === 'bump') harm.bump += v.n; if (v.who === 'you') { sides[v.side]++; harm.stopped += v.stopped } else if (v.by === 'you') yours[v.side]++
      }
      s = r.state
    }
    n++
  }
  res.push(`${T.over(s) || 'long'} ${n}t ${s.you.max - s.you.hp}`)
}
console.log(`${fight}/${deck}:`, res.join(' | '), `\nturns with a safe sail ${(100 * holes / turns).toFixed()}%, best sail alone costs ${(least / turns).toFixed(1)}, coasting costs ${(coast / turns).toFixed(1)}`)
console.log('share of near hexes under fire, by number of foes:', covered.map((l, i) => l ? `${i}: ${(l.reduce((a, b) => a + b, 0) / l.length * 100).toFixed()}% (${l.length})` : '').filter(Boolean).join('  '))
console.log('bears on a near hex:', Object.entries(bear).map(([k, b]) => `${k} ${(100 * b[1] / b[0]).toFixed()}% at ${(b[2] / b[0]).toFixed(1)}`).join('  '))
console.log('harm', JSON.stringify(harm), 'on your bow/star/stern/port', sides.join(' '), 'your shots on theirs', yours.join(' '))
console.log(Object.entries(use).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', '))
