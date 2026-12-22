// node page.mjs <desk|phone> <path> <out> [scrollTo selector] : one page as a person sees it
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const [, , size, path, out, sel, full] = process.argv
const b = await chromium.launch(), c = await b.newContext({ viewport: size === 'phone' ? { width: 390, height: 844 } : { width: 1728, height: 934 }, hasTouch: size === 'phone' }), p = await c.newPage()
p.on('pageerror', (e) => console.log('ERR', String(e).slice(0, 200)))
await p.goto('http://127.0.0.1:8241' + path); await p.waitForTimeout(3500)
if (sel && sel !== '-') { await p.evaluate((s) => document.querySelector(s)?.scrollIntoView(), sel); await p.waitForTimeout(1200) }
await p.screenshot({ path: `shots/${out}.png`, fullPage: !!full }); await b.close()
