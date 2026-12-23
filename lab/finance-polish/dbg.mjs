import { open } from '~/tools/browse.mjs'
const base = 'http://127.0.0.1:8967', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, shot, close } = await open({ size: 'desk', delay: 0 })
await page.goto(base + '/draft'); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', '["finance"]'))
await page.addInitScript(() => { window.__a = []; const an = Element.prototype.animate; Element.prototype.animate = function (f, t) { const k = this.closest?.('.fi-dues'); const r = an.call(this, f, t); if (k) window.__a.push(this.outerHTML.slice(0, 90) + ' ' + JSON.stringify(f).slice(0, 260) + JSON.stringify(t) + ' ' + JSON.stringify(r.effect.getKeyframes()).slice(0, 200)); return r } })
const { id } = await (await fetch(base + '/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'finance', level: 'regular', seed: 60, deck: 'The Deep End', foe_deck: 'Vulture Fund' }) })).json()
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.fi-trader'); await wait(3000)
const mid = (sel) => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, sel)
for (const n of ['Charging Bull', 'Elephant']) { const p = await mid(`.fi-trader[aria-label*="${n}"]`); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(864, 330, { steps: 8 }); await wait(200); await page.mouse.up(); await wait(900) }
await page.locator('.t-controls .t-end').click(); await wait(9000)
console.log((await page.evaluate(() => window.__a)).slice(0, 6).join('\n')); await close()
