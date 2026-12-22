// Plays on by machine, then opens the history and prints it; and the door with a record.
import { match, wait } from './lib.mjs'
const [, , size = 'desk', seed = '9', turns = '4', deck, foe, level = 'hard'] = process.argv
const g = await match({ size, seed: Number(seed), turns: Number(turns), deck, foe, level })
const { page, shot, now, play } = g
await shot(`l-${size}-${seed}-rest`)
// fire whatever may be fired, so that the page itself tells of it
for (let i = 0; i < 6; i++) {
  const s = await now(); if (s.over || s.turn !== 'you') break
  const m = s.moves.find((x) => !x.why_not && x.kind === 'fire'); if (!m) break
  await play(m); await wait(700); await shot(`l-${size}-${seed}-fire${i}`)
  for (let k = 0; k < 60; k++) { const t = await now(); if (t.turn === 'you' || t.over) break; await wait(200) }
  await wait(1500); console.log('strip:', await page.locator('.t-strip-said').innerText().catch(() => '?'))
}
await page.locator('.t-strip button').first().click(); await wait(600); await shot(`l-${size}-${seed}-log`)
console.log((await page.locator('.t-log').innerText()).split('\n').slice(-60).join('\n'))
await page.evaluate(() => localStorage.setItem('hyperdraft:table:record', JSON.stringify({ depths: { matches: { hard: { played: 2, won: 0, lost: 2, streak: 0, best: 0, last: [{ id: 'a', at: 1, won: 0, lost: 1 }, { id: 'b', at: 2, won: 0, lost: 1 }] } }, runs: {}, guests: {}, decks: {} } })))
await page.goto('http://127.0.0.1:8221/draft/depths'); await wait(2500); await page.getByText('Regular', { exact: true }).first().click(); await wait(400); await shot(`l-${size}-door`)
for (const p of await g.problems()) console.log('PROBLEM', p)
await g.close()
