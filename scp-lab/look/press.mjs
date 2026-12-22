import { open } from '~/tools/browse.mjs'
const [, , port, size] = process.argv, touch = size === 'phone', base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, shot, problems, close } = await open({ size }), out = []
await page.goto(`${base}/draft`)
const api = (path, body) => page.evaluate(async ([p, b]) => (await fetch(p, b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json(), [path, body])
await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp'])); localStorage.setItem('hyperdraft:table:pace', JSON.stringify('fast')) })
const RANK = { lock: 9.5, break: 1, close: 1, pick: 1, drop: 1, leave: 6, use: 7, play: 7, lay: 2.4, door: 2.8, heat: 8, gain: 4, draw: 4.2, end_turn: 9 }
let id, found
for (let seed = 1; seed < 40 && !found; seed++) { id = (await api('/api/table', { game: 'scp', level: 'regular', seed, deck: 'blackfiles', foe_deck: 'redrite' })).id
  for (let n = 0; n < 80; n++) { let p = await api(`/api/table/${id}?since=999999`); for (let i = 0; i < 80 && p.turn !== 'you' && !p.over; i++) { await wait(100); p = await api(`/api/table/${id}?since=999999`) } if (p.over) break
    found = p.moves.some((m) => /^Show them/.test(m.label)) && p.moves; if (found) break
    const m = p.moves.filter((x) => !x.why_not).sort((a, b) => (RANK[a.kind] ?? 5) - (RANK[b.kind] ?? 5))[0]; await api(`/api/table/${id}/move`, { move: m.id, at: p.last }) } }
out.push(JSON.stringify(found.map((m) => [m.id, m.label, m.placement, m.source])))
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(2500); await shot(`press-${size}-0`)
const place = found.find((m) => m.placement).placement, r = await page.locator(`.t-board [data-place="${place}"]`).boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2
for (let i = 1; i < 5; i++) { if (touch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y); await wait(900); await shot(`press-${size}-${i}`); const p = await api(`/api/table/${id}?since=999999`); out.push(`tap ${i}: ${p.moves.some((m) => /^Show them/.test(m.label)) ? 'still asked' : 'answered'} under ${await page.evaluate(([a, b]) => document.elementFromPoint(a, b)?.className, [x, y])}`); if (!p.moves.some((m) => /^Show them/.test(m.label))) break }
console.log(out.join('\n')); console.log((await problems()).join('\n')); await close()
