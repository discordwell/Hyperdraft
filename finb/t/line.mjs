process.env.STAY='1'
const [,, name, size, moves, seed, deck, foe, port] = process.argv
const { page, shot, get, id, base, problems, close } = await import('/tmp/finb/t/see.mjs')
const post = async (u, b) => (await fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
for (let k = 0; k < 3; k++) { const s = await get(); const m = s.moves.find(m => m.kind === 'send' && !m.why_not); if (m) await post(`/api/table/${id}/move`, { move: m.id, at: s.last }) }
await page.reload(); await page.waitForSelector('.t-play'); await page.waitForTimeout(2500); await shot(name + '-line')
if (size === 'desk') { await page.locator('.t-end').hover(); await page.waitForTimeout(800); await shot(name + '-over') }
await page.locator('.t-end').click(); for (let i = 0; i < 6; i++) { await page.waitForTimeout(i ? 260 : 700); await shot(`${name}-hit${i}`) }
console.log(await problems()); await close()
