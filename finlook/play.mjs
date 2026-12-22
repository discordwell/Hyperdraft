// the hand at work: drags, pumps, undoes, attacks, ends the turn
import { open } from '~/tools/browse.mjs'
const size = process.argv[2] || 'desk', url = 'file://$LEAD/looks/finance/opus/index.html'
const { page, shot, problems, close } = await open({ size, delay: 0, dir: '/tmp/finlook/play' })
await page.goto(url + '?m=1'); await page.waitForTimeout(700)
const st = () => page.evaluate(() => ({ cap: base.seat.map(s => s.cap), cash: base.seat[0].cash, hand: base.seat[0].hand.map(h => h.name), mine: base.seat[0].floor.map(p => `${p.name} ${attack(base, p)}/${health(base, p)} d${p.debt}`), theirs: base.seat[1].floor.map(p => p.name), next: !!next, sent: base.sent.length, WX, turn: base.turn, whose: base.whose }))
const where = (k, name) => page.evaluate(([k, name]) => { const id = base.seat[0].hand.find(h => h.name === name)?.id || base.seat.flatMap(s => s.floor).find(p => p.name === name)?.id; const h = hits.find(h => h.k === k && (!name || h.id === id)); return h && [h.x * S, h.y * S] }, [k, name])
const drag = async (a, b, mid) => { await page.mouse.move(...a); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(a[0] + (b[0] - a[0]) * i / 8, a[1] + (b[1] - a[1]) * i / 8); await page.waitForTimeout(30) } await page.waitForTimeout(500); if (mid) await shot(`${size}-${mid}`); await page.mouse.up(); await page.waitForTimeout(500) }
console.log(JSON.stringify(await st()))
const mv = size === 'phone' ? 200 : 420
let a = await where('hand', 'Dove'); await drag(a, [a[0], a[1] - mv], 'a-dove'); console.log('dove', JSON.stringify(await st())); await shot(`${size}-b-dove-in`)
a = await where('hand', 'To the Moon'); let b = await where('mine', 'Charging Bull'); await drag(a, b, 'c-moon'); console.log('moon', JSON.stringify(await st()))
await page.keyboard.press('z'); await page.waitForTimeout(300)
b = await where('pump'); await page.mouse.click(...b); await page.waitForTimeout(500); console.log('pump', JSON.stringify(await st()))
a = await where('mine', 'Charging Bull'); await drag(a, [a[0] + 40, a[1] - (size === 'phone' ? 90 : 190)], 'd-attack'); console.log('sent', JSON.stringify(await st())); await shot(`${size}-e-sent`)
b = await where('attack'); if (b) { await page.mouse.click(...b); await page.waitForTimeout(420); await shot(`${size}-f-hit`); await page.waitForTimeout(900) } console.log('fought', JSON.stringify(await st())); await shot(`${size}-g-after`)
b = await where('bell'); await page.mouse.click(...b); await page.waitForTimeout(2600); await shot(`${size}-h-theirs`); console.log('theirs', JSON.stringify(await st()))
await page.mouse.click(size === 'phone' ? 200 : 860, 500); await page.waitForTimeout(2600); await shot(`${size}-i-dawn`); console.log('dawn', JSON.stringify(await st()))
const fps = await page.evaluate(() => new Promise(ok => { let n = 0, t = performance.now(); const f = () => { n++; if (performance.now() - t > 1500) ok(n / 1.5); else requestAnimationFrame(f) }; f() })); console.log('fps', fps)
await page.goto(url + '?m=4'); await page.waitForTimeout(700); b = await where('pump'); await page.mouse.click(...b); await page.waitForTimeout(350); await shot(`${size}-j-pumped`); b = await where('attack'); await page.mouse.click(...b); await page.waitForTimeout(1500); await shot(`${size}-k-won`); console.log(JSON.stringify(await st()))
console.log(await problems()); await close()
