// pick.mjs <tag> <desk|phone> <deck index> [ms] [slow]: another deck is chosen, filmed
import { lab, wait } from './lab.mjs'
const [tag, size, d, ms = '1100', slow = '4'] = process.argv.slice(2), l = await lab(size, { storage: { 'hyperdraft:table:intro': `["mtg","draft"]` } }), n = `${tag}-pick-${size}`
try {
  await l.go('/draft/mtg', 0); await l.p.waitForSelector('.t-ways', { timeout: 60000 }); await wait(7000)
  const b = l.p.locator('.t-seat').first().locator('.t-seat-deck').nth(+d)
  await l.film(n, async () => { await b.click() }, +ms, +slow, 50)
} catch (e) { console.log(String(e).slice(0, 300)) }
console.log(n, l.wrong?.slice(0, 5)); await l.end()
