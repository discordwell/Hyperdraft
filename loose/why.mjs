// why.mjs <port>: how the painting of a held card is laid out
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const port = process.argv[2], base = `http://127.0.0.1:${port}`, b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const p = await (await b.newContext({ viewport: { width: 1728, height: 934 } })).newPage()
await p.goto(`${base}/draft/scp`)
const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'scp', level: 'regular', seed: 3 })
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play')
for (let i = 0, q = 0; q < 5 && i < 60; i++) { await wait(500); q = await p.evaluate(() => !document.querySelector('.t-play').hasAttribute('data-watching')) ? q + 1 : 0 }
const card = await p.evaluate(() => { const r = document.querySelector('.t-hand [data-thing]').getBoundingClientRect(); return { x: r.left + r.width * .4, y: r.top + r.height / 2 } })
await p.mouse.move(card.x, card.y); await p.mouse.down(); await p.mouse.move(900, 600); await p.mouse.move(860, 420, { steps: 5 }); await wait(900)
console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.t-held .scp-card-art')].slice(0, 3).map((e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(), f = e.closest('.scp-card').getBoundingClientRect(); return { size: e.closest('.scp-card').dataset.size, over: s.overflow, clip: s.overflowClipMargin, fit: s.objectFit, h: s.height, top: s.top, y: [r.top, r.bottom], face: [f.top, f.bottom, f.width], tr: s.transform, rules: [...document.styleSheets].flatMap((x) => { try { return [...x.cssRules] } catch { return [] } }).filter((x) => { try { return x.selectorText && e.matches(x.selectorText) && /overflow|height|top|inset|contain/.test(x.cssText) } catch { return false } }).map((x) => x.cssText.slice(0, 200)) } })), null, 1))
await p.screenshot({ path: '/tmp/scp-why.png', clip: { x: 700, y: 250, width: 420, height: 400 } })
await b.close()
