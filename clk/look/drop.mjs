// drop.mjs : drags a chassis from the hand to many places of the table, and says where it is played (each undone after)
import { open } from '~/tools/browse.mjs'
const base = 'http://127.0.0.1:8241', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const api = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})).json()
const { page, shot, problems, close } = await open({ size: 'desk', delay: 30 })
await page.goto(`${base}/draft/clankers`); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['clankers'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
const { id } = await api('/api/table', { game: 'clankers', level: 'regular', deck: 'forge', foe_deck: 'bulwark', seed: 52 }); let last = -1, p
const turns = Number(process.argv[2] ?? 9), order = ['build', 'keep', 'hold', 'end']
for (let n = 0; n < 200; n++) { const q = await api(`/api/table/${id}?since=${last}&wait=5`); if (q.steps?.length) p = q; last = q.last; p.last = q.last; p.moves = q.moves; p.turn = q.turn; if (q.over) break; if (q.turn !== 'you') { await wait(30); continue }
  const b = p.steps.at(-1).board, ok = q.moves.filter((m) => !m.why_not); if (b.turn >= turns && b.phase === 'building' && ok.some((m) => m.kind === 'build')) break
  const m = order.flatMap((k) => ok.filter((o) => o.kind === k))[0] ?? ok.find((o) => o.kind === 'end') ?? ok[0]; await api(`/api/table/${id}/move`, { move: m.id, at: q.last }) }
const m = p.moves.find((o) => o.kind === 'build' && !o.why_not); console.log('turn', p.steps.at(-1).board.turn, m?.label, id)
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(2500); await shot('drop')
const at = () => page.evaluate((i) => { const e = [...document.querySelectorAll('.t-board [data-thing]')].find((x) => x.dataset.thing === i), r = e?.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, m.source)
for (const [x, y] of [[1200, 560], [950, 650], [1200, 560], [950, 650], [1200, 560], [1000, 500], [864, 560], [1200,560], [864,470],[1200,560]]) {
  const f = await at(); if (!f) { console.log('card gone'); break }
  const before = (await api(`/api/table/${id}?since=-1`)).last
  await page.mouse.move(f.x, f.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(f.x + (x - f.x) * i / 8, f.y + (y - f.y) * i / 8); await wait(14) } await wait(380)
  const under = await page.evaluate(([x, y]) => document.elementsFromPoint(x, y).map((e) => `${e.className?.baseVal ?? e.className}`.split(' ')[0]).slice(0, 5).join(' < '), [x, y])
  const held = await page.evaluate(() => `${!!document.querySelector('.t-held-card')} ${[...document.querySelectorAll('.t-play *')].filter((e) => e.dataset.aim !== undefined || e.dataset.lit !== undefined).length}`); await page.mouse.up(); await wait(900); const s = await api(`/api/table/${id}?since=-1`), played = s.last !== before
  const choice = await page.locator('.t-choice').count()
  console.log(x, y, 'held', held, played ? 'played' : 'NOT', under, choice ? 'choice' : '', await page.evaluate(() => document.querySelector('.t-play')?.dataset.held ?? ''))
  await page.keyboard.press('Escape'); if (played) { await page.locator('.t-undo').first().click().catch(() => {}); await wait(900) }
}
for (const x of await problems()) console.log('!', x); await close()
