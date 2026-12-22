import { open } from '~/tools/browse.mjs'
const [, , port, lag = '0', delay = '90'] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, close } = await open({ size: 'desk', delay: +delay })
await page.goto(`${base}/draft/hearthstone`); await page.waitForSelector('.t-start', { timeout: 60000 })
await page.route('**/move', async (r) => { await wait(+lag); r.continue() })
const id = await page.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['hearthstone']))
  const post = async (p, b) => (await fetch(p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
  const m = await post('/api/table', { game: 'hearthstone', level: 'regular', seed: 101, deck: 'Paladin', foe_deck: 'Warrior' })
  for (let i = 0; i < 40; i++) { const p = await (await fetch(`/api/table/${m.id}?since=999999`)).json(); if (p.turn !== 'you') { await new Promise((r) => setTimeout(r, 100)); continue } const d = p.moves.find((x) => x.kind === 'done'); if (!d) break; await post(`/api/table/${m.id}/move`, { move: d.id, at: p.last }) }
  return m.id })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-hand-card', { timeout: 60000 }); await wait(4000)
const hand = await page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=0`)).json(), b = p.steps.at(-1).board; return b.you.hand.map((c) => [c, b.cards[c].name, b.cards[c].cost, b.cards[c].ember]) }, id)
console.log(JSON.stringify(hand))
const cheap = hand.filter((c) => c[2] <= 2).map((c) => c[0]), burn = hand.find((c) => !c[3] && !cheap.includes(c[0]))[0]
const at = (t) => page.evaluate((t) => { const e = [...document.querySelectorAll('.t-hand-card')].find((x) => x.dataset.thing === t); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width * .35, y: r.top + r.height * .45 } }, t)
const go = async (a, b) => { await page.mouse.move(a.x, a.y); await page.mouse.down(); const hit = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('[data-thing]')?.dataset.thing ?? null, [a.x, a.y]); for (let j = 1; j <= 12; j++) { await page.mouse.move(a.x + (b.x - a.x) * j / 12, a.y + (b.y - a.y) * j / 12); await wait(16) } return hit }
const k = await page.evaluate(() => { const r = document.querySelector('.hs-kiln').getBoundingClientRect(); return { x: r.left + r.width * .5, y: r.top + r.height * .5 } })
for (let i = 0; i < 14; i++) {
  await go(await at(burn), k); await wait(300); await page.mouse.up(); await wait(i * 90)
  const want = cheap[i % cheap.length], p = await at(want), hit = await go(p, { x: 700, y: 480 }); await wait(500)
  const held = await page.evaluate(() => [!!document.querySelector('.t-held-card'), document.querySelectorAll('.hs-stone').length, document.querySelector('.t-note')?.innerText ?? null])
  await wait(900); const later = await page.evaluate(() => !!document.querySelector('.t-held-card'))
  console.log('wait', i * 90, 'want', want, 'pressed on', hit, 'held', ...held, 'later', later)
  await page.keyboard.press('Escape'); await page.mouse.move(700, 60); await page.mouse.up(); await wait(400)
  const u = page.locator('.t-undo'); if (await u.getAttribute('aria-disabled')) { console.log('nothing to undo'); await wait(500); continue } await u.click(); await wait(1500 + +lag); if (!(await at(burn))) { console.log('undo failed'); break }
}
await close()
