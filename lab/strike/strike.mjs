import { open } from '~/tools/browse.mjs'
const [, , port, seeds] = process.argv, B = `http://127.0.0.1:${port}`
const post = async (p, b) => (await fetch(B + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
const get = async (p) => (await fetch(B + p)).json(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const until = Date.now() + 75000
await Promise.all(seeds.split(',').map(Number).map(async (seed) => {
  const games = (await get('/api/table/games')).games.find((g) => g.id === 'minecraft').decks.map((d) => d.id)
  const made = await post('/api/table', { game: 'minecraft', you: games[seed % 5], foe: games[(seed + 2) % 5], level: 'regular', seed })
  const id = made.id; if (!id) return console.log(seed, JSON.stringify(made).slice(0, 200))
  const { page, close } = await open({ size: 'desk', delay: 20, dir: '~/lab/strike/shots' })
  await page.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['minecraft'])))
  let tried = 0, n = 0
  while (Date.now() < until && n < 120 && tried < 5) {
    const s = await get(`/api/table/${id}?since=-1`); if (s.over) break
    if (s.turn !== 'you' || !s.moves.length) { await wait(250); continue }
    n++
    const b = s.steps.at(-1).board, hits = s.moves.filter((m) => m.kind === 'hit' && !m.why_not)
    const hit = hits.find((m) => /other player/.test(m.label) && /You strike/.test(m.label)) ?? null
    if (hit && s.steps.length > 6) {
      await page.goto(`${B}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 30000 }); await wait(5000); tried++
      const spot = (t) => page.evaluate((id) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === id); if (!e) return null; const r = e.getBoundingClientRect(); const c = [[.5,.5],[.3,.5],[.7,.5],[.15,.4],[.5,.15],[.15,.7],[.85,.5],[.1,.2],[.5,.85]].map(([a, b]) => ({ x: r.left + r.width * a, y: r.top + r.height * b })); return c.find((s) => document.elementFromPoint(s.x, s.y)?.closest('[data-thing]') === e) ?? { ...c[0], hidden: true } }, t)
      const under = (p) => page.evaluate((p) => document.elementsFromPoint(p.x, p.y).filter((e) => e.closest('[data-thing],[data-place]') ).slice(0, 5).map((e) => { const t = e.closest('[data-thing],[data-place]'); return t.dataset.thing ?? '@' + t.dataset.place }).join('<'), p)
      const a = await spot(hit.source), g = await spot(hit.targets[0]); const last = (await get(`/api/table/${id}?since=-1`)).last
      if (!a || !g) { console.log(seed, 'not on the board', hit.label, a, g) } else {
        await page.mouse.move(a.x, a.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(a.x + (g.x - a.x) * i / 8, a.y + (g.y - a.y) * i / 8); await wait(14) }
        await wait(380); const u = await under(g), held = await page.evaluate(() => [...document.querySelectorAll('[data-held]')].map((e) => e.dataset.thing + ':' + e.dataset.held).join()), aim = await page.evaluate(() => [...document.querySelectorAll('[data-aim]')].map((e) => e.dataset.thing ?? '@' + e.dataset.place).join())
        await page.mouse.up(); await wait(900)
        const now = await get(`/api/table/${id}?since=-1`), ok = now.last !== last, way = await page.evaluate(() => [...document.querySelectorAll('.t-choice-one, .t-note')].map((e) => e.textContent.slice(0, 60)).join(' | '))
        console.log(ok ? 'made ' : 'STUCK', seed, `n${n}`, hit.label.slice(0, 70), `${hit.source}>${hit.targets}`, JSON.stringify(a), JSON.stringify(g), 'under', u, 'held', held, 'aim', aim, 'said', way)
        if (!ok) { await page.screenshot({ path: `~/lab/strike/shots/stuck-${seed}-${n}.png` }); await post(`/api/table/${id}/move`, { move: hit.id, at: last }) }
        continue
      }
    }
    const rank = (m) => (m.kind === 'hit' ? 5 : /end|pass/.test(m.kind) ? 9 : 1) + ((n * 7 + m.id.length * 3) % 5) / 5
    await post(`/api/table/${id}/move`, { move: [...s.moves].filter((m) => !m.why_not).sort((x, y) => rank(x) - rank(y))[0].id, at: s.last })
  }
  console.log(seed, 'moves', n, 'tried', tried); await close()
}))
