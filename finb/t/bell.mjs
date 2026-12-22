// the same position as pv.mjs, with the mouse on End turn
process.env.STAY = '1'
const { page, close, problems } = await import('/tmp/finb/t/see.mjs')
const post = async (u, b) => (await fetch('http://127.0.0.1:8301' + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
const { id, get } = await import('/tmp/finb/t/see.mjs'); let s = await get(); await post(`/api/table/${id}/move`, { move: s.moves.find((m) => m.kind === 'end').id, at: s.last })
for (let k = 0; k < 100; k++) { const n = await get(); if (n.turn === 'you' && n.last > s.last + 1) break; await page.waitForTimeout(100) }
await page.screenshot({ path: 'shots/bell-zero.png' }); await page.reload(); await page.waitForSelector('.t-play'); await page.waitForTimeout(3000); const r = await page.locator('.t-controls .t-end').boundingBox(); await page.mouse.move(r.x + 40, r.y + 60); await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 4 }); await page.waitForTimeout(1200)
await page.screenshot({ path: 'shots/bell.png' }); console.log(await page.locator('.fi-toll, .fi-sum, .t-reminder').allInnerTexts(), await problems()); await close()
