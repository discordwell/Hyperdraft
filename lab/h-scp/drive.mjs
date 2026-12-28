// drive.mjs PORT BASE: one browser with up to three pages: d (1500x811, mouse), s (844x390, finger, two dots), u (390x844, finger, two dots).
// `./p SIZE ORDER...` posts orders. Places are the picture's dots. Ends by QUIT or after 40 quiet minutes.
import http from 'node:http'
import { mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
const { chromium } = createRequire('~/tools/x.js')('playwright')
const [port, base] = process.argv.slice(2), OUT = '~/lab/h-scp/shots'
mkdirSync(OUT, { recursive: true })
const SIZES = { d: [1500, 811, 1, false], s: [844, 390, 2, true], u: [390, 844, 2, true], w: [1728, 934, 1, false] }
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
const pages = {}, wrong = []
let last = Date.now()
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
async function open(size) {
  const [width, height, dots, phone] = SIZES[size]
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dots, isMobile: phone, hasTouch: phone })
  const page = await context.newPage(), cdp = await context.newCDPSession(page)
  await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp'])) } catch { /* */ } })
  page.on('pageerror', (e) => wrong.push(`${size} ${(e.stack ?? e.message).split('\n').slice(0, 3).join(' | ')}`))
  page.on('console', (m) => { if (m.type() === 'error') wrong.push(`${size} console: ${m.text().slice(0, 300)}`) })
  page.on('response', (r) => { if (r.status() >= 400) wrong.push(`${size} ${r.status()} ${r.url().slice(0, 160)}`) })
  return { page, cdp, dots, phone, size }
}
const settle = async (p, most = 30000) => {
  await p.page.waitForTimeout(350)
  for (const until = Date.now() + most; Date.now() < until;) {
    const busy = await p.page.evaluate(() => document.querySelector('.t-play')?.hasAttribute('data-watching') ?? false).catch(() => true)
    if (!busy) return
    await p.page.waitForTimeout(250)
  }
}
async function order(p, o, said) {
  const { page, cdp, dots, phone } = p, [verb, ...rest] = o.split(' '), tail = rest.join(' ')
  const at = (s) => s.split(',').map((n) => Number(n) / dots)
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
  const mid = async (sel) => { const [s, n] = sel.split('@'), b = await page.locator(s).nth(Number(n ?? 0)).boundingBox(); if (!b) throw new Error(`nothing at ${sel}`); return [b.x + b.width / 2, b.y + b.height / 2] }
  const spot = async (s) => (/^\d+,\d+$/.test(s) ? at(s) : mid(s))
  switch (verb) {
    case 'go': await page.goto(base + tail, { waitUntil: 'domcontentloaded' }); await wait(2500); await settle(p); break
    case 'wait': await wait(Number(tail)); break
    case 'press': { const [x, y] = await spot(tail); if (phone) await page.touchscreen.tap(x, y); else { await page.mouse.move(x, y); await wait(150); await page.mouse.down(); await page.mouse.up() } await settle(p); break }
    case 'quick': { const [x, y] = await spot(tail); if (phone) await page.touchscreen.tap(x, y); else { await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.up() } break }
    case 'point': { const [x, y] = await spot(tail); await page.mouse.move(x, y); await wait(700); break }
    case 'hold': { const [x, y] = await spot(tail); await touch('touchStart', x, y); await wait(900); p.held = true; p.from = [x, y]; break }
    case 'lift': await touch('touchEnd'); break
    case 'take': { const [x, y] = await spot(tail); if (phone) await touch('touchStart', x, y); else { await page.mouse.move(x, y); await page.mouse.down() } p.from = [x, y]; await wait(60); break }
    case 'over': { const [x, y] = await spot(tail), [a, b] = p.from; for (let i = 1; i <= 12; i++) { const q = [a + (x - a) * i / 12, b + (y - b) * i / 12]; await (phone ? touch('touchMove', ...q) : page.mouse.move(...q)); await wait(16) } p.from = [x, y]; await wait(250); break }
    case 'drop': await (phone ? touch('touchEnd') : page.mouse.up()); await settle(p); break
    case 'key': await page.keyboard.press(tail); await settle(p); break
    case 'wheel': { const [x, y] = at(rest[0]); await page.mouse.move(x, y); await page.mouse.wheel(0, Number(rest[1])); await wait(400); break }
    case 'js': said.push(JSON.stringify(await page.evaluate(`(async () => { ${tail} })()`))); break
    case 'shot': { const path = `${OUT}/${tail}.jpg`; await page.screenshot({ path, type: 'jpeg', quality: 86 }); said.push(path); break }
    case 'clip': { const [name, x, y, w, h] = tail.split(/[ ,]/), path = `${OUT}/${name}.png`; await page.screenshot({ path, clip: { x: x / dots, y: y / dots, width: w / dots, height: h / dots } }); said.push(path); break }
    case 'row': { const [name, n, ms] = rest; for (let i = 0; i < Number(n); i++) { const t = Date.now(); await page.screenshot({ path: `${OUT}/${name}-${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 }); await wait(Math.max(0, Number(ms) - (Date.now() - t))) } said.push(`${OUT}/${name}-*.jpg`); break }
    case 'size': await page.setViewportSize({ width: Number(rest[0]), height: Number(rest[1]) }); await wait(500); break
    default: throw new Error(`what is "${o}"?`)
  }
}
http.createServer((q, a) => {
  let b = ''
  q.on('data', (d) => (b += d))
  q.on('end', async () => {
    last = Date.now()
    if (b === 'QUIT') { a.end('bye\n'); await browser.close(); process.exit(0) }
    if (!b) return a.end('')
    const { size, orders } = JSON.parse(b), said = []
    try { const p = pages[size] ??= await open(size); for (const o of orders) await order(p, o, said) } catch (e) { said.push(`THREW ${String(e.message ?? e).slice(0, 500)}`) }
    a.end([...said, ...wrong.splice(0)].join('\n') + '\n')
    last = Date.now()
  })
}).listen(Number(port), '127.0.0.1')
setInterval(() => { if (Date.now() - last > 2400000) process.exit(0) }, 5000)
