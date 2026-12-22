import { open } from '~/tools/browse.mjs'
const [, , port, seed = '81', steps = '14'] = process.argv, base = `http://127.0.0.1:${port}`, game = 'scp', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, close } = await open({ size: 'phone', delay: 60 })
await page.goto(base)
const id = await page.evaluate(async ([game, seed]) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([game])); localStorage.setItem('hyperdraft:table:pace', '"fast"')
  return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game, level: 'regular', seed }) })).json()).id }, [game, Number(seed)])
const now = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=999999`)).json(); return { last: p.last, turn: p.turn, over: p.over, moves: p.moves.filter((m) => !m.why_not) } }, id)
await page.addInitScript(() => { window.__f = []; const f = () => { const h = document.querySelector('.t-hand-card[data-held], .t-hand-card[data-raised]'); const all = [...document.querySelectorAll('.t-hand-card')].map((e) => { const r = e.getBoundingClientRect(); return `${e.dataset.thing}${e.dataset.held ? '!' + e.dataset.held : ''}${e.hasAttribute('data-raised') ? '^' : ''}:${Math.round(r.left)},${Math.round(r.top)}${getComputedStyle(e).pointerEvents === 'none' ? 'N' : ''}` }).join(' '); if (window.__f.at(-1)?.[1] !== all) window.__f.push([Math.round(performance.now()), all]); if (window.__f.length > 400) window.__f.splice(0, 200); requestAnimationFrame(f) }; requestAnimationFrame(f)
  for (const n of ['pointerdown', 'pointerup']) addEventListener(n, (e) => window.__f.push([Math.round(performance.now()), `${n} ${e.clientX | 0},${e.clientY | 0} on ${document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-thing]')?.dataset.thing}`]), true) })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play')
const spotOf = (t) => page.evaluate((id) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === id); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, t)
let s, tries = 0
for (let k = 0; k < Number(steps); k++) {
  for (let i = 0; i < 200; i++) { s = await now(); if (s.over || (s.turn === 'you' && !(await page.evaluate(() => document.querySelector('.t-play').hasAttribute('data-watching'))))) break; await wait(100) }
  if (s.over) break; await wait(420)
  for (let round = 0; round < 3; round++) for (const t of [...new Set(s.moves.map((m) => m.source).filter(Boolean))]) {
    const p = await spotOf(t); if (!p || p.y < 660 || p.y > 844) continue; tries++
    await page.touchscreen.tap(p.x, p.y); await wait(90); const q = (await spotOf(t)) ?? p; await page.touchscreen.tap(q.x, q.y); await wait(90)
    if ((await now()).last !== s.last) { console.log('PLAYED', t, JSON.stringify([p, q]), 'after', tries); for (const l of await page.evaluate(() => window.__f.slice(-30))) console.log('  ', l.join(' ')); await close(); process.exit() }
    await page.keyboard.press('Escape'); await page.evaluate(() => document.activeElement?.blur())
  }
  const e = s.moves.find((x) => /draw|end|pass|next|gain|keep|done/.test(x.kind)) ?? s.moves[0]
  await page.evaluate(async ([i, m, at]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move: m, at }) }) }, [id, e.id, s.last]); await page.reload(); await page.waitForSelector('.t-play')
}
console.log('none in', tries); await close()
