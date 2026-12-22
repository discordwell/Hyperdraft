import { open } from '~/tools/browse.mjs'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, shot, problems, close } = await open({ size: 'desk', delay: 60 })
page.setDefaultTimeout(120000)
await page.goto('http://127.0.0.1:8291/draft/kindling', { waitUntil: 'commit' }); await page.waitForSelector('.t-table')
const id = await page.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['kindling'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'kindling', level: 'hard', seed: 77, deck: 'dawn', foe_deck: 'fen' }) })).json()).id })
const get = () => page.evaluate(async (id) => (await fetch(`/api/table/${id}?since=0`)).json(), id)
await page.goto(`http://127.0.0.1:8291/play/${id}`); await page.waitForSelector('.t-play')
const settle = async () => { for (let i = 0; i < 600; i++) { if (await page.evaluate(() => !document.querySelector('.t-play').hasAttribute('data-watching')) && (await get()).turn === 'you') { await wait(250); if (await page.evaluate(() => !document.querySelector('.t-play').hasAttribute('data-watching'))) return } await wait(100) } }
const spot = (i) => page.evaluate((t) => { for (const e of document.querySelectorAll('.t-board [data-thing]')) if (e.dataset.thing === t) { const r = e.getBoundingClientRect(); for (const [a, b] of [[.5, .5], [.2, .4], [.12, .5], [.5, .2], [.8, .5]]) { const p = { x: r.left + r.width * a, y: r.top + r.height * b }; if (document.elementFromPoint(p.x, p.y)?.closest('[data-thing]') === e) return p } } return null }, i)
const R = { grow: 0, promote: 0, open: 0, take: 0, lay: 1, feed: 2, power: 3, play: 4, attack: 8, end_turn: 9 }
const times = []; let turn = 0, miss = []
for (let n = 0; n < 32; n++) {
  await settle(); const p = await get(); if (p.over) { console.log('over', p.over); break }
  const b = p.steps.at(-1).board, front = b.you.front
  const m = p.moves.filter((m) => !m.why_not && m.kind in R).sort((x, y) => R[x.kind] - R[y.kind] || (y.targets[0] === front) - (x.targets[0] === front))[0]
  const from = m.source && await spot(m.source), to = m.placement ? await page.evaluate((q) => { const e = document.querySelector(`[data-place="${q}"]`); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * .45 } }, m.placement) : m.targets[0] ? await spot(m.targets[0]) : { x: 860, y: 330 }
  const ends = m.kind === 'attack' || m.kind === 'end_turn'; const t = Date.now()
  if (m.kind === 'end_turn') await page.locator('.t-controls .t-end').click()
  else if (m.kind === 'take') await page.locator(`[data-move="${m.id}"]`).first().click().then(() => page.locator(`[data-move="${m.id}"]`).first().click().catch(() => {}))
  else if (from && to) { await page.mouse.move(from.x, from.y); await page.mouse.down(); for (let i = 1; i <= 10; i++) { await page.mouse.move(from.x + (to.x - from.x) * i / 10, from.y + (to.y - from.y) * i / 10); await wait(16) } await wait(350); if (ends || m.kind === 'grow') await shot(`pace-${n}-${m.kind}`); await page.mouse.up(); await wait(350); if ((await get()).last === p.last && await page.locator('.t-choice-one').count()) await page.locator('.t-choice-one').first().click() }
  await wait(300)
  if ((await get()).last === p.last) { miss.push(m.kind + ' ' + m.label); await page.keyboard.press('Escape'); await page.evaluate(async ([id, m, at]) => fetch(`/api/table/${id}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move: m, at }) }), [id, m.id, p.last]); await page.reload(); await page.waitForSelector('.t-play') }
  if (ends) { await wait(1500); await shot(`pace-${n}-foe`); await settle(); times.push(((Date.now() - t) / 1000).toFixed(1)); console.log(n, times.at(-1)) }
}
console.log('seconds from your last act to your next', times.join(' ')); console.log('not made by hand', miss); await wait(2500); await shot('pace-end'); console.log(await problems()); await close()
