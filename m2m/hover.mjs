// node hover.mjs <port> <size>...   the Lost Soul read in the hand (desk: hover; phone: a press held)
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
import { mkdirSync } from 'node:fs'; mkdirSync('./shots', { recursive: true })
const [port, ...sizes] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const b = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
for (const size of sizes) {
  const phone = size === 'phone', c = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1728, height: 934 }, hasTouch: phone, isMobile: phone, deviceScaleFactor: phone ? 2 : 1 }), p = await c.newPage()
  p.on('pageerror', (e) => console.log('page error', String(e).slice(0, 300)))
  await p.goto(`${base}/draft/minecraft`)
  const id = await p.evaluate(async () => (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'minecraft', level: 'regular', seed: 9105, deck: 'horrors', foe_deck: 'miner' }) })).json()).id)
  await p.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['minecraft'])))
  await p.goto(`${base}/play/${id}`); await p.waitForSelector('.mc[data-ready]', { timeout: 60000 }).catch(() => console.log('not ready')); await wait(1200)
  const a = await p.evaluate(async (i) => { const s = await (await fetch(`/api/table/${i}`)).json(), B = s.steps[s.steps.length - 1].board, t = B.you.hand.find((i) => B.cards[i].name === 'Lost Soul'), r = document.querySelector(`[data-thing="${t}"]`).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, id)
  if (phone) { const d = await c.newCDPSession(p); await d.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: a[0], y: a[1] }] }) } else await p.mouse.move(...a, { steps: 4 })
  await wait(1500); await p.screenshot({ path: `./shots/${size}-read.png` }); await c.close()
}
await b.close()
