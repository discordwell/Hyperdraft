// Is the attack after the bot's turn made by hand when no server went down?
import { open } from '~/tools/browse.mjs'
import { serve, stop, mine, choose, act } from './prove.mjs'
const [, , A, B, port, folder] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const post = (path, body) => fetch(`${base}/api${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json())
const get = (id, since = 999999) => fetch(`${base}/api/table/${id}?since=${since}`).then((r) => r.json(), () => null)
const server = await serve(A), b = await open({ size: 'desk', delay: 20, dir: `${folder}/shots` }), { page } = b
await page.goto(base); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['hearthstone'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
const { id } = await post('/table', { game: 'hearthstone', level: 'regular', seed: 22 }); for (let n = 0; n < 5; n++) { const p = await mine(id); await post(`/table/${id}/move`, { move: choose(p, n).id, at: p.last }) } await mine(id)
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 60000 }); await wait(1500)
for (let i = 0; i < 8; i++) { const p = await mine(id), end = p.moves.find((m) => /end|pass|done/.test(m.kind) && !m.why_not) ?? choose(p, i), ended = /end|pass|done/.test(end.kind); await post(`/table/${id}/move`, { move: end.id, at: p.last }); if (ended) break }
const p = await mine(id), m = choose(p, 0); console.log(JSON.stringify(m)); await wait(3000); await b.shot('before-attack')
console.log(await act(page, id, 0)); await b.shot('after-attack'); await b.close(); await stop(server); process.exit(0)
