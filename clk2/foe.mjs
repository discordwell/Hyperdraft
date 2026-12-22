// foe.mjs <port> <size> <id> : ends the turn (or lets it go on) and takes a picture of each card they hold up
import { open } from '~/tools/browse.mjs'
const [, , port, size, id] = process.argv
const { page, shot, problems, close } = await open({ size, delay: 0 })
await page.goto(`http://127.0.0.1:${port}/draft`)
await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['clankers'])) })
await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForSelector('.t-play .clk', { timeout: 20000 }); await page.waitForTimeout(1500)
const end = page.locator('.t-end-turn, .t-button', { hasText: 'End turn' }).first()
await end.hover().catch(() => {}); await page.waitForTimeout(700); await shot(`foe-${size}-end`)
await end.click()
let n = 0, seen = ''
for (let i = 0; i < 500 && n < 4; i++) {
  const now = await page.evaluate(() => { const c = document.querySelector('.t-announce-card'); if (!c) return ''; const r = c.getBoundingClientRect(); return c.textContent + JSON.stringify([r.left, r.top, r.right, r.bottom].map(Math.round)) })
  if (now && now !== seen) { await page.waitForTimeout(260); console.log(now); await shot(`foe-${size}-${++n}`) }
  seen = now; await page.waitForTimeout(40)
  if (await page.evaluate(() => /Attack|End turn|Let them/.test(document.querySelector('.t-play')?.textContent ?? '') && !document.querySelector('.t-play').hasAttribute('data-watching')) && i > 100) break
}
await shot(`foe-${size}-then`); console.log(await problems()); await close()
