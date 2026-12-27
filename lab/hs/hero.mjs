// holds the enemy hero (a finger) or points at it (a mouse) in scene 2
import { open } from '~/tools/browse.mjs'
const [, , port, size] = process.argv, base = `http://127.0.0.1:${port}`, { page, shot, close } = await open({ size, delay: 30 }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto(`${base}/draft/hearthstone`); await page.waitForSelector('.t-start, .t-door-ready', { timeout: 60000 })
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'hearthstone', level: 'regular', seed: 9002 })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(4000)
const r = await page.evaluate(() => { const b = document.querySelector('.hs-hero[data-who=foe]').getBoundingClientRect(); return { x: b.left + b.width * .45, y: b.top + b.height * .4 } })
if (size === 'phone') { const c = await page.context().newCDPSession(page); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [r] }); await wait(1200); await shot(`hero-${size}`); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) } else { await page.mouse.move(r.x, r.y, { steps: 5 }); await wait(1500); await shot(`hero-${size}`) }
await close()
