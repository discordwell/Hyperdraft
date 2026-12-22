import { open } from '~/tools/browse.mjs'
const [, , size = 'desk', seed = '5', deck = 'builder', foe = 'horrors'] = process.argv, base = 'http://127.0.0.1:8312', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, close } = await open({ size, delay: 20 })
await page.addInitScript(() => { window.__log = []; const t0 = performance.now(); window.__say = (w) => window.__log.push([Math.round(performance.now() - t0), w])
  const W = window.Worker; window.Worker = class extends W { constructor(...a) { super(...a); window.__say('worker'); this.addEventListener('message', (e) => window.__say('told ' + e.data.is)) } postMessage(m, ...r) { window.__say('ask ' + m.is); return super.postMessage(m, ...r) } }
  const P = WebGL2RenderingContext.prototype, o = P.fenceSync; P.fenceSync = function (...a) { window.__say('part'); return o.apply(this, a) }
  const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { const t = performance.now(); const r = g.call(this, k, ...a); if (k === 'webgl2') window.__say('context ' + Math.round(performance.now() - t)); return r } })
await page.goto(`${base}/draft/minecraft`); await wait(300)
const id = await page.evaluate(async ([seed, deck, foe]) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['minecraft'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'minecraft', level: 'regular', seed: +seed, deck, foe_deck: foe }) })).json()).id }, [seed, deck, foe])
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.mc[data-ready]', { timeout: 80000 }).catch(() => console.log('not ready')); await page.evaluate(() => window.__say('ready'))
console.log(JSON.stringify(await page.evaluate(() => window.__log))); await close()
