// node edge.mjs <port>: on a phone, how far the cats of the hand reach over the side: at rest, and with each one pointed at
import { open } from '~/tools/browse.mjs'
const port = process.argv[2], base = `http://127.0.0.1:${port}`
const api = async (p, b) => (await fetch(base + p, b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json()
const m = await api('/api/table', { game: 'cats', deck: 'Couch Empire', foe_deck: 'Snack Rush', level: 'regular', seed: 5 })
const { page, close } = await open({ size: 'phone', delay: 0 })
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])) } catch {} })
await page.goto(`${base}/play/${m.id}`); await page.waitForSelector('.cats-thing[data-where=hand]', { timeout: 20000 }); await page.waitForTimeout(6000)
const far = () => page.evaluate(() => [...document.querySelectorAll('.cats-thing[data-where=hand]')].map((e) => { const r = e.getBoundingClientRect(), l = e.querySelector('.cats-label')?.getBoundingClientRect(); return `${Math.round(r.left)}..${Math.round(r.right)} label ${l ? `${Math.round(l.left)}..${Math.round(l.right)}` : '-'}` }))
console.log('rest', JSON.stringify(await far()))
const n = await page.locator('.cats-thing[data-where=hand]').count()
for (let i = 0; i < n; i++) { const b = await page.locator('.cats-thing[data-where=hand]').nth(i).boundingBox(); await page.touchscreen.tap(b.x + b.width / 2, b.y + 40); await page.waitForTimeout(700); console.log('tap', i, JSON.stringify(await far())); await page.keyboard.press('Escape'); await page.waitForTimeout(400) }
await close()
