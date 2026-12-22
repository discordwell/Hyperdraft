// A tap while the page is busy: is it still a tap? slowtap.mjs <port> <busy ms> <where busy: down|after>
import { open } from '~/tools/browse.mjs'
const [, , port = '8251', busy = '600'] = process.argv
const { page, close } = await open({ size: 'phone', delay: 0 })
const base = `http://127.0.0.1:${port}`
await page.goto(`${base}/draft/yugioh`); await page.waitForTimeout(800)
const id = await page.evaluate(async () => { localStorage.setItem('hyperdraft:table:intro', '["yugioh"]'); localStorage.setItem('hyperdraft:table:pace', '"fast"'); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'yugioh', level: 'regular', seed: 29, deck: 'dragon', foe_deck: 'burn' }) })).json()).id })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await page.waitForTimeout(6000)
await page.evaluate((ms) => { window.said = []; const block = () => { const t = performance.now(); while (performance.now() - t < ms) ; }
  window.addEventListener('pointerdown', (e) => { window.said.push(['down', Math.round(e.timeStamp), Math.round(performance.now())]); }, true); window.addEventListener('pointerdown', block)
  window.addEventListener('pointerup', (e) => window.said.push(['up', Math.round(e.timeStamp), Math.round(performance.now())]), true) }, Number(busy))
const hand = await page.evaluate(() => [...document.querySelectorAll('[data-hand] [data-thing], [data-thing][data-hand]')].map((e) => { const r = e.getBoundingClientRect(); return { id: e.dataset.thing, x: r.left + r.width * 0.4, y: r.top + r.height * 0.5 } }))
console.log(JSON.stringify(hand.slice(0, 6)))
for (let i = 0; i < 3 && hand[i]; i++) { await page.touchscreen.tap(hand[i].x, hand[i].y); await page.waitForTimeout(Number(busy) + 700); console.log(JSON.stringify(await page.evaluate(() => ({ said: window.said.splice(0), read: !!document.querySelector('.t-inspect'), held: !!document.querySelector('.t-held, [data-held]') })))); await page.keyboard.press('Escape'); await page.waitForTimeout(300) }
await close()
