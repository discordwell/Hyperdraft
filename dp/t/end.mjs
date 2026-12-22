// Plays a match by the API until a shot can sink a Flagship (or, with "mine", until ours is nearly gone), then does the last by hand and takes a strip.
import { open } from '~/tools/browse.mjs'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const [, , size = 'desk', whose = 'theirs', deck = 'wolfpack', foe = 'carrier', seeds = '1,2,3,4,5,6,7,8'] = process.argv
const at = 'http://127.0.0.1:8221'
const post = async (p, b) => (await fetch(at + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
for (const seed of seeds.split(',')) {
  const { id } = await post('/api/table', { game: 'depths', level: 'regular', seed: Number(seed), deck, foe_deck: foe })
  const now = async () => { const a = await (await fetch(`${at}/api/table/${id}?since=999999`)).json(); const b = await (await fetch(`${at}/api/table/${id}?since=${a.last - 1}`)).json(); b.board = b.steps.at(-1)?.board; return b }
  let hit = null, s
  for (let i = 0; i < 400; i++) {
    s = await now()
    for (let k = 0; k < 300 && s.turn !== 'you' && !s.over; k++) { await wait(60); s = await now() }
    if (s.over) break
    const can = s.moves.filter((m) => !m.why_not), b = s.board
    const aim = (m) => b.cards[m.source]?.aims?.[m.targets[0]]
    if (whose === 'theirs') hit = can.find((m) => m.kind === 'fire' && m.targets[0] === b.foe.flagship && aim(m)?.sinks && !aim(m).guards.length)
    else if (b.you.hull <= 9 && !b.shot && b.active === 'you') hit = can.find((m) => m.kind === 'end')
    if (hit) break
    const rank = (m) => whose === 'mine' ? ({ let: 0, end: 1 })[m.kind] ?? 9 : m.kind === 'fire' ? (m.targets[0] === b.foe.flagship ? 0 : 2) : ({ look: b.cards[m.targets[0]]?.flagship ? 0 : 3, launch: 1, play: 4, guard: 5, let: 8, end: 9 })[m.kind] ?? 20
    await post(`/api/table/${id}/move`, { move: can.sort((x, y) => rank(x) - rank(y))[0].id, at: s.last })
  }
  if (!hit) { console.log(seed, 'over', JSON.stringify(s.over)); continue }
  const { page, close } = await open({ size })
  await page.goto(`${at}/draft/depths`); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['depths'])))
  await page.goto(`${at}/play/${id}`); await page.waitForSelector('.t-play'); await wait(3500)
  const box = (thing) => page.evaluate((t) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === t); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, thing)
  console.log(size, seed, hit.label)
  if (whose === 'theirs') {
    const a = await box(hit.source), b = await box(hit.targets[0])
    await page.mouse.move(a.x, a.y); await page.mouse.down(); for (let i = 1; i <= 14; i++) { await page.mouse.move(a.x + (b.x - a.x) * i / 14, a.y + (b.y - a.y) * i / 14); await wait(16) }
    await wait(600); await page.screenshot({ path: `shots/end-${size}-aim.jpg`, type: 'jpeg', quality: 82 }); await page.mouse.up()
  } else await page.locator('.t-controls .t-end').click()
  const t0 = Date.now(), times = []
  for (let i = 0; i < 60; i++) { const gone = await page.evaluate(() => !!document.querySelector('[data-lost]')); if (whose === 'mine' && !gone && times.length === 0 && i < 55) { await wait(120); if (await page.evaluate(() => !!document.querySelector('.t-over'))) break; continue } await page.screenshot({ path: `shots/end-${size}-${whose}-${String(times.length).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 78 }); times.push(Date.now() - t0); if (times.length > 21) break }
  console.log(times.join(' ')); await close(); break
}
