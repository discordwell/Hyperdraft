// A kept-open browser: POST code to 8133, it runs with {pages, open, S}. Pages freeze between commands (SIGSTOP on the renderers is not needed: rAF stops when hidden).
import { chromium } from 'playwright'
import http from 'node:http'
import { mkdirSync } from 'node:fs'
mkdirSync('shots', { recursive: true })
const S = 'https://hyperdraft.discordwell.com'
const launch = () => chromium.launch({ args: ['--mute-audio', '--disable-gpu'] })
const pages = {}; let logs = 0
const open = async (id, { width = 1200, height = 750, dpr = 1 } = {}) => {
  const c = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dpr })
  await c.route(/runlog/, (r) => { logs++; return r.abort() })
  await c.addInitScript(() => { const b = navigator.sendBeacon.bind(navigator); navigator.sendBeacon = (u, d) => String(u).includes('runlog') ? true : b(u, d) })
  const p = await c.newPage(); pages[id] = p
  await p.goto(`${S}/roguelike/${id}/`, { waitUntil: 'load', timeout: 90000 })
  return p
}
const see = (p) => p.evaluate(() => [...document.querySelectorAll('button,[role=button],a,[data-card],[draggable],[tabindex]')].map((b) => { const r = b.getBoundingClientRect(); return r.width && r.height && getComputedStyle(b).visibility !== 'hidden' ? `${b.tagName.toLowerCase()} ${[...b.attributes].filter((a) => /^(data-|aria-label|role|disabled|class)/.test(a.name)).map((a) => a.name.replace('data-', '') + '=' + a.value.slice(0, 50)).join(' ')} | ${b.textContent.trim().replace(/\s+/g, ' ').slice(0, 70)} @${Math.round(r.x + r.width / 2)},${Math.round(r.y + r.height / 2)}` : null }).filter(Boolean).slice(0, 45))
const shot = (p, n) => p.screenshot({ path: `shots/${n}.png`, timeout: 60000 })
const click = async (p, re) => { const b = p.locator('button,[role=button],a').filter({ hasText: re }).filter({ visible: true }).first(); await b.click({ timeout: 4000, force: true }) }
const drag = async (p, x0, y0, x1, y1, up = true) => { await p.mouse.move(x0, y0); await p.mouse.down(); for (let i = 1; i <= 10; i++) { await p.mouse.move(x0 + (x1 - x0) * i / 10, y0 + (y1 - y0) * i / 10); await p.waitForTimeout(20) } await p.waitForTimeout(250); if (up) await p.mouse.up() }
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
http.createServer((q, a) => { let b = ''; q.on('data', (d) => b += d); q.on('end', async () => { if (b === 'quit') { a.end('bye ' + logs); process.exit() }
  try { const f = new Function('ctx', `with(ctx){return (async()=>{${b}})()}`); const r = await f({ launch, pages, open, see, shot, click, drag, wait, S }); a.end(typeof r === 'string' ? r : JSON.stringify(r, null, 1) + '\n') } catch (e) { a.end('ERR ' + String(e).slice(0, 600) + '\n') } }) }).listen(8133, '127.0.0.1')
console.log('up')
setTimeout(() => process.exit(), 180 * 60000)
