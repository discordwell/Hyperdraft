// drag.mjs <port> <size> <id> <card name> : holds a drone over the floor, over a robot, over their half; then sends a robot; then holds End turn
import { open } from '~/tools/browse.mjs'
const [, , port, size, id, name] = process.argv
const { page, shot, problems, close } = await open({ size, delay: 0 })
await page.goto(`http://127.0.0.1:${port}/draft`)
await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['clankers'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForSelector('.t-play .clk', { timeout: 20000 }); await page.waitForTimeout(1500)
const phone = size === 'phone', cdp = phone ? await page.context().newCDPSession(page) : null
const now = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=0`)).json(); return { last: p.last, label: p.steps.at(-1).label, moves: p.moves.filter((m) => !m.why_not), board: p.steps.at(-1).board } }, id)
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
const down = async (x, y) => phone ? touch('touchStart', x, y) : (await page.mouse.move(x, y), page.mouse.down())
const move = async (x0, y0, x, y) => { for (let i = 1; i <= 14; i++) { const a = x0 + (x - x0) * i / 14, b = y0 + (y - y0) * i / 14; phone ? await touch('touchMove', a, b) : await page.mouse.move(a, b); await page.waitForTimeout(16) } }
const up = async () => phone ? touch('touchEnd') : page.mouse.up()
const box = (sel) => page.evaluate((s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top } : null }, sel)
const free = (side) => page.evaluate((side) => { const h = document.querySelector(`.clk-half[data-side=${side}]`).getBoundingClientRect(); const all = [...document.querySelectorAll('.clk [data-thing]:not(.t-hand-card)')].map((e) => e.getBoundingClientRect())
  let best = null; for (let i = 1; i < 14; i++) for (let j = 3; j < 14; j++) { const x = h.left + h.width * i / 14, y = h.top + h.height * j / 14; if (document.elementFromPoint(x, y)?.closest('[data-thing], button')) continue; const d = Math.min(...all.map((r) => Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)))); if (!best || d > best.d) best = { x, y, d } } return best }, side)
let s = await now(); const card = s.board.you.hand.find((i) => s.board.cards[i].name === name)
console.log('moves of it', s.moves.filter((m) => m.source === card).map((m) => `${m.label} @${m.placement ?? m.targets}`))
let from = await box(`[data-thing="${card}"]`), to = await free('you'); from.y = from.t + Math.min(from.h * .3, 60)
await down(from.x, from.y); await move(from.x, from.y, to.x, to.y); await page.waitForTimeout(500); await shot(`drag-${size}-1floor`)
await up(); await page.waitForTimeout(1600); let t = await now(); console.log('let go on the floor:', t.last - s.last, t.label, 'question boxes', await page.locator('.t-choice').count()); await shot(`drag-${size}-2built`)
s = t; const send = s.moves.filter((m) => m.kind === 'send'); console.log('send', send.slice(0, 3).map((m) => `${m.label} @${m.placement}`))
if (send.length) { const r = send[0].source; from = await box(`[data-thing="${r}"]`); const home = await free('you'); to = await free('foe')
  await down(from.x, from.y); await move(from.x, from.y, home.x, home.y); await page.waitForTimeout(300); await up(); await page.waitForTimeout(500); t = await now(); console.log('let go on your own half:', t.last - s.last)
  from = await box(`[data-thing="${r}"]`); await down(from.x, from.y); await move(from.x, from.y, to.x, to.y); await page.waitForTimeout(600); await shot(`drag-${size}-3over`)
  await up(); await page.waitForTimeout(1300); t = await now(); console.log('let go over the line:', t.last - s.last, t.label, 'question boxes', await page.locator('.t-choice').count(), 'strike back', t.board.you.workshop, t.board.you.workshop_if_they_all_strike_back); await shot(`drag-${size}-4sent`)
}
s = t; { const r = send[0]?.source; from = await box(`[data-thing="${r}"]`); const home = await free('you')
  await down(from.x, from.y); await move(from.x, from.y, home.x, home.y); await page.waitForTimeout(400); await shot(`drag-${size}-5back`); await up(); await page.waitForTimeout(1200); t = await now(); console.log('sent one let go on your half:', t.last - s.last, t.label)
  const press = async (x, y) => { phone ? await page.touchscreen.tap(x, y) : await page.mouse.click(x, y); await page.waitForTimeout(500) }
  s = t; from = await box(`[data-thing="${r}"]`); let over = await free('foe'); await press(from.x, from.y); await press(over.x, over.y); if (phone && (await now()).last === s.last) await press(over.x, over.y); await page.waitForTimeout(900); t = await now(); console.log('sent by clicks:', t.last - s.last, t.label)
  s = t; from = await box(`[data-thing="${r}"]`); const h2 = await free('you'); await press(from.x, from.y); await press(h2.x, h2.y); if (phone && (await now()).last === s.last) await press(h2.x, h2.y); await page.waitForTimeout(900); t = await now(); console.log('back by clicks:', t.last - s.last, t.label) }
console.log(await problems()); await close()
