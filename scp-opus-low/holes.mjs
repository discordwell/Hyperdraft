import { open } from '~/tools/browse.mjs'
const size = process.argv[2], P = size === 'phone', dir = '/tmp/scp-opus-low/holes-' + size
const { page, shot, problems, close } = await open({ size, delay: 0, dir })
await page.goto('file://$LEAD/looks/scp/opus/index.html?m=4'); await page.waitForTimeout(1500)
await page.locator('.ui .tape').first().click({ force: true })
for (let i = 0; i < 12; i++) { await page.waitForTimeout(120); await shot('f' + String(i).padStart(2, '0')) }
await page.waitForTimeout(2000); await page.locator('.ui').click({ position: { x: 200, y: P ? 780 : 620 }, force: true }); await page.waitForTimeout(3500); await shot('site')
if (P) { const b = await page.locator('.match').nth(2).boundingBox(), a = [b.x + 4, b.y + 20], to = [120, 720]; await page.mouse.move(...a); await page.mouse.down(); for (let i = 1; i <= 10; i++) { await page.mouse.move(a[0] + (to[0] - a[0]) * i / 10, a[1] + (to[1] - a[1]) * i / 10); await page.waitForTimeout(30) } await page.waitForTimeout(500); await shot('coin'); await page.mouse.up(); console.log('gain: purse', await page.evaluate(() => S.purse), 'from 3') }
console.log(await problems()); await close()
