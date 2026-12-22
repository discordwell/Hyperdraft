import { match, W, base } from '/tmp/pkm3/lib.mjs'
const m = await match({ size: 'phone', deck: 'Miraidon', foe: 'Festival', seed: 11 })
let k=0; const s = await m.until((s) => { if (k++ < 12) console.log(s.board.turn, s.board.ask?.words, s.moves.map((x) => x.kind+':'+x.source+':'+x.label).slice(0,8).join(' ; ')); return s.moves.some((x) => x.kind === 'ability' && x.source.endsWith(':ability')) }, { play: 0.5, energy: 9.5, attack: 9.6 }); console.log(!!s, (await m.now()).over); await m.close()
