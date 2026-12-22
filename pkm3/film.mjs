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
const frames = []
cdp.on('Page.screencastFrame', async (f) => { frames.push([f.metadata.timestamp, f.data]); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}) })
const mv = has(s), foeA = s.board.foe.active, me = s.board.you.active
const a = await m.thing(me, 0.5, 0.15), b = await m.thing(foeA, 0.5, 0.3)
await m.drag(a, b)
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 80 })
await W(3200)
await cdp.send('Page.stopScreencast')
const dir = '/tmp/pkm3/shots/'; const t0 = frames[0]?.[0]
console.log(name, frames.length, 'frames', mv.label, m.problems?.())
const many = 12; const span = 2.2
for (let i = 0; i < many; i++) { const t = t0 + (i / many) * span; const f = frames.reduce((x, y) => (Math.abs(y[0] - t) < Math.abs(x[0] - t) ? y : x)); fs.writeFileSync(`${dir}film-${size}-${name.replace(/ /g, '')}-${String(i).padStart(2, '0')}.jpg`, Buffer.from(f[1], 'base64')) }
const n = await m.now(); const st = await page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}`)).json(); return p.steps.filter((x) => x.beats?.some?.((b) => b.kind === 'strike')).slice(-1).map((x) => x.beats.map((b) => [b.kind, b.name, b.n, b.lasts])) }, m.id); console.log(JSON.stringify(st))
await m.close()
