import { match, wait } from './lib.mjs'
const [, , size = 'desk', seeds = '7,8', turns = '4', deck, foe] = process.argv
for (const seed of seeds.split(',')) {
  const g = await match({ size, seed: Number(seed), turns: Number(turns), deck, foe })
  await g.shot(`rich-${size}-${seed}`)
  const s = await g.now(); console.log(seed, s.turn, s.over, s.moves.filter((m) => !m.why_not).map((m) => m.kind).join(' '), await g.problems())
  await g.close()
}
