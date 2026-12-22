import { open } from '~/tools/browse.mjs'
const { page, problems, close } = await open({ size: 'phone', delay: 0, dir: '/tmp/gltest/p' })
const st = () => page.evaluate(() => JSON.stringify({ answer, moment, me: S.me.life, foe: S.foe.life, ask: !!S.ask, breaks: Object.keys(gone), mons: S.mons.map((m) => m.id).join(' ') }))
for (const id of ['mirror', 'seal', 'take']) {
  await page.goto('file://$LEAD/looks/yugioh/opus/index.html?m=3'); await page.waitForTimeout(400)
  const p = await page.evaluate((id) => { const o = T.get(id), q = pose(o), c = project([0, 1, 2].map((i) => q.c[i] + q.R[1][i] * o.h / 2)); const x = c[0] / cam.k, y = c[1] / cam.k; const h = hit(x, y); return { x, y: y + 32, under: h && (h.set || h.btn || h.mon || h.card) } }, id)
  await page.mouse.click(p.x, p.y); await page.waitForTimeout(2500); console.log(id, 'under the pointer:', p.under, '->', await st()) }
console.log(await problems()); await close()
