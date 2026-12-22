import { open } from '~/tools/browse.mjs'
const [, , size] = process.argv, base = 'http://127.0.0.1:8241', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, close } = await open({ size, delay: 0 })
await page.goto(`${base}/draft/clankers`)
const { id } = await page.evaluate(async () => (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'clankers', level: 'regular', seed: 2 }) })).json())
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-intro-picture'); await wait(2500)
for (const n of [1, 2]) { const T = n === 1 ? 6400 : 5600
  for (let i = 0; i < 12; i++) { await page.evaluate((t) => document.getAnimations().forEach((a) => { if (/clk-[12]-/.test(a.animationName ?? '')) { a.pause(); a.currentTime = t } }), T * i / 12); await page.locator('.t-intro-picture').screenshot({ path: `shots/in-${size}-${n}-${String(i).padStart(2, '0')}.png` }) }
  if (n === 1) { await page.locator('.t-intro button').last().click(); await wait(800) } }
await close()
