// old.mjs <size...>: the door for somebody who has played six matches, and whether its buttons are on the page
import { lab, wait } from './lab.mjs'
const last = [1,1,0,1,1,1].map((won, i) => ({ id: 'm' + i, at: 1e12 + i, won, lost: 1 - won }))
for (const size of process.argv.slice(2)) {
  const l = await lab(size, { storage: { 'hyperdraft:table:intro': `["mtg"]`, 'hyperdraft:table:record': JSON.stringify({ mtg: { matches: { regular: { played: 6, won: 5, lost: 1, streak: 3, best: 3, last } } } }), } })
  await l.go('/draft/mtg', 0); await l.p.waitForSelector('.t-ways'); await wait(4500); await l.shot('old-' + size)
  console.log(size, JSON.stringify(await l.p.evaluate(() => [...document.querySelectorAll('.t-door-foot button, .t-door-record')].map((b) => { const r = b.getBoundingClientRect(); return [b.textContent.slice(0, 30), Math.round(r.top), Math.round(r.bottom)] }).concat([['window', innerHeight, document.querySelector('.t-table').scrollHeight]]))))
  await l.end()
}
