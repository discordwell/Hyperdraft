// A dropped move request: drag a card into play while the line fails once; then click things only.
import { start, wait, GAMES, freeHand } from './lib.mjs'
const [, , size = 'desk', ...only] = process.argv
const b = await start(size), { page } = b
for (const g of only.length ? only : GAMES) try {
  const id = await b.make(g, 11, 2, 'hand'); if (!id) { console.log(g, 'no match'); continue }
  await b.go(id); const p = await b.now(), list = freeHand(p); let m = null, s = null
  for (const c of list) { s = await b.spot(c.source); if (s) { m = c; break } }
  if (!m) { console.log(g, 'no hand card'); continue }
  const f = await b.free(); let cut = 1
  await page.route('**/move', async (r) => { if (cut-- > 0) await r.abort(); else await r.fallback() })
  await page.mouse.move(s.x, s.y); await page.mouse.down(); for (let i = 1; i <= 10; i++) { await page.mouse.move(s.x + (f.x - s.x) * i / 10, s.y + (f.y - s.y) * i / 10); await wait(15) }
  await wait(300); await page.mouse.up(); await wait(400)
  const h1 = await b.held(), n1 = b.posts.length; await wait(3500); const h2 = await b.held()
  if (g === 'hearthstone' || g === 'mtg') await b.shot(`a-${g}-after-failure`)
  // now an ordinary click on another card, in the hand
  const other = p.steps.at(-1).board.you.hand.find((c) => c !== m.source); const o = other && await b.spot(other)
  if (o) await page.mouse.click(o.x, o.y); await wait(500); const n2 = b.posts.length, h3 = await b.held()
  if (h3.holding) await page.mouse.click(f.x, f.y); await wait(700)
  console.log(g, JSON.stringify({ card: m.label, kind: m.kind, place: m.placement, afterDrag: { ...h1, posts: n1 }, after4s: h2, clickOtherInHand: { posts: n2, ...h3 }, clickTable: b.posts.length }))
  await page.unroute('**/move')
} catch (e) { console.log(g, 'ERR', String(e).slice(0, 200)); await page.unroute('**/move').catch(() => {}) }
console.log('errors', b.errors); await b.close()
