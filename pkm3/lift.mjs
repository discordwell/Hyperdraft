import { match, W } from './lib.mjs'
let m, s
for (let seed = 1; seed < 9 && !s; seed++) { m = await match({ size: 'phone', deck: 'Festival', foe: 'Dragapult', seed }); s = await m.until((s) => s.board.turn > 1 && s.board.you.hand.length >= 7 && s.moves.some((x) => x.kind === 'end'), { attack: 9.5, play: 9.2 }); if (!s) await m.close() }
if (!s) { console.log('none'); process.exit() }
await m.show()
const ids = await m.page.evaluate(() => [...document.querySelectorAll('.pk-hand [data-thing]')].map((e) => e.dataset.thing))
const free = () => m.page.evaluate(() => [...document.querySelectorAll('.t-controls button')].map((b) => { const r = b.getBoundingClientRect(); const pts = [[.5, .5], [.1, .5], [.9, .5], [.5, .15], [.5, .85], [.1, .85], [.9, .85]]; return [b.innerText.replace(/\s+/g, ' ').slice(0, 24), pts.filter(([x, y]) => { const e = document.elementFromPoint(r.left + r.width * x, r.top + r.height * y); return e && b.contains(e) }).length] }))
console.log(ids.length, 'rest', JSON.stringify(await free()))
for (const [i, id] of [[0, ids[0]], [ids.length - 1, ids.at(-1)], [ids.length - 2, ids.at(-2)]]) { const p = await m.thing(id, 0.2, 0.5); await m.tap(p); await W(700); console.log('lifted', i, JSON.stringify(await free())); await m.page.screenshot({ path: `/tmp/pkm3/shots/lift-${i}.png` }); const back = m.page.locator('.t-end[data-quiet]'); if (await back.count()) await back.click(); await W(600); console.log('back', JSON.stringify(await free())); await m.page.screenshot({ path: `/tmp/pkm3/shots/lift-${i}-z.png` }) }
await m.close()
