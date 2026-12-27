// node look.mjs <port> <id> <desk|phone> <name> [hand:0,2] [table:3,7] ...   hovers (desk) or presses long (phone) and takes a picture of each; `list` prints what is there
import { open } from '~/tools/browse.mjs'
const [, , port, id, size, name, ...what] = process.argv, dir = '~/lab/over/shots'
const { page, shot, close, problems } = await open({ size, delay: 0, dir })
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats','clankers','depths','draft','finance','hearthstone','kindling','minecraft','mtg','pokemon','scp','yugioh'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') } catch {} })
await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 60000 })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.waitForFunction(() => !document.querySelector('.t-covered') && !document.querySelector('.t-play')?.hasAttribute('data-watching'), null, { timeout: 90000 }).catch(() => console.log('still being told')); await wait(Number(process.env.SETTLE ?? 2500))
const all = await page.evaluate(() => { const seen = new Set(); return [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].map((e) => { const r = e.getBoundingClientRect(); return { id: e.dataset.thing, hand: !!e.closest('[data-hand]'), cls: String(e.className?.baseVal ?? e.className).split(' ').slice(0, 2).join('.'), x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } }).filter((t) => t.w && !seen.has(t.id) && seen.add(t.id)) })
const hand = all.filter((t) => t.hand), table = all.filter((t) => !t.hand)
if (what.includes('list')) { hand.forEach((t, i) => console.log(`hand:${i}`, JSON.stringify(t))); table.forEach((t, i) => console.log(`table:${i}`, JSON.stringify(t))) }
if (what.includes('rest')) await shot(`${name}-rest`)
const spot = (t) => page.evaluate((id) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === id); if (!e) return null; const r = e.getBoundingClientRect(); const S = [[.5,.5],[.3,.5],[.15,.5],[.5,.2],[.15,.2],[.85,.5],[.5,.85],[.2,.85],[.08,.5],[.05,.3]].map(([a,b]) => ({ x: Math.min(innerWidth - 3, r.left + r.width * a), y: Math.min(innerHeight - 6, r.top + r.height * b) })); return S.find((p) => document.elementFromPoint(p.x, p.y)?.closest('[data-thing]') === e) ?? S[0] }, t.id)
const c = size === 'phone' ? await page.context().newCDPSession(page) : null
for (const w of what) { if (w.startsWith('sel:')) { const [css, k = '0', called = css.replace(/[^a-z0-9]+/gi, '')] = w.slice(4).split('@'); const r = await page.evaluate(([css, k]) => { const e = document.querySelectorAll(css)[Number(k)]; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, [css, k]); if (!r) { console.log('no', w); continue }
    if (c) { await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [r] }); await wait(900); await shot(`${name}-${called}`); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(300); await page.keyboard.press('Escape'); await wait(400) }
    else { await page.mouse.move(r.x, r.y, { steps: 4 }); await wait(900); await shot(`${name}-${called}`); await page.mouse.move(700, 60); await wait(350) } continue }
  const m = /^(hand|table|id):(.+)$/.exec(w); if (!m) continue
  for (const k of m[2].split(',')) { const t = m[1] === 'id' ? all.find((x) => x.id === k) : (m[1] === 'hand' ? hand : table)[Number(k)]; if (!t) { console.log('no', w, k); continue }
    const p = await spot(t); if (!p) continue
    if (c) { await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }); await wait(900); await shot(`${name}-${m[1]}${k}`); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(300); await page.keyboard.press('Escape'); await wait(400) }
    else { await page.mouse.move(p.x, p.y - 3, { steps: 4 }); await wait(Number(process.env.HOLD ?? 900)); await shot(`${name}-${m[1]}${k}`); await page.mouse.move(size === 'desk' ? 700 : 300, 60); await wait(350) }
  } }
for (const p of await problems()) console.log('!', p)
await close()
