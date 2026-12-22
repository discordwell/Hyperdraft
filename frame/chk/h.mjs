import { start, wait } from './lib.mjs'
const b = await start('desk'), { page } = b; let line = 0
await page.route('**/api/table/*/move', async (r) => { await wait(line); await r.fallback() })
page.on('response', async (r) => { if (r.url().endsWith('/move')) { const j = await r.json(); console.log('  answer', r.request().postData(), j.late, j.refused, j.last, j.steps.map((s) => s.label + ' beats ' + s.beats.length)) } })
for (const l of [0, 150, 600]) { line = l; const id = await b.make('hearthstone', 11, 0, 'any'); await b.go(id); const p = await b.now(), t = p.moves.filter((m) => !m.why_not && /toss|mark/.test(m.kind))
  console.log(l, t.map((m) => [m.id, m.kind, m.source, m.targets, m.label].join(' ')).join(' | '))
  const at = []; for (const m of t.slice(0, 4)) at.push(await b.spot(m.source ?? m.targets[0]))
  for (const [i, s] of at.entries()) if (s) { await page.mouse.click(s.x, s.y); console.log('click', t[i].id, b.posts.length, await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('[data-thing]')?.dataset.thing, [s.x, s.y])); await wait(300) }
  await wait(3000); console.log('sent', b.posts) }
await b.close()
