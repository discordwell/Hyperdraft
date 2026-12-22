// tap.mjs : phone, taps a Trader, then the pump (once, and again), on the crowd server
import { open } from '~/tools/browse.mjs'
const base = 'http://127.0.0.1:8302'
const post = async (u, b) => (await fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
const id = (await post('/api/table', { game: 'finance', level: 'regular', seed: 5, deck: 'Bull Run', foe_deck: 'Old Money' })).id
const get = async () => (await fetch(`${base}/api/table/${id}?since=-1`)).json()
for (let i = 0; i < 60; i++) { const s = await get(); if (s.turn !== 'you') { await new Promise(q => setTimeout(q, 300)); continue } const ok = s.moves.filter(m => !m.why_not); if (ok.some(m => m.kind === 'end')) break; await post(`/api/table/${id}/move`, { move: (ok.find(m => m.kind === 'keep') ?? ok.find(m => m.kind === 'done')).id, at: s.last }) }
const { page, shot, close } = await open({ size: 'phone', delay: 60, dir: '/tmp/finb/shots' })
await page.goto(base + '/draft'); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', '["finance"]'); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await page.waitForTimeout(3000)
const s = await get(); const w = {}; for (const m of s.moves) if (m.kind === 'borrow' && !m.why_not) w[m.source] = Math.max(w[m.source] ?? 0, m.x)
const [who] = Object.entries(w).sort((a, b) => b[1] - a[1])[0]
const mid = (q) => page.evaluate((q) => { const r = document.querySelector(q)?.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height * .45, t: r.top, b: r.bottom, l: r.left, r: r.right } }, q)
const a = await mid(`[data-thing="${who}"]`), z = await mid('[data-place=pump]')
const now = async (w) => { const b = (await get()).steps.at(-1).board; console.log(w, 'Debt', b.cards[who].debt, 'panel', JSON.stringify(await mid('.t-choice')), await page.evaluate(() => [...document.querySelectorAll('.t-choice-one')].map(e => e.innerText.trim() + '/' + (e.querySelector('[aria-label]')?.getAttribute('aria-label'))).join(' '))) }
console.log('pump', JSON.stringify(z))
await page.touchscreen.tap(a.x, a.y); await page.waitForTimeout(500); await now('Trader tapped'); await page.touchscreen.tap(z.x, z.y); await page.waitForTimeout(600); await now('pump tapped'); await shot('tap-1')
await page.touchscreen.tap(z.x, z.y); await page.waitForTimeout(900); await now('pump again'); await shot('tap-2')
await close()
