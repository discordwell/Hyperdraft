// A slow line (each answer 700 ms late): two cards played one after the other as fast as a person who knows what they want; three tosses at a mulligan.
import { start, wait, GAMES, freeHand } from './lib.mjs'
const [, , ...only] = process.argv
const b = await start('desk'), { page } = b
const drag = async (s, f) => { await page.mouse.move(s.x, s.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(s.x + (f.x - s.x) * i / 8, s.y + (f.y - s.y) * i / 8); await wait(15) } await wait(60); await page.mouse.up() }
await page.route('**/api/table/**', async (r) => { if (r.request().method() === 'POST' && b.slow) { await wait(Number(process.env.LINE ?? 700)) } await r.fallback() })
await page.evaluate(() => localStorage.setItem('hyperdraft:table:pace', '"normal"'))
for (const g of only.length ? only : GAMES) try {
  b.slow = false
  { // tosses
    const id = await b.make(g, 11, 0, 'any'); await b.go(id); const p = await b.now(), t = p.moves.filter((m) => !m.why_not && /toss|mark/.test(m.kind)).slice(0, 3)
    if (t.length >= 2) { b.slow = true; const said = []; for (const m of t) { const s = await b.spot(m.source ?? m.targets[0]); if (!s) continue; await page.mouse.click(s.x, s.y); await wait(Number(process.env.CLICK ?? 250)); said.push((await b.held()).note) } await wait(2500); console.log(g, 'toss: clicked', t.length, 'sent', b.posts.length, b.posts, said, 'marked now', (await b.now()).steps.length - p.steps.length); b.slow = false }
  }
  const id = await b.make(g, 11, 2, 'hand'); if (!id) continue; await b.go(id); const p = await b.now(), list = freeHand(p), seen = new Set(), two = []
  for (const c of list) { if (seen.has(c.source)) continue; const s = await b.spot(c.source); if (s) { seen.add(c.source); two.push([c, s]) } }
  if (two.length < 2) { console.log(g, 'one card only'); continue }
  const f = await b.free(); b.slow = true; await drag(two[0][1], f); await wait(Number(process.env.GAP ?? 150)); await drag(two[1][1], f); await wait(120); const h = await b.held(); await wait(3000); b.slow = false
  console.log(g, JSON.stringify({ first: two[0][0].label, second: two[1][0].label, sent: b.posts, saidAfterSecond: h, later: await b.held() }))
} catch (e) { console.log(g, 'ERR', String(e).slice(0, 200)) }
console.log('errors', b.errors); await b.close()
