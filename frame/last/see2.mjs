import { open } from '~/tools/browse.mjs'
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), base = 'http://127.0.0.1:8101'
const { page, shot, close } = await open({ size: 'desk', delay: 0 })
page.on('response', async (r) => { if (r.url().endsWith('/preview')) { const j = await r.json(); console.log('preview', r.request().postData(), j.ok, j.reason, j.sure, j.board?.you?.library, j.board?.you?.deck) } })
await page.goto(base + '/draft'); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', '["kindling"]') })
await page.goto(`${base}/play/3a0f92edb6044a82`); await page.waitForSelector('.t-play'); await wait(3500)
const spot = (id) => page.evaluate((id) => { const e = document.querySelector(`.t-play [data-thing="${id}"]:not([data-ghost])`), r = e.getBoundingClientRect(); return { l: e.getAttribute('aria-label'), can: e.dataset.can, x: r.left + r.width / 2, y: r.top + r.height * .3, w: r.width, h: r.height } }, id)
const a = await spot('a7'); console.log(a, await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('[data-thing]')?.dataset.thing, [a.x, a.y]))
await page.mouse.click(a.x - a.w * .3, a.y); await wait(200); const z = await spot('a11'); console.log(z); await page.mouse.move(z.x, z.y, { steps: 5 }); await wait(3000)
console.log(await page.evaluate(() => [document.querySelector('[data-held]')?.dataset.thing, [...document.querySelectorAll('[data-aimed]')].map((e) => e.dataset.thing ?? e.className), [...document.querySelectorAll('.t-note')].map((e) => e.textContent), [...document.querySelectorAll('[data-can=spot]')].map((e) => e.dataset.thing ?? e.dataset.place)]))
await shot('last-desk-3'); await close()
