// node kin.mjs <desk|phone> <port> <seed> <deck> <foe> <name> <upto> [act...]  : plays `upto` moves of yours through the API (hard rules of thumb), then acts on the page
import { open } from '~/tools/browse.mjs'
const [, , size, port, seed, deck, foe, name, upto, ...acts] = process.argv
const T = { timeout: 120000 }; const base = `http://127.0.0.1:${port}`, { page, shot, problems, close } = await open({ size, delay: 60 }), wait = (ms) => new Promise((r) => setTimeout(r, ms)), touch = size === 'phone'
page.setDefaultTimeout(120000);
// Slow motion: every timer and every animation of the page takes `SLOW` times as long, so that a slow machine can take pictures of it.
await page.addInitScript(() => { const own = window.setTimeout; window.__slow = 1; window.setTimeout = (f, ms, ...r) => own(f, (ms || 0) * window.__slow, ...r) })
const cdp = await page.context().newCDPSession(page); await cdp.send('Animation.enable')
const slow = async (k) => { await page.evaluate((k) => { window.__slow = k }, k); await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / k }) }
 await page.goto(`${base}/draft/kindling`, { waitUntil: 'commit' }); await page.waitForSelector('.t-table')
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['kindling'])); localStorage.setItem('hyperdraft:table:pace', m.pace); delete m.pace
  return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { pace: process.env.PACE ? '"fast"' : '"normal"', game: 'kindling', level: 'regular', seed: Number(seed), deck, foe_deck: foe })
if (!id) { console.log('no such match'); process.exit(1) }
const api = (path, body) => page.evaluate(async ([p, b]) => (await (await fetch(p, b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json()), [path, body])
const get = (since = 0) => api(`/api/table/${id}?since=${since}`)
const RANK = { grow: 0, feed: 1, lay: 2, power: 3, attack: 8, end_turn: 9, step: 20, play: 5, open: 0, promote: 0, take: 0 }
let made = 0, seen = 0
const [least, kinds = ''] = upto.split(':'), want = kinds ? kinds.split('+') : []
for (let i = 0; i < 900; i++) {
  const p = await get(999999); if (p.over) break; if (p.turn !== 'you') { await wait(250); continue }
  if (made >= Number(least) && want.every((k) => p.moves.some((m) => !m.why_not && m.kind === k && (!name.startsWith('bench') || / on the bench/.test(m.label))))) break
  const m = p.moves.filter((m) => !m.why_not && RANK[m.kind] < 20).sort((a, b) => RANK[a.kind] - RANK[b.kind] || (name.startsWith('bench') ? Number(/ on the bench| \(\d\)/.test(b.label)) - Number(/ on the bench| \(\d\)/.test(a.label)) : 0) || a.id.localeCompare(b.id))[0]
  await api(`/api/table/${id}/move`, { move: m.id, at: p.last }); made++
}
await page.goto(`${base}/play/${id}`, { waitUntil: 'commit' }); await page.waitForSelector('.t-play')
const settle = async () => { for (let i = 0; i < 200; i++) { if (await page.evaluate(() => !document.querySelector('.t-play').hasAttribute('data-watching'))) break; await wait(150) } await wait(700) }
await settle(); await wait(1200)
const board = async () => { const p = await get(); return { ...p, b: p.steps.at(-1).board } }
const c = (el) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: [r.left, r.top, r.right, r.bottom] } }, el)
const spot = (id) => page.evaluate((t) => { const e = [...document.querySelectorAll('.t-board [data-thing]')].find((x) => x.dataset.thing === t); if (!e) return null; const r = e.getBoundingClientRect(); for (const [a, b] of [[.5, .5], [.2, .4], [.12, .5], [.08, .3], [.5, .2], [.8, .5]]) { const p = { x: r.left + r.width * a, y: r.top + r.height * b }; if (document.elementFromPoint(p.x, p.y)?.closest('[data-thing]') === e) return p } return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, id)
const goal = async (m) => m.placement ? await c(`[data-place="${m.placement}"] [data-thing], .t-board [data-place="${m.placement}"]`) : m.targets.length ? await spot(m.targets[0]) : { x: 860, y: 300 }
let k = 0
for (const a of acts) {
  const { moves, b } = await board(), open = moves.filter((m) => !m.why_not); k++
  const [verb, arg, nth = '0'] = a.split(':')
  if (verb === 'shot') await shot(`${name}-${arg ?? k}`)
  else if (verb === 'wait') await wait(Number(arg))
  else if (verb === 'hover') { const p = arg === 'bench' ? await spot(b.you.bench[+nth]) : arg === 'front' ? await spot(b.you.front) : arg === 'foe' ? await spot(b.foe.front) : arg === 'hand' ? await spot(b.you.hand[+nth]) : await c(arg); if (p) { await page.mouse.move(p.x, p.y); await wait(650) } }
  else if (verb === 'aim' || verb === 'do' || verb === 'film') { const m = open.filter((m) => m.kind === arg)[+nth]; if (!m) { console.log('no', arg, open.map((m) => m.label)); continue }
    console.log(verb, m.label); const f = m.source ? await spot(m.source) : null
    if (!f) { if (m.kind === 'end_turn') { await page.locator('.t-end').click(); await wait(400) } continue }
    if (touch) { await page.touchscreen.tap(f.x, f.y); await wait(400); const g = await goal(m); await page.touchscreen.tap(g.x, g.y); await wait(600); if (verb !== 'aim') { await shot(`${name}-${k}-${arg}-aim`); if (verb === 'film') await slow(8); await page.touchscreen.tap(g.x, g.y); if (verb === 'film') await film(`${name}-${k}-${arg}`, 15, 8); else await frames(`${name}-${k}-${arg}`) } }
    else { await page.mouse.move(f.x, f.y); await page.mouse.down(); await page.mouse.move(f.x + 12, f.y - 12); await wait(60); const g = await goal(m); for (let i = 1; i <= 8; i++) { await page.mouse.move(f.x + (g.x - f.x) * i / 8, f.y + (g.y - f.y) * i / 8); await wait(16) } await wait(600)
      if (verb !== 'aim') { await shot(`${name}-${k}-${arg}-aim`); if (verb === 'film') await slow(8); await page.mouse.up(); if (verb === 'film') await film(`${name}-${k}-${arg}`, 15, 8); else await frames(`${name}-${k}-${arg}`) } } }
  else if (verb === 'drop') { await page.keyboard.press('Escape'); await page.mouse.up(); await wait(300) }
  else if (verb === 'foe') { await page.locator('.t-end').click(); for (let i = 0; i < Number(arg ?? 14); i++) { await wait(+nth || 330); await shot(`${name}-${k}-foe-${String(i).padStart(2, '0')}`) } await settle() }
  else if (verb === 'filmfoe') { await slow(4); await page.locator('.t-end').click(); const t0 = Date.now(); for (let i = 0; i < Number(arg ?? 24); i++) { await wait(Math.max(0, t0 + i * (+nth || 220) * 4 - Date.now())); await page.screenshot({ path: `./shots/${name}-${k}-foe-${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 }) } await slow(1); await settle() }
  else if (verb === 'list') console.log(open.map((m) => `${m.kind}: ${m.label}`).join('\n'))
}
async function film(n, count, k) { const t0 = Date.now(); for (let i = 0; i < count; i++) { const due = t0 + i * 70 * k; const w = due - Date.now(); if (w > 0) await wait(w); await page.screenshot({ path: `./shots/${n}-f${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 }) } console.log(n, 'ms a frame', Math.round((Date.now() - t0) / count / k)); await slow(1); await settle() }
async function frames(n) { for (let i = 0; i < 6; i++) { await wait(60); await shot(`${n}-f${i}`) } await settle() }
console.log(await problems()); await close()
