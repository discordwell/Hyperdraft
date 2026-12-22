// Pictures of the lower right corner at your own turn's End button: node endpic.mjs <port> games...
import { open } from '~/tools/browse.mjs'
const [, , port, ...games] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (const size of ['desk', 'phone']) {
  const { page, shot, close } = await open({ size, delay: 0 })
  await page.goto(base + '/draft'); await wait(400)
  for (const game of games) try {
    const id = await page.evaluate(async ([game, all]) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(all)); localStorage.setItem('hyperdraft:table:pace', '"fast"')
      const post = async (p, b) => (await fetch('/api/table' + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
      let p = await post('', { game, level: 'regular', seed: 5 }), n = 0
      for (let i = 0; i < 120 && !p.over; i++) {
        if (p.turn !== 'you') { p = await (await fetch(`/api/table/${p.id}?since=${p.last}&wait=20`)).json(); continue }
        const ok = p.moves.filter((m) => !m.why_not), end = ok.find((m) => /^end/.test(m.kind)), keep = ok.find((m) => /keep|done|ready|pass|back/.test(m.kind) && !m.placement)
        if (end && ++n > 5) break
        const go = end ? ok.find((m) => m.source && m.kind !== 'attack') ?? end : keep ?? ok[0]; p = await post(`/${p.id}/move`, { move: go.id, at: p.last })
      }
      return p.id }, [game, games])
    await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 30000 }); await page.waitForSelector('.t-controls .t-end:not([data-quiet])', { timeout: 45000 }); await wait(3000); await shot(`end-${game}-${size}`)
  } catch (e) { console.log(game, size, String(e).slice(0, 200)) }
  await close()
}
