// Two fingers on a phone: one pulls a card up out of the hand and holds it there, the other touches the table for a moment.
import { start, wait, GAMES, freeHand } from './lib.mjs'
const [, , ...only] = process.argv
const b = await start('phone'), { page } = b
const cdp = await b.context.newCDPSession(page), T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([id, x, y]) => ({ id, x, y })) })
for (const g of only.length ? only : GAMES) try {
  const id = await b.make(g, 11, 2, 'hand'); if (!id) { console.log(g, 'no match'); continue }
  await b.go(id); const p = await b.now(); let m = null, s = null
  for (const c of freeHand(p)) { s = await b.spot(c.source); if (s) { m = c; break } }
  if (!m) { console.log(g, 'no hand card'); continue }
  const f = await b.free(); await page.evaluate(() => { window.ev = []; for (const t of ['pointerdown','pointerup','pointercancel']) window.addEventListener(t, (e) => window.ev.push(t.slice(7) + e.pointerId + '@' + Math.round(e.clientX) + ',' + Math.round(e.clientY)), true) }); if (!f) { console.log(g, 'no free place'); continue }
  // a thumb rests on the table; a finger lifts a card 30 px (it is held, and still over the hand); the thumb is taken away, first of the two
  await T('touchStart', [[1, f.x, f.y]]); await wait(60); await T('touchStart', [[1, f.x, f.y], [2, s.x, s.y]]); for (const d of [6, 14, 22, 30]) { await T('touchMove', [[1, f.x, f.y], [2, s.x, s.y - d]]); await wait(20) }
  await wait(150); const h1 = await b.held(), n0 = b.posts.length, h2 = h1; await T('touchEnd', []); await wait(500); const n = b.posts.length - n0, h3 = await b.held()
  console.log(g, JSON.stringify({ card: m.label, lifted: h1.held, second_down: h2.held, posts_after_second_finger: n, h3: h3.held, end: b.posts.length, events: await page.evaluate(() => window.ev) }))
} catch (e) { console.log(g, 'ERR', String(e).slice(0, 200)); await T('touchCancel', []).catch(() => {}) }
console.log('errors', b.errors); await b.close()
