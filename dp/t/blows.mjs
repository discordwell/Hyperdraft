// Plays until the card can be played, plays it by the API while the page watches, and takes a strip of pictures.
import { match, wait } from './lib.mjs'
const [, , size, name, deck, foe, seeds = '1,2,3,4,5,6,7,8', kind = 'play'] = process.argv
for (const seed of seeds.split(',')) {
  const g = await match({ size, seed: Number(seed), turns: 9, deck, foe, stopAt: (s, can, ended) => ended >= 1 && can.some((m) => m.kind === kind && m.label.includes(name)) })
  const s = await g.now(); const ms = s.moves.filter((m) => !m.why_not && m.kind === kind && m.label.includes(name))
  const m = ms.find((x) => x.placement === 'depth_2') ?? ms.at(-1)
  if (!m) { console.log(seed, 'not found'); await g.close(); continue }
  console.log(seed, m.label)
  const b = await g.page.evaluate(() => [...document.querySelectorAll('.t-hand [data-thing]')].map((e) => e.dataset.thing))
  const a = await g.box(m.source); const mid = { x: 1728 * .5, y: 420 }
  const goal = m.targets.length ? await g.box(m.targets[0]) : m.placement ? { x: 1728 * .5, y: 215 + 136 * Number(m.placement.slice(6)) + 20 } : mid
  await g.drag({ x: a.x, y: a.y - (kind === 'play' ? a.h * .3 : 0) }, goal, { ms: 500 }); if (m.targets[1]) { await wait(300); const t = await g.box(m.targets[1]); await g.page.mouse.click(t.x, t.y) }
  for (let i = 0; i < 9; i++) await g.page.screenshot({ path: `shots/blow-${name.replace(/ /g, '')}-${i}.jpg`, type: 'jpeg', quality: 78 })
  await g.close(); break
}
