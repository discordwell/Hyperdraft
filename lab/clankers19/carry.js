// carries at a hand's pace: down on a card, 0.8 s to a place over the floor or a robot, 0.35 s over it, and back to the bench or let go there
const out = []
for (const played of [0, 2]) { const p = await S.page('desk', { fresh: true }); await p.evaluate((n) => localStorage.setItem('hyperdraft:table:record', JSON.stringify(n ? { clankers: { matches: { regular: { played: n, won: 1, lost: 1, streak: 0, best: 1, last: [] } } } } : {})), played)
  await S.scene('desk', 19030, 'mirth', 'bulwark', { shot: false }); await p.mouse.click(860, 420); await wait(600); await p.evaluate(() => window.__film.log.splice(0)); let carries = 0
  const boxes = await p.evaluate(() => [...document.querySelectorAll('.clk-item')].map((e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }))
  for (const [x, y] of boxes) for (const [tx, ty] of [[1150, 420], [1400, 520]]) { await p.mouse.move(x, y); await wait(120); await p.mouse.down(); const go = async (ax, ay, bx, by, ms) => { const t0 = Date.now(); for (;;) { const u = Math.min(1, (Date.now() - t0) / ms), k = u * u * (3 - 2 * u); await p.mouse.move(ax + (bx - ax) * k, ay + (by - ay) * k); if (u >= 1) return; await wait(12) } }
    await go(x, y, tx, ty, 800); await wait(350); await go(tx, ty, x, y, 650); await p.mouse.up(); await wait(350); carries++ }
  const log = await p.evaluate(() => window.__film.log.splice(0)), by = {}; for (const l of log) { (by[l.name] ??= []).push(l.gain) }
  out.push(`played ${played}: ${carries} carries there and back; ` + Object.entries(by).map(([n, g]) => `${n} ${g.length}x at ${(g.reduce((a, b) => a + b, 0) / g.length).toFixed(3)}`).join(', ')) }
return out.join('\n')
