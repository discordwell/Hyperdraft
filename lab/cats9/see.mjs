// see.mjs <desk|phone> <name> <moves> [deck] [foe] [seed] : plays <moves> moves of mine through the API, opens the page there, takes pictures.
//   DO="hover:sel;tap:sel;hold:sel;wait:ms;shot:name;drag:sel>sel" further steps, each on the page. HIGH/WIDE another window. ID=... an old match
import { open, SIZES } from '~/tools/browse.mjs'
import { film } from '~/tools/film.mjs'
let f = null
const [, , size, name, moves = '0', deck, foe, seed = '7'] = process.argv, base = process.env.BASE ?? 'http://127.0.0.1:9695', wait = (ms) => new Promise((r) => setTimeout(r, ms))
if (process.env.HIGH) SIZES[size].height = Number(process.env.HIGH); if (process.env.WIDE) SIZES[size].width = Number(process.env.WIDE)
const j = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})).json()
let id = process.env.ID
if (!id) {
  id = (await j('/api/table', { game: 'cats', level: 'regular', seed: Number(seed), ...(deck ? { deck } : {}), ...(foe ? { foe_deck: foe } : {}) })).id
  const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null
  for (let n = 0; n < Number(moves); ) {
    const p = await j(`/api/table/${id}?since=0`); if (p.over || (process.env.UNTIL && p.turn === 'you' && p.steps.at(-1)?.board.phase === process.env.UNTIL)) break
    if (p.turn !== 'you') { await wait(150); continue }
    const can = p.moves.filter((m) => !m.why_not), m = (only && can.find((x) => only.test(x.label))) ?? can[(n * 7 + 3) % can.length]
    await j(`/api/table/${id}/move`, { move: m.id, at: p.last }); n++
  }
  for (let i = 0; i < 60; i++) { const p = await j(`/api/table/${id}?since=0`); if (p.over || p.turn === 'you') break; await wait(150) }
}
console.log('id', id)
const cards = async () => { const p = await j(`/api/table/${id}?since=0`), out = new Map(); for (const st of p.steps) for (const c of Object.values(st.board.cards)) if (c.kind === 'cat') out.set(c.key, c); return [...out.values()].sort((a, b) => (/pomf|carnage|ottoman/.test(b.key) - /pomf|carnage|ottoman/.test(a.key))) }
const { page, problems, close } = await open({ size, delay: 0 })
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])); localStorage.setItem('hyperdraft:table:lesson', JSON.stringify({ cats: null })) } catch { /* */ } })
if (process.env.SEAT) await page.route(`**/api/table/${id}?since=*`, async (route) => { // SEAT="you.couch=3,foe.couch=10": so many cats lie there
  const answer = await route.fetch(), p = await answer.json()
  for (const step of p.steps) { const b = step.board; let ids = Object.keys(b.cards).filter((k) => k[0] === '~'); const all = await cards()
    for (const part of process.env.SEAT.split(',')) { const [path, n] = part.split('='), [who, place] = path.split('.'); const mine = all.splice(0, Number(n)); for (const c of mine) b.cards['x' + c.key] = c; b[who][place] = mine.map((c) => 'x' + c.key); b[who].counts[place] = Number(n) } }
  await route.fulfill({ response: answer, json: p }) })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 30000 }); await wait(Number(process.env.WAIT ?? 4500))
const mid = async (sel) => { const b = await page.locator(sel).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height * 0.45] }
const shot = (n) => page.screenshot({ path: `~/lab/cats9/shots/${name}${n ? `-${n}` : ''}.png` })
await shot('')
for (const step of (process.env.DO ?? '').split(';').filter(Boolean)) {
  const [what, ...r] = step.split(':'), arg = r.join(':')
  if (what === 'hover') { const [x, y] = await mid(arg); await page.mouse.move(x, y, { steps: 3 }); await wait(500) }
  if (what === 'tap') { const [x, y] = await mid(arg); await (size === 'phone' ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)); await wait(500) }
  if (what === 'hold') { const [x, y] = await mid(arg), c = await page.context().newCDPSession(page); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await wait(900); await shot('holding'); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(400) }
  if (what === 'drag') { const [a, b] = arg.split('>'), [x, y] = await mid(a), [u, v] = await mid(b); await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(u, v, { steps: 14 }); await wait(600) }
  if (what === 'drop') { await page.mouse.up(); await wait(200) }
  if (what === 'film') { f = await film(page, `~/lab/cats9/film-${name}`, { width: size === 'phone' ? 390 : 1000 }); f.mark('film') }
  if (what === 'mark') f.mark(arg)
  if (what === 'cut') { const out = await f.end(); console.log(JSON.stringify(out).slice(0, 200)) }
  if (what === 'wait') await wait(Number(arg))
  if (what === 'shot') await shot(arg)
  if (what === 'key') await page.keyboard.press(arg)
}
for (const p of await problems()) console.log(p); await close()
