// node shots.mjs <front port> <outdir> <WxH> <seed>[:name][:step,step] ...    steps: tap=<thing or hand:Name>  hold=<thing>  shot=<suffix>  eval=<js>
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'
const [, , port, out, size, ...runs] = process.argv, [W, H] = size.split('x').map(Number), base = `http://127.0.0.1:${port}`, finger = W < 1000
const wait = (ms) => new Promise((r) => setTimeout(r, ms)); mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ args: ['--mute-audio', ...(process.env.GPU ? [] : ['--disable-gpu'])] })
const context = await browser.newContext({ reducedMotion: process.env.LIVE ? 'no-preference' : 'reduce', viewport: { width: W, height: H }, hasTouch: finger, isMobile: finger, deviceScaleFactor: +(process.env.DPR ?? (finger ? 2 : 1)) })
const page = await context.newPage(), cdp = await context.newCDPSession(page)
page.on('pageerror', (e) => console.log('PAGE ERROR', String(e).slice(0, 300)))
await page.goto(base + '/draft'); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', '["minecraft"]') })
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, radiusX: 11, radiusY: 11 }] })
const at = (s) => page.evaluate((s) => { const e = document.querySelector(`[data-thing="${s}"]`) ?? [...document.querySelectorAll('[data-thing], button')].find((e) => (e.getAttribute('aria-label') ?? e.textContent).trim().startsWith(s)); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, s)
for (const run of runs) {
  const [seed, name = seed, steps = ''] = run.split(':')
  const { id } = await (await fetch(base + '/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'minecraft', level: 'regular', seed: +seed, deck: process.env.DECK ?? 'builder', foe_deck: process.env.FOE ?? 'raider' }) })).json()
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.mc[data-ready]', { timeout: 60000 }).catch(() => console.log('not ready')); await wait(+(process.env.WAIT ?? 2200))
  const shot = async (n) => { await page.screenshot({ path: `${out}/${n}.png` }) }
  await shot(name)
  for (const s of steps ? steps.split(',') : []) { const [k, a] = [s.slice(0, s.indexOf('=')), s.slice(s.indexOf('=') + 1)]
    if (k === 'tap') { const p = await at(a); if (!p) { console.log('no', a); continue } await touch('touchStart', ...p); await wait(60); await touch('touchEnd'); await wait(700) }
    else if (k === 'hold') { const p = await at(a); if (!p) { console.log('no', a); continue } await touch('touchStart', ...p); await wait(900) }
    else if (k === 'up') { await touch('touchEnd'); await wait(400) }
    else if (k === 'wait') await wait(+a)
    else if (k === 'shot') await shot(`${name}-${a}`) }
  if (process.env.SAY) console.log(name, await page.evaluate(process.env.SAY))
}
await browser.close()
