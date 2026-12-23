// How often each player wins: node table.mjs [fights] [minds] [decks] [how many]
import { play } from './minds.mjs'
const [f = 'first,hard,boss', m = 'wait,four,lift,heave,safe,one,near,far', d = 'plain,step,words,alone', n = 20] = process.argv.slice(2)
for (const fight of f.split(',')) for (const deck of d.split(',')) for (const mind of m.split(',')) {
  let won = 0, turns = 0, left = 0, top = 0, stuck = 0
  for (let i = 1; i <= +n; i++) { const s = play(mind, { seed: i * 31, fight, deck }); if (s.over === 'won') { won++; turns += s.turn + 1; left += s.health; top += s.pos >= s.goal } else if (!s.over) stuck++ }
  console.log(fight.padEnd(6), deck.padEnd(6), mind.padEnd(6), String(Math.round(100 * won / n)).padStart(4) + '%', won ? `turns ${(turns / won).toFixed(1)}  health ${(left / won).toFixed(0)}  up the stairs ${Math.round(100 * top / won)}%` : '', stuck ? 'no end ' + stuck : '')
}
