import { open } from '~/tools/browse.mjs'
const [, , port, size] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const api = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})).json()
const { page, problems, close } = await open({ size, delay: 0, dir: './shots' })
await page.context().addInitScript(() => {
  window.__log = []
  const an = Element.prototype.animate; Element.prototype.animate = function (...a) { if (this.closest?.('.clk-floor, .clk, .t-over')) window.__log.push([Math.round(performance.now()), this.className?.baseVal ?? this.className, this.dataset?.thing ?? this.parentElement?.dataset?.thing, JSON.stringify(a[0]).slice(0, 130), a[1]?.duration, a[1]?.delay]); return an.apply(this, a) }
  document.addEventListener('t-lands', (e) => window.__log.push([Math.round(performance.now()), 'LANDS', e.detail.id]), true)
  for (const e of ['pointerdown', 'pointerup']) document.addEventListener(e, (x) => window.__log.push([Math.round(performance.now()), e, x.pointerType]), true)
})
await page.goto(`${base}/draft/clankers`)
await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['clankers'])); localStorage.setItem('hyperdraft:table:pace', JSON.stringify('normal')) })
const { id } = await api('/api/table', { game: 'clankers', level: 'hard', deck: 'mirth', foe_deck: 'forge', seed: 9008 })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(3500)
await page.evaluate(() => { window.__log = [] })
const mid = async (s) => { const r = await page.locator(s).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2] }
const tap = async (s) => { const [x, y] = await mid(s); await (size === 'phone' ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)) }
await tap('.t-hand-card >> nth=0'); await wait(1200)
console.log(JSON.stringify(await page.evaluate(() => { const l = document.querySelector('.clk-load')?.getBoundingClientRect(); return [l && [l.x, l.y], document.querySelector('.t-play')?.dataset, [...document.querySelectorAll('.t-held')].map((e) => e.outerHTML.slice(0, 200))] })))
await page.screenshot({ path: './shots/dbg-a.png' })
await tap('.clk-robot[data-side=you] .clk-fig >> nth=0'); await wait(250); await page.screenshot({ path: './shots/dbg-b.png' }); await wait(2500); await page.screenshot({ path: './shots/dbg-c.png' })
for (const l of await page.evaluate(() => window.__log)) console.log(l.join(' | '))
console.log(await problems()); await close()
