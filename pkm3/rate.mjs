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
const cdpx = await m.context.newCDPSession(page)
const frames = []
cdpx.on('Page.screencastFrame', async (f) => { frames.push([f.metadata.timestamp, f.data]); cdpx.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}) })
const mv = has(s), foeA = s.board.foe.active, me = s.board.you.active
const a = await m.thing(me, 0.5, 0.15), b = await m.thing(foeA, 0.5, 0.3)
await page.evaluate(() => { window.__f = []; const go = (t) => { window.__f.push([t, !!document.querySelector('.pk-struck'), !!document.querySelector('.pk-burst')]); requestAnimationFrame(go) }; requestAnimationFrame(go) })
if (process.env.X === 'nocanvas') await page.addStyleTag({ content: '.pk-struck{display:none!important}' })
if (process.env.X === 'nobody') await page.evaluate(() => { Element.prototype.animate = function () { return { finished: Promise.resolve(), cancel() {} } } })
if (process.env.X === 'noburst') await page.addStyleTag({ content: '.pk-burst{display:none!important}' })
if (process.env.X === 'noheld') await page.addStyleTag({ content: '*,*::before,*::after{filter:none!important;box-shadow:none!important;text-shadow:none!important}' })
await W(1500)
await m.drag(a, b)
await W(3000)
const f = await page.evaluate(() => window.__f)
const rate = (l) => l.length > 1 ? ((l.length - 1) / ((l.at(-1)[0] - l[0][0]) / 1000)).toFixed(0) : '-'
const st = f.filter((x) => x[1]); const gaps = st.slice(1).map((x, i) => Math.round(x[0] - st[i][0]))
console.log(process.env.X, size, name, 'rest', rate(f.slice(0, 60)), 'strike', rate(st), 'longest gap', Math.max(...gaps), 'n', st.length, gaps.join(' '))
await m.close()
