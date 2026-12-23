import { open } from '~/tools/browse.mjs'
const base = 'http://127.0.0.1:8967', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, close } = await open({ size: 'desk', delay: 0 }); page.setDefaultTimeout(60000)
await page.goto(base + '/draft'); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', '["finance"]'))
const { id } = await (await fetch(base + '/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'finance', level: 'regular', seed: 5 }) })).json()
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-end'); await wait(5000)
await page.evaluate(() => { window.__o = []; const go = () => { const im = document.querySelectorAll('.fi-waiting-air img'); if (im.length) { const e = im[0], r = e.getBoundingClientRect(); __o.push([Math.round(performance.now()), im.length, e.complete, e.naturalWidth, Math.round(r.width), Math.round(r.top), getComputedStyle(e).opacity]) } if (__o.length < 8) requestAnimationFrame(go) }; go() })
await page.locator('.t-end').first().click(); await wait(6000)
console.log(JSON.stringify(await page.evaluate(() => window.__o))); await close()
