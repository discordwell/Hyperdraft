// scene 13: the count behind Out of the Dark; the bar while a target is chosen; scene 15's number
import { open } from '~/tools/browse.mjs'
const [, , port, size] = process.argv, base = `http://127.0.0.1:${port}`
const { page, shot, problems, close } = await open({ size, delay: 30 })
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), touch = size === 'phone', burn = process.argv[4] === 'burn', name = `${burn ? 'burn' : 'dark'}-${size}`
await page.goto(`${base}/draft/hearthstone`); await page.waitForSelector('.t-start, .t-door-ready', { timeout: 60000 })
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'hearthstone', level: 'regular', seed: process.argv[4] === 'burn' ? 9014 : 9013 })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(5000)
const s = await page.evaluate(async (i) => await (await fetch(`/api/table/${i}?since=-1`)).json(), id), b = s.steps.at(-1).board
const at = (t) => page.evaluate((id) => { const r = [...document.querySelectorAll('.t-board [data-thing]')].find((x) => x.dataset.thing === id).getBoundingClientRect(); return { x: r.left + r.width * .4, y: r.top + r.height / 2 } }, t)
const by = (z, n) => z.find((i) => b.cards[i]?.name === n), cdp = await page.context().newCDPSession(page)
await shot(`${name}-board`)
const read = async (card, as) => { const p = await at(card); if (touch) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }); await wait(900); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) } else await page.mouse.move(p.x, p.y); await wait(700); await shot(`${name}-${as}`); await page.keyboard.press('Escape'); if (!touch) await page.mouse.move(860, 420); await wait(400) }
if (burn) {
  const p = await at(b.you.hand[0]), k = await page.evaluate(() => { const r = document.querySelector('.hs-kiln').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }), h = await at(b.foe.hero)
  if (touch) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }); for (let i = 1; i <= 12; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: p.x + (k.x - p.x) * i / 12, y: p.y + (k.y - p.y) * i / 12 }] }); await wait(20) } await wait(500); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) }
  else { await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(k.x, k.y, { steps: 12 }); await wait(400); await page.mouse.up() }
  await wait(900); await shot(`${name}-asks`); if (touch) await page.touchscreen.tap(h.x, h.y); else await page.mouse.move(h.x, h.y, { steps: 8 }); await wait(1300); await shot(`${name}-aim`); console.log(await problems()); await close(); process.exit()
}
await read(by(b.foe.hearth, 'Out of the Dark'), 'theirs'); await read(by(b.you.hand, 'Out of the Dark'), 'mine')
const p = await at(by(b.you.hand, 'Red Cut')), h = await at(b.foe.hero)
if (touch) { await page.touchscreen.tap(p.x, p.y); await wait(500); await shot(`${name}-asks`); await page.touchscreen.tap(h.x, h.y) } else { await page.mouse.click(p.x, p.y); await wait(500); await page.mouse.move(h.x, h.y, { steps: 8 }) }
await wait(1200); await shot(`${name}-aim`)
console.log(await problems()); await close()
