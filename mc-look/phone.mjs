// Plays the phone page with a finger, then the living version of the desktop: node phone.mjs
import { open } from '~/tools/browse.mjs'
const at = 'file://$LEAD/looks/minecraft/opus/index.html'
{ const { page, problems, close } = await open({ size: 'phone', delay: 0, dir: '/tmp/mc-look' })
  page.on('console', (m) => /stall/.test(m.text()) || console.log(m.text().slice(0, 300)))
  await page.goto(at); await page.waitForTimeout(500)
  const cdp = await page.context().newCDPSession(page), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
  const drag = async (a, b, end = true) => { await touch('touchStart', ...a); for (let i = 1; i <= 10; i++) { await touch('touchMove', a[0] + (b[0] - a[0]) * i / 10, a[1] + (b[1] - a[1]) * i / 10); await page.waitForTimeout(20) } await page.waitForTimeout(500); if (end) await touch('touchEnd') }
  await touch('touchStart', 137, 790); await page.waitForTimeout(700); await page.screenshot({ path: '/tmp/mc-look/f1.png' }); await touch('touchEnd')
  await drag([200, 450], [105, 170], false); await page.screenshot({ path: '/tmp/mc-look/f2.png' }); await touch('touchEnd'); await page.waitForTimeout(900)
  await drag([190, 790], [210, 440], false); await page.screenshot({ path: '/tmp/mc-look/f3.png' }); await touch('touchEnd'); await page.waitForTimeout(900); await page.screenshot({ path: '/tmp/mc-look/f4.png' })
  console.log(await page.evaluate(() => JSON.stringify([V.s.seats.map((x) => x.hp), V.s.seats[0].hand, past.length]))); console.log((await problems()).join('\n')); await close() }
if (process.argv[2]) { const { page, problems, close } = await open({ size: 'phone', delay: 0, dir: '/tmp/mc-look' })
  await page.goto(at + '?m=3&live'); await page.waitForTimeout(9000); await page.screenshot({ path: '/tmp/mc-look/v1.png' }); await page.keyboard.press('1'); await page.waitForTimeout(1500); await page.screenshot({ path: '/tmp/mc-look/v2.png' }); await page.keyboard.press('e'); await page.waitForTimeout(14000); await page.screenshot({ path: '/tmp/mc-look/v3.png' })
  console.log(await page.evaluate(() => JSON.stringify([V.s.turn, V.s.me, V.s.seats.map((x) => x.hp), LIVE, V.time]))); console.log((await problems()).join('\n')); await close() }
