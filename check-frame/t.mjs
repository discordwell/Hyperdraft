import { start, wait } from './lib.mjs'
const b = await start('desk'), { page } = b
for (const [g, gap] of [['hearthstone', 200], ['hearthstone', 900]]) for (const seed of [11, 12]) {
  const id = await b.make(g, seed, 0, 'any'); await b.go(id); const p = await b.now(), t = p.moves.filter((m) => !m.why_not && /toss|mark/.test(m.kind))
  console.log(g, seed, gap, t.map((m) => m.id + ' ' + m.label + (m.source ?? '-')).join('; '))
  for (const m of t.slice(0, 4)) { const s = await b.spot(m.source ?? m.targets[0]); const under = s && await page.evaluate((s) => document.elementsFromPoint(s.x, s.y).slice(0, 3).map((e) => e.tagName + '.' + e.className).join(' < '), s); if (s) await page.mouse.click(s.x, s.y); await wait(gap); console.log('  ', m.id, JSON.stringify(s), under, 'sent', b.posts.join(','), await b.held().then((h) => h.note)) }
  await b.shot(`t-${g}-${seed}-${gap}`)
}
await b.close()
