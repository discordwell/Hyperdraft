import { match, wait } from './lib.mjs'
const [, , size = 'desk'] = process.argv
for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
  let hit = null
  const g = await match({ size, seed, turns: 7, deck: 'wolfpack', foe: 'silent', level: 'regular', stopAt: (s, can) => {
    const post = Object.entries(s.board.cards).find(([, c]) => c.finds_visitors && typeof c.depth === 'number' && c.known && !s.board.you.boats.includes(c.id)); if (!post || !s.board.foe.boats.includes(post[0])) return false
    hit = can.find((m) => (m.kind === 'dive' || m.kind === 'rise') && m.placement === `depth_${post[1].depth}`); return !!hit } })
  if (hit) {
    const a = await g.box(hit.source); const b = await g.page.evaluate((k) => { const r = document.querySelector(`[data-place="${k}"]`).getBoundingClientRect(); return { x: 0, y: r.top + r.height / 2 } }, hit.placement)
    console.log(seed, hit.label); await g.shot(`f-${size}-rest`); await g.drag(a, { x: a.x, y: b.y }, { up: false, ms: 1200 }); await g.shot(`f-${size}-held`)
    await g.close(); break
  }
  console.log(seed, 'none'); await g.close()
}
