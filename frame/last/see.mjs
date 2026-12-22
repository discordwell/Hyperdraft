import { open } from '~/tools/browse.mjs'
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), base = 'http://127.0.0.1:8101'
for (const size of ['desk', 'phone']) { const { page, shot, close } = await open({ size, delay: 0 })
  await page.goto(base + '/draft'); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', '["kindling"]') })
  const spot = (id) => page.evaluate((id) => { const e = document.querySelector(`.t-play [data-thing="${id}"]:not([data-ghost])`), r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * .3 } }, id)
  await page.goto(`${base}/play/3a0f92edb6044a82`); await page.waitForSelector('.t-play'); await wait(3500); await shot(`last-${size}-0`)
  const a = await spot('a7'), z = await spot('a11')
  if (size === 'desk') { await page.mouse.click(a.x, a.y); await page.mouse.move(z.x, z.y, { steps: 5 }) } else { await page.touchscreen.tap(a.x, a.y); await wait(300); await page.touchscreen.tap(z.x, z.y) }
  await page.waitForTimeout(3500); console.log(size, await page.evaluate(() => [...document.querySelectorAll('.t-note, [data-low], .t-pile')].map((e) => e.className + ': ' + e.textContent.slice(0, 80)))); await shot(`last-${size}-1`)
  await page.goto(`${base}/play/117ff71c726e4c5a`); await page.waitForSelector('.t-play'); await wait(3500); await shot(`last-${size}-2`); console.log(size, await page.evaluate(() => [...document.querySelectorAll('.t-pile')].map((e) => e.getAttribute('aria-label') + ': ' + e.textContent.slice(0, 80))))
  await close() }
