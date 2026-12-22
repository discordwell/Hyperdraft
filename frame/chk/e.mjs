// The Undo and Hearth reminder with real play: play each game through the server to its last cards and look.
import { start, wait, GAMES } from './lib.mjs'
const [, , ...only] = process.argv
const b = await start('desk'), { page } = b
for (const g of only.length ? only : GAMES) for (const seed of [3, 4]) try {
  // play on until my deck holds five or fewer, and further until a preview of one of my moves empties it
  const r = await page.evaluate(async ([game, seed]) => {
    const post = async (p, x) => (await fetch('/api/table' + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(x) })).json()
    let p = await post('', { game, level: 'regular', seed }), board = p.steps.at(-1).board, low = null
    const left = (b) => { const d = b.you.library ?? b.you.deck; return Array.isArray(d) ? d.length : d }
    const curve = []; let t0 = Date.now()
    for (let i = 0; i < 900 && !p.over && Date.now() - t0 < 50000; i++) {
      board = p.steps.at(-1)?.board ?? board
      if (p.turn !== 'you') { p = await (await fetch(`/api/table/${p.id}?since=${p.last}&wait=20`)).json(); continue }
      const n = left(board); if (curve.at(-1) !== n) curve.push(n)
      if (n !== undefined && n <= 5 && !low) low = { n }
      const ok = p.moves.filter((m) => !m.why_not)
      if (n !== undefined && n >= 1 && n <= 4) for (const m of ok.slice(0, 40)) { const s = await post(`/${p.id}/preview`, { move: m.id, at: p.last }); if (s.ok && left(s.board) === 0) return { id: p.id, n, m: { id: m.id, label: m.label, kind: m.kind, source: m.source }, curve } }
      const own = ok.filter((m) => m.source && m.kind !== 'attack' && !/toss|mark|stop|swap|hold/.test(m.kind)), end = ok.find((m) => /end|pass|done|keep/.test(m.kind))
      const go = (i % 5 && own.length ? own[i % own.length] : null) ?? end ?? ok[i % ok.length]
      p = await post(`/${p.id}/move`, { move: go.id, at: p.last })
    }
    return { none: true, curve, over: p.over, id: p.id } }, [g, seed])
  if (r.none) { console.log(g, seed, JSON.stringify({ curve: r.curve.slice(-8), over: r.over })); continue }
  await b.go(r.id)
  const piles = await page.evaluate(() => [...document.querySelectorAll('.t-pile')].map((e) => [e.getAttribute('aria-label'), e.dataset.low ?? null, e.querySelector('.t-pile-count')?.textContent]))
  let how = null; const btn = page.locator(`[data-move="${r.m.id.replace(/"/g, '\\"')}"]`)
  if (await btn.count()) { await btn.first().hover(); how = 'button' } else if (r.m.kind.match(/end|pass/) && await page.locator('.t-end').count()) { await page.locator('.t-end').first().hover(); how = 'end' }
  else if (r.m.source) { const s = await b.spot(r.m.source); if (s) { const f = await b.free(); await page.mouse.move(s.x, s.y); await page.mouse.down(); await page.mouse.move((s.x + f.x) / 2, (s.y + f.y) / 2); await page.mouse.move(f.x, f.y); how = 'held' } }
  await wait(1500); const says = await page.evaluate(() => [...document.querySelectorAll('.t-note')].map((e) => { const r = e.getBoundingClientRect(); return [e.textContent, Math.round(r.left), Math.round(r.top)] })); await b.shot(`e-${g}`); if (how === 'held') { await page.keyboard.press('Escape'); await page.mouse.up() }
  console.log(g, seed, JSON.stringify({ left: r.n, move: r.m.label, how, says, piles })); break
} catch (e) { console.log(g, 'ERR', String(e).slice(0, 200)) }
console.log('errors', b.errors); await b.close()
