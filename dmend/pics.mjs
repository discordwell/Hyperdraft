import { open } from '~/tools/browse.mjs'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const o = await open({ size: 'desk', delay: 60 }); const { page, shot } = o
const got = new Map(); const t0 = Date.now()
page.on('requestfinished', (r) => r.url().includes('/api/pic/') && got.set(r.url().split('/').pop(), Date.now() - t0))
await page.goto('http://127.0.0.1:8222/draft/depths')
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['depths'])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'depths', level: 'hard', seed: 9102, deck: 'silent', foe_deck: 'wolfpack' })
await page.goto(`http://127.0.0.1:8222/play/${id}`); await page.waitForSelector('.t-play'); await wait(3500)
console.log([...got.keys()].join(' '))
const r = await page.evaluate(() => { const e = document.querySelector('.dp-boat[data-flag][data-side=you]').getBoundingClientRect(); return { x: e.left + e.width / 3, y: e.top + e.height / 2 } })
await page.mouse.move(r.x, r.y); await wait(700); await shot('pics-hover')
const s = await page.evaluate(async (i) => { const a = await (await fetch(`/api/table/${i}?since=-1`)).json(); return { last: a.last } }, id)
await page.mouse.move(860, 700)
await page.locator('.t-end').click()
let seen = 0
for (let k = 0; k < 200 && seen < 3; k++) { await wait(60); const c = await page.evaluate(() => { const i = document.querySelector('.t-announce-card img'); return i && { src: i.src.split('/').pop(), full: i.complete && i.naturalWidth > 0 } }); if (c && c.src !== globalThis.was) { globalThis.was = c.src; console.log('held up', JSON.stringify(c)); seen++; await shot(`pics-held-${seen}`) } }
await o.close()
