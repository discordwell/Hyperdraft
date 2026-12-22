import { find } from './look.mjs'
const g = await find((b, own) => b.you.life === 3100 && b.foe.life === 2800 && own.some((m) => m.kind === 'attack'), { deck: process.argv[2] ?? 'warrior', foe: process.argv[3] ?? 'goat', tries: 60 }).catch((e) => console.log(String(e)))
if (g) { console.log(g.id); for (const s of ['foe', 'you']) for (const z of ['monsters', 'backs']) console.log(s, z, JSON.stringify(g.b[s][z].map((i) => i && g.b.cards[i]))); for (const m of g.own.filter((m) => m.kind === 'attack')) console.log(m.label, JSON.stringify(g.b.clashes[m.source]?.[m.targets[0] ?? 'face'])) }
