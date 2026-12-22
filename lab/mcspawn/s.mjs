import { open } from '~/tools/browse.mjs'
const base = `http://127.0.0.1:${process.argv[2] ?? 8830}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, shot, close } = await open({ size: 'phone', delay: 40 }); await page.goto(`${base}/draft/minecraft`)
const id = await page.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', '["minecraft"]'); localStorage.setItem('hyperdraft:table:pace', '"fast"'); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"game":"minecraft","level":"regular","seed":111}' })).json()).id })
const now = () => page.evaluate(async (i) => (await (await fetch(`/api/table/${i}`)).json()), id)
let s = await now(); const can = (s) => s.moves.filter((m) => !m.why_not)
for (let n = 0; n < 40; n++) { while (!s.over && s.turn !== 'you') { await wait(120); s = await now() } if (s.over) break
  if (can(s).some((m) => /Play Monster Spawner/.test(m.label))) break
  const m = can(s).find((m) => /end|done|keep/.test(m.kind)) ?? can(s)[0]
  await page.evaluate(async ([i, move, at]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at }) }) }, [id, m.id, s.last]); s = await now() }
const all = s.moves.filter((m) => /Monster Spawner/.test(m.label)); console.log(all.length, JSON.stringify(all.slice(0, 4)).slice(0, 900))
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play')
for (let i = 0; i < 60 && await page.evaluate(() => document.querySelector('.t-play').hasAttribute('data-watching')); i++) { const b = page.locator('.t-controls button').filter({ hasText: 'Next' }).first(); if (await b.count()) await b.click({ timeout: 500 }).catch(() => {}); await wait(200) }
await wait(1500); await shot('0')
const src = all[0]?.source
const find = () => page.evaluate((id) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === id); if (!e) return null; const r = e.getBoundingClientRect(); let sc = e; while (sc && !(sc.scrollWidth > sc.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(sc).overflowX))) sc = sc.parentElement; return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), left: Math.round(r.left), right: Math.round(r.right), slides: sc && [sc.className, sc.scrollLeft, sc.scrollWidth, sc.clientWidth] } }, src)
console.log('before', JSON.stringify(await find()))
const cdp = await page.context().newCDPSession(page)
await cdp.send('Input.synthesizeScrollGesture', { x: 160, y: 770, xDistance: 120, yDistance: 0, gestureSourceType: 'touch', speed: 600 }); await wait(700); await shot('1-swiped')
const f = await find(); console.log('swiped', JSON.stringify(f))
const state = () => page.evaluate(() => ({ holding: document.querySelector('.t-play').hasAttribute('data-holding'), lit: [...document.querySelectorAll('.t-board [data-place][data-can]')].map((e) => e.dataset.place) }))
await page.touchscreen.tap(Math.max(f.x, 14), f.y); await wait(500); await shot('2-tapped'); console.log('tapped', JSON.stringify(await state()), JSON.stringify(await find()))
const sq = await page.evaluate(() => { const r = document.querySelector('.t-board [data-place="sq1"]')?.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height / 2 } }); const last = (await now()).last
if (sq) { await page.touchscreen.tap(sq.x, sq.y); await wait(500); await shot('3-aimed'); if ((await now()).last === last) await page.touchscreen.tap(sq.x, sq.y); await wait(700); await shot('4-done'); console.log('made', (await now()).last !== last) }
await close()
