// turns.mjs <port> <game> <desk|phone> <out> [seed]: ends a turn and films until it is mine again
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
const [port, game, size, out, seed = '7'] = process.argv.slice(2), dir = `/tmp/hand/pages/${out}`; mkdirSync(dir, { recursive: true })
const b = await chromium.launch({ args: ['--mute-audio'] }), phone = size === 'phone', base = `http://127.0.0.1:${port}`
const c = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1728, height: 934 }, hasTouch: phone, isMobile: phone, reducedMotion: process.env.CALM ? 'reduce' : 'no-preference' }), p = await c.newPage()
const wrong = []; p.on('pageerror', (e) => wrong.push(String(e).slice(0, 300)))
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), post = async (u, m) => (await fetch(`${base}/api/table${u}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()
const at = async (id) => { for (let i = 0; i < 600; i++) { const s = await (await fetch(`${base}/api/table/${id}?since=999999`)).json(); if (s.over || s.turn === 'you') return s; await wait(60) } }
const pick = (s) => { const m = s.moves.filter((m) => !m.why_not); return m.find((x) => /^(end|pass|done|keep)/.test(x.kind)) ?? m.find((x) => /none|block/.test(x.kind)) ?? m[0] }
const id = (await post('', { game, level: 'regular', seed: Number(seed) })).id; let s = await at(id)
for (let i = 0; i < Number(process.env.SKIP ?? 2) && !s.over; i++) { await post(`/${id}/move`, { move: pick(s).id, at: s.last }); s = await at(id) }
await p.addInitScript((g) => localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])), game)
const cdp = await c.newCDPSession(p); let k = 0, t0 = Date.now(); const said = []; let what = 'before'
cdp.on('Page.screencastFrame', ({ data, sessionId, metadata }) => { void cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {}); writeFileSync(`${dir}/${String(k).padStart(3, '0')}.jpg`, Buffer.from(data, 'base64')); said.push(`${Math.round(metadata.timestamp * 1000 - t0)} ${what}`); k++ })
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(4500)
await p.exposeFunction('saysLit', (w) => { what = w })
await p.evaluate(() => { const own = document.querySelector('.t-turns'); let was = own?.dataset.lit; new MutationObserver(() => { if (own.dataset.lit !== was) { was = own.dataset.lit; window.saysLit('lit ' + was) } }).observe(own, { attributes: true }) })
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 72, everyNthFrame: 1, maxWidth: phone ? 390 : 1152, maxHeight: phone ? 844 : 623 }); t0 = Date.now(); what = 'press'
const btn = p.locator('.t-controls .t-end').first(); if (await btn.count()) await btn.click({ timeout: 5000 }).catch((e) => console.log(out, String(e).slice(0, 200))); else console.log(out, 'no button')
await wait(Number(process.env.LONG ?? 9000))
await cdp.send('Page.stopScreencast'); writeFileSync(`${dir}/said.json`, JSON.stringify({ DT: 0, said, wrong })); console.log(out, 'pictures', k, 'wrong', wrong.join(' | ')); await b.close()
