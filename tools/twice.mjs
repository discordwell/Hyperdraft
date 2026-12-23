// Taps a card in the hand and taps it again where it is drawn a moment later, over and over: that must never play it.
//   SLOW=6 node ~/tools/twice.mjs <game> [desk|phone] [port] [seconds=60] [seed] [deck] [foe]
import { open } from './browse.mjs'
const [, , game, size = 'phone', port = '8872', secs = '60', seed = '60', deck, foe] = process.argv
const base = `http://127.0.0.1:${port}`, { page, close } = await open({ size, delay: 40, dir: '/tmp/twice' }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const t0 = Date.now(), left = () => t0 + secs * 1000 - Date.now(), tap = (p) => size === 'phone' ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y)
await page.goto(`${base}/draft/${game}`)
let tried = 0, played = 0, id
const state = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=999999`)).json(); return { last: p.last, turn: p.turn, over: !!p.over, moves: p.moves.filter((m) => !m.why_not) } }, id)
const act = (move, at) => page.evaluate(async ([i, move, at]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at }) }) }, [id, move, at])
const middle = (t) => page.evaluate((t) => { const e = [...document.querySelectorAll('.t-hand-card [data-thing], .t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === t); if (!e || !e.closest('[data-hand]')) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, t: r.top, h: r.height } }, t)
const start = async (s) => {
  id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); localStorage.setItem('hyperdraft:table:pace', '"fast"'); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game, level: 'regular', seed: Number(s), ...(deck ? { deck } : {}), ...(foe ? { foe_deck: foe } : {}) })
  for (let k = 0; k < 12; k++) { const s = await state(); if (s.turn === 'you' && s.moves.some((m) => /^(play|cast|land|summon|build)/.test(m.kind) || (m.source && m.kind !== 'mulligan'))) break; const m = s.moves.find((m) => /keep|done|end/.test(m.kind + m.id)) ?? s.moves[0]; if (!m) { await wait(300); continue } await act(m.id, s.last) }
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 30000 }); await wait(2500) }
await start(seed)
for (let s = Number(seed), n = 0; left() > 4000; n++) {
  const st = await state(), own = [...new Set(st.moves.map((m) => m.source).filter(Boolean))], ids = []; for (const i of own) if (await middle(i)) ids.push(i)
  if (!ids.length) { console.log('nothing to press', JSON.stringify(st.moves.map((m) => m.kind + ':' + m.label)).slice(0, 300)); if (n > 20) break; await start(++s); continue }
  const it = ids[n % ids.length], p = await middle(it), gap = [0, 20, 50, 90, 140, 200, 280][n % 7]
  await tap(p); await wait(gap); const q = (await middle(it)) ?? p; await tap(q); tried++; await wait(400)
  const then = await state()
  if (then.last !== st.last) { played++; console.log(`played ${it} gap ${gap}: ${JSON.stringify([p, q].map((o) => [o.x, o.y, o.t, o.h].map(Math.round)))} now ${JSON.stringify(await middle(it))}`); await start(++s) } else { await page.keyboard.press('Escape'); await wait(250) }
}
console.log(`${game} ${size} slow ${process.env.SLOW ?? 1}: ${tried} pairs of taps, ${played} played`); await close()
