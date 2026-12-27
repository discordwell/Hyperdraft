// point.mjs <desk|phone> <name> <id> : points at (or rests a finger on) every sign of the page and prints what the page tells there. TAKE=<selector> first takes up a cat
import { open, SIZES } from '~/tools/browse.mjs'
const [, , size, name, id] = process.argv, base = process.env.BASE ?? 'http://127.0.0.1:9695', wait = (ms) => new Promise((r) => setTimeout(r, ms))
if (process.env.HIGH) SIZES[size].height = Number(process.env.HIGH); if (process.env.WIDE) SIZES[size].width = Number(process.env.WIDE)
const { page, problems, close } = await open({ size, delay: 0 })
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])); localStorage.setItem('hyperdraft:table:lesson', JSON.stringify({ cats: null })) } catch { /* */ } })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 60000 }); await wait(Number(process.env.WAIT ?? 5000))
const take = async () => { const b = await page.locator(process.env.TAKE).first().boundingBox(), x = b.x + b.width / 2, y = b.y + b.height * .5; if (size === 'phone') await page.touchscreen.tap(x, y); else await page.mouse.click(x, y); await wait(700) }
if (process.env.TAKE) await take()
await page.screenshot({ path: `~/lab/cats9/shots/${name}.png` })
const SEL = process.env.SEL ?? '.cats-plate, .cats-brass, .cats-ticket, .cats-more, .cats-mouths, .cats-basket-count, .cats-basket, .cats-clock-at, .cats-rivals, .cats-does, .cats-tag, .cats-head-says, .cats-patch, .cats-beaten, .cats-coming, [data-say]'
const spots = await page.evaluate((sel) => [...new Set(document.querySelectorAll(sel))].map((e) => { const r = e.getBoundingClientRect(); return { c: `${e.getAttribute('class') ?? e.tagName}`.slice(0, 40), a: e.getAttribute('aria-label') ?? '', t: (e.textContent || '').slice(0, 12), x: r.x + r.width / 2, y: r.y + r.height / 2, w: Math.round(r.width), h: Math.round(r.height) } }).filter((s) => s.w && s.x > 0 && s.y > 0 && s.x < innerWidth && s.y < innerHeight), SEL)
const cdp = await page.context().newCDPSession(page)
const read = () => page.evaluate(() => [...document.querySelectorAll('.t-read')].map((e) => e.innerText.replace(/\s+/g, ' ')).join(' || '))
for (const s of spots) {
  if (size === 'phone') { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: s.x, y: s.y }] }); await wait(620) } else if (size !== 'phone') { await page.mouse.move(s.x, s.y, { steps: 2 }); await wait(420) }
  console.log(`${s.c} [${s.a}|${s.t}] ${s.w}x${s.h} @${Math.round(s.x)},${Math.round(s.y)} -> ${await read() || 'NOTHING'}`)
  if (size === 'phone') { await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(120); await page.keyboard.press('Escape'); await wait(200); if (process.env.TAKE && !await page.locator('.cats-ticket').count()) await take() } else { await page.mouse.move(2, 2); await wait(260) }
}
for (const p of await problems()) console.log(p); await close()
