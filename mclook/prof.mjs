import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const [size='phone', port='8312'] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const c = await b.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
await p.goto(`${base}/draft/minecraft`)
const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'minecraft', level: 'regular', seed: 3 })
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.mc[data-ready]', { timeout: 90000 }); await wait(5000)
const s = await c.newCDPSession(p)
const cut = async (what, css) => {
  if (css) await p.addStyleTag({ content: css })
  await wait(300)
  const card = await p.evaluate(() => { const e = document.querySelector('.t-hand [data-thing]'); const r = e.getBoundingClientRect(); return { x: r.left + r.width * .4, y: r.top + r.height / 2 } })
  await p.mouse.move(card.x, card.y); await p.mouse.down(); const v = p.viewportSize()
  let on = true; (async () => { for (let i = 0; on; i++) { await p.mouse.move(v.width * (.5 + .2 * Math.sin(i / 6)), v.height * (.5 + .15 * Math.cos(i / 6))).catch(() => {}); await wait(16) } })()
  await wait(1500)
  const r = await p.evaluate(async () => {
    const P = WebGL2RenderingContext.prototype; const o = P.blitFramebuffer; let draws = 0; P.blitFramebuffer = function (...a) { draws++; return o.apply(this, a) }
    let n = 0, js = 0; const t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < 4000) requestAnimationFrame(f) }; requestAnimationFrame(f); await new Promise((r) => setTimeout(r, 4200)); P.blitFramebuffer = o
    return { fps: n / 4, draws: draws / 4 } })
  on = false; await wait(100); await p.keyboard.press('Escape'); await p.mouse.move(v.width / 2, 5); await p.mouse.up(); await wait(1500)
  console.log(size, what, JSON.stringify(r))
}
const off = (sel) => `${sel} { filter: none !important }`
await cut('as it is'); await cut('again')
await cut('no gl canvas', '.mc canvas { visibility: hidden !important }')
await p.screenshot({ path: 'shots/prof.png' })
await b.close()
