// node steps.mjs <port> <id> <desk|phone> <name> step ...   steps: hold=<name of card in hand> place=<data-place> thing=<name on the table> hover=<button text> press=<button text>; a picture after each
import { open } from '~/tools/browse.mjs'
const [, , port, id, size, name, ...steps] = process.argv
const { page, shot, problems, close } = await open({ size, delay: 30 }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto(`http://127.0.0.1:${port}/draft`); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['draft','yugioh','hearthstone','minecraft','finance'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 20000 }); await wait(2000)
const tap = async (x, y) => size === 'phone' ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)
const mid = async (sel, text) => page.evaluate(([s, t]) => { const e = [...document.querySelectorAll(s)].find((x) => !t || (x.getAttribute('aria-label') ?? x.textContent).includes(t)); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, [sel, text])
await shot(`${name}-${size}-0`)
let n = 0
for (const s of steps) {
  const [what, ...rest] = s.split('='), t = rest.join('=')
  const p = what === 'hold' ? await mid('.t-hand-card[data-thing]:not([data-ghost])', t) : what === 'place' ? await mid(`[data-place="${t}"]`) : what === 'thing' ? await mid('.t-board [data-thing]:not([data-ghost])', t) : what === 'at' ? { x: +t.split(',')[0], y: +t.split(',')[1] } : await mid('button', t)
  if (!p) { console.log('not there:', s, await page.evaluate(() => JSON.stringify([[...document.querySelectorAll('[data-place]')].map((e) => e.dataset.place), [...document.querySelectorAll('[data-row]')].map((e) => e.dataset.row), [...document.querySelectorAll('button')].map((e) => e.textContent).filter(Boolean).slice(0, 30), [...document.querySelectorAll('[data-thing]')].map((e) => e.getAttribute('aria-label')).slice(0, 30)]))); break }
  if (what === 'hover') { if (size === 'phone') { const c = await page.context().newCDPSession(page); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }); await wait(900); await shot(`${name}-${size}-${++n}`); await c.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] }); continue } await page.mouse.move(p.x, p.y) } else await tap(p.x, p.y)
  await wait(what === 'press' ? 2200 : 900); await shot(`${name}-${size}-${++n}`)
}
console.log(JSON.stringify(await problems())); await close()
