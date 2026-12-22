import { open } from '~/tools/browse.mjs'
const [, , port, game, size, rounds = '3', pre = '14'] = process.argv, base = `http://127.0.0.1:${port}`
const { page, shot, problems, close } = await open({ size, delay: 20 })
await page.goto(`${base}/draft`)
await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats','clankers','depths','draft','finance','hearthstone','kindling','minecraft','mtg','pokemon','scp','yugioh'])); localStorage.setItem('hyperdraft:table:pace', '"slow"') })
let shots = 0
for (let r = 0; r < Number(rounds); r++) {
  const id = await page.evaluate(async ({ game, seed, pre }) => {
    const post = async (u, b) => (await fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
    const p = await post('/api/table', { game, level: 'regular', seed })
    for (let n = 0, t0 = Date.now(); n < pre && Date.now() - t0 < 40000;) {
      const s = await (await fetch(`/api/table/${p.id}?since=999999`)).json()
      if (s.over) break
      const ms = (s.moves ?? []).filter((m) => !m.why_not)
      if (s.turn !== 'you' || !ms.length) { await new Promise((q) => setTimeout(q, 100)); continue }
      const pool = ms.filter((m) => !/^(end|end_turn|pass|hold|stop)$/.test(m.kind))
      await post(`/api/table/${p.id}/move`, { move: (pool.length && Math.random() < 0.9 ? pool : ms)[Math.floor(Math.random() * (pool.length && Math.random() < 0.9 ? pool : ms).length)]?.id ?? ms[0].id, at: s.last }); n++
    }
    return p.id
  }, { game, seed: 40 + r, pre: Number(pre) })
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await page.waitForTimeout(2500)
  const t0 = Date.now(), seen = new Map()
  let ended = 0
  while (Date.now() - t0 < 45000) {
    const s = await page.evaluate(() => {
      const c = document.querySelector('.t-announce-card'), end = document.querySelector('.t-end:not([data-next],[data-quiet])'), said = document.querySelector('.t-strip-said'), over = !!document.querySelector('.t-over')
      const strip = said ? { t: said.textContent, long: said.dataset.long !== undefined, cut: said.scrollHeight > said.clientHeight + 1 } : null
      if (!c) return { over, strip, mine: !document.querySelector('.t-play').hasAttribute('data-watching') && !!end }
      const parts = [...c.children].map((e) => e.getBoundingClientRect()).filter((q) => q.width)
      const box = { l: Math.min(...parts.map((q) => q.left)), t: Math.min(...parts.map((q) => q.top)), r: Math.max(...parts.map((q) => q.right)), b: Math.max(...parts.map((q) => q.bottom)) }
      const hit = [...document.querySelectorAll('.t-board [data-struck][data-thing]')].map((e) => { const q = e.getBoundingClientRect(); const o = Math.max(0, Math.min(box.r, q.right) - Math.max(box.l, q.left)) * Math.max(0, Math.min(box.b, q.bottom) - Math.max(box.t, q.top)); return { id: e.dataset.thing, share: q.width ? +(o / (q.width * q.height)).toFixed(2) : 0 } })
      return { over, strip, card: c.dataset.card, moved: !!c.style.left, box: Object.values(box).map(Math.round).join(), hit, inside: box.l >= -1 && box.r <= innerWidth + 1 && box.t >= 0 && box.b <= innerHeight + 1 }
    })
    if (s.strip?.long && shots < 4) { await shot(`long-${game}-${shots++}`) }
    if (s.strip?.cut && !seen.has(s.strip.t)) { seen.set(s.strip.t, 1); console.log('  CUT', s.strip.t) }
    if (s.over) break
    if (s.card && s.hit.length) { const k = `${s.card} ${s.hit.map((h) => h.id)}`; if (!seen.has(k)) { seen.set(k, 1); console.log(`  ${s.moved ? 'moved' : 'home '} ${s.box} inside ${s.inside} covers ${s.hit.map((h) => h.share).join()} | ${s.strip?.t}`); if (shots < 5 && s.moved) { await page.waitForTimeout(250); await shot(`clear-${game}-${size}-${shots++}`) } } }
    if (s.mine) { if (ended++ > 3) break; await page.evaluate(() => document.querySelector('.t-end:not([data-next],[data-quiet])')?.click()); await page.waitForTimeout(700) }
    await page.waitForTimeout(90)
  }
}
console.log((await problems()).join('\n')); await close()
