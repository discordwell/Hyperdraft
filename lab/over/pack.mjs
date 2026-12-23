// node pack.mjs <port> <api port> <desk|phone> <name> <seed>: a pack, hovered; then the deck
import { open } from '~/tools/browse.mjs'
const [, , port, api, size, name, seed = '7'] = process.argv, dir = '~/lab/over/shots'
const run = await (await fetch(`http://127.0.0.1:${api}/api/draft`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ level: 'regular', seed: Number(seed) }) })).json()
const { page, shot, close, problems } = await open({ size, delay: 0, dir })
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['draft','mtg'])) } catch {} })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const go = async () => { await page.goto(`http://127.0.0.1:${port}/draft/draft/run/${run.id}`); await wait(2500); const o = page.getByRole('button', { name: 'Open it' }); if (await o.count()) await o.click(); await page.waitForSelector('[data-card]', { timeout: 30000 }).catch(() => shot('pk-stuck')); await wait(4000) }
const c = size === 'phone' ? await page.context().newCDPSession(page) : null
const see = async (sel, k, as) => { const p = await page.evaluate(([sel, k]) => { const e = [...document.querySelectorAll(sel)].filter((x) => x.getBoundingClientRect().width)[k]; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: Math.min(innerHeight - 20, r.top + Math.min(r.height / 2, 14)), n: e.dataset.card } }, [sel, k]); if (!p) return console.log('none', sel, k)
  if (c) { await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y }] }); await wait(800); await shot(`${name}-${as}`); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.keyboard.press('Escape') }
  else { await page.mouse.move(700, 40); await wait(100); await page.mouse.move(p.x, p.y, { steps: 3 }); await wait(500); await shot(`${name}-${as}`) }
  console.log(as, p.n, JSON.stringify(await page.evaluate(() => { const e = document.querySelector('.t-read'); if (!e) return null; const r = e.getBoundingClientRect(), hit = [...document.querySelectorAll('[data-card]')].filter((x) => { const q = x.getBoundingClientRect(); return !x.matches(':hover') && Math.min(q.right, r.right) - Math.max(q.left, r.left) > 1 && Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) > 1 }).length; return { side: e.dataset.side, over: hit, at: [r.left, r.top, r.width, r.height].map(Math.round), room: [innerWidth, innerHeight] } }))) }
await go()
const words = await page.evaluate(() => [...document.querySelectorAll('.dr-pack-card')].map((e, i) => i))
if (process.env.ALL) for (const i of words) await see('.dr-pack-card', i, `p${i}`)
else for (const i of [0, 3, 8]) await see('.dr-pack-card', i, `p${i}`)
if (process.env.DECK) { // to the deck
  let page_ = await (await fetch(`http://127.0.0.1:${api}/api/draft/${run.id}`)).json()
  while (page_.phase === 'pick') { const n = page_.pack.slice(0, page_.take); const r = await fetch(`http://127.0.0.1:${api}/api/draft/${run.id}/pick`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ cards: n, made: page_.picks.made }) }); if (!r.ok) { console.log(r.status, await r.text()); break } page_ = await r.json(); if (process.env.MID && page_.picks.made >= Number(process.env.MID)) { await go(); await shot(`${name}-mid`); await see('.dr-went-card', 0, 'gone'); await see('.dr-slice', 1, 'slice'); await see('.dr-pack-card', 1, 'mid1'); delete process.env.MID } }
  await go(); await shot(`${name}-deck`); await see('.dr-card, .dr-slice', 2, 'd2'); await see('.dr-card, .dr-slice', 20, 'd20')
}
for (const p of await problems()) console.log('!', p)
await close()
