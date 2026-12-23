// The first minute of a game as somebody meets it, filmed with every sound: the shelf, its door, the decks, the start, the first pages, the opening hand.
//   node ~/tools/film-door.mjs <game> [desk|phone] [port or address]     then: ~/venv/bin/python ~/tools/sheet.py shots/film-door-<game>-<size>
import { open } from '~/tools/browse.mjs'
import { film, listenIn } from './film2.mjs'
const [, , game, size = 'desk', port = '8101'] = process.argv
const base = /^\d+$/.test(port) ? `http://127.0.0.1:${port}` : port, wait = (ms) => new Promise((r) => setTimeout(r, ms * +(process.env.SLOW ?? 5)))
const { page, close } = await open({ size, delay: 0 }), touch = size === 'phone'
await listenIn(page); page.setDefaultTimeout(60000)
const reel = await film(page, `./shots/film-door-${game}-${size}`), said = []
const mark = (s) => { said.push(s); reel.mark(s) }
const press = async (loc, what) => { const l = loc.first(); if (!(await l.count())) { said.push(`(no ${what})`); return false } await l.scrollIntoViewIfNeeded().catch(() => {}); if (!touch) { await l.hover({ timeout: 20000 }).catch(() => {}); await wait(500) } mark(`press ${what}`); await (touch ? l.tap({ timeout: 200000 }) : l.click({ timeout: 200000 })).catch((e) => said.push(`(${what}: ${String(e).slice(0, 80)})`)); return true }
mark('the shelf'); await page.goto(`${base}/`); await wait(3000)
const link = page.locator(`a[href*="/draft/${game}"]:not([href*="guest"])`); if (!(await press(link, `${game} on the shelf`))) { mark('its door'); await page.goto(`${base}/draft/${game}`) }
await page.waitForSelector('.t-start, .t-door-ready', { timeout: 90000 }).catch(() => {}); await wait(2500)
if (!(await page.locator('.t-start').count())) { await press(page.locator('.t-door-ready .t-button'), 'the button that leads to the start'); await wait(1500) }
await press(page.locator('.t-start'), 'start'); await wait(4000)
for (let i = 0; i < 8; i++) { // whatever stands before the first hand: the pages that explain, the opening hand
  if (await page.locator('.t-intro button, .t-intro .t-button').count()) { await press(page.locator('.t-intro .t-button').last(), `the first pages (${i + 1})`); await wait(1800); continue }
  const end = page.locator('.t-play:not([data-watching]) .t-end'); if (await end.count() && i < 7) { await press(end, `the big button: ${(await end.first().textContent())?.slice(0, 40)}`); await wait(3500); if (i > 1) break; continue }
  await wait(1200)
}
console.log(JSON.stringify({ game, size, said, ...(await reel.end()) })); await close()
