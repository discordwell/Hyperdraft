import { open } from '~/tools/browse.mjs'
const size = process.argv[2], P = size === 'phone', dir = '/tmp/scp-opus-low/last-' + size
const { page, shot, problems, close } = await open({ size, delay: 0, dir })
await page.goto('file://$LEAD/looks/scp/opus/index.html?m=1'); await page.waitForTimeout(1200)
const drag = async (a, to, name) => { await page.mouse.move(...a); await page.mouse.down(); for (let i = 1; i <= 10; i++) { await page.mouse.move(a[0] + (to[0] - a[0]) * i / 10, a[1] + (to[1] - a[1]) * i / 10); await page.waitForTimeout(30) } await page.waitForTimeout(500); await shot(name); await page.mouse.up() }
await drag(P ? [40, 706] : [1480, 780], P ? [120, 720] : [1640, 830], 'coin'); console.log(size, 'gain: purse', await page.evaluate(() => S.purse), 'from 7')
await drag(P ? [40, 706] : [1480, 780], P ? [270, 360] : [1060, 400], 'whale'); console.log('run', await page.evaluate(() => [moment, run && run.i])); await page.waitForTimeout(1500); await shot('post')
await page.locator('.ui .tape').first().click({ force: true }); for (let i = 0; i < 4; i++) { await page.waitForTimeout(400); await shot('f' + i) }
await page.waitForTimeout(3000); await shot('whale-in'); console.log(await problems(), await page.evaluate(() => [S.purse, S.score, S.crew.join()])); await close()
