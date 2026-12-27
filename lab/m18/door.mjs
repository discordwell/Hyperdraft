// door.mjs <tag> <game> <desk|phone|side> [deckIndex...]: the door as it stands, and after each deck that is picked
import { lab, wait } from './lab.mjs'
const [tag, game, size, ...picks] = process.argv.slice(2), l = await lab(size, { storage: { 'hyperdraft:table:intro': `["${game}"]` } }), n = `${tag}-door-${game}-${size}`
try {
  await l.go('/draft/' + game, 0).catch((e) => console.log(String(e).slice(0, 200)))
  await l.p.waitForSelector('.t-door', { timeout: 60000 }); await wait(4500); await l.shot(n)
  let i = 1; for (const d of picks) { await l.p.locator('.t-seat').first().locator('.t-seat-deck').nth(+d).click(); await wait(2500); await l.shot(`${n}-${i++}`) }
} catch (e) { console.log(String(e).slice(0, 300)) }
console.log(n, l.wrong?.slice(0, 5)); await l.end()
