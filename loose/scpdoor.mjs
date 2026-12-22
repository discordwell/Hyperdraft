import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const b = await chromium.launch()
const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), p = await c.newPage()
p.on('pageerror', (e) => console.log('error', String(e).slice(0, 300))); p.on('requestfailed', (r) => console.log('failed', r.url().slice(0, 120), r.failure()?.errorText)); p.on('response', (r) => r.status() >= 400 && console.log(r.status(), r.url().slice(0, 140)))
const t = Date.now(); await p.goto('http://127.0.0.1:8139/draft/scp')
for (const at of [2, 6, 12, 20]) { await p.waitForTimeout(at * 1000 - (Date.now() - t)); console.log(at, await p.evaluate(() => ['.t-start', '.t-door-ready', 'canvas', '.t-door'].map((s) => { const e = document.querySelector(s); const r = e?.getBoundingClientRect(); return s + ' ' + document.querySelectorAll(s).length + (r ? ` ${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}` : '') }).join(' | ') + ' ' + document.body.innerText.slice(0, 120).replace(/\n/g, ' / '))) }
await p.screenshot({ path: '/tmp/scpdoor.png', timeout: 30000 }).catch((e) => console.log(String(e).slice(0, 100)))
await b.close()
