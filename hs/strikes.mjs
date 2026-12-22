// strikes.mjs <port> <size> <deck> <foe> <seed> [kinds] : plays by hand; for each attack or play that hurts, a strip of pictures
import { open } from '~/tools/browse.mjs'
const [, , port, size, deck, foe, seed = '5', want = '4', only = ''] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, shot, problems, close } = await open({ size, delay: 0 })
await page.goto(`${base}/draft/hearthstone`); await page.waitForSelector('.t-start')
const id = await page.evaluate(async ([deck, foe, seed]) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['hearthstone'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'hearthstone', level: 'regular', seed, deck, foe_deck: foe }) })).json()).id }, [deck, foe, Number(seed)])
const now = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=999999`)).json(); return { last: p.last, turn: p.turn, over: p.over, moves: p.moves.filter((m) => !m.why_not) } }, id)
const act = (m, at) => page.evaluate(async ([i, move, at]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at }) }) }, [id, m, at])
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(1500)
const mid = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, sel)
let shots = 0
for (let n = 0; n < 160 && shots < Number(want); n++) {
  const s = await now(); if (s.over) break; if (s.turn !== 'you') { await wait(120); continue }
  const by = (k, f = () => true) => s.moves.find((m) => m.kind === k && f(m))
  const m = by('done') ?? by('pick') ?? by('attack') ?? by('play', (x) => x.targets.length > 0) ?? by('burn') ?? by('play') ?? by('power') ?? by('end')
  const hurts = m.kind === 'attack' || !only && ((m.kind === 'play' || m.kind === 'power' || m.kind === 'burn') && m.targets.length)
  if (!hurts) { await act(m.id, s.last); continue }
  // the page is behind: show it now
  await page.reload(); await page.waitForSelector('.t-play'); await wait(1900)
  const from = await mid(`.t-board [data-thing="${m.source}"]`), to = await mid(`.t-board [data-thing="${m.targets[0]}"]`)
  if (!from || !to) { await act(m.id, s.last); continue }
  // photographed in slow motion: the page's clock and its animations run at a tenth
  await page.evaluate(() => { if (window.__slow) return; window.__slow = true; const real = performance.now.bind(performance), t0 = real(); performance.now = () => t0 + (real() - t0) / 45; const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => raf(() => f(performance.now())); const an = Element.prototype.animate; Element.prototype.animate = function (...a) { const x = an.apply(this, a); x.updatePlaybackRate(1 / 45); return x } })
  await page.mouse.move(from.x, from.y); await page.mouse.down(); for (let i = 1; i <= 6; i++) { await page.mouse.move(from.x + (to.x - from.x) * i / 6, from.y + (to.y - from.y) * i / 6); await wait(20) }
  await wait(400); await page.mouse.up()
  const name = `st-${deck}-${++shots}`; console.log(name, m.label)
  await wait(300); for (let i = 0; i < 9; i++) { await shot(`${name}-${i}`); await wait(900) }
  await wait(300)
}
console.log(await problems()); await close()
