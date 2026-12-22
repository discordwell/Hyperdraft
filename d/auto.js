const T0 = Date.now(), LIMIT = 150000, log = []
await page.evaluate((p) => localStorage.setItem('hyperdraft:table:pace', JSON.stringify(p)), PACE)
if (!page.url().endsWith('/play/' + ID)) await go(ID)
const now = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=999999`)).json(); return { last: p.last, turn: p.turn, over: p.over, moves: p.moves } }, ID)
let srv = 0, tq = Date.now()
const ready = async () => { const t1 = Date.now(); srv = 0; for (;;) { const s = await now(); if (s.over) return s; if (s.turn === 'you' && !srv) srv = Date.now() - t1; if (s.turn === 'you' && !(await page.evaluate(() => document.querySelector('.t-play').hasAttribute('data-watching')))) return s; if (Date.now() - T0 > LIMIT) return null; await wait(200) } }
const box = (sel) => page.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].find((x) => x.getBoundingClientRect().width > 3); if (!e) return null; const r = e.getBoundingClientRect(); for (const [a, b] of [[.5, .5], [.3, .4], [.7, .5], [.15, .3], [.5, .15], [.15, .8], [.85, .5]]) { const x = r.x + r.width * a, y = r.y + r.height * b; if (e.contains(document.elementFromPoint(x, y))) return { x, y } } return { x: r.x + r.width / 2, y: r.y + r.height / 2, hid: true } }, sel)
const thingAt = (id) => box(`.t-board [data-thing="${CSS_(id)}"]:not([data-ghost])`), CSS_ = (s) => s.replace(/"/g, '\\"')
const placeAt = (n) => box(`[data-place="${CSS_(n)}"]`)
const spotOf = async (m) => m.placement && m.placement !== null ? placeAt(m.placement) : null
let n = globalThis.__n ??= 0, still = 0
while (Date.now() - T0 < LIMIT) {
  const s = await ready(); if (!s) break; if (s.over) { log.push('OVER ' + JSON.stringify(s.over)); await wait(2500); await shot(`a-${size}-over`); break }
  const waited = Date.now() - tq; await wait(250)
  const a = await page.evaluate(async (i) => (await fetch('/api/advice/' + i)).json(), ID)
  if (a.no) { log.push('advice: ' + JSON.stringify(a).slice(0, 300)); if (++still > 3) break; await wait(500); continue } still = 0
  const m = s.moves.find((x) => x.id === a.move); if (!m) { log.push('no such move ' + a.move); await wait(500); if (++still > 3) break; continue }
  n = ++globalThis.__n; const t = Date.now(); let how = ''
  if (m.source) {
    const from = await thingAt(m.source)
    if (!from) { how = 'NO SOURCE' } else {
      const first = m.placement ? null : m.targets[0]
      await page.mouse.move(from.x, from.y); await page.mouse.down(); await page.mouse.move(from.x + 8, from.y - 14, { steps: 3 }); await wait(150)
      let to = m.placement ? await placeAt(m.placement) : m.targets.length ? await thingAt(m.targets[0]) : { x: size === 'phone' ? 60 : 520, y: size === 'phone' ? 420 : 520 }
      const rest = m.placement ? m.targets : m.targets.slice(1)
      if (m.placement?.startsWith('use:') && m.targets.length) { const h = await page.evaluate(() => document.querySelector('.mx-uses[data-open]') !== null); to = h && await placeAt(m.placement) || to }
      if (!to) { how = 'NO TARGET'; await page.mouse.up(); await page.keyboard.press('Escape') } else {
        await page.mouse.move(to.x, to.y, { steps: 6 }); await wait(PACE === 'fast' ? 250 : 600); if (n % 6 === 0) await shot(`a-${size}-${String(n).padStart(3, '0')}-hold`); await page.mouse.up(); await wait(200)
        for (const r of rest) { const q = await thingAt(r); if (q && (await now()).last === s.last) { await page.mouse.click(q.x, q.y); await wait(250) } }
        const c = page.locator('.t-choice-one'); if ((await now()).last === s.last && await c.count()) { how = 'choice'; const own = page.locator(`.t-choice-one[data-move="${CSS_(m.id)}"]`); await shot(`a-${size}-${String(n).padStart(3, '0')}-choice`); await (await own.count() ? own.first() : c.first()).click(); await wait(200) }
      }
    }
  } else if (m.targets.length) { const q = await thingAt(m.targets[0]); if (q) { await page.mouse.click(q.x, q.y); await wait(300); if ((await now()).last === s.last) { const e = page.locator('.t-controls .t-end'); how = 'then button'; if (await e.count()) await e.click() } } else how = 'NO TARGET' }
  else { const own = page.locator(`[data-move="${CSS_(m.id)}"]`); if (await own.count()) await own.first().click(); else { const e = page.locator('.t-controls .t-end:not([data-quiet])'); how = 'big button: ' + (await e.count() ? await e.innerText() : 'none'); if (await e.count()) await e.click() } }
  let k = 0; while ((await now()).last === s.last && k++ < 20) await wait(100)
  const stuck = (await now()).last === s.last
  if (stuck) { await shot(`a-${size}-${String(n).padStart(3, '0')}-stuck`); await page.keyboard.press('Escape'); await page.evaluate(async ([i, move, last]) => fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at: last }) }), [ID, m.id, s.last]); await page.reload(); await page.waitForSelector('.t-play'); await wait(1500) }
  log.push(`${n} ${a.label} [${m.kind}] ${how} ${stuck ? 'STUCK' : ''}`.trim() + `   (waited ${(waited / 1000).toFixed(1)} s, server ${(srv / 1000).toFixed(1)})`); tq = Date.now()
  if (n % 4 === 0) { await wait(600); await shot(`a-${size}-${String(n).padStart(3, '0')}`) }
}
return log
