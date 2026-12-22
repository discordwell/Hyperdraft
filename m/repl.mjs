// one browser kept open; POST js to 8264, it runs with { page, shot, desk, phone, size }
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import http from 'node:http'
const SIZES = { desk: { width: 1728, height: 934 }, phone: { width: 390, height: 844 } }
let browser, pages = {}, wrong = []
async function get(size) {
  browser ??= await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
  if (pages[size]) return pages[size]
  const c = await browser.newContext({ viewport: SIZES[size], hasTouch: size === 'phone', isMobile: size === 'phone', deviceScaleFactor: size === 'phone' ? 2 : 1 })
  const p = await c.newPage()
  p.on('console', (m) => m.type() === 'error' && wrong.push(size + ' console: ' + m.text().slice(0, 300)))
  p.on('pageerror', (e) => wrong.push(size + ' page error: ' + String(e).slice(0, 400)))
  p.on('response', (r) => r.status() >= 400 && wrong.push(r.status() + ' ' + r.url()))
  await p.route('**/api/table/**', async (r) => { await new Promise((ok) => setTimeout(ok, 60)); await r.continue().catch(() => {}) })
  await p.addInitScript(() => { if (!localStorage.getItem('hyperdraft:table:intro')) localStorage.setItem('hyperdraft:table:intro', '["mtg"]') })
  return (pages[size] = p)
}
http.createServer((q, a) => { let b = ''; q.on('data', (d) => b += d); q.on('end', async () => {
  const size = new URL(q.url, 'http://x').searchParams.get('size') ?? 'desk'
  try {
    const page = await get(size), wait = (ms) => new Promise((r) => setTimeout(r, ms))
    const shot = async (n) => { await page.screenshot({ path: `/tmp/m/shots/${n}.png` }); return n }
    const out = await Object.getPrototypeOf(async function () {}).constructor('page', 'shot', 'wait', 'size', b)(page, shot, wait, size)
    a.end(JSON.stringify({ out, wrong: [...new Set(wrong.splice(0))].slice(0, 12) }, null, 1) + '\n')
  } catch (e) { a.end('ERR ' + (e.stack ?? e) + '\n' + JSON.stringify(wrong.splice(0)) + '\n') }
}) }).listen(8264, '127.0.0.1')
