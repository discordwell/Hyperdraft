// what a finger does: slide the row of twelve, tap one, say yes; answer in words; touch a trap, put it back, touch it, fire it
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { readFileSync, mkdirSync } from 'node:fs'
const D = '~/lab/ygo8/shots/touch', ids = JSON.parse(readFileSync('~/lab/ygo8/ids.json')), base = process.env.BASE ?? 'http://127.0.0.1:9682', wait = (ms) => new Promise((r) => setTimeout(r, ms)); mkdirSync(D, { recursive: true })
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] }), [w, h] = (process.argv[2] ?? '390x844').split('x').map(Number)
const go = async (name, f) => { const context = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), page = await context.newPage(), cdp = await context.newCDPSession(page), wrong = [], moves = []
  page.on('pageerror', (e) => wrong.push(String(e).slice(0, 200))); page.on('request', (r) => r.method() === 'POST' && /move/.test(r.url()) && moves.push(r.postData()))
  await page.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', '["yugioh"]')); await page.goto(`${base}/play/${ids[name]}`); await page.waitForSelector('.yg-court', { timeout: 60000 }); await wait(3500)
  const box = async (s, n = 0) => { const b = await page.locator(s).nth(n).boundingBox({ timeout: 4000 }); return { x: b.x + b.width / 2, y: b.y + b.height / 2, ...{ b: [b.x, b.y, b.width, b.height].map(Math.round) } } }
  const T = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p.x, y: p.y, radiusX: 11, radiusY: 11 }] : [] })
  const slide = async (a, z, steps = 14) => { await T('touchStart', a); await wait(50); for (let i = 1; i <= steps; i++) { await T('touchMove', { x: a.x + (z.x - a.x) * i / steps, y: a.y + (z.y - a.y) * i / steps }); await wait(18) } await T('touchEnd') }
  const tap = (p) => page.touchscreen.tap(p.x, p.y), shot = (n) => page.screenshot({ path: `${D}/${name}-${w}-${n}.jpg`, type: 'jpeg', quality: 85 })
  try { await f({ page, box, slide, tap, shot, moves }) } catch (e) { console.log(name, 'ERR', String(e).slice(0, 200)) }
  console.log(name, 'moves', JSON.stringify(moves), wrong.length ? wrong : ''); await context.close() }
const what = (process.argv[3] ?? 'many,steal,q1').split(',')
if (what.includes('many')) await go('many', async ({ page, box, slide, tap, shot, moves }) => {
  const a = await box('.yg-pick', 1); await slide(a, { x: a.x - 160, y: a.y + 4 }); await wait(700); console.log('slid to', await page.evaluate(() => document.querySelector('.yg-tray-cards').scrollLeft), 'moves', moves.length); await shot('slid')
  const c = await box('.yg-pick', 3); await tap(c); await wait(700); await shot('touched'); console.log('buttons', await page.evaluate(() => [...document.querySelectorAll('.yg-controls button')].map((b) => b.textContent + ' ' + JSON.stringify(b.getBoundingClientRect().toJSON()).slice(0, 60)).join(' | ')), 'moves', moves.length)
  await tap(await box('.yg-controls .t-end')); await wait(500); await shot('taken0'); await wait(1500); await shot('taken') })
if (what.includes('q1')) await go('q1', async ({ page, box, tap, shot, moves }) => {
  const l = await box('.yg-question .t-end'); console.log('let', l.b); await tap(await box('.yg-answer')); await wait(600); const f = await box('.yg-question .t-end'), p = await box('.yg-question .t-undo'); console.log('fire', f.b, 'back', p.b, await page.locator('.yg-question .t-end').textContent())
  await tap(p); await wait(500); console.log('after back', await page.locator('.yg-question .t-end').textContent(), 'moves', moves.length); await tap(await box('.yg-answer')); await wait(600); await tap(await box('.yg-question .t-end')); await wait(900); await shot('fired'); await wait(1500); await shot('fired2') })
if (what.includes('steal')) await go('steal', async ({ page, box, tap, shot, moves }) => {
  console.log('slabs', (await box('.yg-asks .t-button')).b, (await box('.yg-asks .t-button', 1)).b); await tap(await box('.yg-asks .t-button')); for (let i = 0; i < 6; i++) { await wait(180); await shot('said' + i) } await wait(1500); await shot('said-after') })
await browser.close()
