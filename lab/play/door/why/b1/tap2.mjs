// tap.mjs <port> <gap ms> : SCP on a phone: lift a card that needs no target, tap it again after the gap, say whether it was played.
import { open } from '~/tools/browse.mjs'
const [, , port, gaps = '60,90,150,300,900', games = 'scp', named = '', seed = '81'] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, close } = await open({ size: 'phone', delay: 60 })
await page.goto(base)
for (const game of games.split(',')) for (const gap of gaps.split(',').map(Number)) {
  const id = await page.evaluate(async ([game, seed]) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([game])); localStorage.setItem('hyperdraft:table:pace', '"fast"')
    return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game, level: 'regular', seed }) })).json()).id }, [game, Number(seed)])
  const now = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=999999`)).json(); return { last: p.last, turn: p.turn, over: p.over, moves: p.moves.filter((m) => !m.why_not) } }, id)
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play')
  let s; const mine = async () => { for (let i = 0; i < 200; i++) { s = await now(); if (s.over || (s.turn === 'you' && !(await page.evaluate(() => document.querySelector('.t-play').hasAttribute('data-watching'))))) return; await wait(100) } }
  let done = false
  for (let k = 0; k < 60 && !done; k++) {
    await mine(); if (s.over) break; await wait(500)
    const spot = (t) => page.evaluate((id) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === id); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.left, t: r.top, w: r.width, h: r.height } }, t)
    const free = s.moves.filter((m) => m.source && m.label.includes(named) && !m.targets.length && !m.placement && !s.moves.some((n) => n.id !== m.id && n.source === m.source))
    let m = null, p = null; for (const f of free) { p = await spot(f.source); if (p && p.y > 600 && p.y < 844) { m = f; break } }
    if (m) {
      const others = []; for (const o of s.moves.filter((o) => o.source && o.source !== m.source)) { const r = await spot(o.source); if (r && r.y > 600 && r.y < 844 && !others.some((x) => x.id === o.source)) others.push({ id: o.source, ...r }) }
      const o = others.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]; let q = p
      if (o) { await page.touchscreen.tap(o.x, o.y); await wait(250) }
      await page.touchscreen.tap(p.x, p.y); await wait(gap); q = await spot(m.source); const top = await page.evaluate((q) => document.elementsFromPoint(q.x, q.y).map((e) => e.closest('[data-thing]')?.dataset.thing).filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).join(' < '), q) + ' own ' + m.source + ' other ' + o?.id
      await page.touchscreen.tap(q.x, q.y); await wait(700); const n = await now()
      console.log(game, 'gap', gap, m.kind, m.label.slice(0, 40), JSON.stringify([p, q].map((o) => [o.x, o.y, o.t, o.h].map(Math.round))), '|', top, '|', n.last === s.last ? 'not played' : 'PLAYED'); done = true; await page.screenshot({ path: `./shots/tap-${game}-${gap}.png` }).catch(() => {})
    } else { const e = s.moves.find((x) => /draw|end|pass|next|gain|keep|done/.test(x.kind)) ?? s.moves[0]; await page.evaluate(async ([i, m, at]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move: m, at }) }) }, [id, e.id, s.last]); await page.reload(); await page.waitForSelector('.t-play') }
  }
  if (!done) console.log(game, gap, 'no such card came')
}
await close()
