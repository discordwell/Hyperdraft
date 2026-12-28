// jumps.mjs BASE: on every game's first page each deck of the first seat is chosen, and it says how far the row of decks and the buttons wander.
import { createRequire } from 'node:module'
const { chromium } = createRequire('~/tools/x.js')('playwright')
const base = process.argv[2], games = (process.argv[3] ?? 'pokemon,yugioh,hearthstone,kindling,clankers,cats,depths,finance,minecraft,scp,mtg').split(',')
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
for (const [w, h, touch] of [[1500, 811, false], [844, 390, true], [390, 844, true]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch })
  for (const game of games) {
    await page.goto(`${base}/draft/${game}`)
    const there = await page.waitForSelector('.t-seat-deck', { timeout: 15000 }).catch(() => null)
    if (!there) { console.log(w, game, 'no decks'); continue }
    await page.waitForTimeout(700)
    const found = await page.evaluate(async () => {
      const seat = document.querySelector('.t-seat'), all = [...seat.querySelectorAll('.t-seat-deck')]
      const spots = { row: () => seat.querySelector('.t-seat-decks'), foot: () => document.querySelector('.t-door-foot') }
      const at = { row: [], foot: [] }
      for (const b of all) {
        b.click()
        await new Promise((ok) => setTimeout(ok, 450))
        for (const k in spots) at[k].push(Math.round(spots[k]().getBoundingClientRect().top))
      }
      return Object.fromEntries(Object.entries(at).map(([k, v]) => [k, `${Math.min(...v)}..${Math.max(...v)}`]))
    })
    console.log(`${w}x${h}`, game, JSON.stringify(found))
  }
  await page.close()
}
await browser.close()
