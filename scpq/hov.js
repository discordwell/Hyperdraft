page.setDefaultTimeout(40000)
const api = (path, body) => page.evaluate(async ([path, body]) => (await fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined)).json(), [path, body])
await start({ level: 'regular', seed: 33, deck: 'graves', foe_deck: 'corridor' })
for (let n = 0; n < 12; n++) { await idle(); const p = await page_(), b = (await steps()).pop().board; if (p.over) break; const c = b.cells.find((c) => c.card && c.heat > 0); if (b.turn > 1 && c && b.you.actions > 1) { ctx.c = c.place; break } const m = p.moves.find((m) => m.kind === 'gain' && !m.why_not) ?? p.moves.find((m) => m.kind === 'end_turn') ?? p.moves[0]; await move(m.id); await wait(200) }
await page.reload(); await page.waitForSelector('.t-play'); await wait(1500)
const c = await mid(`.t-board [data-place="${ctx.c}"]`); await page.mouse.move(c.x, c.y); await wait(900); await page.screenshot({ path: 'shots/hovc.png', clip: { x: 1040, y: 210, width: 360, height: 450 } })

return ctx.c
