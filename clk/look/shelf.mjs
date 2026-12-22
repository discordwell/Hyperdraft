import { cardGame } from '~/wt/clankers/scripts/shelf/card-games.mjs'
import { createRequire } from 'node:module'
import { mkdirSync, writeFileSync } from 'node:fs'
const { chromium } = createRequire('~/tools/x.js')('playwright')
const b = await chromium.launch({ args: ['--mute-audio', '--disable-gpu'] }), page = await b.newPage({ viewport: { width: 1440, height: 900 } })
mkdirSync('/tmp/looks', { recursive: true })
const t0 = Date.now()
for (const turn of [5, 7]) {
  const taken = await cardGame(page, { id: 'clankers', server: 'http://127.0.0.1:8241', all: true, recipe: { seed: Number(process.argv[2] ?? 5), decks: { deck: process.argv[3] ?? 'forge', foe_deck: process.argv[4] ?? 'mirth' }, turns: [turn] } })
  for (const t of taken) { writeFileSync(`/tmp/looks/${process.argv[3] ?? 'forge'}-${t.name}.png`, t.png); console.log(t.name, t.score, Math.round((Date.now() - t0) / 1000)) }
}
await b.close()
