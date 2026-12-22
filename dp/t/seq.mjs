import { match, wait } from './lib.mjs'
const [, , size = 'desk', seed = '9', turns = '3', deck, foe, count = '24'] = process.argv
const g = await match({ size, seed: Number(seed), turns: Number(turns), deck: deck || undefined, foe: foe || undefined })
const { page } = g
let s = await g.now()
if (s.shot) {}
await page.locator('.t-controls .t-end').click()
const t0 = Date.now()
for (let i = 0; i < Number(count); i++) { await page.screenshot({ path: `shots/seq-${size}-${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 }); const line = await page.locator('.t-strip').innerText().catch(() => ''); console.log(i, Date.now() - t0, line.replace(/\s+/g, ' ').slice(0, 140)) }
console.log(await g.problems()); await g.close()
