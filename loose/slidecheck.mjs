import { open } from '~/tools/browse.mjs'
const base = `http://127.0.0.1:${process.argv[2]}`
const { page, shot, close } = await open({ size: 'phone', delay: 30 })
await page.goto(`${base}/draft/scp`); await page.waitForTimeout(500)
const id = await page.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp'])); localStorage.setItem('hyperdraft:table:pace', '"fast"'); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'scp', level: 'regular', seed: 7 }) })).json()).id })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await page.waitForTimeout(3000)
const look = async (name) => { console.log(name, await page.evaluate(() => { const e = document.querySelector('.t-controls .t-end'); if (!e) return 'no end button'; const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return JSON.stringify({ label: e.textContent, box: [r.left, r.top, r.width, r.height].map(Math.round), on: t?.className?.baseVal ?? t?.className, raised: [...document.querySelectorAll('[data-raised],[data-held]')].map((x) => x.getAttribute('aria-label') + ' ' + JSON.stringify(x.getBoundingClientRect().toJSON())).slice(0, 2), slid: [...document.querySelectorAll('.t-table *')].filter((x) => x.scrollLeft || x.scrollTop).map((x) => x.className + x.scrollLeft + ',' + x.scrollTop) }) })); await shot('slidecheck-' + name) }
await look('start')
const cards = await page.locator('.scp-hand .t-hand-card').all(); console.log(cards.length)
for (const i of [5, 6]) { const b = await cards[i].boundingBox(); await page.touchscreen.tap(b.x + 12, b.y + 60); await page.waitForTimeout(400); await look('tap' + i); await page.keyboard.press('Escape'); await page.waitForTimeout(400); await look('escape' + i) }
await close()
