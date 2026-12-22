import { start, wait, freeHand } from './lib.mjs'
const b = await start('phone'), { page } = b
const cdp = await b.context.newCDPSession(page), T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([id, x, y]) => ({ id, x, y })) })
for (const g of process.argv.slice(2)) for (const two of [false, true]) try {
  const id = await b.make(g, 11, 2, 'hand'); if (!id) { console.log(g, 'no match'); continue }
  await b.go(id); const p = await b.now(); let m = null, s = null
  for (const c of freeHand(p)) { s = await b.spot(c.source); if (s) { m = c; break } }
  const f = await b.free(), t = two ? [[1, f.x, f.y]] : []
  if (two) { await T('touchStart', t); await wait(60) }
  await T('touchStart', [...t, [2, s.x, s.y]]); const seen = []
  for (const d of [6, 14, 22, 30, 60, 100]) { await T('touchMove', [...t, [2, s.x, s.y - d]]); await wait(60); seen.push((await b.held()).held) }
  await T('touchEnd', []); await wait(300); console.log(g, two, m.label, JSON.stringify(seen), 'sent', b.posts.length, (await b.held()).held)
} catch (e) { console.log(g, 'ERR', String(e).slice(0, 200)); await T('touchCancel', []).catch(() => {}) }
await b.close()
