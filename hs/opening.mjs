// opening.mjs <port> <size> : the keep-or-redraw of several seeds
import { open } from '~/tools/browse.mjs'
const [, , port, size] = process.argv, base = `http://127.0.0.1:${port}`
const { page, shot, problems, close } = await open({ size, delay: 60 }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto(`${base}/draft/hearthstone`)
for (const seed of [1, 2, 3]) {
  const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'hearthstone', level: 'regular', seed })
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await page.waitForSelector('.hs-opening', { timeout: 15000 }).catch(() => {}); await wait(5000); await shot(`opening-${size}-${seed}`)
  const n = await page.locator('.hs-dealt').count(), c = page.locator('.hs-dealt').first(); if (n) { await (size === 'phone' ? c.tap() : c.click()); await wait(1200); await shot(`opening-${size}-${seed}-one`) }
  console.log(seed, n, await problems())
}
await close()
