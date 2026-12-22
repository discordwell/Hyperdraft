// holds a Trader over the pump and films it: pump.mjs desk|phone [ms to hold]
import { open } from '~/tools/browse.mjs'
const [,, size='desk', hold='1700'] = process.argv, base = 'http://127.0.0.1:8302', touch = size === 'phone'
const post = async (u, b) => (await fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
const id = (await post('/api/table', { game: 'finance', level: 'regular', seed: 5, deck: 'Bull Run', foe_deck: 'Old Money' })).id
const get = async () => (await fetch(`${base}/api/table/${id}?since=-1`)).json()
for (let i = 0; i < 60; i++) { const s = await get(); if (s.over) break; if (s.turn !== 'you') { await new Promise(q => setTimeout(q, 300)); continue } const ok = s.moves.filter(m => !m.why_not); if (ok.some(m => m.kind === 'end')) break; await post(`/api/table/${id}/move`, { move: (ok.find(m => m.kind === 'keep') ?? ok.find(m => m.kind === 'done')).id, at: s.last }) }
let { page, shot, problems, close, browser, context } = await open({ size, delay: 60, dir: '/tmp/finb/shots' })
const v = page.viewportSize(); await context.close(); context = await browser.newContext({ viewport: v, hasTouch: touch, isMobile: touch, recordVideo: { dir: '/tmp/finb/video', size: v } }); page = await context.newPage(); const began = Date.now()
shot = async (n) => page.screenshot({ path: `/tmp/finb/shots/${n}.png` }); problems = async () => []; close = async () => { const f = page.video(); await context.close(); await f.saveAs('/tmp/finb/video/last.webm'); await browser.close() }
await page.goto(base + '/draft'); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', '["finance"]'); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await page.waitForTimeout(3000)
const s = await get(); const ways = {}; for (const m of s.moves) if (m.kind === 'borrow' && !m.why_not) ways[m.source] = Math.max(ways[m.source] ?? 0, m.x)
const [who, most] = Object.entries(ways).sort((a, b) => b[1] - a[1])[0]; console.log(who, most, 'Debt on it', s.steps.at(-1).board.cards[who].debt)
const mid = (q) => page.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * .45 } }, q)
const a = await mid(`[data-thing="${who}"]`), z = await mid('[data-place=pump]')
const c = touch ? await page.context().newCDPSession(page) : null, T = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
if (!touch) { await page.mouse.click(z.x, z.y); await page.waitForTimeout(300); console.log('pump alone:', await page.evaluate(() => document.querySelector('.t-note')?.textContent)); await shot(`pour-${size}-alone`) }
if (touch) { await T('touchStart', a.x, a.y); for (let i = 1; i < 9; i++) { await T('touchMove', a.x + (z.x - a.x) * i / 8, a.y + (z.y - a.y) * i / 8); await page.waitForTimeout(20) } }
else { await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(a.x, a.y - 50, { steps: 4 }); await page.mouse.move(z.x, z.y, { steps: 8 }) }
const t0 = Date.now(); console.log('over at', (t0 - began) / 1000); let k = 0; while (Date.now() - t0 < +hold) { await page.waitForTimeout(Math.min(220, +hold - (Date.now() - t0))); console.log(Date.now() - t0, await page.evaluate(() => [...document.querySelectorAll('.fi-till small')].map(e => e.textContent).join('|') + ' ' + document.querySelector('.fi-cash').innerText.replace(/\n/g, ' '))); }
touch ? await T('touchEnd') : await page.mouse.up(); await page.waitForTimeout(900); await shot(`pour-${size}-let`)
const e = await get(); console.log('let go: Debt', e.steps.at(-1).board.cards[who].debt, 'Cash', e.steps.at(-1).board.you.cash, 'panel', await page.evaluate(() => document.querySelector('.t-choice')?.innerText)); 
if (process.argv[4]) { await page.waitForTimeout(1500); const s = await get(), w = {}; for (const m of s.moves) if (m.kind === 'borrow' && !m.why_not) w[m.source] = Math.max(w[m.source] ?? 0, m.x)
  const [b] = Object.entries(w).sort((a, b) => b[1] - a[1])[0], q = await mid(`[data-thing="${b}"]`), debt = s.steps.at(-1).board.cards[b].debt; console.log('second', b, 'may take', w[b], 'at', (Date.now() - began) / 1000)
  if (touch) { await T('touchStart', q.x, q.y); for (let i = 1; i < 9; i++) { await T('touchMove', q.x + (z.x - q.x) * i / 8, q.y + (z.y - q.y) * i / 8); await page.waitForTimeout(20) } } else { await page.mouse.move(q.x, q.y); await page.mouse.down(); await page.mouse.move(q.x, q.y - 50, { steps: 4 }); await page.mouse.move(z.x, z.y, { steps: 8 }) }
  await page.waitForTimeout(+process.argv[4]); await shot(`pour2-${size}`); console.log('seen', await page.evaluate(() => [...document.querySelectorAll('.fi-till small')].map(e => e.textContent).join('|')), 'let go at', (Date.now() - began) / 1000); touch ? await T('touchEnd') : await page.mouse.up(); await page.waitForTimeout(1500); const e2 = (await get()).steps.at(-1).board; console.log('Debt', debt, '->', e2.cards[b].debt) }
console.log(await problems()); await close()
