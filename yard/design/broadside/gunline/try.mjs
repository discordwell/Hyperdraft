// A fight in text, for the designer. node try.mjs <fight> <deck> <seed> [beam]   (played by the bench's search player)
import * as T from './rules.mjs'
import { plans } from '../_bench/bench.mjs'
const [fight = 'hard', deck = 'starter', seed = '1', beam = '8', map = ''] = process.argv.slice(2)
let s = T.start({ seed: +seed, fight, deck: T.DECKS[deck] })
const draw = (s, e) => {
  const W = 78, H = 21, g = Array.from({ length: H }, () => Array(W).fill(' ')), put = (x, y, c) => { const i = Math.round((x + T.K.A + 0.5) / (2 * T.K.A + 1) * (W - 1)), j = Math.round((y + T.K.B + 0.4) / (2 * T.K.B + 0.8) * (H - 1)); if (g[j] && i >= 0 && i < W) g[j][i] = c }
  for (let a = 0; a < 360; a += 3) put(T.K.A * Math.cos(a / 57.3), T.K.B * Math.sin(a / 57.3), '.')
  for (const v of e.filter((v) => v.t === 'sail')) for (let i = 0; i < v.path.length; i += 3) put(v.path[i], v.path[i + 1], v.id === 'me' ? '+' : '-')
  for (const m of s.mines) put(m.x, m.y, '*')
  for (const f of s.foes) put(f.x, f.y, f.id.slice(1)); put(s.me.x, s.me.y, '@')
  console.log(g.map((r) => r.join('')).join('\n'))
}
while (!T.over(s) && s.turn < 25) {
  const p = plans(T, s, { beam: +beam, keep: 5 })[0]
  let q = s; for (const a of p.line.slice(0, -1)) q = T.step(q, a).state
  const r = T.step(q, p.line.at(-1))
  console.log(`\n== turn ${s.turn}  hp ${s.hp}  me ${s.me.x.toFixed(1)},${s.me.y.toFixed(1)} h${s.me.h} l${s.me.len}  hand ${s.hand.join(' ')}\n   foes ${s.foes.map((f) => `${f.id.slice(1)}:${f.kind} ${f.hp}${f.burn ? '~' + f.burn : ''}`).join('  ')}`)
  console.log('   ' + p.line.map((a) => a.key).join(' | ') + '   => ' + T.shape(s, p.line))
  if (map) draw(s, r.events)
  console.log('   ' + r.events.filter((e) => ['hit', 'hurt', 'dies', 'ram', 'push', 'boom', 'mute', 'stop', 'burn'].includes(e.t)).map((e) => e.t === 'hit' ? `${e.by === 'me' ? '' : e.by + '>'}${e.card || e.side}${e.m > 1 ? 'x' + e.m : ''} ${e.dmg}>${e.to.slice(1)}` : e.t === 'hurt' ? `HURT ${e.dmg}${e.stopped ? '(-' + e.stopped + ')' : ''} by ${e.from}` : `${e.t} ${e.to ?? ''}`).join(', '))
  s = r.state
}
console.log('\n' + T.over(s), 'hp', s.hp, 'turn', s.turn)
