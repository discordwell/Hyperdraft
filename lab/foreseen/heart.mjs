import { open } from '~/tools/browse.mjs'
const [, , game, want, seed = '5', what = '.t-board'] = process.argv, base = 'http://127.0.0.1:8890', re = new RegExp(want)
const { page, close } = await open({ size: 'desk', delay: 0 }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto(`${base}/draft/${game}`)
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game, level: 'regular', seed: Number(seed) })
const api = `${base}/api/table/${id}`; let hit = null
for (let k = 0; k < 90 && !hit; k++) {
  let p; for (let i = 0; i < 200; i++) { p = await (await fetch(`${api}?since=999999`)).json(); if (p.over || p.turn === 'you') break; await wait(100) }
  if (p.over) break
  const all = p.moves.filter((m) => !m.why_not); hit = all.find((m) => re.test(m.label)); if (hit) break
  const rank = (m) => (/end|pass|done|keep/.test(m.kind) ? 9 : 2) + ((k * 7 + m.id.length * 3) % 5) / 5
  await fetch(`${api}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move: all.sort((x, y) => rank(x) - rank(y))[0].id, at: p.last }) })
}
console.log(JSON.stringify(hit)); if (!hit) process.exit()
page.on('response', async (r) => { if (r.url().endsWith('/preview')) { const b = await r.json().catch(() => null); console.log('preview', r.request().postData(), r.status(), b && JSON.stringify([b.ok, b.sure, b.board?.foe?.health])) } })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(4000)
const box = (sel) => page.evaluate((s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, sel)
const from = await box(`.t-board [data-thing="${hit.source}"]`), to = (hit.targets[0] && await box(`.t-board [data-thing="${hit.targets[0]}"]`)) || await box(`.t-board [data-place="${hit.placement}"]`)
console.log(from, to)
await page.mouse.move(from.x, from.y); await page.mouse.down(); for (let i = 1; i <= 10; i++) { await page.mouse.move(from.x + (to.x - from.x) * i / 10, from.y + (to.y - from.y) * i / 10); await wait(20) }
for (let i = 0; i < 6; i++) { await wait(400); console.log(await page.evaluate((s) => [...document.querySelectorAll(s)].map((e) => e.outerHTML).join('\n').slice(0, 600), what)) }
await page.screenshot({ path: '~/wt/evening-frame/shots/heart.png' }); await page.mouse.up(); await close()
