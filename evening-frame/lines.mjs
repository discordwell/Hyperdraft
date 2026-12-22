import { open } from '~/tools/browse.mjs'
const [, , port, ...games] = process.argv, base = `http://127.0.0.1:${port}`
const { page, shot, close } = await open({ size: 'phone', delay: 0 })
await page.goto(`${base}/draft`)
for (const game of games) {
  const id = await page.evaluate(async (game) => {
    localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats','clankers','depths','draft','finance','hearthstone','kindling','minecraft','mtg','pokemon','scp','yugioh'])); localStorage.setItem('hyperdraft:table:pace', '"fast"')
    const post = async (u, b) => (await fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
    const p = await post('/api/table', { game, level: 'regular', seed: 11 })
    const t0 = Date.now(); let n = 0
    while (Date.now() - t0 < 45000 && n < 70) {
      const s = await (await fetch(`/api/table/${p.id}?since=999999`)).json()
      if (s.over) break
      const ms = (s.moves ?? []).filter((m) => !m.why_not && !['hold', 'stop', 'unguard', 'home'].includes(m.kind))
      if (s.turn !== 'you' || !ms.length) { await new Promise((r) => setTimeout(r, 120)); continue }
      const notend = ms.filter((m) => !/^(end|end_turn|pass)$/.test(m.kind)), from = notend.length && Math.random() < 0.8 ? notend : ms
      await post(`/api/table/${p.id}/move`, { move: from[Math.floor(Math.random() * from.length)].id, at: s.last, since: s.last }); n++
    }
    return p.id
  }, game)
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 20000 }); await page.waitForTimeout(1500)
  await page.evaluate(() => document.querySelector('.t-strip [aria-label="What happened"]').click()); await page.waitForTimeout(700)
  const out = await page.evaluate(() => {
    const said = document.querySelector('.t-strip-said'), strip = document.querySelector('.t-strip'); strip.setAttribute('data-said', '')
    const list = [...document.querySelectorAll('.t-log li > button[data-by=foe]')].map((b) => b.textContent)
    const box = said.cloneNode(false); said.replaceWith(box)
    const res = [...new Set(list)].map((t) => { delete box.dataset.long; box.textContent = t; const over = () => box.scrollHeight > box.clientHeight + 1; const long = over(); if (long) box.dataset.long = ''; return { t, long, cut: over(), h: box.clientHeight, w: box.clientWidth } })
    return res
  })
  const cut = out.filter((o) => o.cut)
  console.log(`== ${game} ${id}: ${cut.length} of ${out.length} cut, ${out.filter((o) => o.long).length} long, room ${out[0]?.w}, tallest ${Math.max(...out.map((o) => o.h))}`); for (const c of cut.sort((a, b) => b.t.length - a.t.length).slice(0, 12)) console.log('  ', c.t.length, c.t)
}
await close()
