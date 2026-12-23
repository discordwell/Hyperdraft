// turns.mjs <port> <game> <desk|phone> <out> [seed]: ends a turn and films until it is mine again
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
const [port, game, size, out, seed = '7'] = process.argv.slice(2), dir = `/tmp/hand/pages/${out}`; mkdirSync(dir, { recursive: true })
const b = await chromium.launch({ args: ['--mute-audio'] }), phone = size === 'phone', base = `http://127.0.0.1:${port}`
const c = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1728, height: 934 }, hasTouch: phone, isMobile: phone, reducedMotion: process.env.CALM ? 'reduce' : 'no-preference' }), p = await c.newPage()
const wrong = []; p.on('pageerror', (e) => wrong.push(String(e).slice(0, 300)))
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), post = async (u, m) => (await fetch(`${base}/api/table${u}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()
const at = async (id) => { for (let i = 0; i < 600; i++) { const s = await (await fetch(`${base}/api/table/${id}?since=999999`)).json(); if (s.over || s.turn === 'you') return s; await wait(60) } }
const CSS_ESC = (v) => v.replace(/["\\]/g, "\\$&"); const pick = (s) => { const m = s.moves.filter((m) => !m.why_not); return m.find((x) => /^(end|pass|done|keep)/.test(x.kind)) ?? m.find((x) => /none|block/.test(x.kind)) ?? m[0] }
const id = (await post('', { game, level: 'regular', seed: Number(seed) })).id; let s = await at(id)
for (let i = 0; i < Number(process.env.SKIP ?? 2) && !s.over; i++) { await post(`/${id}/move`, { move: pick(s).id, at: s.last }); s = await at(id) }
await p.addInitScript((g) => localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])), game)
const cdp = await c.newCDPSession(p); let k = 0, t0 = Date.now(); const said = []; let what = 'before'
cdp.on('Page.screencastFrame', ({ data, sessionId, metadata }) => { void cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {}); if (what === '-') return; writeFileSync(`${dir}/${String(k).padStart(3, '0')}.jpg`, Buffer.from(data, 'base64')); said.push(`${Math.round(metadata.timestamp * 1000 - t0)} ${what}`); k++ })
let off; await p.exposeFunction('saysLit', (w) => { clearTimeout(off); if (w === '-' && what.startsWith('shows')) { what = 'left ' + what.slice(6); off = setTimeout(() => { what = '-' }, 1100) } else what = w })
await p.addInitScript(() => addEventListener('DOMContentLoaded', () => { let was = ''; new MutationObserver(() => { const e = document.querySelector('.t-announce-card'), now = e ? 'shows ' + e.dataset.card : '-'; if (now !== was) window.saysLit(was = now) }).observe(document.body, { subtree: true, childList: true }) }))
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(4500)
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 72, everyNthFrame: 1, maxWidth: phone ? 390 : 1152, maxHeight: phone ? 844 : 623 }); t0 = Date.now(); what = '-'

const until = Date.now() + Number(process.env.LONG ?? 26000)
while (Date.now() < until) {
  const q = await (await fetch(`${base}/api/table/${id}?since=999999`)).json(); if (q.over) break
  const told = await p.evaluate(() => /Next|Thinking/i.test(document.querySelector('.t-controls')?.textContent ?? ''))
  if (q.turn === 'you' && !told && what === '-') { const m = pick(q), l = p.locator(`.t-controls [data-move="${CSS_ESC(m.id)}"], .t-controls .t-end`).first(); if (await l.count()) await l.click({ timeout: 700 }).catch(() => 0); else { await post(`/${id}/move`, { move: m.id, at: q.last }); await p.reload(); await p.waitForSelector('.t-play'); await wait(1200) } }
  await wait(150)
}
await cdp.send('Page.stopScreencast'); writeFileSync(`${dir}/said.json`, JSON.stringify({ DT: 0, said, wrong })); console.log(out, 'pictures', k, 'wrong', wrong.join(' | ')); await b.close()
