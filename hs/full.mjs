// full.mjs <port> <size> <name> <hand> <mine> <theirs> [deckLeft]: a crowded board, by copying cards in what the server sends
import { open } from '~/tools/browse.mjs'
const [, , port, size, name, hand, mine, theirs, left = '3'] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, shot, problems, close } = await open({ size, delay: 0 })
await page.goto(`${base}/draft/hearthstone`); await page.waitForSelector('.t-start', { timeout: 60000 })
const id = await page.evaluate(async () => {
  localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['hearthstone']))
  const post = async (p, b) => (await fetch(p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
  const m = await post('/api/table', { game: 'hearthstone', level: 'regular', seed: 5, deck: 'Hunter', foe_deck: 'Paladin' })
  for (let i = 0; i < 12; i++) {
    const p = await (await fetch(`/api/table/${m.id}?since=999999`)).json(); if (p.over) break
    if (p.turn !== 'you') { await new Promise((r) => setTimeout(r, 150)); i--; continue }
    const rank = (x) => ({ play: 0, burn: 2, power: 3, pick: 0, done: 5, end: 6, attack: 8, take: 9, toss: 9 }[x.kind] ?? 4)
    const mv = p.moves.filter((x) => !x.why_not).sort((a, b) => rank(a) - rank(b))[0]; await post(`/api/table/${m.id}/move`, { move: mv.id, at: p.last })
  }
  return m.id
})
await page.route('**/api/table/**', async (route) => {
  const r = await route.fetch(), text = await r.text(); let body
  try { body = JSON.parse(text) } catch { return route.fulfill({ response: r, body: text }) }
  for (const s of body.steps ?? []) {
    const b = s.board, known = Object.entries(b.cards).filter(([, c]) => c.kind === 'minion')
    const grow = (list, n, pool, tag) => { for (let i = 0; list.length < n; i++) { const [k, c] = pool[i % pool.length], id = `${tag}${i}`; b.cards[id] = { ...c, id }; list.push(id) } while (list.length > n) list.pop() }
    const any = Object.entries(b.cards).filter(([, c]) => c.name && ['minion', 'spell', 'weapon'].includes(c.kind))
    grow(b.you.hand, +hand, any, 'h'); grow(b.you.minions, +mine, known, 'm'); grow(b.foe.minions, +theirs, known.slice().reverse(), 'f')
    b.you.deck = +left; b.foe.deck = +left; if (b.you.next_turn_draw_hurts !== undefined) b.you.next_turn_draw_hurts = +left < 2 ? 3 : 0
  }
  route.fulfill({ response: r, body: JSON.stringify(body) })
})
page.on('pageerror', (e) => console.log('pageerror', String(e).slice(0, 400)))
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 60000 }); await wait(3500)
for (let i = 0; i < 80; i++) { const n = await page.evaluate(() => document.querySelectorAll('.hs-glass:not([data-ready])').length); if (!n) break; await wait(250) }
await wait(800); await shot(name); console.log(name, await problems())
await close()
