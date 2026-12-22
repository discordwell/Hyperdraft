import { start, wait } from './lib.mjs'
const b = await start('desk'), { page } = b
const ms = []; page.on('requestfinished', (r) => { if (r.url().endsWith('/move')) ms.push(Math.round(r.timing().responseEnd)) }); let line = 0; await page.route('**/api/table/*/move', async (r) => { await wait(line); await r.fallback() })
for (const [g, seed] of [['hearthstone', 11], ['minecraft', 11], ['mtg', 11]]) for (const [l, gap] of [[0, 300], [150, 300], [350, 300]]) {
  line = l; const id = await b.make(g, seed, 0, 'any'); await b.go(id); const p = await b.now(), t = p.moves.filter((m) => !m.why_not && /toss|mark/.test(m.kind)).slice(0, 4); if (!t.length) { console.log(g, 'no toss', [...new Set(p.moves.map((m) => m.kind))].join()); break }
  const at = []; for (const m of t) at.push(await b.spot(m.source ?? m.targets[0])); ms.length = 0
  for (const s of at) if (s) { await page.mouse.click(s.x, s.y); await wait(gap) } await wait(1800)
  console.log(g, `line +${l} ms, a click every ${gap} ms: clicked ${at.filter(Boolean).length}, taken ${b.posts.length}, server answered in ${ms} ms`, JSON.stringify((await b.held()).note))
}
// two windows on one match: the second is a move behind and clicks
const g = 'mtg', id = await b.make(g, 11, 4, 'hand'); await b.go(id); line = 0
const p2 = await b.context.newPage(); await p2.goto(`http://127.0.0.1:8181/play/${id}`); await p2.waitForSelector('.t-play'); await wait(2500); const posts2 = []; p2.on('response', async (r) => { if (r.url().endsWith('/move')) { const j = await r.json(); posts2.push({ late: j.late, refused: j.refused, last: j.last }) } })
await page.bringToFront(); await page.locator('.t-end').first().click(); await wait(6000); const now = await b.now(); console.log('window 1 ended the turn; step', now.last, 'turn', now.turn)
await p2.bringToFront(); console.log('window 2 shows', await p2.evaluate(() => document.querySelector('.t-strip-turn')?.textContent + ' / ' + document.querySelector('.t-strip-said')?.textContent)); await p2.locator('.t-end').first().click(); await wait(2500); console.log('window 2 End turn ->', JSON.stringify(posts2), await p2.evaluate(() => (document.querySelector('.t-note')?.textContent ?? 'no note') + ' / ' + document.querySelector('.t-strip-said')?.textContent), 'server last', (await b.now()).last)
console.log('errors', b.errors); await b.close()
