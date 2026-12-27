// How often each player wins. node table.mjs [games] [fight,fight] [deck,deck] [player,player]
import { start } from './rules.mjs'
import { playOut, players } from './players.mjs'
const [n = 20, fights = 'first,hard,boss', decks = 'plain', who = Object.keys(players).join()] = process.argv.slice(2)
for (const deck of decks.split(',')) for (const fight of fights.split(',')) {
  const row = []
  for (const w of who.split(',')) {
    const r = []; for (let i = 1; i <= +n; i++) r.push(playOut(start({ seed: i, fight, deck }), w))
    const won = r.filter((x) => x.end === 'won'), t = (a) => (a.length ? (a.reduce((x, y) => x + y.turns, 0) / a.length).toFixed(1) : '-')
    row.push(`${w} ${Math.round(won.length / n * 100)}% (${t(won)}/${t(r.filter((x) => x.end !== 'won'))}${r.some((x) => x.end === 'long') ? ' LONG' + r.filter((x) => x.end === 'long').length : ''})`)
  }
  console.log(deck.padEnd(6), fight.padEnd(6), row.join('  '))
}
