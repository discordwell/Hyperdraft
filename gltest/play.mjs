import { open } from '~/tools/browse.mjs'
const url = 'file://$LEAD/looks/yugioh/opus/index.html?m=1'
const { page, shot, problems, close } = await open({ size: 'desk', delay: 0, dir: '/tmp/gltest/p' })
await page.goto(url); await page.waitForTimeout(500)
const st = () => page.evaluate(() => ({ turn: S.turn, foe: S.foe.life, me: S.me.life, mons: S.mons.map((m) => m.id + ':' + m.how).join(' '), sets: S.sets.length, hand: S.me.hand.length, past: past.length, over, ask: S.ask, answer }))
const spot = (id) => page.evaluate((id) => { const o = T.get(id), p = project([o.x, o.y + o.h, o.z]); return [p[0] / cam.k, p[1] / cam.k + 32] }, id)
const drag = async (a, b, name) => { await page.mouse.move(...a); await page.mouse.down(); for (let i = 1; i <= 6; i++) await page.mouse.move(a[0] + (b[0] - a[0]) * i / 6, a[1] + (b[1] - a[1]) * i / 6); await page.waitForTimeout(900); if (name) { console.log(name, JSON.stringify(await st()));  } await page.mouse.up(); await page.waitForTimeout(3000) }
console.log('start', JSON.stringify(await st()))
await drag(await spot('blade'), await spot('stag'), 'hold'); console.log('struck', JSON.stringify(await st()))
const u = await spot('undo'); await page.mouse.click(...u); await page.waitForTimeout(2500); console.log('undone', JSON.stringify(await st()))
await drag(await spot('hmoth'), await spot('pme2')); console.log('summoned', JSON.stringify(await st()))
await drag(await spot('hound'), await spot('veil')); console.log('into the unknown', JSON.stringify(await st()))
await page.mouse.click(...await spot('end')); await page.waitForTimeout(9000); console.log('their turn', JSON.stringify(await st())); 
await page.mouse.click(...await spot('mirror')); await page.waitForTimeout(2500); console.log('answered', JSON.stringify(await st())); 
console.log(await problems()); await close()
