// rest.mjs <port> <size> <tag> <what,what>   intro | inspect | hold | over | tall | undo
import { open } from '~/tools/browse.mjs'
const [, , port, size, tag, what] = process.argv, touch = size === 'phone', wants = what.split(',')
const base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, shot, problems, close } = await open({ size }), out = []
await page.goto(`${base}/draft`)
const api = (path, body) => page.evaluate(async ([p, b]) => (await fetch(p, b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json(), [path, body])
const seen = (yes) => page.evaluate((y) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(y ? ['scp'] : [])); localStorage.setItem('hyperdraft:table:pace', JSON.stringify('fast')) }, yes)
const make = async (deck, foe_deck, seed) => (await api('/api/table', { game: 'scp', level: 'regular', seed, deck, foe_deck })).id
const tap = async (p) => touch ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y)
const mid = async (sel, i = 0) => { const r = await page.locator(sel).nth(i).boundingBox().catch(() => null); return r && { x: r.x + r.width / 2, y: r.y + r.height / 2 } }
const go = async (id) => { await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 20000 }); await wait(2500) }
const RANK = { lock: 0, break: 1, close: 1, open: 1, take: 2, pick: 1, drop: 1, way: 5, back: 8, leave: 6, use: 3, play: 2, run: 2.2, lay: 2.4, door: 2.8, heat: 3, gain: 4, draw: 4.2, end_turn: 9 }
const drive = async (id, stop, most = 400) => { for (let n = 0; n < most; n++) { let p = await api(`/api/table/${id}?since=999999`); for (let i = 0; i < 80 && p.turn !== 'you' && !p.over; i++) { await wait(120); p = await api(`/api/table/${id}?since=999999`) } if (p.over || stop(p)) return p
  const m = p.moves.filter((x) => !x.why_not).sort((a, b) => ((RANK[a.kind] ?? 5) + ((n * 7 + a.id.length * 13) % 11) / 8) - ((RANK[b.kind] ?? 5) + ((n * 7 + b.id.length * 13) % 11) / 8))[0]; await api(`/api/table/${id}/move`, { move: m.id, at: p.last }) } }
if (wants.includes('intro')) for (const [d, f] of [['graves', 'nightshift'], ['blackfiles', 'serpent']]) { await seen(false); await page.goto(`${base}/play/${await make(d, f, 3)}`); await wait(5000)
  for (let i = 0; i < 4; i++) { await shot(`${tag}-intro-${d}-${i}`); const b = page.locator('.t-intro button, [role=dialog] button').last(); out.push(`intro ${d} ${i}: ${await b.textContent().catch(() => 'none')}`); if (!(await b.count())) break; await b.click().catch(() => {}); await wait(900) } }
await seen(true)
if (wants.includes('inspect')) { const id = await make('graves', 'blackfiles', 5); await drive(id, (p) => p.moves.length > 0 && p.last > 14, 14); await go(id)
  const hold = async (sel, name, i = 0) => { const p = await mid(sel, i); if (!p) return out.push('no ' + name); if (touch) { const c = await page.context().newCDPSession(page); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }); await wait(900); await shot(`${tag}-inspect-${name}`); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(400); await page.keyboard.press('Escape') } else { await page.mouse.move(p.x, p.y); await wait(900); await shot(`${tag}-inspect-${name}`); await page.mouse.move(5, 500); await wait(300) } }
  await hold('.t-hand [data-thing]', 'hand', 1); await hold('.scp-person', 'person'); await hold('.scp-room', 'boss'); await hold('.scp-door', 'door'); await hold('.scp-info', 'heat', 1); await hold('.scp-theirs', 'theirs'); await hold('.scp-vault', 'vault') }
if (wants.includes('over')) for (const [d, f, s] of [['graves', 'blackfiles', 5], ['corridor', 'redrite', 9]]) { const id = await make(d, f, s), p = await drive(id, () => false); out.push(JSON.stringify(p?.over)); await go(id); await wait(2500); await shot(`${tag}-over-${d}`) }
if (wants.includes('tall')) { await page.setViewportSize({ width: 1200, height: 1200 }); const id = await make('graves', 'nightshift', 5); await drive(id, (p) => p.last > 20, 14); await go(id); await wait(1500); await shot(`${tag}-tall`); await page.setViewportSize({ width: 2200, height: 900 }); await wait(2500); await shot(`${tag}-wide`); await page.setViewportSize({ width: 844, height: 390 }); await wait(2500); await shot(`${tag}-lying`) }
console.log(out.join('\n')); console.log([...new Set(await problems())].slice(0, 8).join('\n')); await close()
