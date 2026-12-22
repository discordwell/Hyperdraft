// signs.mjs <port> <size> <name>: a board with every lasting sign on it, by changing what the server sends
import { open } from '~/tools/browse.mjs'
const [, , port, size, name] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, shot, problems, close } = await open({ size, delay: 0 })
await page.goto(`${base}/draft/hearthstone`); await page.waitForSelector('.t-start')
const mk = async (deck, foe, seed, n) => page.evaluate(async ([deck, foe, seed, n]) => {
  localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['hearthstone']))
  const post = async (p, b) => (await fetch(p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
  const m = await post('/api/table', { game: 'hearthstone', level: 'regular', seed, deck, foe_deck: foe })
  for (let i = 0; i < n; i++) {
    const p = await (await fetch(`/api/table/${m.id}?since=999999`)).json(); if (p.over) break
    if (p.turn !== 'you') { await new Promise((r) => setTimeout(r, 150)); i--; continue }
    const rank = (x) => ({ play: 0, burn: 2, power: 3, pick: 0, done: 5, end: 6, attack: 8, take: 9, toss: 9 }[x.kind] ?? 4)
    const mv = p.moves.filter((x) => !x.why_not).sort((a, b) => rank(a) - rank(b))[0]; await post(`/api/table/${m.id}/move`, { move: mv.id, at: p.last })
  }
  return m.id
}, [deck, foe, seed, n])
const id = await mk('Hunter', 'Paladin', 5, 12)
await page.route('**/api/table/**', async (route) => {
  const r = await route.fetch(), text = await r.text(); let body
  try { body = JSON.parse(text) } catch { return route.fulfill({ response: r, body: text }) }
  for (const s of body.steps ?? []) {
    const b = s.board, all = Object.entries(b.cards).filter(([k, c]) => c.kind === 'minion' && ![...b.you.minions, ...b.foe.minions].includes(k)).map(([k]) => k)
    const take = (who, n) => { while (b[who].minions.length < n && all.length) { const k = all.pop(); if (b.you.hand.includes(k)) continue; b[who].minions.push(k) } }
    take('you', 5); take('foe', 5)
    const S = [['Taunt'], ['Shield'], ['Stealth'], ['Lifesteal', 'Poison', 'Windfury'], ['Taunt', 'Shield', 'Rush']]
    for (const who of ['you', 'foe']) b[who].minions.forEach((k, i) => { const c = b.cards[k]; Object.assign(c, { keywords: S[(i + (who === 'foe' ? 2 : 0)) % 5], frozen: i === 3, max_health: (c.printed_health ?? 3) + (i === 1 ? 2 : 0), can_attack: who === 'you' ? i % 2 === 0 : true, new: i === 4 }); c.health = i === 0 ? Math.max(1, c.max_health - 1) : i === 2 ? 1 : c.max_health })
    if (process.env.FOES) b.active = 'foe'
    b.you.armor = 3; b.foe.armor = 12
  }
  route.fulfill({ response: r, body: JSON.stringify(body) })
})
page.on('pageerror', (e) => console.log('pageerror', String(e).slice(0, 400)))
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(4500); await shot(name); console.log(await problems()); await close()
