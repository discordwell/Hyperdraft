// The counter of presses.mjs does count: a card lifted by a click and a second click on the table is one move sent.
import { open } from '~/tools/browse.mjs'
const { page, close } = await open({ size: 'desk', delay: 0 }), base = 'http://127.0.0.1:8101', wait = (ms) => new Promise((r) => setTimeout(r, ms)); let posts = 0
page.on('request', (r) => { if (r.method() === 'POST' && r.url().endsWith('/move')) posts++ })
await page.goto(base + '/draft'); const [id, card] = await page.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', '["mtg"]')
  const post = async (p, b) => (await fetch('/api/table' + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
  let p = await post('', { game: 'mtg', level: 'regular', seed: 5 }); for (let i = 0; i < 40 && !(p.turn === 'you' && p.moves.some((m) => m.kind === 'land')); i++) p = p.turn === 'you' ? await post(`/${p.id}/move`, { move: p.moves.find((m) => /keep/.test(m.kind)).id, at: p.last }) : await (await fetch(`/api/table/${p.id}?since=${p.last}&wait=20`)).json()
  return [p.id, p.moves.find((m) => m.kind === 'land').source] })
posts = 0; await page.goto(`${base}/play/${id}`); await page.waitForSelector(`[data-thing="${card}"]`); await wait(3500)
const r = await page.evaluate((c) => { const e = document.querySelector(`[data-thing="${c}"]`).getBoundingClientRect(); return { x: e.left + 14, y: e.top + e.height / 2 } }, card)
await page.mouse.click(r.x, r.y); await wait(500); console.log('after the first click', posts); await page.mouse.click(864, 420); await wait(800); console.log('after a click on the table', posts); await close()
