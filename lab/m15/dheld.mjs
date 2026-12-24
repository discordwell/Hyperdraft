import { lab, wait } from './lab.mjs'
const [id, at] = process.argv.slice(2)
for (const size of ['desk', 'phone']) { const l = await lab(size, { storage: { 'hyperdraft:table:intro': '["draft","mtg"]' } }); await l.go('/play/' + id, 4500)
  const c = await l.p.locator('.t-hand [data-thing]').nth(+at).boundingBox(), W = size === 'phone' ? 390 : 1728, H = size === 'phone' ? 844 : 934
  await l.drag([c.x + c.width / 2, c.y + 30], [W * .5, H * .62], { drop: false }); await wait(900); await l.shot('dpays-' + size)
  console.log(size, await l.p.evaluate(() => [...document.querySelectorAll('.mx-spent, .ty-leaves')].map((e) => { const r = e.getBoundingClientRect(); return [e.dataset.say, r.x | 0, r.y | 0, r.width | 0] }))); await l.end() }
