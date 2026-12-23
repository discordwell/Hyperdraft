// How long after the pointer reaches what a card is aimed at its preview stands there: `node arrive.mjs <base> <game> [seeds]`. A server beside us gets 45 ms added, as far as the live one is.
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
const [, , base, game = 'mtg', seeds = '6'] = process.argv, near = base.includes('127.0.0.1')
let r0 = 7; const rnd = () => (r0 = (r0 * 48271) % 2147483647) / 2147483647
const b = await chromium.launch({ args: ['--disable-gpu'] }), all = []
for (let seed = 1; seed <= Number(seeds); seed++) {
  const c = await b.newContext({ viewport: { width: 1728, height: 934 } }), p = await c.newPage()
  if (near) await p.route('**/preview', async (r) => { await new Promise((k) => setTimeout(k, 45)); await r.continue() })
  await p.goto(`${base}/draft/${game}`)
  const id = await p.evaluate(async ([g, seed]) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])); localStorage.setItem('hyperdraft:table:pace', '"fast"'); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: g, level: 'regular', seed }) })).json()).id }, [game, seed])
  await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play')
  const now = () => p.evaluate(async (i) => { const x = await (await fetch(`/api/table/${i}?since=999999`)).json(); return { turn: x.turn, over: x.over, moves: x.moves.filter((m) => !m.why_not) } }, id)
  for (let n = 0; n < 40; n++) {
    let s; for (let i = 0; i < 60; i++) { s = await now(); if (s.over || (s.turn === 'you' && await p.evaluate(() => !document.querySelector('.t-play')?.hasAttribute('data-watching')))) break; await p.waitForTimeout(250) }
    if (s.over || s.turn !== 'you') break
    await p.waitForTimeout(350)
    const own = (m) => s.moves.filter((x) => x.source === m.source)
    const play = s.moves.find((m) => m.source && m.targets.length === 1 && !m.placement && own(m).length > 1) ?? s.moves.find((m) => m.source && m.targets.length === 1 && !m.placement)
    const box = (id) => p.locator(`.t-board [data-thing="${id}"]`).first().boundingBox({ timeout: 500 }).catch(() => null)
    const from = play && await box(play.source), to = play && await box(play.targets[0])
    if (play && !(from && to)) console.error('no box', play.id, !!from, !!to); if (from && to) {
      const mid = (b) => [b.x + b.width / 2, b.y + b.height * 0.45], [fx, fy] = mid(from), [tx, ty] = mid(to)
      await p.mouse.move(fx, fy)
      await p.evaluate((target) => { let on = 0; window.__took = null
        const seen = () => document.querySelector('.t-board .t-then, .t-board .t-fate')
        addEventListener('pointermove', (e) => { if (!on && document.elementFromPoint(e.clientX, e.clientY)?.closest(`[data-thing="${target}"]`)) { on = performance.now(); const look = () => { if (seen()) window.__took = performance.now() - on; else if (performance.now() - on < 1500) requestAnimationFrame(look) }; look() } }, { capture: true })
      }, play.targets[0])
      await p.mouse.down()
      for (let i = 1; i <= 10; i++) { await p.mouse.move(fx + (tx - fx) * i / 10, fy + (ty - fy) * i / 10); await p.waitForTimeout(12) }
      await p.waitForTimeout(700)
      const took = await p.evaluate(() => window.__took)
      console.error(play.id, took); if (took !== null) all.push(Math.round(took))
      await p.keyboard.press('Escape'); await p.mouse.up(); await p.waitForTimeout(150)
    }
    const s2 = await now(); const go = s2.moves.find((m) => m.id === play?.id) ?? s2.moves[Math.floor(rnd() * s2.moves.length)]
    if (!go) break
    await p.evaluate(async ([i, m]) => { const x = await (await fetch(`/api/table/${i}?since=999999`)).json(); await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move: m, at: x.last }) }) }, [id, go.id])
    await p.waitForTimeout(200); for (const _ of [1, 2, 3]) { if (await p.goto(`${base}/play/${id}`, { waitUntil: 'domcontentloaded' }).then(() => true, () => false)) break; await p.waitForTimeout(300) } await p.waitForSelector('.t-play')
  }
  await c.close(); if (all.length > 30) break
}
all.sort((x, y) => x - y); console.log(base, game, all.length, 'things aimed; the preview stands after', 'middle', all[all.length >> 1], 'one in ten over', all[Math.floor(all.length * 0.9)], 'longest', all[all.length - 1], 'ms')
await b.close()
