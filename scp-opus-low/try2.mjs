// plays with the page the way a hand would, and takes pictures on the way
import { open } from '~/tools/browse.mjs'
const dir = '/tmp/scp-opus-low/try-' + (process.argv[2] || 'desk'), url = 'file://$LEAD/looks/scp/opus/index.html'
const { page, shot, problems, close } = await open({ size: process.argv[2] || 'desk', delay: 0, dir }), P = process.argv[2] === 'phone'
const say = async (w) => { const e = await problems(); console.log(w, await page.evaluate(() => JSON.stringify({ m: moment, purse: S.purse, score: S.score, matches: S.matches, crew: S.crew, hand: S.hand.length, past: past.length })), e.length ? e : '') }
await page.goto(url + '?m=5'); await page.waitForTimeout(2600); await shot('reveal'); await say('reveal')
await page.goto(url + '?m=1'); await page.waitForTimeout(1200)
const mid = async (sel, n = 0) => { const b = await page.locator(sel).nth(n).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }
const drag = async (a, b, stop) => { await page.mouse.move(...a); await page.mouse.down(); for (let i = 1; i <= 12; i++) { await page.mouse.move(a[0] + (b[0] - a[0]) * i / 12, a[1] + (b[1] - a[1]) * i / 12); await page.waitForTimeout(30) } await page.waitForTimeout(700); if (stop) await shot(stop); await page.mouse.up(); await page.waitForTimeout(300) }
await drag(await mid('.match', 3), P ? [260, 330] : [660, 470], 'over-curtain')
await page.waitForTimeout(1500); await shot('door'); await say('door')
await page.locator('.ui .tape').first().click({ force: true }); for (const n of [1,2,3,4]) { await page.waitForTimeout(420); await shot('opening' + n) } await page.waitForTimeout(2600); await shot('inside'); await say('inside')
await page.locator('.ui').click({ position: { x: 200, y: P ? 740 : 620 }, force: true }); await page.waitForTimeout(900); await shot('after'); await say('after')
await page.keyboard.press('1');  await page.waitForTimeout(500)
await drag(await mid('.card', 0), P ? [200, 400] : [860, 560], 'card-held'); await shot('card-played'); await say('card')
await page.keyboard.press('Control+z'); await page.waitForTimeout(400); await say('undone')
await drag(await mid('.match', 3), P ? [120, 720] : [1640, 830]); await say('gain')
const tipNow = () => page.evaluate(() => [tipEl.style.opacity, tipEl.textContent])
await page.evaluate(() => { const c = document.querySelectorAll('.card')[1], b = c.getBoundingClientRect(), o = { bubbles: true, pointerType: 'touch', clientX: b.left + 30, clientY: b.top + 40 }; c.dispatchEvent(new PointerEvent('pointerdown', o)) })
await page.waitForTimeout(700); console.log('touch rests', await tipNow()); await page.evaluate(() => dispatchEvent(new PointerEvent('pointercancel', { pointerType: 'touch' }))); await page.waitForTimeout(200); console.log('touch taken away', await tipNow(), await page.evaluate(() => held)); await say('after cancel')
await page.mouse.move(...(P ? [90, 180] : [262, 586])); await page.waitForTimeout(800); await shot('hover'); await page.mouse.move(5, 5); await page.locator('.tape').nth(1).click({ force: true }); await page.waitForTimeout(5200); console.log('tip after End turn', await tipNow()); await shot('guards-lock'); await say('guards'); await page.waitForTimeout(2500); await shot('next-turn'); await say('next'); await close()
