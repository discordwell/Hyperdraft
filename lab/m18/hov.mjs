import { lab, wait } from './lab.mjs'
const [id, size, out] = process.argv.slice(2), l = await lab(size, { storage: { 'hyperdraft:table:intro': `["mtg","draft"]` } })
await l.go('/play/' + id, 7000); await l.tap(await l.at('.t-hand [data-thing]', 0)); await wait(900)
const say = async (k) => console.log(out, k, JSON.stringify(await l.p.evaluate(() => [...document.querySelectorAll('.t-read')].map((e) => e.textContent.slice(0, 160)))))
if (size === 'phone') { await l.hold(await l.at('.mx-use', 0), 1200); await say('held'); await l.shot('hov-' + out); await l.up(); await wait(500); await say('let go') } else { await l.move(await l.at('.mx-use', 0)); await wait(1800); await say('over'); await l.shot('hov-' + out) }
await l.end()
