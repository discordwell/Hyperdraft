// start.mjs <tag> <desk|phone|side> [game] [ms] [slow]: the beginning of a match, filmed from the press on Regular
import { lab, wait } from './lab.mjs'
const [tag, size, game = 'mtg', ms = '4500', slow = '1'] = process.argv.slice(2), l = await lab(size, { storage: { 'hyperdraft:table:intro': `["${game}","draft"]` } }), n = `${tag}-start-${game}-${size}`
try {
  await l.go('/draft/' + game, 0); await l.p.waitForSelector('.t-ways', { timeout: 60000 }); await wait(6000)
  const b = l.p.locator('.t-ways').first().getByRole('button', { name: 'Regular', exact: true }); await b.scrollIntoViewIfNeeded()
  await l.film(n, async () => { await b.click() }, +ms, +slow, 60)
} catch (e) { console.log(String(e).slice(0, 300)) }
console.log(n, l.wrong?.slice(0, 5)); await l.end()
