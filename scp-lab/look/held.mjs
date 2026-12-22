// held.mjs <port> <size>: what makes a held card heavy
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const [port, size] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const c = await b.newContext({ viewport: { width: 1728, height: 934 } }), p = await c.newPage()
await p.goto(`${base}/draft/scp`)
const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'scp', level: 'regular', seed: 3 })
await p.addInitScript(() => { const d = WebGL2RenderingContext.prototype.drawArrays; window.__draws = 0; WebGL2RenderingContext.prototype.drawArrays = function (...a) { window.__draws++; return d.apply(this, a) } })
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play')
for (let i = 0, q = 0; q < 5 && i < 60; i++) { await wait(500); q = await p.evaluate(() => !document.querySelector('.t-play').hasAttribute('data-watching')) ? q + 1 : 0 }
const count = (ms = 2500) => p.evaluate(async (ms) => { let n = 0; const d0 = window.__draws, t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < ms) requestAnimationFrame(f) }; requestAnimationFrame(f); await new Promise((r) => setTimeout(r, ms + 300)); return `${(n / ms * 1000).toFixed(1)} fps, ${window.__draws - d0} draws` }, ms)
const card = await p.evaluate(() => { const r = document.querySelector('.t-hand [data-thing]').getBoundingClientRect(); return { x: r.left + r.width * .4, y: r.top + r.height / 2 } })
await p.mouse.move(card.x, card.y); await p.mouse.down()
let still = false, on = true, wide = true; (async () => { for (let i = 0; on; i++) { if (!still) await p.mouse.move(1728 * (.5 + (wide ? .2 : .02) * Math.sin(i / 6)), 934 * ((wide ? .5 : .66) + (wide ? .15 : .005) * Math.cos(i / 6))).catch(() => {}); await wait(16) } })()
console.log('wide', await count()); wide = false; await wait(1200); console.log('small', await count()); still = true; await wait(1200); console.log('still', await count()); still = false
for (const [name, css] of [['no canvas', 'canvas{display:none!important}'], ['no filter', '*{filter:none!important;backdrop-filter:none!important}'], ['no line', '.t-line{display:none!important}'], ['no shadow', '*{box-shadow:none!important;text-shadow:none!important}'], ['no anim', '*{animation:none!important;transition:none!important}']]) { const t = await p.addStyleTag({ content: css }); await wait(900); wide = true; const w = await count(); wide = false; await wait(1000); console.log(name, 'wide', w, 'small', await count()); await t.evaluate((e) => e.remove()) }
on = false; await b.close()
