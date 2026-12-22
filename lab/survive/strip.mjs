// strip.mjs <from tree> <to tree> <port> <folder>: what the page says when the build under it has changed cards, at the person's own turn.
import { open } from '~/tools/browse.mjs'
import { serve, stop, mine, choose } from './prove.mjs'
const [, , A, B, port, folder] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const post = (path, body) => fetch(`${base}/api/table${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json())
let server = await serve(A)
for (const [game, size] of [['hearthstone', 'desk'], ['depths', 'phone']]) {
  const b = await open({ size, delay: 20, dir: `${folder}/shots` }), id = (await post('', { game, level: 'regular', seed: 11 })).id
  await b.page.goto(base); await b.page.evaluate((g) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])); localStorage.setItem('hyperdraft:table:pace', '"fast"') }, game)
  for (let n = 0; n < 5; n++) { const p = await mine(id); await post(`/${id}/move`, { move: choose(p, n).id, at: p.last }) }
  await mine(id); await b.page.goto(`${base}/play/${id}`); await b.page.waitForSelector('.t-play', { timeout: 60000 }); await wait(4000); await b.shot(`${game}-before`)
  await stop(server); server = await serve(B)
  await b.page.locator('.t-controls .t-end').first().click({ timeout: 3000 }).catch((e) => console.log(String(e).slice(0, 100)))
  for (const ms of [500, 1500]) { await wait(ms); console.log(game, await b.page.evaluate(() => [...document.querySelectorAll('.t-strip, .t-said, [role=status]')].map((e) => e.innerText).join(' | '))); await b.shot(`${game}-after-${ms}`) }
  await b.close(); await stop(server); server = await serve(A)
}
await stop(server); process.exit(0)
