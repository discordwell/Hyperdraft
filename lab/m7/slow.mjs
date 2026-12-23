// slow.mjs <name> [desk|phone] [ms] [step] : one card taken, in stood time (vt.mjs)
import { open } from '~/tools/browse.mjs'; import { film } from './vt.mjs'
const [, , name, size = 'desk', ms = '520', step = '26'] = process.argv, base = `http://127.0.0.1:${process.env.PORT ?? 5195}`, wait = (n) => new Promise((r) => setTimeout(r, n))
let run = await (await fetch(`${base}/api/draft`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ level: 'regular', guest: false, seed: 7 }) })).json()
for (let k = 0; k < +(process.env.MADE ?? 0); k++) run = await (await fetch(`${base}/api/draft/${run.id}/pick`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ cards: run.pack.slice(0, run.take), made: run.picks.made }) })).json()
const { page, problems, close } = await open({ size, delay: 0 }); await page.clock.install()
await page.addInitScript(() => { localStorage.setItem('hyperdraft:table:intro', '["draft"]') })
await page.goto(`${base}/draft/draft/run/${run.id}`); await wait(2500)
if (await page.locator('.dr-wrap').count()) { await page.click('.dr-wrap'); await wait(1500) }
const n = +(process.env.NTH ?? (size === 'phone' ? 0 : 4)), b = await page.locator('.dr-pack-card').nth(n).boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2
await page.mouse.move(x, y); await wait(300); await page.mouse.down()
await film(page, { ms: +ms, step: +step, name, act: () => page.mouse.up() })
if (process.env.TWO) { }
console.log(JSON.stringify(await problems())); await close()
