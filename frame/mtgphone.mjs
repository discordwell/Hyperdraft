import { open } from '~/tools/browse.mjs'
const { page, shot, close } = await open({ size: 'phone', delay: 60 })
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), base = 'http://127.0.0.1:8101'
await page.goto(base + '/draft/mtg'); await wait(800)
const id = await page.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['mtg'])); localStorage.setItem('hyperdraft:table:pace', '"fast"')
  return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'mtg', level: 'regular', seed: 5 }) })).json()).id })
const state = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=999999`)).json(); return { last: p.last, turn: p.turn, ask: p.ask, moves: p.moves.filter((m) => !m.why_not).map((m) => [m.id, m.kind, m.source, m.placement, m.targets, m.label]) } }, id)
const go = async (kind) => { for (let i = 0; i < 40; i++) { const s = await state(); const m = s.moves.find((x) => x[1] === kind); if (m) { await page.evaluate(async ([i, move, last]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at: last }) }) }, [id, m[0], s.last]); return m } await wait(300) } }
await go('keep'); await go('land'); await wait(500)
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(1500)
const s = await state(); const m = s.moves.find((x) => x[1] === 'cast'); console.log(JSON.stringify(m))
const r = await page.evaluate((i) => { const r = document.querySelector(`[data-thing="${i}"]`).getBoundingClientRect(); return { x: r.left + 20, y: r.top + 60 } }, m[2]); console.log(r)
await page.touchscreen.tap(r.x, r.y); await wait(500)
const info = () => page.evaluate(() => ({ hand: JSON.stringify(document.querySelector('.t-hand').getBoundingClientRect()), aria: [...document.querySelectorAll('[data-held],[data-can=held]')].map((e) => e.outerHTML.slice(0, 200)), ways: document.querySelector('.t-choice')?.textContent }))
console.log(await info())
for (const [x, y] of [[117, 535], [20, 500], [195, 300], [195, 420]]) { const at = await page.evaluate(([a, b]) => { const e = document.elementFromPoint(a, b); return e.className + ' ' + (e.closest('[data-thing]')?.getAttribute('aria-label') ?? '') + ' hand ' + !!e.closest('[data-hand]') }, [x, y]); console.log(x, y, at) }
await page.touchscreen.tap(195, 420); await wait(1200); console.log((await state()).last, s.last)
await close()
