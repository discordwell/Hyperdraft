// climb.mjs <port> <size> <tag> <thieves|guards> [seed]: stills of the crew on the ladder, yours or theirs
import { open } from '~/tools/browse.mjs'
import { film, listenIn } from '~/tools/film.mjs'
const [, , port, size, tag, side, seed = '5'] = process.argv
const base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), touch = size === 'phone'
const { page, problems, close } = await open({ size }); await listenIn(page)
await page.goto(`${base}/draft`)
const you = side === 'guards' ? ['nightshift', 'wreckers'] : ['wreckers', 'corridor']
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'scp', level: 'regular', seed: +seed, deck: you[0], foe_deck: you[1] })
const api = (path, body) => page.evaluate(async ([p, b]) => { const r = await fetch(p, b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : undefined); return r.json() }, [path, body])
const mine = async () => { let p = await api(`/api/table/${id}`); for (let i = 0; i < 200 && p.turn !== 'you' && !p.over; i++) { await wait(150); p = await api(`/api/table/${id}`) } return p }
if (side === 'thieves') { // a turn or two, for a crew
  for (let n = 0; n < 12; n++) {
    const p = await mine(), b = p.steps.at(-1).board, ok = p.moves.filter((m) => !m.why_not), crew = ok.find((m) => m.kind === 'play' && b.cards[m.source]?.kind === 'crew')
    if (b.you.table.length > 1 && b.you.actions > 1) break
    const m = crew ?? ok.find((m) => m.kind === 'draw' || m.kind === 'drop') ?? ok.find((m) => m.kind === 'gain') ?? ok.find((m) => m.kind === 'end_turn') ?? ok[0]
    await api(`/api/table/${id}/move`, { move: m.id, at: p.last })
  }
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.scp-light[data-lit]', { timeout: 40000 }); await wait(3500)
  const cells = await page.locator('.scp-cell[data-can=spot]').all(); let i = 0
  for (const c of cells.slice(0, 5)) {
    const r = await c.boundingBox(), at = [r.x + r.width / 2, r.y + r.height / 2]
    touch ? await page.touchscreen.tap(...at) : await page.mouse.click(...at); await wait(900); await page.screenshot({ path: `shots/${tag}-0/up${i++}.png` })
    if (i === Math.min(5, cells.length)) { // and in
      const f = await film(page, `shots/${tag}-0`); f.mark('go'); await wait(300); touch ? await page.touchscreen.tap(...at) : await page.mouse.click(...at); await wait(2600); console.log(JSON.stringify(await f.end()))
    }
  }
} else for (let turn = 0; turn < 7; turn++) {
  let p = await mine()
  for (let n = 0; n < 12; n++) {
    const ok = p.moves.filter((m) => !m.why_not), m = ok.find((m) => m.kind === 'lay') ?? ok.find((m) => m.kind === 'heat') ?? ok.find((m) => ['drop', 'leave', 'draw'].includes(m.kind))
    if (!m) break
    await api(`/api/table/${id}/move`, { move: m.id, at: p.last }); p = await mine()
  }
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.scp-light[data-lit]', { timeout: 40000 }); await wait(2000)
  const f = await film(page, `shots/${tag}-0`); f.mark('end turn'); touch ? await page.locator('.t-end').tap() : await page.locator('.t-end').click()
  await wait(1200)
  const seen = await page.waitForFunction(() => document.querySelector('.scp-body[data-way]') ? 'climbs' : !document.querySelector('.t-play').hasAttribute('data-watching') && 'mine', null, { timeout: 40000 }).then((h) => h.jsonValue(), () => 'nothing')
  console.log(turn, seen)
  if (seen === 'climbs') { f.mark('climbs'); await wait(450); await page.screenshot({ path: `shots/${tag}-0/theirs.png` }); await wait(4000) }
  const told = await f.end(); if (seen === 'climbs') { console.log(JSON.stringify(told)); break }
}
console.log([...new Set(await problems())].slice(0, 6).join('\n')); await close()
