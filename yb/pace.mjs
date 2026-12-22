// node pace.mjs <size> <names>: how many pictures a second while each of these happens, in slices of 250 ms
import { createRequire } from 'module'
import { find } from './look.mjs'
import { FILMS } from './films.mjs'
const [, , size = 'desk', what = 'mirror'] = process.argv, base = 'http://127.0.0.1:8251', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright'), browser = await chromium.launch(), view = size === 'phone' ? { width: 390, height: 844 } : { width: 1728, height: 934 }
for (const name of what.split(',')) {
  const f = FILMS[name]; let g; try { g = await find(f.want, f) } catch (e) { console.log(name, String(e)); continue }
  const context = await browser.newContext({ viewport: view }), page = await context.newPage()
  await page.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', '["yugioh"]'))
  await page.goto(`${base}/play/${g.id}`); await page.waitForSelector('.yg-court', { timeout: 20000 }); await wait(3500)
  const m = f.move(g.b, g.own), th = async (id) => { const b = await page.locator(`.t-board [data-thing="${id}"]:not([data-ghost])`).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }
  const [x, y] = await th(m.source); await page.mouse.move(x, y); await page.mouse.down()
  const [u, v] = m.targets.length ? await th(m.targets[0]) : size === 'phone' ? [195, 180] : [864, 200]
  for (let i = 1; i <= 10; i++) { await page.mouse.move(x + (u - x) * i / 10, y + (v - y) * i / 10); await wait(16) } await wait(300)
  await page.evaluate(() => { const t0 = performance.now(), n = window.__n = Array(24).fill(0), c = window.__c = Array(24).fill(''); const f = () => { const k = Math.floor((performance.now() - t0) / 250); if (k < 24) { n[k]++; const e = document.querySelector('.yg-weather')?.dataset.kind ?? document.querySelector('.yg-blow')?.dataset.kind; if (e && !c[k].includes(e)) c[k] += e; if (document.querySelector('.t-moving .yg-body') && !c[k].includes('+')) c[k] += '+'; requestAnimationFrame(f) } }; requestAnimationFrame(f) })
  await page.mouse.up(); await wait(6300)
  console.log(name, (await page.evaluate(() => window.__n.map((n, i) => n * 4 + window.__c[i]))).join(' ')); await context.close()
}
await browser.close()
