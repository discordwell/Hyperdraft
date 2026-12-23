import { chromium } from 'playwright'; import { ahead } from './ahead.mjs'
const [, , game, size = 'phone', seed = '7', turns = '4', n = '0'] = process.argv, BASE = process.env.BASE ?? 'http://127.0.0.1:9772', API = process.env.API ?? 'http://127.0.0.1:9770'
const [W, H] = { phone: [390, 844], small: [360, 640], side: [844, 390] }[size], wait = (ms) => new Promise((r) => setTimeout(r, ms))
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] }), context = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true }), page = await context.newPage(), cdp = await context.newCDPSession(page)
page.on('console', (m) => /DBG/.test(m.text()) && console.log(m.text()))
const T = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1], radiusX: 11, radiusY: 11 }] : [] })
const m = await ahead(API, game, { seed: +seed, turns: +turns })
await page.goto(`${BASE}/draft/${game}`); await page.evaluate((g) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])); localStorage.setItem('hyperdraft:table:lesson', JSON.stringify({ [g]: null })); localStorage.setItem('hyperdraft:table:pace', '"fast"') }, game)
await page.goto(`${BASE}/play/${m.id}`); await page.waitForSelector('.t-play', { timeout: 40000 }); await wait(6000)
const at = await page.evaluate((n) => { const e = document.querySelectorAll('.t-hand-card')[n], r = e.getBoundingClientRect(); return [r.left + r.width * .2, r.top + r.height * .5] }, +n)
for (const [how, gap] of [['Escape', 60], ['Escape', 600], ['tap', 300]]) {
  await T('touchStart', at); await wait(900); const a = await page.evaluate(() => document.querySelector('.t-read')?.innerText.slice(0, 40)); await T('touchEnd'); await wait(120)
  if (how === 'Escape') await page.keyboard.press('Escape'); else { await T('touchStart', [195, 300]); await wait(60); await T('touchEnd') }
  await wait(gap); const shut = await page.evaluate(() => !document.querySelector('.t-read'))
  await T('touchStart', at); await wait(900); const b = await page.evaluate(() => document.querySelector('.t-read')?.innerText.slice(0, 40)); await T('touchEnd'); await wait(300); await page.keyboard.press('Escape'); await wait(900)
  console.log(how, gap, '|', a, '| shut', shut, '| again:', b)
}
await browser.close()
