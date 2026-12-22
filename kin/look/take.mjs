// plays storm on the page until a card asks "take one", made by a real drag; tells what stands there each 200 ms
import { open } from '~/tools/browse.mjs'
const { page, shot, problems, close } = await open({ size: 'desk', delay: 60 }), wait = (ms) => new Promise((r) => setTimeout(r, ms)), base = 'http://127.0.0.1:8291'
page.setDefaultTimeout(120000)
await page.goto(`${base}/draft/kindling`, { waitUntil: 'commit' }); await page.waitForSelector('.t-table')
for (const seed of [21, 22, 23, 24, 25, 26]) {
  const id = await page.evaluate(async (s) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['kindling'])); localStorage.setItem('hyperdraft:table:pace', '"fast"'); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'kindling', level: 'regular', seed: s, deck: 'storm', foe_deck: 'fen' }) })).json()).id }, seed)
  const api = (p, b) => page.evaluate(async ([p, b]) => (await (await fetch(p, b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json()), [p, b])
  let pack = null
  for (let i = 0; i < 200; i++) {
    const p = await api(`/api/table/${id}?since=999999`); if (p.over) break; if (p.turn !== 'you') { await wait(200); continue }
    pack = p.moves.find((m) => !m.why_not && m.kind === 'play' && /Pack|Archive|Sudden|Prism/.test(m.label)); if (pack && /Pack/.test(pack.label)) break; pack = null
    const rank = { grow: 0, lay: 1, feed: 2, attack: 8, end_turn: 9, step: 20 }; const m = p.moves.filter((m) => !m.why_not && (rank[m.kind] ?? 5) < 20 && !/Pack/.test(m.label)).sort((a, b) => (rank[a.kind] ?? 5) - (rank[b.kind] ?? 5))[0]
    await api(`/api/table/${id}/move`, { move: m.id, at: p.last })
  }
  if (!pack) { console.log(seed, 'no pack'); continue }
  await page.goto(`${base}/play/${id}`, { waitUntil: 'commit' }); await page.waitForSelector('.t-play'); await wait(3500)
  const r = await page.evaluate((t) => { const e = [...document.querySelectorAll('.t-board [data-thing]')].find((x) => x.dataset.thing === t).getBoundingClientRect(); return { x: e.left + e.width * .3, y: e.top + e.height * .4 } }, pack.source)
  await page.mouse.move(r.x, r.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(r.x + (860 - r.x) * i / 8, r.y + (330 - r.y) * i / 8); await wait(20) } await wait(400); await page.mouse.up()
  for (let i = 0; i < 12; i++) { await wait(200); const s = await page.evaluate(() => [document.querySelector('.kin-asks')?.textContent, document.querySelectorAll('.kin-take').length, document.querySelectorAll('.kin-take[data-move]').length, document.querySelector('.t-asked')?.textContent?.slice(0, 80), document.querySelector('.t-play').hasAttribute('data-watching')]); console.log(seed, i, JSON.stringify(s)) }
  await shot(`take-${seed}`)
  const p = await api(`/api/table/${id}?since=0`); console.log(p.steps.at(-1).board.deciding, p.moves.map((m) => m.kind + ' ' + m.label + ' ' + m.source).slice(0, 8))
  break
}
console.log(await problems()); await close()
