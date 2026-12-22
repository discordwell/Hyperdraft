// How many pictures a second a board draws at rest and while a card is held over it, on a machine without a graphics card.
//   far node ~/tools/fps.mjs <port> <game>[:phone] ...     Under 25 is too heavy: look for a blend, a blur or a shadow that moves.
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const [port, ...games] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (const which of games) {
  const [game, size] = which.split(':'), c = await b.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
  await p.goto(`${base}/draft/${game}`)
  const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game, level: 'regular', seed: 3 })
  await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await p.waitForSelector(".mc[data-ready]",{timeout:90000}); await wait(6000)
  const keep = p.locator('.t-end').first(); if (await keep.count()) { await keep.click({ timeout: 3000 }).catch(() => {}); await p.waitForFunction(()=>!document.querySelector(".t-play").hasAttribute("data-watching"),null,{timeout:60000}); await wait(6000) }
  const count = () => p.evaluate(async () => { let n = 0; const t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f) }; requestAnimationFrame(f); await new Promise((r) => setTimeout(r, 3300)); return Math.round(n / 3) })
  const rest = await count(), card = await p.evaluate(() => { const e = document.querySelector('.t-hand [data-thing], .t-board [data-can=use]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width * .4, y: r.top + r.height / 2 } })
  let held = null
  if (card) { await p.mouse.move(card.x, card.y); await p.mouse.down(); const v = p.viewportSize(); let on = true; const c2 = count(); (async () => { for (let i = 0; on; i++) { await p.mouse.move(v.width * (.5 + .2 * Math.sin(i / 6)), v.height * (.5 + .15 * Math.cos(i / 6))); await wait(16) } })(); held = await c2; on = false; await wait(100) }
  await p.screenshot({ path: `${process.env.HOME}/lab/fps-${game}-${size ?? 'desk'}.png` }); await p.mouse.up().catch(() => {})
  const runs = await p.evaluate(() => { const m = {}; for (const a of document.getAnimations()) { const e = a.effect.target, k = `${a.animationName ?? 'transition'} on .${(e?.getAttribute('class') ?? '').slice(0, 30)}`; m[k] = (m[k] ?? 0) + 1 } return m })
  console.log(which, `at rest ${rest}, card held ${held}`, JSON.stringify(runs)); await c.close()
}
await b.close()
