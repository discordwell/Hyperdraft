// A move on its way when the server goes: does the page itself come back, and can the next card be played by hand?
import { open } from '~/tools/browse.mjs'
import { serve, stop, mine, choose, act } from './prove.mjs'
const [, , A, B, port, folder, seeds = '24,25,26'] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const post = (path, body) => fetch(`${base}/api${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json())
const get = (id, since = -1) => fetch(`${base}/api/table/${id}?since=${since}`).then((r) => r.json(), () => null)
let server = await serve(A); const b = await open({ size: 'desk', delay: 20, dir: `${folder}/shots` }), { page } = b
await page.goto(base); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['hearthstone'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
const t0 = Date.now(), T = () => ((Date.now() - t0) / 1000).toFixed(1)
let loud = false; for (const [ev, how] of [['request', (r) => '-> ' + r.method()], ['requestfailed', (r) => 'XX ' + r.failure()?.errorText], ['requestfinished', () => '<-']]) page.on(ev, async (r) => { if (loud && /api\/table/.test(r.url())) { let more = ''; if (ev === 'requestfinished') more = await r.response().then((x) => x.json()).then((j) => `last ${j.last} turn ${j.turn} steps ${j.steps?.length} late ${j.late} ok ${j.ok}`, () => '?'); console.log('   ', T(), how(r), r.url().replace(base, '').replace(/[0-9a-f]{16}/, 'ID'), r.postData()?.slice(0, 80) ?? '', more) } })
const said = () => page.evaluate(() => document.querySelector('.t-strip')?.innerText.replace(/\n+/g, ' | ') + ' # watching ' + document.querySelector('.t-play')?.hasAttribute('data-watching') + ' things ' + document.querySelectorAll('.t-board [data-thing]').length)
for (const seed of seeds.split(',')) {
  const { id } = await post('/table', { game: 'hearthstone', level: 'regular', seed: +seed }); for (let n = 0; n < 5; n++) { const p = await mine(id); await post(`/table/${id}/move`, { move: choose(p, n).id, at: p.last }) } await mine(id)
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 60000 }); await wait(2500)
  const p = await mine(id); loud = true; await stop(server); console.log(T(), 'stopped'); await page.locator('.t-controls .t-end').first().click({ timeout: 1500 }).catch((e) => console.log('no click', String(e).slice(0, 80)))
  await wait(1500); console.log(seed, 'away:', await said()); server = await serve(A); console.log(T(), 'up')
  for (const ms of [1000, 3000, 4000, 6000]) { await wait(ms); const q = await get(id, 999999); console.log(seed, `+${ms}`, 'server', q.last, q.turn, '(was', p.last + ') page', await said()) }
  loud = false; await b.shot(`way-${seed}`); const q = await mine(id); console.log(seed, JSON.stringify(choose(q, 0)).slice(0, 160)); console.log(seed, await act(page, id, 0)); await b.shot(`way-${seed}-then`)
}
await b.close(); await stop(server); process.exit(0)
