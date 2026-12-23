import { chromium } from '~/tools/node_modules/playwright/index.mjs'
const [port, game, size, seed = '7'] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--mute-audio'] }), phone = size === 'phone', base = `http://127.0.0.1:${port}`
const c = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1728, height: 934 }, hasTouch: phone, isMobile: phone }), p = await c.newPage()
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), post = async (u, m) => (await fetch(`${base}/api/table${u}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()
const at = async (id) => { for (let i = 0; i < 600; i++) { const s = await (await fetch(`${base}/api/table/${id}?since=999999`)).json(); if (s.over || s.turn === 'you') return s; await wait(60) } }
const pick = (s) => { const m = s.moves.filter((m) => !m.why_not); return m.find((x) => /^(end|pass|done|keep)/.test(x.kind)) ?? m.find((x) => /none|block/.test(x.kind)) ?? m[0] }
const id = (await post('', { game, level: 'regular', seed: Number(seed) })).id; let s = await at(id)
for (let i = 0; i < 2 && !s.over; i++) { await post(`/${id}/move`, { move: pick(s).id, at: s.last }); s = await at(id) }
await p.addInitScript((g) => localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])), game)
await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play'); await wait(4000)
await p.evaluate(() => { window.T = []; const R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(',') }
  let t0 = 0, key = ''; const go = () => { const e = document.querySelector('.t-announce-card'); if (e) { if (e.dataset.card !== key) { key = e.dataset.card; t0 = performance.now(); T.push('== ' + key + ' hand ' + R(document.querySelector('[data-their-hand]'))) } const t = performance.now() - t0; if (t < 900) { const f = e.querySelector('.t-announce-face'), k = e.querySelector('.t-announce-back'); T.push(`${Math.round(t)} box ${R(e)} op ${getComputedStyle(e).opacity} face ${R(f)} ${getComputedStyle(f).transform.slice(0, 40)} op ${getComputedStyle(f).opacity} back ${k?.hidden ? '-' : R(k)} anims ${e.getAnimations({ subtree: true }).map((a) => Math.round(a.currentTime) + '/' + a.playState).join(' ')}`) } } requestAnimationFrame(go) }; go() })
await p.locator('.t-controls .t-end').first().click({ timeout: 5000 }).catch((e) => console.log(String(e).slice(0, 100)))
await wait(9000); console.log((await p.evaluate(() => T.slice(0, 40))).join('\n')); await b.close()
