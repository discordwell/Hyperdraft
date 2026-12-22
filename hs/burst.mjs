// burst.mjs <port> <size> : one match on the page; pictures of a held burn, a burn released, a kill, the foe's turn in steps
import { open } from '~/tools/browse.mjs'
const [, , port, size, seed = '5', deck = 'Hunter', foe = 'Paladin'] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, shot, problems, close } = await open({ size, delay: 40 })
page.on('pageerror', (e) => console.log('pageerror', String(e).slice(0, 400)))
await page.goto(`${base}/draft/hearthstone`); await page.waitForSelector('.t-start')
const id = await page.evaluate(async ([deck, foe, seed]) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['hearthstone'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'hearthstone', level: 'regular', seed, deck, foe_deck: foe }) })).json()).id }, [deck, foe, Number(seed)])
const now = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=999999`)).json(); return { last: p.last, turn: p.turn, over: p.over, moves: p.moves.filter((m) => !m.why_not) } }, id)
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(3500); await shot(`b-${size}-mulligan`)
const mid = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, sel)
const yours = async () => { for (let i = 0; i < 200; i++) { const s = await now(); if (s.over) return s; if (s.turn === 'you' && !(await page.evaluate(() => document.querySelector('.t-play').hasAttribute('data-watching')))) return s; await wait(150) } }
const drag = async (from, to, name, hold = 420, after = [90, 200, 420, 700]) => {
  await page.mouse.move(from.x, from.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(from.x + (to.x - from.x) * i / 8, from.y + (to.y - from.y) * i / 8); await wait(16) }
  await wait(hold); if (name) await shot(`b-${size}-${name}-hold`); await page.mouse.up(); let t = 0; if (name) for (const a of after) { await wait(a - t); t = a; await shot(`b-${size}-${name}-${a}`) }
}
const done = {}
let foeSeen = 0
for (let n = 0; n < 60; n++) {
  let s = await yours(); if (!s || s.over) break; await wait(500)
  const by = (k, f = () => true) => s.moves.find((m) => m.kind === k && f(m))
  let m = by('done') ?? by('pick') ?? by('play') ?? by('attack', (x) => /attacks (?!the enemy hero)/.test(x.label)) ?? by('attack') ?? by('burn') ?? by('power') ?? by('end')
  if (['done', 'end'].includes(m.kind)) { await page.click('.t-controls .t-end'); if (m.kind === 'end') { foeSeen++; for (let i = 0; i < (foeSeen === 3 ? 14 : 0); i++) { await wait(330); await shot(`b-${size}-foe${foeSeen}-${String(i).padStart(2, '0')}`) } } continue }
  const from = m.source && await mid(`.t-board [data-thing="${m.source}"]`), to = m.placement ? await mid(m.placement === 'hearth' ? '.hs-kiln' : `[data-place="${m.placement}"]`) : m.targets[0] && await mid(`.t-board [data-thing="${m.targets[0]}"]`)
  if (from && to) { const key = m.kind; const name = (done[key] = (done[key] ?? 0) + 1) <= 2 ? `${key}${done[key]}` : null; await drag(from, to, name)
    if (m.placement && m.targets.length) { await wait(300); const t = await mid(`.t-board [data-thing="${m.targets[0]}"]`); if (t) { await page.mouse.move(t.x, t.y); await wait(400); if (name) await shot(`b-${size}-${name}-target`); await page.mouse.click(t.x, t.y) } } }
  await wait(500); if ((await now()).last === s.last) { console.log('not made', m.label); await page.keyboard.press('Escape'); await page.evaluate(async ([i, move, at]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at }) }) }, [id, m.id, s.last]); await page.reload(); await page.waitForSelector('.t-play'); await wait(800) }
}
console.log(await problems()); await close()
