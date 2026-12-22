import { match, wait } from './lib.mjs'
const [, , size = 'desk', seed = '9', turns = '3', deck, foe] = process.argv
const g = await match({ size, seed: Number(seed), turns: Number(turns), deck: deck || undefined, foe: foe || undefined })
const { page, box, now } = g
let s = await now()
const tap = async (p) => (size === 'phone' ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y))
const ids = [...new Set(s.moves.filter((m) => !m.why_not).map((m) => m.source ?? (m.targets.length === 1 && !m.placement ? m.targets[0] : null)).filter(Boolean))]
for (const id of ids) {
  const p = await box(id); if (!p) { console.log(id, 'no box'); continue }
  await tap(p); await wait(90); const q = await box(id); const held = await page.evaluate(() => document.querySelector('[data-held]')?.dataset.thing); await tap(q); await wait(500)
  const t = await now()
  if (t.last !== s.last) { console.log(id, 'PLAYED', held, JSON.stringify(t.steps?.at(-1)?.label ?? t.last), await page.locator('.t-strip-said').innerText()); await wait(2500); s = await now() }
  await page.keyboard.press('Escape')
}
await g.close()
