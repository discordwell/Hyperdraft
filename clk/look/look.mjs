// look.mjs <port> <desk|phone|laptop> <deck> <foe> <seed> <moves,moves,...> [act]   plays through the API up to n of my moves, then shows the page
import { open } from '~/tools/browse.mjs'
const [, , port, size, deck, foe, seed, counts, act = ''] = process.argv, base = `http://127.0.0.1:${port}`
const { page, shot, problems, close } = await open({ size, delay: 30 }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto(`${base}/draft/clankers`)
const api = (path, body) => page.evaluate(async ([p, b]) => (await fetch(p, b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : {})).json(), [path, body])
await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['clankers'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
const { id } = await api('/api/table', { game: 'clankers', level: 'regular', deck, foe_deck: foe, seed: Number(seed) })
const order = ['weld', 'yard', 'build', 'run', 'set up', 'act', 'pick', 'climb', 'send_all', 'fight', 'block', 'hold', 'keep', 'end']
let n = 0, last = 0
const state = async () => { for (let i = 0; i < 200; i++) { const p = await api(`/api/table/${id}?since=${last}`); last = p.last; if (p.turn === 'you' || p.over) return p; await wait(80) } }
for (const upto of counts.split(',').map(Number)) {
  let p = await state()
  while (n < upto && !p.over) {
    const ok = p.moves.filter((m) => !m.why_not), m = order.flatMap((k) => ok.filter((o) => o.kind === k))[0] ?? ok[0]
    await api(`/api/table/${id}/move`, { move: m.id, at: p.last }); n++; p = await state()
  }
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(1400)
  const tag = `look-${size}-${deck}-${foe}-${seed}-${upto}`
  await shot(tag)
  p = await state()
  const kinds = {}; for (const m of p.moves) if (!m.why_not) kinds[m.kind] = (kinds[m.kind] ?? 0) + 1
  console.log(tag, 'turn', p.turn, 'over', !!p.over, JSON.stringify(kinds))
  for (const a of act.split(',').filter(Boolean)) { // weld | send | hover | end | block : hold it there and take a picture
    const m = p.moves.filter((o) => !o.why_not && o.kind === a).at(-1); if (!m) { console.log('no', a); continue }
    const at = (t) => page.evaluate((i) => { const e = [...document.querySelectorAll('.t-board [data-thing]')].find((x) => x.dataset.thing === i), r = e?.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height * 0.55 } }, t)
    if (!m.source) { const b = page.locator(a === 'send_all' ? '.clk-all' : '.t-end').first(); await b.hover(); await wait(500); await shot(`${tag}-${a}`); await page.mouse.move(5, 300); await wait(200); continue }
    const f = await at(m.source), t = m.targets.length ? await at(m.targets[0]) : { x: page.viewportSize().width * 0.5, y: page.viewportSize().height * 0.45 }
    if (!f || !t) { console.log('not there', a, m.id); continue }
    if (size === 'phone') { await page.touchscreen.tap(f.x, f.y); await wait(500); await shot(`${tag}-${a}-held`); await page.touchscreen.tap(t.x, t.y); await wait(700); await shot(`${tag}-${a}`); await page.keyboard.press('Escape') }
    else { await page.mouse.move(f.x, f.y); await page.mouse.down(); for (let i = 1; i <= 10; i++) { await page.mouse.move(f.x + (t.x - f.x) * i / 10, f.y + (t.y - f.y) * i / 10); await wait(15) } await wait(800); await shot(`${tag}-${a}`); await page.keyboard.press('Escape'); await page.mouse.move(f.x, f.y); await page.mouse.up() }
    await wait(300)
  }
}
for (const x of await problems()) console.log('!', x)
await close()
