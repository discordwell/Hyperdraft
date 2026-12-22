// node put.mjs <game> : on a phone, raises an answer in another game and takes its picture
import { open } from '~/tools/browse.mjs'
const [, , game] = process.argv, base = 'http://127.0.0.1:8251', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const post = async (path, body) => (await fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json()
const { page, shot, problems, close } = await open({ size: 'phone', delay: 30, dir: '/tmp/yb-m8' })
await page.goto(`${base}/draft/${game}`); await page.evaluate((g) => localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])), game)
let done = false
for (let seed = 1; seed < 25 && !done; seed++) {
  let p = await post('/api/table', { game, level: 'regular', seed }); const id = p.id
  if (!id) { console.log(JSON.stringify(p).slice(0, 200)); break }
  for (let n = 0; n < 200; n++) {
    while (p.turn !== 'you' && !p.over) p = await (await fetch(`${base}/api/table/${id}?since=${p.last - 1}&wait=5`)).json()
    if (p.over) break
    p = await (await fetch(`${base}/api/table/${id}?since=${p.last - 1}`)).json()
    const own = p.moves.filter((m) => !m.why_not), b = p.steps[p.steps.length - 1].board
    const lone = /^(respond|block)$/.test(p.ask ?? '') && b.active === 'foe' && own.find((m) => m.source && !m.targets.length && own.filter((o) => o.source === m.source).length === 1 && m.kind !== 'pass')
    if (lone) {
      await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-board', { timeout: 20000 }); await wait(2500)
      const r = await page.locator(`.t-board [data-thing="${lone.source}"]`).first().boundingBox(); console.log(p.ask, lone.kind, lone.label, JSON.stringify(r))
      if (r) { await page.touchscreen.tap(r.x + r.width / 2, r.y + Math.min(r.height / 2, 40)); await wait(900); await shot(`${game}-raised`); console.log(await page.locator('[data-back]').count(), await problems()); done = true }
      break
    }
    const rank = { land: 0, end: 9, pass: 8, attack: 5 }, m = [...own].sort((x, y) => (rank[x.kind] ?? 3) - (rank[y.kind] ?? 3))[0]
    p = await post(`/api/table/${id}/move`, { move: m.id, at: p.last })
  }
}
await close()
