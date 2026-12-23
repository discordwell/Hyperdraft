import { open } from '~/tools/browse.mjs'
const [game = 'minecraft', size = 'desk', port = 8477] = process.argv.slice(2), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, shot, close } = await open({ size, delay: 30, dir: '/tmp/chair-probe/shots' })
await page.goto(`http://127.0.0.1:${port}/draft/${game}`); await page.waitForSelector('.t-start'); await wait(800)
await page.locator('.t-start').click(); await wait(4500)
for (let i = 0; i < 3; i++) if (await page.locator('.t-intro .t-button').count()) { await page.locator('.t-intro .t-button').last().click(); await wait(1200) }
await wait(1500)
await page.locator('.t-strip').screenshot({ path: `/tmp/chair-probe/shots/strip-${size}.png` })
const p = page.locator('.t-air'); console.log(await p.count(), await p.first().getAttribute('title').catch(() => 'none'))
if (size === 'desk') for (const n of ['quiet', 'off']) { await p.click(); await page.locator('.t-strip').screenshot({ path: `/tmp/chair-probe/shots/strip-${size}-${n}.png` }) }
await page.locator('.t-strip [aria-label=Menu]').click(); await wait(600); await shot(`menu-${size}`); await close()
