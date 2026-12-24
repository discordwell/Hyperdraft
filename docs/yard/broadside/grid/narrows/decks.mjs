// THREE with other decks: node decks.mjs <seeds> [decks] [player]   (does a card too many cost something?)
import { fight } from './players.mjs'
import { DECK, LINEUPS } from './model.mjs'
const n = +(process.argv[2] || 8), only = process.argv[3], who = process.argv[4] || 'THREE', without = (k) => { const d = DECK.slice(); d.splice(d.indexOf(k), 1); return d }
const DECKS = { start: DECK, 'three duds more': [...DECK, 'dud', 'dud', 'dud'], 'six duds more': [...DECK, ...Array(6).fill('dud')], 'three Lookouts more': [...DECK, 'look', 'look', 'look'], 'three Searchlights more': [...DECK, 'beep', 'beep', 'beep'], 'three Torpedoes more': [...DECK, 'torpedo', 'torpedo', 'torpedo'], 'three Lightships more': [...DECK, 'guard', 'guard', 'guard'], 'one Fighters less': without('scooter') }
for (const [name, deck] of Object.entries(DECKS)) { if (only && !only.split(',').includes(name)) continue
  let w = 0, hull = 0, t = 0, m = 0; const each = []
  for (const u in LINEUPS) { let k = 0; for (let i = 1; i <= n; i++) { const r = fight(who, u, i, null, deck); k += r.over === 'won'; hull += Math.max(0, r.hull); t += r.t; m++ } each.push(k); w += k }
  console.log(`${who} ${name.padEnd(24)} won ${w}/${m} (${each.join(' ')}) lights left ${(hull / m).toFixed(1)} turns ${(t / m).toFixed(1)}`)
}
