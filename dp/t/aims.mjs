// Aims every boat at everything it can hit, and holds every boat a depth lower; a picture of each.
import { match, wait } from './lib.mjs'
const [, , size = 'desk', seed = '9', turns = '3', deck, foe, level = 'regular', limit = '6'] = process.argv
const g = await match({ size, seed: Number(seed), turns: Number(turns), deck: deck || undefined, foe: foe || undefined, level, stopAt: process.env.STOP ? (s, can, ended) => ended >= Number(turns) - 1 && can.some((m) => m.kind === process.env.STOP) : undefined })
const { page, box, now, shot } = g
const s = await now()
const can = s.moves.filter((m) => !m.why_not)
console.log(s.board.round, can.filter((m) => ['fire', 'dive', 'guard'].includes(m.kind)).map((m) => m.label).join('\n'))
await shot(`a-${size}-${seed}-rest`)
let n = 0
const place = (d) => page.evaluate((k) => { const r = document.querySelector(`[data-place="${k}"]`).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, d)
const pull = async (from, to) => {
  await page.mouse.move(from.x, from.y); await page.mouse.down()
  for (let i = 1; i <= 14; i++) { await page.mouse.move(from.x + (to.x - from.x) * i / 14, from.y + (to.y - from.y) * i / 14); await wait(16) }
  await wait(900)
}
const back = async (from) => { await page.keyboard.press('Escape'); await page.mouse.up(); await wait(300) }
const met = new Set()
for (const m of can.filter((x) => ['fire', 'dive', 'guard'].includes(x.kind) && !x.modes?.[0]).sort((a, b) => (b.kind === 'dive') - (a.kind === 'dive'))) {
  if (n >= Number(limit)) break
  const key = `${m.kind}${m.targets[0] ?? m.source}`; if (met.has(key)) continue; met.add(key)
  const a = await box(m.source); const b = m.placement ? await place(m.placement) : await box(m.targets[0])
  if (!a || !b) { console.log('no box', m.label); continue }
  await pull(a, m.kind === 'dive' ? { x: a.x, y: b.y } : b)
  console.log(n, m.label); await shot(`a-${size}-${seed}-${n++}`)
  await back(a)
}
for (const p of await g.problems()) console.log('PROBLEM', p)
await g.close()
