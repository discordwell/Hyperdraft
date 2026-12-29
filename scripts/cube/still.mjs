// Pictures of any page of the draft at any moment: opens it and does one thing after another.
//   node scripts/cube/still.mjs SIZE URL OUT DO...   opens a page and does one thing after another:  tap:SEL[@n]  over:SEL[@n]  hold:SEL[@n]  drag:SEL>SEL  wait:MS  shot:NAME  key:Escape  eval:JS   (STILL=1: less motion)
import { open } from '../table/lead/browse.mjs'
const [, , size, url, out, ...todo] = process.argv
const { page, touch, problems, close } = await open({ size, dir: out }), wait = (ms) => new Promise((r) => setTimeout(r, ms)), at = new URL(url)
await page.goto(at.origin + '/draft/draft')
await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', '["draft","mtg"]'); localStorage.setItem('hyperdraft:table:lesson', '{"draft":null}'); localStorage.setItem('hyperdraft:table:seasoned', '["mtg","draft"]') })
if (process.env.STILL) await page.emulateMedia({ reducedMotion: 'reduce' })
await page.goto(url); await page.waitForSelector('.t-play, .dr-car, .t-start', { timeout: 30000 }); await wait(2500)
const spot = async (what) => { const [sel, n] = what.replaceAll('_', ' ').split('@'), l = page.locator(sel).nth(Number(n ?? 0)), b = await l.boundingBox({ timeout: 3000 }).catch(() => null); if (!b) { console.log('not there:', what); return null } return { x: b.x + b.width / 2, y: Math.min(b.y + b.height / 2, page.viewportSize().height - 6) } }
for (const one of todo) {
  const [, how, what] = /^(\w+):?([\s\S]*)$/.exec(one)
  if (how === 'wait') await wait(Number(what))
  else if (how === 'shot') { await page.screenshot({ path: `${out}/${what}.png` }); console.log(what) }
  else if (how === 'key') await page.keyboard.press(what)
  else if (how === 'eval') console.log(JSON.stringify(await page.evaluate(what)))
  else if (how === 'drag') { const [a, b] = await Promise.all(what.split('>').map(spot)); await page.mouse.move(a.x, a.y); await page.mouse.down(); for (let i = 1; i <= 12; i++) { await page.mouse.move(a.x + (b.x - a.x) * i / 12, a.y + (b.y - a.y) * i / 12); await wait(20) } await wait(200); await page.mouse.up() }
  else { const p = await spot(what); if (!p) continue
    if (how === 'over') await page.mouse.move(p.x, p.y, { steps: 8 })
    else if (how === 'hold') { const line = await page.context().newCDPSession(page); await line.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }); await wait(700) }
    else if (touch) await page.touchscreen.tap(p.x, p.y)
    else { await page.mouse.move(p.x, p.y, { steps: 6 }); await wait(120); await page.mouse.down(); await wait(50); await page.mouse.up() } }
}
console.log(JSON.stringify(await problems())); await close()
