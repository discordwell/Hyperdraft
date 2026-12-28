// One fight in words. node trace.mjs <player> [fight] [deck] [seed]
import { start, step, over, idOf } from './rules.mjs'
import { players } from './players.mjs'
const [who = 'two', fight = 'hard', deck = 'plain', seed = 1] = process.argv.slice(2)
let s = start({ seed: +seed, fight, deck })
const say = (s) => `h ${s.h} fl ${s.floor} | ` + s.who.map((w) => `${w.kind}${w.kind === 'box' ? '' : ':' + w.pat}@${w.place < 0 ? 'side' + w.side : w.place}${w.weight > 2 ? 'w' + w.weight : ''}${w.plan ? '>' + w.plan.do + (w.plan.end ?? '') : ''}`).join(' ')
for (let i = 0; i < 25 && !over(s); i++) {
  console.log(`T${s.turn}`, say(s), '| hand', s.hand.map(idOf).join())
  const ks = players[who](s); for (const k of ks) if (!over(s)) s = step(s, k).state
  console.log('   ', ks.join(' '), '=>', say(s), 'str', s.str.join()); if (!over(s)) s = step(s, 'end').state
}
console.log(over(s), s.turn, say(s))
