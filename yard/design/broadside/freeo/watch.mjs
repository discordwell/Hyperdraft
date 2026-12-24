// watch the bench's best player play one fight in text: node watch.mjs <fight> <deck> <seed> [turns] [player]
import * as T from './rules.mjs'
import { plans } from '../_bench/bench.mjs'
const [fight = 'hard', deck = 'starter', seed = '1', turns = '8', player = 'best'] = process.argv.slice(2)
let S = T.start({ seed: +seed, fight, deck: T.DECKS[deck] })
const D = 'E SE SW W NW NE'.split(' ')
const nm = (i) => i === 0 ? 'YOU' : i < 0 ? 'rock' : (S.foes.find((f) => f.i === i)?.k ?? 'wreck') + i
const say = (ev) => ev.filter((e) => !['play', 'turn', 'theirs', 'draw', 'mark', 'mine'].includes(e.t)).map((e) => e.t === 'hurt' ? `${nm(e.i)} -${e.n}${e.x > 1 ? ' x' + e.x : ''}${e.sh ? ' (shield ' + e.sh + ')' : ''}` : e.t === 'slide' ? `${nm(e.i)} slides ${e.path.length} ${D[e.d]}` : e.t === 'crash' ? `${nm(e.i)} CRASH ${nm(e.j)} ${e.n}` : e.t === 'shot' ? `${nm(e.i)} fires ${D[e.d]}` : e.t + (e.i != null ? ' ' + nm(e.i) : '')).join('; ')
export const board = (S) => { let i = 0; for (let r = 0; r < T.ROWS; r++) { let l = r & 1 ? '  ' : ''; for (let c = 0; c < T.WIDE - (r & 1); c++, i++) { const f = S.foes.find((f) => f.c === i), w = S.wr.find((w) => w.c === i); l += (S.me.c === i ? '@@' : f ? f.k[0].toUpperCase() + f.i : w ? 'ww' : S.rocks.includes(i) ? '##' : S.foes.some((f) => f.a === i) ? '**' : ' .').padEnd(4) } console.log(l) } console.log(`turn ${S.turn} hp ${S.me.hp} | ${S.hand.join(' ')} | ` + S.foes.map((f) => `${f.k}${f.i} ${f.hp} ${D[f.h]}${T.aimsAtMe(S, f) ? '!' : ''}`).join(', ')) }
for (let t = 0; t < +turns && !S.end; t++) {
  board(S)
  console.log('   if still:', T.forecast(S).health)
  const opt = { beam: 12, depth: 12 }; if (player === 'still') opt.allow = (a) => !a.moves
  const p = plans(T, S, opt)
  for (const e of p.slice(0, 4)) { let sum = 0; for (let g = 0; g < 2; g++) { const q = plans(T, T.guess(e.s, 31 + g), { ...opt, beam: 3, keep: 1 }); sum += q.length ? Math.max(-1000, Math.min(1000, q[0].v)) : -1000 } e.deep = e.v >= 1e5 ? 1e6 : sum }
  p.splice(4); p.sort((a, b) => b.deep - a.deep)
  console.log('   plan:', T.shape(S, p[0].line))
  for (const a of p[0].line) { const r = T.step(S, a); console.log('   >', a.key + (a.d != null ? ' ' + D[a.d] : ''), ':', say(r.events)); S = r.state }
}
board(S); console.log(S.end)
