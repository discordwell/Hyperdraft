import { chromium } from '~/tools/node_modules/playwright/index.mjs'
const [port, game, back = '1'] = process.argv.slice(2), base = `http://127.0.0.1:${port}`
const b = await chromium.launch({ args: ['--mute-audio'] }), c = await b.newContext({ viewport: { width: 1728, height: 934 } }), p = await c.newPage()
p.on('pageerror', (e) => console.log('ERR', String(e).slice(0, 300))); p.on('console', (m) => m.type() === 'error' && console.log('con', m.text().slice(0, 200)))
p.on('response', async (r) => { if (/api\/table\/.*move/.test(r.url())) console.log(r.status(), r.request().postData()?.slice(0, 160), (await r.text()).slice(0, 200)) })
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), post = async (u, m) => (await fetch(`${base}/api/table${u}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()
const at = async (id) => { for (let i = 0; i < 600; i++) { const s = await (await fetch(`${base}/api/table/${id}?since=999999`)).json(); if (s.over || s.turn === 'you') return s; await wait(60) } }
const pick = (s) => { const m = s.moves.filter((m) => !m.why_not); return m.find((x) => /^(end|pass|done|keep)/.test(x.kind)) ?? m.find((x) => /none|block/.test(x.kind)) ?? m[0] }
const id = (await post('', { game, level: 'regular', seed: 7 })).id; let s = await at(id)
for (let i = 0; i < 5; i++) { await post(`/${id}/move`, { move: pick(s).id, at: s.last }); s = await at(id) }
await p.addInitScript((g) => localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])), game)
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(4000)
const mv = pick(s); console.log('would', mv.id, mv.label, s.turn, s.last)
const loc = p.locator(`.t-controls [data-move="${mv.id}"], .t-controls .t-end`); console.log('buttons', await loc.count(), await loc.first().evaluate((e) => e.outerHTML.slice(0, 300)))
for (let k = 0; k < 2; k++) { await loc.first().click(); await wait(2500); console.log('after', k, await p.evaluate(() => [document.querySelector('.t-strip')?.textContent?.slice(0, 120), document.querySelector('.t-note,[role=status]')?.textContent])) }
await b.close()
