// lifts each card of a full hand by a tap on a phone and says which buttons it lies over, also after it is put back
import { open } from '~/tools/browse.mjs'
const base = 'http://127.0.0.1:8302'
const post = async (u, b) => (await fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
const id = (await post('/api/table', { game: 'finance', level: 'regular', seed: 3, deck: 'Bear Raid', foe_deck: 'Bull Run' })).id
const get = async () => (await fetch(`${base}/api/table/${id}?since=999999`)).json()
for (let i = 0; i < 40; i++) { const s = await get(); if (s.over) break; if (s.turn !== 'you') { await new Promise(q => setTimeout(q, 300)); continue } const ok = s.moves.filter(m => !m.why_not); if (ok.some(m => m.kind === 'end')) break; await post(`/api/table/${id}/move`, { move: (ok.find(m => m.kind === 'keep') ?? ok.find(m => m.kind === 'done')).id, at: s.last }) }
const { page, shot, problems, close } = await open({ size: 'phone', delay: 0, dir: '/tmp/finb/shots' })
await page.goto(base + '/draft'); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', '["finance"]'))
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-hand-card'); await page.waitForTimeout(2500)
const over = () => page.evaluate(() => [...document.querySelectorAll('.t-controls button')].flatMap(b => { const r = b.getBoundingClientRect(); const pts = [[.2,.3],[.5,.5],[.8,.3],[.5,.8]]; const bad = pts.filter(([x, y]) => { const e = document.elementFromPoint(r.left + r.width * x, r.top + r.height * y); return !b.contains(e) }); return bad.length ? [`${b.textContent} ${bad.length}/4 by ${bad.map(([x, y]) => document.elementFromPoint(r.left + r.width * x, r.top + r.height * y)?.className?.toString().slice(0, 30))}`] : [] }))
const n = await page.locator('.t-hand-card').count(); console.log('hand', n)
for (const i of [0, n - 1]) {
  const r = await page.evaluate((k) => { const b = [...document.querySelectorAll('.t-hand-card')][k].getBoundingClientRect(); return { l: b.left, w: b.width, t: b.top, h: b.height } }, i)
  await page.touchscreen.tap(i ? r.l + r.w * .7 : r.l + r.w * .3, r.t + r.h * .4); await page.waitForTimeout(700); console.log(i, 'lifted', await over()); await shot('lift' + i)
  const b = page.locator('button:has-text("Put back")').last(); if (await b.count()) await b.tap(); await page.waitForTimeout(600); console.log(i, 'put back', await over())
}
console.log(await problems()); await close()
