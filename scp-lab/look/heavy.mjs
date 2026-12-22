// heavy.mjs <port> <size>: which part of the board keeps the page busy
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const [port, size] = process.argv.slice(2), base = `http://127.0.0.1:${port}`, b = await chromium.launch(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const c = await b.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage()
p.on('console', (m) => console.log('  >', m.text().slice(0, 200))); p.on('pageerror', (e) => console.log('  !', String(e).slice(0, 200)))
await p.goto(`${base}/draft/scp`)
const id = await p.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'scp', level: 'regular', seed: 3 })
await p.addInitScript(() => { const d = WebGL2RenderingContext.prototype.drawArrays; window.__draws = 0; WebGL2RenderingContext.prototype.drawArrays = function (...a) { window.__draws++; const t0=performance.now(); d.apply(this, a); this.readPixels(0,0,1,1,this.RGBA,this.UNSIGNED_BYTE,new Uint8Array(4)); (window.__ms ??= []).push([this.canvas.width, Math.round(performance.now()-t0)]); }; window.__muts = {}; })
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); for (let i = 0, q = 0; q < 5 && i < 60; i++) { await wait(500); q = await p.evaluate(() => !document.querySelector('.t-play').hasAttribute('data-watching')) ? q + 1 : 0 }
const count = (ms = 2500) => p.evaluate(async (ms) => { let n = 0; const d0 = window.__draws, t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < ms) requestAnimationFrame(f) }; requestAnimationFrame(f); await new Promise((r) => setTimeout(r, ms + 300)); return `${(n / ms * 1000).toFixed(1)} fps, ${window.__draws - d0} draws` }, ms)
console.log('renderer', await p.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'); const e = g?.getExtension('WEBGL_debug_renderer_info'); return g ? String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)) : 'none' }))
await p.evaluate(() => { const o = new MutationObserver((l) => { for (const m of l) { const k = m.type + ' ' + (m.target.className?.baseVal ?? m.target.className ?? m.target.nodeName) + ' ' + (m.attributeName ?? ''); window.__muts[k] = (window.__muts[k] ?? 0) + 1 } }); o.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true }) })
console.log('as it is', await count())
console.log('ms a draw', JSON.stringify(await p.evaluate(() => window.__ms)))
console.log('changes', JSON.stringify(await p.evaluate(() => window.__muts)))
console.log('animations', JSON.stringify(await p.evaluate(() => document.getAnimations().map((a) => `${a.animationName ?? a.transitionProperty} ${a.effect.target?.className?.baseVal ?? a.effect.target?.className} ${a.playState}`).slice(0, 20))))
for (const [name, css] of [['no canvas', 'canvas{display:none!important}'], ['no filter', '*{filter:none!important;backdrop-filter:none!important}'], ['no blend', '*{mix-blend-mode:normal!important}'], ['no mask', '*{mask:none!important;-webkit-mask:none!important}'], ['no shadow', '*{box-shadow:none!important;text-shadow:none!important}']]) { await p.addStyleTag({ content: css }); await wait(700); console.log(name, await count()) }
await b.close()
