import { start, wait, GAMES, freeHand } from './lib.mjs'
const [, , ...only] = process.argv
const b = await start('desk'), { page } = b
const drag = async (s, f, up = true) => { await page.mouse.move(s.x, s.y); await page.mouse.down(); for (let i = 1; i <= 10; i++) { await page.mouse.move(s.x + (f.x - s.x) * i / 10, s.y + (f.y - s.y) * i / 10); await wait(15) } await wait(250); if (up) await page.mouse.up() }
const pickCard = async (p) => { for (const c of freeHand(p)) { const s = await b.spot(c.source); if (s) return [c, s] } return [] }
for (const g of only.length ? only : ['hearthstone', 'mtg', 'cats', 'pokemon', 'yugioh', 'kindling', 'scp', 'clankers']) try {
  // 1: line drops the request once; it answers again; then ONE click on something else of the board
  for (const what of ['hand', 'board', 'foe']) {
    const id = await b.make(g, 11, 4, 'hand'); if (!id) continue; await b.go(id); const p = await b.now(), [m, s] = await pickCard(p); if (!m) { console.log(g, 'no card'); break }
    const f = await b.free(), hand = new Set(p.steps.at(-1).board.you.hand)
    let cut = 1; await page.route('**/move', async (r) => { if (cut-- > 0) await r.abort(); else await r.fallback() })
    await drag(s, f); await wait(3600); await page.unroute('**/move'); const h = await b.held(), before = b.posts.length
    const ids = await page.evaluate(() => [...new Set([...document.querySelectorAll('.t-play [data-thing]:not([data-ghost])')].map((e) => e.dataset.thing))])
    const inHand = await page.evaluate(() => [...document.querySelectorAll('.t-play [data-hand] [data-thing]')].map((e) => e.dataset.thing))
    const pool = ids.filter((i) => i !== m.source && (what === 'hand' ? hand.has(i) || inHand.includes(i) : !hand.has(i) && !inHand.includes(i)))
    let o = null, oid = null; for (const i of what === 'foe' ? pool.reverse() : pool) { const q = await b.spot(i); if (q) { o = q; oid = i; break } }
    if (!o) continue
    if (what === 'board') await b.shot(`f-${g}-stuck`)
    await page.mouse.click(o.x, o.y); await wait(600)
    console.log(g, 'after a lost request', JSON.stringify({ card: m.label, held: h.held, strip: h.said, note: h.note, clicked: what + ' ' + await page.evaluate((i) => document.querySelector(`[data-thing="${CSS.escape(i)}"]`)?.getAttribute('aria-label') ?? i, oid), sentByThatClick: b.posts.slice(before) }))
  }
  { // 2: the server made the move, its answer never came
    const id = await b.make(g, 11, 4, 'hand'); await b.go(id); const p = await b.now(), [m, s] = await pickCard(p), f = await b.free(); let cut = 1
    await page.route('**/move', async (r) => { if (cut-- > 0) { await r.fetch(); await r.abort() } else await r.fallback() }); await drag(s, f); await wait(4000); await page.unroute('**/move')
    const q = await b.now(); console.log(g, 'answer lost', JSON.stringify({ server: q.steps.length - p.steps.length, page: await b.held(), posts: b.posts.length }))
  }
  { // 3: Enter held down on a focused hand card
    const id = await b.make(g, 11, 4, 'hand'); await b.go(id); const p = await b.now(), [m] = await pickCard(p)
    await page.keyboard.press('Tab'); await page.evaluate((i) => document.querySelector(`.t-play [data-thing="${CSS.escape(i)}"]`)?.focus(), m.source)
    await page.keyboard.down('Enter'); await wait(500); const one = b.posts.length; for (let i = 0; i < 4; i++) { await page.keyboard.down('Enter'); await wait(33) } await page.keyboard.up('Enter'); await wait(400)
    console.log(g, 'Enter held', JSON.stringify({ card: m.label, afterFirst: one, afterRepeats: b.posts }))
  }
} catch (e) { console.log(g, 'ERR', String(e).slice(0, 200)); await page.unroute('**/move').catch(() => {}) }
console.log('errors', b.errors); await b.close()
