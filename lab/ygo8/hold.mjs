import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { readFileSync } from 'node:fs'
const D = '~/lab/ygo8/shots', ids = JSON.parse(readFileSync('~/lab/ygo8/ids.json')), wait = (ms) => new Promise((r) => setTimeout(r, ms)), browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
for (const [name, w, h, sel] of [['q1', 390, 844, '.yg-answer'], ['q1', 844, 390, '.yg-answer'], ['many', 390, 844, '.yg-pick']]) { const c = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), page = await c.newPage(), cdp = await c.newCDPSession(page)
  await page.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', '["yugioh"]')); await page.goto(`http://127.0.0.1:9682/play/${ids[name]}`); await page.waitForSelector('.yg-court', { timeout: 60000 }); await wait(3500)
  const b = await page.locator(sel).first().boundingBox(), p = [{ x: b.x + b.width / 2, y: b.y + b.height / 2, radiusX: 11, radiusY: 11 }]
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: p }); await wait(1200); await page.screenshot({ path: `${D}/hold-${name}-${w}.jpg`, type: 'jpeg', quality: 85 }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(500); await page.screenshot({ path: `${D}/hold-${name}-${w}-up.jpg`, type: 'jpeg', quality: 85 }); await c.close() }
await browser.close()
