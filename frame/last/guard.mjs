import { open } from '~/tools/browse.mjs'
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), base = `http://127.0.0.1:${process.argv[2] ?? 8101}`
const { page, shot, close } = await open({ size: 'desk', delay: 0 })
page.on('request', (r) => { if (r.method() === 'POST' && /\/(move|preview)$/.test(r.url())) console.log(r.url().slice(-8), r.postData()) })
page.on('response', async (r) => { if (r.url().endsWith('/move')) { const j = await r.json(); console.log('answer', j.late, j.refused, j.last) } })
await page.goto(base + '/draft'); const id = await page.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', '["mtg"]')
  const post = async (p, b) => (await fetch('/api/table' + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
  for (let seed = 1; seed < 9; seed++) { let p = await post('', { game: 'mtg', level: 'regular', seed })
    for (let i = 0; i < 250 && !p.over; i++) { if (p.turn !== 'you') { p = await (await fetch(`/api/table/${p.id}?since=${p.last}&wait=20`)).json(); continue }
      const ok = p.moves.filter((m) => !m.why_not); if (ok.some((m) => m.kind === 'unguard')) return p.id
      const go = ok.find((m) => m.kind === 'guard') ?? ok.find((m) => ['land', 'cast', 'keep'].includes(m.kind)) ?? ok.find((m) => ['end', 'pass', 'done', 'block'].includes(m.kind)) ?? ok[0]; p = await post(`/${p.id}/move`, { move: go.id, at: p.last }) } } return null })
console.log('match', id); await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(4000)
const m = await page.evaluate(async (i) => (await (await fetch(`/api/table/${i}?since=9999`)).json()).moves.find((m) => m.kind === 'unguard'), id); console.log(JSON.stringify(m))
const s = await page.evaluate((id) => { const r = document.querySelector(`.t-play [data-thing="${id}"]`).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, m.source), h = await page.evaluate(() => { const r = document.querySelector('[data-place=home]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: [r.left, r.top, r.width, r.height] } }); console.log(s, h)
await page.mouse.move(s.x, s.y); await page.mouse.down(); await page.mouse.move((s.x + h.x) / 2, (s.y + h.y) / 2, { steps: 4 }); await page.mouse.move(h.x, h.y, { steps: 4 }); await wait(700)
console.log(await page.evaluate(() => [document.querySelector('[data-held]')?.dataset.held, [...document.querySelectorAll('[data-aimed]')].map((e) => e.dataset.thing ?? e.dataset.place ?? e.className), [...document.querySelectorAll('[data-can=spot]')].map((e) => e.dataset.thing ?? e.dataset.place), document.querySelector('.t-choice')?.textContent]))
await page.mouse.up(); await wait(1500); await shot('guard'); await close()
