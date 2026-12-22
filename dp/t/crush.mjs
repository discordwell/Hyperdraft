import { match, wait } from './lib.mjs'
const [, , size = 'desk', need = '3', deck = 'silent'] = process.argv
for (const seed of [41, 42, 43, 44, 45, 46]) {
  let hit = null
  const g = await match({ size, seed, turns: 8, deck, foe: 'deep', level: 'regular', stopAt: (s, can) => {
    const n = s.board.foe.boats.filter((i) => s.board.cards[i].depth === 4)
    hit = n.length >= Number(need) && can.find((m) => m.kind === 'fire' && n.includes(m.targets[0])); return !!hit } })
  if (hit) {
    console.log(seed, hit.label); await g.shot(`c-${size}-rest`); await g.drag(await g.box(hit.source), await g.box(hit.targets[0]), { up: false, ms: 1200 }); await g.shot(`c-${size}-held`)
    await g.close(); break
  }
  console.log(seed, 'none'); await g.close()
}
