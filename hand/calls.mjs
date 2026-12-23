// calls.mjs <port> <game> [seed]: when "Your turn" is called, after what step, and what still moved then
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
const [port, game, seed = '3'] = process.argv.slice(2), base = `http://127.0.0.1:${port}`
const b = await chromium.launch({ args: ['--mute-audio'] }), c = await b.newContext({ viewport: { width: 1728, height: 934 } }), p = await c.newPage()
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), post = async (u, m) => (await fetch(`${base}/api/table${u}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()
const at = async (id) => { for (let i = 0; i < 600; i++) { const s = await (await fetch(`${base}/api/table/${id}?since=999999`)).json(); if (s.over || s.turn === 'you') return s; await wait(60) } }
const pick = (s) => { const m = s.moves.filter((m) => !m.why_not); return m.find((x) => /^(end|pass|done|keep)/.test(x.kind)) ?? m.find((x) => /none|block/.test(x.kind)) ?? m[0] }
const id = (await post('', { game, level: 'regular', seed: Number(seed) })).id; let s = await at(id)
await p.addInitScript((g) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])) }, game)
await p.exposeFunction('says', (w) => console.log(w))
await p.addInitScript(() => addEventListener('DOMContentLoaded', () => { let was = false, strip = '', since = 0; const look = () => { const t = document.querySelector('.t-strip')?.textContent ?? '', now = performance.now(); if (t !== strip) { strip = t; since = now } const e = document.querySelector('.t-banner span'); if (!!e !== was) { was = !!e; if (e) window.says(`"${e.textContent}" ${Math.round(now - since)} ms after "${strip.slice(0, 80)}"`) } requestAnimationFrame(look) }; look() }))
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(2000); const until = Date.now() + 40000
while (Date.now() < until) { const q = await (await fetch(`${base}/api/table/${id}?since=999999`)).json(); if (q.over) break
  const told = await p.evaluate(() => /Next|Thinking/i.test(document.querySelector('.t-controls')?.textContent ?? ''))
  if (q.turn === 'you' && !told) { await wait(900); const m = pick(q), l = p.locator('.t-controls .t-end').first(); if (await l.count()) await l.click({ timeout: 700 }).catch(() => 0); else { await post(`/${id}/move`, { move: m.id, at: q.last }); await p.reload(); await p.waitForSelector('.t-play'); await wait(1200) } }
  await wait(150) }
console.log('--', game); await b.close()
