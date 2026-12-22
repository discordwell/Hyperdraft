import { start, wait } from './lib.mjs'
const b = await start('desk'), { page } = b; let line = 600, t0 = 0; const T = () => Date.now() - t0
await page.route('**/api/table/*/move', async (r) => { await wait(line); await r.fallback() })
page.on('request', (r) => { if (/\/table\//.test(r.url())) console.log(T(), 'req', r.method(), r.url().replace(/.*table/, ''), r.postData()) })
page.on('response', async (r) => { if (r.url().endsWith('/move')) { const j = await r.json(); console.log(T(), 'answer', r.request().postData(), j.late, j.last) } })
for (let k = 0; k < 3; k++) { const id = await b.make('hearthstone', 11, 0, 'any'); await b.go(id); const p = await b.now(), t = p.moves.filter((m) => !m.why_not && /toss|mark/.test(m.kind))
  t0 = Date.now(); console.log('---')
  const at = []; for (const m of t.slice(0, 4)) at.push(await b.spot(m.source ?? m.targets[0]))
  for (const [i, s] of at.entries()) if (s) { await page.mouse.click(s.x, s.y); console.log(T(), 'click', t[i].id); await wait(300) }
  await wait(3500) }
await b.close()
