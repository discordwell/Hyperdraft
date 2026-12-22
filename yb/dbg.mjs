import { createRequire } from 'module'
import { find } from './look.mjs'
const base = 'http://127.0.0.1:8251', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const n = 'Mirror Force', is = (b, m) => m.kind === 'answer' && b.cards[m.source].name === n
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright'), browser = await chromium.launch()
const g = await find((b, own) => own.some((m) => is(b, m)), { deck: 'warrior', foe: 'dragon', tries: 40, rank: (m, b) => (b.cards[m.source]?.name === n ? 0 : { summon: 1, set: 1, attack: 3, pick: 1, guess: 9, pass: 3, end: 6, turn: 7 }[m.kind] ?? 5) })
const page = await (await browser.newContext({ viewport: { width: 1728, height: 934 } })).newPage()
page.on('console', (m) => console.log(m.text().slice(0, 300)))
await page.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', '["yugioh"]'))
await page.goto(`${base}/play/${g.id}`); await page.waitForSelector('.yg-court'); await wait(1500)
await page.evaluate(() => {
  const over = document.querySelector('.t-moving'), t0 = performance.now(); console.log('moving', !!over)
  new MutationObserver((l) => { for (const { addedNodes, removedNodes } of l) { for (const x of addedNodes) console.log(Math.round(performance.now() - t0), 'add', x.className, x.dataset?.gone, x.children.length, x.getAnimations().length); for (const x of removedNodes) console.log(Math.round(performance.now() - t0), 'rm', x.className) } }).observe(over, { childList: true })
  setInterval(() => { const p = document.querySelectorAll('.t-moving .yg-top'); if (p.length) console.log(Math.round(performance.now() - t0), 'pieces', p.length, getComputedStyle(p[3] ?? p[0]).transform, getComputedStyle(p[3] ?? p[0]).opacity, JSON.stringify(p[0].getBoundingClientRect())) }, 90)
})
const m = g.own.find((m) => is(g.b, m)), b = await page.locator(`.t-board [data-thing="${m.source}"]`).first().boundingBox()
const x = b.x + b.width / 2, y = b.y + b.height / 2
await page.mouse.move(x, y); await page.mouse.down(); for (let i = 1; i <= 10; i++) { await page.mouse.move(x + (864 - x) * i / 10, y + (420 - y) * i / 10); await wait(16) } await wait(300); await page.mouse.up()
await wait(5000); await browser.close()
