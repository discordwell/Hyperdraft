// One picture of every game's board at your turn, desk and phone: node look11.mjs <port> <out prefix> [games...]
import { open } from '~/tools/browse.mjs'
const [, , port, out, ...only] = process.argv, base = `http://127.0.0.1:${port}`
const games = only.length ? only : ['cats', 'clankers', 'draft', 'finance', 'hearthstone', 'kindling', 'minecraft', 'mtg', 'pokemon', 'scp', 'yugioh']
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (const size of ['desk', 'phone']) {
  const { page, shot, close } = await open({ size, delay: 0 })
  await page.goto(base + '/draft'); await wait(500)
  for (const game of games) try {
    const id = await page.evaluate(async ([game, all]) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(all)); localStorage.setItem('hyperdraft:table:pace', '"fast"')
      const post = async (p, b) => (await fetch('/api/table' + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
      let p = await post('', { game, level: 'regular', seed: 5 })
      for (let i = 0; i < 80 && !p.over; i++) {
        if (p.turn !== 'you') { p = await (await fetch(`/api/table/${p.id}?since=${p.last}&wait=20`)).json(); continue }
        const ok = p.moves.filter((m) => !m.why_not), first = ok.find((m) => /keep|done|ready|stop$/.test(m.kind) && !m.placement) ?? (p.ask === 'main' ? null : ok[0])
        if (!first && i > 0) break
        const go = first ?? ok.find((m) => m.source) ?? ok[0]
        p = { ...(await post(`/${p.id}/move`, { move: go.id, at: p.last })) }
      }
      return p.id }, [game, games])
    await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 30000 }); await wait(4500); await shot(`${out}-${game}-${size}`)
  } catch (e) { console.log(game, size, String(e).slice(0, 200)) }
  await close()
}
