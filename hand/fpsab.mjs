// fpsab.mjs <portA> <portB> <game[:phone]>...: old and new side by side in time, by turns, so that the crowd on the machine weighs on both alike
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
const [A, B, ...games] = process.argv.slice(2), b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms)), med = (x) => [...x].sort((p, q) => p - q)[x.length >> 1]
for (const which of games) {
  const [game, size] = which.split(':'), pages = []
  for (const port of [A, B]) {
    const base = `http://127.0.0.1:${port}`, c = await b.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
    await p.goto(`${base}/draft/${game}`)
    const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game, level: 'regular', seed: 3 })
    await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(4000)
    const keep = p.locator('.t-end').first(); if (await keep.count()) { await keep.click({ timeout: 3000 }).catch(() => {}); await wait(4000) }
    pages.push({ p, rest: [], held: [] })
  }
  const count = (p, ms = 1500) => p.evaluate(async (ms) => { let n = 0; const t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < ms) requestAnimationFrame(f) }; requestAnimationFrame(f); await new Promise((r) => setTimeout(r, ms + 100)); return Math.round(n / ms * 1000) }, ms)
  for (let i = 0; i < 5; i++) for (const s of i % 2 ? [...pages].reverse() : pages) {
    await s.p.bringToFront(); s.rest.push(await count(s.p))
    const card = s.p.locator('[data-hand] .t-hand-card, .t-hand .t-hand-card').first(); if (!(await card.count())) continue
    const r = await card.boundingBox(); if (!r) continue
    await s.p.mouse.move(r.x + r.width / 2, r.y + 30); await s.p.mouse.down(); const v = s.p.viewportSize(); await s.p.mouse.move(v.width / 2, v.height / 2, { steps: 4 })
    let on = true; const stir = (async () => { let k = 0; while (on) { k++; await s.p.mouse.move(v.width / 2 + 120 * Math.sin(k / 3), v.height / 2 + 60 * Math.cos(k / 3)).catch(() => {}); await wait(16) } })()
    s.held.push(await count(s.p)); on = false; await stir; await s.p.keyboard.press('Escape'); await s.p.mouse.up(); await wait(300)
  }
  console.log(which, pages.map((s, i) => `${i ? 'new' : 'old'} rest ${med(s.rest)} (${s.rest}) held ${s.held.length ? med(s.held) : '-'} (${s.held})`).join('  |  '))
  for (const s of pages) await s.p.context().close()
}
await b.close()
