import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const b = await chromium.launch(), base = 'http://127.0.0.1:' + (process.argv[2] ?? 8301), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const VARIANTS = { asis: '', nosky: '.fi-sky{display:none}', nofilter: '.fi *{filter:none!important}', nosway: '.fi *{animation:none!important}', nothing: '.fi-sky{display:none}.fi *{animation:none!important;filter:none!important}' }
for (const size of (process.env.SIZES ?? 'desk,phone').split(',')) {
  const c = await b.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
  await p.goto(`${base}/draft/finance`)
  const id = await p.evaluate(async (seed) => { localStorage.setItem('hyperdraft:table:intro', '["finance"]'); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'finance', level: 'regular', seed }) })).json()).id }, Number(process.env.SEED ?? 3))
  await p.goto(`${base}/play/${id}`)
  const end = p.locator('.t-controls .t-end'); await end.waitFor(); const t0 = Date.now(); let kept = null
  for (let i = 0; i < 60 && kept === null; i++) { if (/Keep/.test(await end.innerText().catch(() => ''))) { const r = await end.boundingBox(); const seen = Date.now() - t0; await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await wait(700); kept = { asked_after_ms: seen, one_press_enough: !/Keep/.test(await end.innerText().catch(() => '')) } } else await wait(100) }
  console.log(size, JSON.stringify(kept))
  for (let i = 0; i < 200 && !(await p.locator('.t-hand [data-thing]').count()); i++) await wait(100)
  for (let i = 0; i < 200 && (await p.evaluate(() => document.querySelector('.t-play').hasAttribute('data-watching'))); i++) await wait(100)
  await wait(1500)
  const count = () => p.evaluate(async () => { let n = 0; const t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < 2500) requestAnimationFrame(f) }; requestAnimationFrame(f); await new Promise((r) => setTimeout(r, 2700)); return Math.round(n / 2.5) })
  for (const [name, css] of Object.entries(VARIANTS)) {
    const tag = css ? await p.addStyleTag({ content: css }) : null; await wait(400)
    const rest = await count(), card = await p.evaluate(() => { const r = document.querySelector('.t-hand [data-thing][data-can=use], .t-hand [data-thing]').getBoundingClientRect(); return { x: r.left + r.width * .4, y: r.top + r.height / 2 } })
    await p.mouse.move(card.x, card.y); await p.mouse.down(); const v = p.viewportSize(); let on = true; const c2 = count()
    const mover = (async () => { for (let i = 0; on; i++) { await p.mouse.move(v.width * (.5 + .2 * Math.sin(i / 6)), v.height * (.5 + .15 * Math.cos(i / 6))); await wait(16) } })()
    const held = await c2; on = false; await mover; await p.mouse.move(card.x, card.y); await p.mouse.up(); await p.keyboard.press('Escape')
    console.log(' ', size, name, 'rest', rest, 'held', held); if (tag) await tag.evaluate((e) => e.remove())
  }
  console.log(await p.evaluate(() => { const m = {}; for (const a of document.getAnimations()) { const e = a.effect.target, k = `${a.animationName ?? 'transition'} .${(e?.getAttribute('class') ?? '').slice(0, 24)}`; m[k] = (m[k] ?? 0) + 1 } return JSON.stringify(m) }))
  await p.screenshot({ path: `shots/fps-${size}.png` }); await c.close()
}
await b.close()
