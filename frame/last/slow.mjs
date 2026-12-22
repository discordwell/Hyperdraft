import { open } from '~/tools/browse.mjs'
const [, , port = '8101', game = 'hearthstone'] = process.argv, base = `http://127.0.0.1:${port}`
const { page, shot, close } = await open({ size: 'phone', delay: 0 }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto(`${base}/draft/${game}`); await wait(800)
const id = await page.evaluate(async (g) => { return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: g, level: 'regular', seed: 7 }) })).json()).id }, game)
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(1500)
for (let i = 0; i < 8 && await page.locator('.t-intro, [data-intro]').count(); i++) { await page.keyboard.press('Escape'); await wait(300) }
await shot('last-slow-0')
const cdp = await page.context().newCDPSession(page)
for (const block of [0, 300, 600, 900]) for (let k = 0; k < 6; k++) {
  await page.keyboard.press('Escape'); await wait(250)
  const p = await page.evaluate(() => { const e = [...document.querySelectorAll('[data-hand]')].flatMap((h) => h.dataset.thing ? [h] : [...h.querySelectorAll('[data-thing]')]).at(-1) ?? [...document.querySelectorAll('.t-board [data-thing]')].at(-1); const r = e.getBoundingClientRect(); return { x: r.left + r.width * 0.6, y: r.top + r.height * 0.4 } })
  await page.evaluate((ms) => { window.__log = []; addEventListener('pointerdown', (e) => { __log.push(['down', Math.round(e.timeStamp)]); }, { once: true, capture: true }); addEventListener('pointerdown', () => { const t = performance.now(); while (performance.now() - t < ms); }, { once: true }); addEventListener('pointerup', (e) => __log.push(['up', Math.round(e.timeStamp), 'heard', Math.round(performance.now())]), { once: true, capture: true }) }, block)
  const a = cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }); await wait(60)
  const b = cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await Promise.all([a, b]); await wait(700)
  const r = await page.evaluate(() => ({ log: __log.flat().join(' '), read: !!document.querySelector('.t-inspect') }))
  console.log(block, r.read ? 'READ' : 'tap', r.log)
}
await shot('last-slow-1'); await close()
