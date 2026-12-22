import { open } from '~/tools/browse.mjs'
const [, , port, game, size, kinds, deck, from = '1'] = process.argv, base = `http://127.0.0.1:${port}`
const { page, shot, problems, close } = await open({ size })
await page.goto(`${base}/draft`)
const found = await page.evaluate(async ({ game, kinds, deck, from }) => {
  localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats','clankers','depths','draft','finance','hearthstone','kindling','minecraft','mtg','pokemon','scp','yugioh'])); localStorage.setItem('hyperdraft:table:pace', '"fast"')
  const post = async (u, b) => (await fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
  const re = new RegExp(`^(${kinds})$`), t0 = Date.now()
  for (let seed = Number(from); Date.now() - t0 < 120000; seed++) {
    const p = await post('/api/table', { game, level: 'regular', seed, ...(deck ? { deck } : {}) })
    for (let n = 0; n < 60;) {
      const s = await (await fetch(`/api/table/${p.id}?since=999999`)).json()
      if (s.over || !s.moves) break
      const ms = s.moves.filter((m) => !m.why_not)
      if (s.turn !== 'you') { await new Promise((r) => setTimeout(r, 100)); continue }
      if (!ms.length) { await new Promise((r) => setTimeout(r, 100)); continue }
      const hit = ms.filter((m) => re.test(m.kind) && m.source)
      if (hit.length > 0 && hit.some((m) => ms.filter((o) => o.source === m.source && o.kind === m.kind).length === 1)) return { id: p.id, hit: hit.filter((m) => ms.filter((o) => o.source === m.source).length === 1).map((m) => [m.id, m.label, m.source, m.placement]) }
      const notend = ms.filter((m) => !/^(end|end_turn|pass|hold|stop)$/.test(m.kind)), pool = notend.length && Math.random() < 0.85 ? notend : ms
      await post(`/api/table/${p.id}/move`, { move: pool[Math.floor(Math.random() * pool.length)].id, at: s.last }); n++
    }
  }
  return null
}, { game, kinds, deck, from })
console.log(JSON.stringify(found)); if (!found) { await close(); process.exit() }
await page.goto(`${base}/play/${found.id}`); await page.waitForSelector('.t-play'); await page.waitForTimeout(3500)
const last = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=0`)).json(); const s = p.steps.filter((x) => x.by === 'you').pop(); return `${p.last} ${s?.kind} ${s?.label}` }, found.id)
const N = `one-${game}-${size}`
console.log('before', await last()); await shot(`${N}-0`)
const [, label, src, to] = found.hit[found.hit.length - 1]
const box = async (sel) => { const b = await page.locator(sel).first().boundingBox(); return b && { x: b.x + b.width / 2, y: b.y + b.height / 2, b } }
const spot = await page.evaluate((id) => { const e = document.querySelector(`.t-board [data-thing="${id}"]`); const r = e.getBoundingClientRect(); for (const [a, b] of [[.5,.5],[.3,.5],[.15,.5],[.15,.3],[.7,.5],[.5,.2],[.1,.7],[.85,.5]]) { const x = r.left + r.width * a, y = r.top + r.height * b; if (document.elementFromPoint(x, y)?.closest('[data-thing]') === e) return { x, y } } return { x: r.left + r.width / 2, y: r.top + r.height / 2, covered: true } }, src)
const press = (p) => size === 'phone' ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y)
if (size !== 'phone') { await page.mouse.move(spot.x, spot.y); await page.waitForTimeout(200) }
await press(spot); await page.waitForTimeout(1500)
console.log('one tap', label, JSON.stringify(spot), await last(), '| button:', await page.evaluate(() => [...document.querySelectorAll('.t-end')].map((b) => b.textContent).join('/')), '| lit:', await page.evaluate(() => [...document.querySelectorAll('[data-place][data-can=spot]')].map((b) => b.dataset.place).join(',')))
await shot(`${N}-1`)
if (process.argv[8] === 'place') { const p = await box(`[data-place="${to}"]`); await press(p) } else await press(spot)
await page.waitForTimeout(700); await shot(`${N}-2`); await page.waitForTimeout(800); console.log('after', await last()); console.log((await problems()).join('\n'))
await close()
