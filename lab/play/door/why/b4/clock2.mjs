// clock.mjs <port> <games> <level> : how long the other side's turn really takes in the page at normal pace, from the click on End turn until one may choose again.
import { open } from '~/tools/browse.mjs'
const [, , port, games, level = 'hard'] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), t00 = Date.now()
await Promise.all(games.split(',').map(async (game, k) => {
  const { page, close } = await open({ size: 'desk', delay: 60 }); await page.goto(base)
  const id = await page.evaluate(async ([game, level]) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game, level, seed: 5 }) })).json()).id }, [game, level])
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play')
  await page.evaluate(() => { window.__n = 0; const f = () => { window.__n++; requestAnimationFrame(f) }; f(); window.__w = 0; const st = window.setTimeout })
  const now = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=999999`)).json(); return { last: p.last, turn: p.turn, over: p.over, moves: p.moves.filter((m) => !m.why_not) } }, id)
  const free = () => page.evaluate(() => { const e = document.querySelector('.t-play'); return !!e && !e.hasAttribute('data-watching') })
  const took = []
  while (Date.now() - t00 < 60000) {
    for (let i = 0; i < 300 && !(await free()); i++) await wait(50)
    const s = await now(); if (s.over) break; if (s.turn !== 'you') { await wait(100); continue }
    const m = s.moves.find((x) => /end|pass|done/.test(x.kind)), t = Date.now()
    if (m) { const b = page.locator('.t-controls .t-end').first(); if (await b.count()) await b.click({ timeout: 2500 }).catch(() => {}); await wait(150); if ((await now()).last === s.last) await b.click({ timeout: 1500 }).catch(() => {}) }
    if (!m || (await now()).last === s.last) { const x = m ?? s.moves[0]; await page.evaluate(async ([i, m, at]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move: m, at }) }) }, [id, x.id, s.last]); await page.reload(); await page.waitForSelector('.t-play'); await page.evaluate(() => { window.__n = 0; const f = () => { window.__n++; requestAnimationFrame(f) }; f() }); continue }
    const n0 = await page.evaluate(() => window.__n ?? 0), tn = Date.now(); let quiet = 0; while (Date.now() - t < 60000) { const n = await free(); if (n) { if (!quiet) quiet = Date.now(); if (Date.now() - quiet > 500) break } else quiet = 0; await wait(50) }
    const n = await now(); const fps = ((await page.evaluate(() => window.__n ?? 0)) - n0) / ((Date.now() - tn) / 1000); took.push([(quiet - t) / 1000, n.last - s.last, fps])
  }
  console.log(game, level, took.map(([a, b, f]) => `${a.toFixed(1)}s/${b} steps@${f.toFixed(0)}fps`).join(' ')); await close()
}))
