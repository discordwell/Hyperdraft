import fs from 'node:fs'
import { match, W } from './lib.mjs'
// film.mjs size deck foe attack seed
const [size, deck, foe, name, seed = 7] = process.argv.slice(2)
const has = (s) => s.moves.find((x) => x.kind === 'attack' && x.label.startsWith(name))
const LINE = { Charizard: 'Charizard ex|Charmeleon|Charmander', Miraidon: 'Miraidon|Iron Hands|Raikou', Dragapult: 'Dragapult ex|Drakloak|Dreepy', Gardevoir: 'Gardevoir ex|Kirlia|Ralts|Drifloon', 'Chien-Pao': 'Chien-Pao', Festival: 'Dipplin|Rillaboom|Applin|Grookey|Thwackey' }
const want = new RegExp(process.env.WANT ?? LINE[deck])
const to = (x) => x.label.split(/ (?:to|on|for|with) /).pop()
const rank = {
  energy: (x) => (want.test(to(x)) ? 1 : 6), play: (x) => 3, evolve: 0, attack: (x) => 8.5,
  bench: (x) => (want.test(x.label) ? -1 : 0.5),
  retreat: (x, st) => { const act = st.board.cards[st.board.you.active], b = st.board.cards[x.targets?.[0]]; return !want.test(act?.name ?? '') && want.test(b?.name ?? '') && (b?.energy?.length ?? 0) > 1 ? 4 : 10 },
  pick: (x) => (want.test(x.label) ? -1 : 0), part: (x) => (want.test(x.label) ? -1 : 0),
}
let m, s
for (let k = 0; k < 12 && !s; k++) { m = await match({ size, deck, foe, seed: +seed + k }); s = await m.until((s) => !!has(s), rank); if (!s) { const n = await m.now(); console.log(seed, k, n.board.turn, n.board.cards[n.board.you.active]?.name); await m.close() } }
if (!s) { console.log('never', name); process.exit() }
const { page } = m
await m.show()
const cdp = await m.context.newCDPSession(page)
const ev = []; cdp.on('Tracing.dataCollected', (d) => ev.push(...d.value)); const done = new Promise((r) => cdp.on('Tracing.tracingComplete', r))
const foeA = s.board.foe.active, me = s.board.you.active
const a = await m.thing(me, 0.5, 0.15), b = await m.thing(foeA, 0.5, 0.3)
await m.drag(a, b)
await page.waitForSelector('.pk-struck', { state: 'attached' })
await cdp.send('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline,cc,viz,benchmark,toplevel', transferMode: 'ReportEvents' })
await W(1100)
await cdp.send('Tracing.end'); await done
const sum = {}; for (const e of ev) if (e.ph === 'X') { const k = e.name; (sum[k] ??= [0, 0]); sum[k][0]++; sum[k][1] += (e.dur ?? 0) / 1000 }
console.log(Object.entries(sum).sort((x, y) => y[1][1] - x[1][1]).slice(0, 40).map(([k, v]) => `${k} ${v[0]} ${v[1].toFixed(0)}ms`).join('\n'))
await m.close()
