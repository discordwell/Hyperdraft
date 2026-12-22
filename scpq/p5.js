await idle()
for (let i = 0; i < 12; i++) { const p = await page_(); if (p.turn === 'you' && (await st()).match(/hand([67]):/)) break; await move((p.moves.find((m) => m.kind === 'draw') ?? p.moves.find((m) => m.kind === 'end_turn') ?? p.moves.find((m) => !m.why_not)).id); await wait(800); await idle() }
await wait(1500)
const cards = page.locator('.scp-hand .t-hand-card'), n = await cards.count(), out = [n]
const free = async (name) => { out.push(name + ' ' + await page.evaluate(() => [...document.querySelectorAll('.scp-controls button, .t-controls button')].map((e) => { const r = e.getBoundingClientRect(); const bad = [0.1, 0.5, 0.9].filter((k) => !document.elementFromPoint(r.left + r.width * k, r.top + r.height / 2)?.closest('button')); return `${e.textContent.trim()}:${bad.length ? 'COVERED' : 'free'}` }).join(', '))); await shot('lift-' + name) }
for (const i of [0, n - 1]) {
  const b = await cards.nth(i).boundingBox()
  await page.touchscreen.tap(b.x + b.width - 14, b.y + 60); await wait(500); await free('tap' + i)
  const pb = await page.locator('.t-controls .t-end').boundingBox(); await page.touchscreen.tap(pb.x + pb.width / 2, pb.y + pb.height / 2); await wait(500); await free('back' + i)
}
return out.join('\n')
