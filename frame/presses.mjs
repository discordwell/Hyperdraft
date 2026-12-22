// Presses every thing on every board, once and again and as a double click, without moving: what was sent? node presses.mjs <port> <size> [games]
import { open } from '~/tools/browse.mjs'
const [, , port, size, ...only] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), touch = size === 'phone'
const games = only.length ? only : ['cats', 'clankers', 'draft', 'finance', 'hearthstone', 'kindling', 'minecraft', 'mtg', 'pokemon', 'scp', 'yugioh']
const { page, close } = await open({ size, delay: 0 })
page.on('pageerror', (e) => console.log('PAGE ERROR', String(e).slice(0, 160)))
await page.goto(base + '/draft'); await wait(300)
for (const game of games) {
  let pressed = 0, boards = 0; const sent = [], kinds = new Set()
  for (const depth of [1, 5, 11]) try {
    const id = await page.evaluate(async ([game, all, depth]) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(all)); localStorage.setItem('hyperdraft:table:pace', '"fast"')
      const post = async (p, b) => (await fetch('/api/table' + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
      let p = await post('', { game, level: 'regular', seed: 5 + depth }), n = 0
      for (let i = 0; i < 160 && !p.over; i++) {
        if (p.turn !== 'you') { p = await (await fetch(`/api/table/${p.id}?since=${p.last}&wait=20`)).json(); continue }
        if (n++ >= depth) break
        const ok = p.moves.filter((m) => !m.why_not && !/^(toss|mark|stop|swap|hold)$/.test(m.kind)), src = ok.filter((m) => m.source)
        const go = (n % 4 && src.length ? src : ok)[(n * 7) % (n % 4 && src.length ? src : ok).length] ?? p.moves.find((m) => !m.why_not); p = await post(`/${p.id}/move`, { move: go.id, at: p.last })
      }
      return p.over ? null : p.id }, [game, games, depth])
    if (!id) continue
    const posts = []; const on = (r) => { if (r.method() === 'POST' && r.url().endsWith('/move')) posts.push(r.postData()) }; page.on('request', on)
    await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 30000 }); await wait(3500); boards++
    const at = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}?since=999999`)).json(); return p.moves.filter((m) => !m.why_not).map((m) => [m.source, m.targets[0] ?? null, m.kind]) }, id)
    const moves = await at(), marks = new Set(moves.filter((m) => /^(toss|mark|stop|swap)$/.test(m[2])).flatMap((m) => [m[0], m[1]]))
    const things = await page.evaluate(() => [...new Set([...document.querySelectorAll('.t-play [data-thing]:not([data-ghost])')].map((e) => e.dataset.thing))])
    for (const t of things) {
      if (marks.has(t)) continue
      const p = await page.evaluate((id) => { for (const e of document.querySelectorAll('.t-play [data-thing]:not([data-ghost])')) { if (e.dataset.thing !== id) continue; const r = e.getBoundingClientRect(); if (!r.width) continue
        for (const [a, b] of [[.5, .5], [.3, .4], [.15, .5], [.7, .4], [.5, .2], [.12, .85]]) { const x = r.left + r.width * a, y = r.top + r.height * b; if (document.elementFromPoint(x, y)?.closest('[data-thing]') === e) return { x, y } } } return null }, t)
      if (!p) continue
      const own = moves.some((m) => m[0] === t); kinds.add(own ? 'usable' : 'other')
      const press = async () => { if (touch) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y) }
      if (touch) await press(); else await page.mouse.dblclick(p.x, p.y)
      pressed++; if (own) { await wait(420); await press(); pressed++ }
      await wait(60); await page.keyboard.press('Escape'); await wait(20)
      if (posts.length) { sent.push(`${await page.evaluate((i) => document.querySelector(`[data-thing="${CSS.escape(i)}"]`)?.getAttribute('aria-label') ?? i, t)}: ${posts.join(' ')}`); posts.length = 0; break }
    }
    page.off('request', on)
  } catch (e) { sent.push('ERROR ' + String(e).slice(0, 140)) }
  console.log(game, size, `boards ${boards} presses ${pressed} sent ${sent.length}`, sent.join(' | '))
}
await close()
