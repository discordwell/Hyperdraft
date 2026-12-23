// ends.mjs <port> <game> <desk|phone> <out>: passes until the match is lost, the last turns on the page, filmed; keeps the pictures around the end
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { mkdirSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs'
const [port, game, size, out] = process.argv.slice(2), dir = `/tmp/hand/pages/${out}`; mkdirSync(dir, { recursive: true }); for (const f of readdirSync(dir)) unlinkSync(`${dir}/${f}`)
const b = await chromium.launch({ args: ['--mute-audio'] }), phone = size === 'phone', base = `http://127.0.0.1:${port}`
const c = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1728, height: 934 }, hasTouch: phone, isMobile: phone }), p = await c.newPage()
const wrong = []; p.on('pageerror', (e) => wrong.push(String(e).slice(0, 300)))
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), post = async (u, m) => (await fetch(`${base}/api/table${u}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()
const at = async (id) => { for (let i = 0; i < 600; i++) { const s = await (await fetch(`${base}/api/table/${id}`)).json(); if (s.over || s.turn === 'you') return s; await wait(60) } }
const pick = (s) => { const m = s.moves.filter((m) => !m.why_not); return m.find((x) => /^(end|pass|done|keep|let)/.test(x.kind)) ?? m.find((x) => /none|block/.test(x.kind)) ?? m[0] }
const life = (s) => { const q = (s.steps?.at(-1)?.board ?? s.board ?? {}).you ?? {}; return q.life ?? q.health ?? q.capital ?? q.hull ?? q.workshop ?? q.candles ?? null }
let id, s, n = 0
id = (await post('', { game, level: 'regular', seed: 7 })).id; s = await at(id); const first = life(s)
while (!s.over && n < 300 && !(life(s) !== null && life(s) < first * 0.35)) { await post(`/${id}/move`, { move: pick(s).id, at: s.last }); s = await at(id); n++ }
console.log(out, 'to the page after', n, 'life', life(s), 'of', first, s.over ? 'OVER ALREADY' : '')
await p.addInitScript((g) => localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])), game)
const cdp = await c.newCDPSession(p); let k = 0, t0 = Date.now(), end = 0; const shots = []
cdp.on('Page.screencastFrame', ({ data, sessionId, metadata }) => { void cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {}); shots.push([metadata.timestamp * 1000, data]); if (!end && shots.length > 700) shots.splice(0, 300) })
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(3000)
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, everyNthFrame: 1, maxWidth: phone ? 390 : 1152, maxHeight: phone ? 844 : 623 })
for (let i = 0; i < 400 && !end; i++) {
  if (await p.locator('.t-over, .t-ending').count()) { end = Date.now(); break }
  const q = await (await fetch(`${base}/api/table/${id}?since=999999`)).json()
  if (!q.over && q.turn === 'you') { const m = pick(q), l = p.locator(`.t-controls [data-move="${m.id}"], .t-controls .t-end`).first(); if (await l.count()) await l.click({ timeout: 800 }).catch(() => 0); else { await post(`/${id}/move`, { move: m.id, at: q.last }); await p.reload().catch(() => 0); await wait(1500) } }
  for (let j = 0; j < 10 && !(await p.locator('.t-over, .t-ending').count()); j++) await wait(40)
}
await wait(4000); await cdp.send('Page.stopScreencast')
const keep = shots.filter(([t]) => t > end - 4500), said = keep.map(([t]) => `${Math.round(t - end)} ${t < end ? 'before' : 'sheet'}`)
keep.forEach(([, d], i) => writeFileSync(`${dir}/${String(i).padStart(3, '0')}.jpg`, Buffer.from(d, 'base64'))); writeFileSync(`${dir}/said.json`, JSON.stringify({ DT: 0, said, wrong })); console.log(out, end ? 'ended' : 'NOT ENDED', keep.length, 'wrong', wrong.join(' | ')); await b.close()
