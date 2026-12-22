import { open } from '~/tools/browse.mjs'
const [, , port, game = 'scp', deck = 'long_corridor', times = '3'] = process.argv, base = `http://127.0.0.1:${port}`
const { page, shot, close } = await open({ size: 'phone' })
await page.goto(`${base}/draft`)
await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats','clankers','depths','draft','finance','hearthstone','kindling','minecraft','mtg','pokemon','scp','yugioh'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
const decks = await page.evaluate(async (g) => (await (await fetch('/api/table/games')).json()).games.find((x) => x.id === g).decks.map((d) => [d.id, d.side]), game); console.log(JSON.stringify(decks))
const guard = decks.find((d) => d[1] === 'guards')?.[0]
const id = await page.evaluate(async (m) => (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id, { game, level: 'regular', seed: 5, ...(guard ? { deck: guard } : {}) })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await page.waitForTimeout(3000)
const cdp = await page.context().newCDPSession(page)
await page.evaluate(() => { let until = 0; window.addEventListener('pointerdown', () => { until = performance.now() + 1500 }); const f = () => { const t = performance.now(); if (t < until) while (performance.now() - t < 480); requestAnimationFrame(f) }; f() })
const pt = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] })
const look = () => page.evaluate(() => document.querySelector('.t-inspect')?.textContent.slice(0, 60) ?? null)
for (let i = 0; i < 8; i++) {
  const st = await page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=0`)).json(); return { turn: p.turn, moves: p.moves.filter((m) => !m.why_not).map((m) => [m.id, m.kind, m.source, m.placement]) } }, id)
  const lay = st.moves.find((m) => (m[1] === 'lay' || m[1] === 'door') && m[2])
  console.log(i, st.turn, st.moves.length, lay)
  if (!lay) { const e = st.moves.find((m) => /end/.test(m[1])); if (!e) break; await page.evaluate(() => document.querySelector('.t-end')?.click()); await page.waitForTimeout(9000); continue }
  const b = await page.locator(`.t-hand [data-thing="${lay[2]}"]`).first().boundingBox(), t = await page.locator(`[data-place="${lay[3]}"]`).first().boundingBox()
  if (!b || !t) { console.log('no box', b, t); break }
  const p = { x: b.x + Math.min(40, b.width / 2), y: b.y + Math.min(60, b.height / 2) }, q = { x: t.x + t.width / 2, y: t.y + t.height / 2 }
  const sent = [pt('touchStart', p)]; for (let j = 1; j <= 12; j++) { sent.push(pt('touchMove', { x: p.x + (q.x - p.x) * j / 12, y: p.y + (q.y - p.y) * j / 12 })); await new Promise((r) => setTimeout(r, 25)) } await Promise.all(sent)
  await page.waitForTimeout(500); console.log('  held', await look()); if (i === 0) await shot('sheet-held'); await pt('touchEnd'); await page.waitForTimeout(200); console.log('  let go', await look()); await page.waitForTimeout(900)
  const l = await look(); console.log('  after', l); if (l) { await shot(`sheet-${i}`); await page.keyboard.press('Escape') }
}
await close()
