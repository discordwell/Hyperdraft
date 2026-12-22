import { open } from '~/tools/browse.mjs'
const [, , port, tries = '6'] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, close } = await open({ size: 'desk', delay: 150 })
await page.goto(`${base}/draft/hearthstone`); await page.waitForSelector('.t-start', { timeout: 60000 })
await page.route('**/move', async (r) => { await wait(+(process.argv[4] ?? 0)); r.continue() })
let held = 0, lost = 0
for (let i = 0; i < +tries; i++) {
  const id = await page.evaluate(async (seed) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['hearthstone']))
    const post = async (p, b) => (await fetch(p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
    const m = await post('/api/table', { game: 'hearthstone', level: 'regular', seed, deck: 'Paladin', foe_deck: 'Warrior' })
    for (let i = 0; i < 40; i++) { const p = await (await fetch(`/api/table/${m.id}?since=999999`)).json(); if (p.turn !== 'you') { await new Promise((r) => setTimeout(r, 100)); continue } const d = p.moves.find((x) => x.kind === 'done'); if (!d) break; await post(`/api/table/${m.id}/move`, { move: d.id, at: p.last }) }
    return m.id }, 100 + i)
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-hand-card', { timeout: 60000 }); await wait(3500)
  const at = (sel, n = 0) => page.evaluate(([s, n]) => { const r = document.querySelectorAll(s)[n].getBoundingClientRect(); return { x: r.left + r.width * .3, y: r.top + r.height * .45 } }, [sel, n])
  const go = async (a, b) => { await page.mouse.move(a.x, a.y); await page.mouse.down(); for (let j = 1; j <= 8; j++) { await page.mouse.move(a.x + (b.x - a.x) * j / 8, a.y + (b.y - a.y) * j / 8); await wait(12) } }
  const kiln = await at('.hs-kiln'); kiln.x += 60
  await go(await at('.t-hand-card', 0), kiln); await wait(250); await page.mouse.up(); await wait(30)
  const pulled = await page.evaluate(() => document.querySelectorAll('.t-hand-card')[2].dataset.thing); await go(await at('.t-hand-card', 2), { x: 700, y: 500 }); await wait(1500)
  const can = await page.evaluate(async ([i, c]) => (await (await fetch(`/api/table/${i}?since=999999`)).json()).moves.some((m) => m.source === c && !m.why_not), [id, pulled]); const got = await page.evaluate(() => !!document.querySelector('.t-held-card')); can && (got ? held++ : lost++)
  await page.mouse.move(705, 505); await wait(300); const after = await page.evaluate(() => !!document.querySelector('.t-held-card'))
  console.log(i, can ? 'playable' : 'not playable', got ? 'held' : 'LOST', 'after another move:', after, await page.evaluate(() => document.querySelectorAll('.hs-stone').length)); await page.mouse.up()
}
console.log({ held, lost }); await close()
