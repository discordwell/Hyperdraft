import { open } from '~/tools/browse.mjs'
const [, , port, ...games] = process.argv, base = `http://127.0.0.1:${port}`
const { page, shot, close } = await open({ size: 'phone' })
await page.goto(`${base}/draft`)
await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats','clankers','depths','draft','finance','hearthstone','kindling','minecraft','mtg','pokemon','scp','yugioh'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
const cdp = await page.context().newCDPSession(page)
for (const game of games) {
  const id = await page.evaluate(async (m) => (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id, { game, level: 'regular', seed: 5 })
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await page.waitForTimeout(4000)
  await page.evaluate(() => { window.__log = []; let until = 0; window.addEventListener('pointerdown', (e) => { window.__t = e.timeStamp; until = performance.now() + 1400 }, true); window.addEventListener('pointerup', (e) => window.__log.push([Math.round(e.timeStamp - window.__t), Math.round(performance.now() - window.__t)]), true)
    const hog = () => { const t = performance.now(); if (t < until) while (performance.now() - t < 230); }; const f = () => { hog(); requestAnimationFrame(f) }; f(); const c = new MessageChannel(); c.port1.onmessage = () => { hog(); setTimeout(() => c.port2.postMessage(0), 0) }; c.port2.postMessage(0) })
  const out = []
  for (let i = 0; i < 6; i++) {
    const p = await page.evaluate((i) => { const c = [...document.querySelectorAll('.t-hand [data-thing]')]; const e = c[i % c.length]; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + Math.min(14, r.width / 2), y: r.top + Math.min(40, r.height / 2) } }, i)
    if (!p) { out.push('no hand'); break }
    const a = cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }); await new Promise((r) => setTimeout(r, 90)); const b = cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await Promise.all([a, b])
    await page.waitForTimeout(1900)
    out.push(await page.evaluate(() => ({ up: window.__log.pop(), sheet: !!document.querySelector('.t-inspect'), held: document.querySelector('[data-held]')?.dataset.held ?? null })))
    if (i === 0) await shot(`taps-${game}`); await page.keyboard.press('Escape'); await page.waitForTimeout(200)
  }
  console.log(game, JSON.stringify(out))
}
await close()
