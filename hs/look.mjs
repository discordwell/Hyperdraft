// look.mjs <port> <desk|phone> <name> <plies> [seed] [deck] [foe] : plays plies of my moves over the API (greedy order), opens the page, takes a picture
import { open } from '~/tools/browse.mjs'
const [, , port, size, name, plies = '0', seed = '7', deck, foe, hoverKind] = process.argv
const base = `http://127.0.0.1:${port}`
const { page, shot, problems, close } = await open({ size, delay: 0 })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
page.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log('console', m.text().slice(0, 300)))
page.on('pageerror', (e) => console.log('pageerror', String(e).slice(0, 400)))
await page.goto(`${base}/draft/hearthstone`); await page.waitForSelector('.t-start', { timeout: 20000 })
const id = await page.evaluate(async ({ body, plies }) => {
  localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['hearthstone']))
  const post = async (p, b) => (await fetch(p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
  const m = await post('/api/table', body)
  for (let i = 0; i < plies; i++) {
    const p = await (await fetch(`/api/table/${m.id}?since=999999`)).json()
    if (p.over) break
    if (p.turn !== 'you') { await new Promise((r) => setTimeout(r, 200)); i--; continue }
    const ok = p.moves.filter((x) => !x.why_not)
    const rank = (x) => ({ play: 0, attack: 1, burn: 2, power: 3, pick: 0, done: 5, end: 6, take: 9, toss: 9 }[x.kind] ?? 4)
    const mv = [...ok].sort((a, b) => rank(a) - rank(b))[0]
    await post(`/api/table/${m.id}/move`, { move: mv.id, at: p.last })
  }
  return m.id
}, { body: { game: 'hearthstone', level: 'regular', seed: Number(seed), ...(deck ? { deck } : {}), ...(foe ? { foe_deck: foe } : {}) }, plies: Number(plies) })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 20000 })
const t0 = Date.now()
await wait(1500); if (process.env.EARLY) await shot(name + '-early')
for (let i = 0; i < 80; i++) { const left = await page.evaluate(() => document.querySelectorAll('.hs-glass:not([data-ready])').length); if (!left) break; await wait(150) }
console.log('glass ready after', Date.now() - t0, 'ms', id)
await wait(900); await shot(name)
console.log(await problems())
await close()
