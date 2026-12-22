import { createRequire } from 'module'
import { find } from './look.mjs'
const base = 'http://127.0.0.1:8251', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright'), browser = await chromium.launch()
const is = (m, b) => m.kind === 'set' && b.you.hand.includes(m.source) && b.cards[m.source].kind !== 'monster'
const g = await find((b, own) => own.some((m) => is(m, b)), { deck: 'warrior', foe: 'dragon' })
const page = await (await browser.newContext({ viewport: { width: 1728, height: 934 } })).newPage()
await page.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', '["yugioh"]'))
await page.goto(`${base}/play/${g.id}`); await page.waitForSelector('.t-end:has-text("End turn")', { timeout: 30000 }); await wait(500)
const m = g.own.find((m) => is(m, g.b)), b = await page.locator(`.t-board [data-thing="${m.source}"]`).first().boundingBox()
const x = b.x + b.width / 2, y = b.y + b.height / 2
await page.mouse.move(x, y); await page.mouse.down(); for (let i = 1; i <= 10; i++) { await page.mouse.move(x + (864 - x) * i / 10, y + (430 - y) * i / 10); await wait(16) } await wait(300); await page.mouse.up()
for (let i = 0; i < 9; i++) { await wait(120); console.log(await page.evaluate(() => { const out = []; for (const e of document.querySelectorAll('*')) for (const p of [null, '::after', '::before']) { const c = getComputedStyle(e, p); if ((c.outlineStyle !== 'none' && c.outlineWidth !== '0px') || /inset/.test(c.boxShadow) && e.getBoundingClientRect().width > 900) out.push([String(e.className.baseVal ?? e.className).slice(0, 60), p, c.outline, c.boxShadow.slice(0, 80)]) } return JSON.stringify(out) })) }
await page.screenshot({ path: './shots/dbg2.png' }); await browser.close()
