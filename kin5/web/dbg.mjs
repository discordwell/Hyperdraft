import { open } from '~/tools/browse.mjs'
const base = 'http://127.0.0.1:8391'
const { page, close } = await open({ size: 'desk', delay: 60 }), wait = (n) => new Promise((r) => setTimeout(r, n))
await page.goto(`${base}/draft/kindling`, { waitUntil: 'commit' }); await wait(800)
const id = await page.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['kindling'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'kindling', level: 'regular', seed: 920020, deck: 'dawn', foe_deck: 'storm' }) })).json()).id })
await page.goto(`${base}/play/${id}`, { waitUntil: 'commit' }); await page.waitForSelector('.t-play'); await wait(4000)
const api = (m) => page.evaluate(async (id) => (await (await fetch(`/api/table/${id}?since=-1`)).json()), id)
const P = async (s) => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] }, s)
const b = (await api()).steps.at(-1).board, arch = b.you.hand.find((h) => b.cards[h].name === 'The Archive')
const [x, y] = await P(`[data-thing="${arch}"]`); await page.mouse.move(x, y); await page.mouse.down(); for (let i = 1; i <= 12; i++) { await page.mouse.move(x + (860 - x) * i / 12, y + (250 - y) * i / 12); await wait(16) } await wait(400); await page.mouse.up(); await wait(3500)
await page.evaluate(() => { const log = window.__log = []; const t0 = performance.now(); let was = ''
  const tick = () => { const s = JSON.stringify({ look: document.querySelectorAll('.kin-take').length, taken: !!document.querySelector('[data-taken]'), back: document.querySelectorAll('.kin-returns').length, hand: [...document.querySelectorAll('[data-hand] [data-thing]')].map((e) => `${e.dataset.thing}${e.dataset.ghost !== undefined ? 'g' : ''}:${getComputedStyle(e).opacity}:${Math.round(e.getBoundingClientRect().x)},${Math.round(e.getBoundingClientRect().y)}`), asks: document.querySelector('.kin').dataset.asks, beats: document.querySelector('.kin').dataset.beats, does: document.querySelector('.kin').dataset.does }); if (s !== was) { log.push(Math.round(performance.now() - t0) + ' ' + s); was = s } requestAnimationFrame(tick) }; tick() })
const [a, c] = await P('.kin-take'); await page.mouse.move(a, c); await wait(300); await page.mouse.down(); await page.mouse.up(); await wait(400); if (await page.$('.kin-take')) { await page.mouse.down(); await page.mouse.up() } await wait(2500)
console.log((await page.evaluate(() => window.__log)).slice(0, 40).join('\n')); const p = await api(); console.log(JSON.stringify(p.steps.at(-1).beats), p.steps.at(-1).kind); await close()
