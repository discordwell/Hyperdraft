import { match } from './lib.mjs'
const m = await match({ deck: 'Charizard', foe: 'Dragapult', seed: 7 })
let seen = new Set()
const s = await m.until((s) => { for (const x of s.moves) if (x.kind === 'attack') seen.add(x.label); return false }, {})
const n = await m.now(); console.log(n.over, n.board.turn, [...seen]); console.log(m.problems?.())
await m.close()
