// far node weigh.mjs <port> [phone] : pictures a second at rest, with parts of the look switched off
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const [port, size = 'desk'] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const c = await b.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
await p.goto(`${base}/draft/cats`)
const id = await p.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'cats', level: 'regular', seed: 3 }) })).json()).id })
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(6000)
const count = () => p.evaluate(async () => { let n = 0; const t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f) }; requestAnimationFrame(f); await new Promise((r) => setTimeout(r, 2300)); return Math.round(n / 2) })
const tries = { all: '', 'no day': '.cats-day{display:none}', 'no curtain sway': '.cats-curtain{animation:none!important}', 'no glow': '.cats-place::before{display:none!important}', 'no cats move': '.cats-cat *{animation:none!important}', 'no ears': '.cats-ears{animation:none!important}', 'no ask': '.cats-act{animation:none!important;filter:none!important}', 'no day, glow, sway': '.cats-day{display:none}.cats-place::before{display:none!important}.cats-curtain{animation:none!important}', 'nothing moves': '.cats *, .cats *::before{animation:none!important}' }
for (const [name, css] of Object.entries(tries)) { const tag = await p.addStyleTag({ content: css || '/**/' }); await wait(500); console.log(String(await count()).padStart(4), name); await tag.evaluate((e) => e.remove()) }
await b.close()
