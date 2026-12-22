import { open } from '~/tools/browse.mjs'
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), base = `http://127.0.0.1:8101`, all = ['cats', 'clankers', 'depths', 'draft', 'finance', 'hearthstone', 'kindling', 'minecraft', 'mtg', 'pokemon', 'scp', 'yugioh']
for (const size of ['desk', 'phone']) { const { page, close } = await open({ size, delay: 0 }); await page.goto(base + '/draft')
  for (const game of process.argv[2] ? process.argv[2].split(',') : all) try { const id = await page.evaluate(async ([game, all]) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(all)); localStorage.setItem('hyperdraft:table:pace', '"fast"')
      const post = async (p, b) => (await fetch('/api/table' + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
      let p = await post('', { game, level: 'regular', seed: 7 }), n = 0
      for (let i = 0; i < 80 && !p.over && n < 4; i++) { if (p.turn !== 'you') { p = await (await fetch(`/api/table/${p.id}?since=${p.last}&wait=20`)).json(); continue } n++
        const ok = p.moves.filter((m) => !m.why_not), go = ok.find((m) => /keep|done|end/.test(m.kind)) ?? ok[0]; p = await post(`/${p.id}/move`, { move: go.id, at: p.last }) } return p.id }, [game, all])
    await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(3500)
    console.log(size, game, await page.evaluate(() => { const h = document.querySelector('.t-hand'); if (!h) return 'no hand'; const r = h.getBoundingClientRect(), cs = [...h.querySelectorAll('[data-thing]')].map((c) => c.getBoundingClientRect()).filter((c) => c.width); return `hand box top ${Math.round(r.top)} left ${Math.round(r.left)} ${Math.round(r.width)}x${Math.round(r.height)}; cards top ${Math.round(Math.min(...cs.map((c) => c.top)))} left ${Math.round(Math.min(...cs.map((c) => c.left)))} right ${Math.round(Math.max(...cs.map((c) => c.right)))} (${cs.length})` })) } catch (e) { console.log(size, game, String(e).slice(0, 100)) }
  await close() }
