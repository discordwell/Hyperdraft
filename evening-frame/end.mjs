import { open } from '~/tools/browse.mjs'
const [, , port, game, size, seed = '3'] = process.argv, base = `http://127.0.0.1:${port}`
const { page, shot, problems, close } = await open({ size, delay: 0 })
await page.goto(`${base}/draft`)
const id = await page.evaluate(async ({ game, seed }) => {
  localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats','clankers','depths','draft','finance','hearthstone','kindling','minecraft','mtg','pokemon','scp','yugioh']))
  const post = async (u, b) => (await fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
  const p = await post('/api/table', { game, level: 'regular', seed })
  for (let t0 = Date.now(); Date.now() - t0 < 100000;) {
    const s = await (await fetch(`/api/table/${p.id}?since=999999`)).json()
    if (s.over) break
    const ms = (s.moves ?? []).filter((m) => !m.why_not && m.kind !== 'hold' && m.kind !== 'stop')
    if (s.turn !== 'you' || !ms.length) { await new Promise((q) => setTimeout(q, 60)); continue }
    await post(`/api/table/${p.id}/move`, { move: ms[Math.floor(Math.random() * ms.length)].id, at: s.last })
  }
  return p.id
}, { game, seed: Number(seed) })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-over', { timeout: 15000 }).catch(() => console.log('no end')); await page.waitForTimeout(600)
console.log(game, id, await page.evaluate(() => [...document.querySelectorAll('.t-over h2, .t-over-cause, .t-over-blow p')].map((e) => e.textContent).join(' | ')))
console.log(await page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=0`)).json(); return JSON.stringify(p.steps.slice(-4).map((s) => [s.kind, s.by, s.label, s.beats.length])) }, id))
for (const k of [0, 1, 2]) { await shot(`end-${game}-${size}-${k}`); console.log(k, await page.evaluate(() => { const e = document.querySelector('.t-end-shade'); return e ? getComputedStyle(e).opacity + ' ' + getComputedStyle(e).animationName : 'none' })); await page.waitForTimeout(900) }; await close()
