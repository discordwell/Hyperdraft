// node lesson.mjs <front port> <out> <WxH>: the lesson from its door; every sentence of lesson.json in the slip, with its lines
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { readFileSync, mkdirSync } from 'node:fs'
const [, , port, out, size] = process.argv, [W, H] = size.split('x').map(Number), base = `http://127.0.0.1:${port}`, finger = W < 1000, wait = (ms) => new Promise((r) => setTimeout(r, ms))
mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--mute-audio', '--disable-gpu'] }), c = await b.newContext({ reducedMotion: 'reduce', viewport: { width: W, height: H }, hasTouch: finger, isMobile: finger, deviceScaleFactor: finger ? 2 : 1 }), page = await c.newPage()
page.on('pageerror', (e) => console.log('PAGE ERROR', String(e).slice(0, 300)))
await page.goto(`${base}/draft/minecraft`); await page.waitForSelector('.t-start', { timeout: 60000 }); await wait(1500); await page.locator('.t-start').first().click()
await page.waitForSelector('.t-lesson p', { timeout: 60000 }); await page.waitForSelector('.mc[data-ready]', { timeout: 60000 }).catch(() => {}); await wait(3500)
await page.screenshot({ path: `${out}/slip.png` })
const L = JSON.parse(readFileSync(`${process.cwd()}/frontend/src/table/games/minecraft/lesson.json`, 'utf8')), all = [L.later, ...L.steps.flatMap((s) => [s.say, ...(s.else ?? []).map((e) => e.say)])]
for (const say of all) { const n = await page.evaluate((t) => { const p = document.querySelector('.t-lesson p'); p.textContent = t; const s = getComputedStyle(p), r = document.createRange(); r.selectNodeContents(p); return [new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size, Math.round(p.getBoundingClientRect().height)] }, say); console.log(size, n.join(' lines, '), 'px', say); if (process.env.PICS && say.length > 50) await page.screenshot({ path: `${out}/say-${say.length}.png`, clip: { x: 0, y: 0, width: W, height: 260 } }) }
await b.close()
