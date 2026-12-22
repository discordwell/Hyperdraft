// new throwaway matches until Electric Generator misses; samples what is shown each 150 ms
import { open } from '~/tools/browse.mjs'
const { page, shot, close } = await open({ size: 'desk' })
await page.goto('http://127.0.0.1:8141/play/28d0ef4fa5774230'); await page.waitForTimeout(5000)
const drag = async (l, x, y) => { const b = await l.boundingBox(); await page.mouse.move(b.x + 40, b.y + 80); await page.waitForTimeout(250); await page.mouse.down(); for (let j = 1; j <= 8; j++) { await page.mouse.move(b.x + 40 + (x - b.x - 40) * j / 8, b.y + 80 + (y - b.y - 80) * j / 8); await page.waitForTimeout(20) } await page.mouse.up() }
if (await page.locator('.t-intro .t-close').count()) await page.locator('.t-intro .t-close').click()
await page.locator('button', { hasText: 'No more' }).click().catch(() => {}); await page.waitForTimeout(1500)
for (let k = 0; k < 12; k++) {
  const g = page.locator('.pk-hand .t-thing', { hasText: 'Electric Generator' })
  if (await g.count()) { console.log('turn', await page.locator('.t-strip-turn').innerText()); await drag(g.first(), 860, 400); let any = ''; const t0 = Date.now()
    for (let j = 0; j < 16; j++) { await page.waitForTimeout(120); const v = await page.evaluate(() => [...document.querySelectorAll('.pk-shown, .pk-looked')].map(e => e.className).join()); if (v !== any) { console.log(Date.now() - t0, 'now:', v || 'gone', await page.evaluate(() => document.querySelector('.pk-asked')?.innerText || '')); any = v; if (v) await shot('miss-' + k) } }
    if (await page.locator('.pk-asked').count()) { await page.locator('button', { hasText: 'No more' }).click().catch(() => {}); await page.waitForTimeout(1200) } else { console.log('MISS seen'); break } }
  await page.locator('button', { hasText: 'End turn' }).click({ timeout: 5000 }).catch(() => console.log('no end')); for (let j = 0; j < 60; j++) { await page.waitForTimeout(500); if (await page.locator('.pk-asked').count()) { const m = page.locator('.pk-bench[data-who=you] .t-thing').first(); await m.click().catch(() => {}); await page.waitForTimeout(400); await m.click().catch(() => {}) } if (await page.evaluate(() => document.querySelector('.pk')?.dataset.turn === 'you' && !!document.querySelector('.t-end, .pk-end .t-main'))) break }
  await page.waitForTimeout(1500)
}
await close()
