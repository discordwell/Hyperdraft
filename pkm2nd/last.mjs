import { match, W } from './lib.mjs'
// Phantom Dive's counters take the last Prize card: node last.mjs <size> [foe]
const [size, foe = 'Gardevoir', press = 'target'] = process.argv.slice(2)
const want = /Dragapult ex|Drakloak|Dreepy/, to = (x) => x.label.split(/ (?:to|on|for|with) /).pop()
const rank = { energy: (x) => (want.test(to(x)) ? 1 : 6), attack: 8.5, bench: (x) => (want.test(x.label) ? -1 : .5), pick: (x) => (want.test(x.label) ? -1 : 0), part: (x) => (want.test(x.label) ? -1 : 0),
  retreat: (x, st) => { const act = st.board.cards[st.board.you.active], b = st.board.cards[x.targets?.[0]]; return !want.test(act?.name ?? '') && want.test(b?.name ?? '') && (b?.energy?.length ?? 0) > 1 ? 4 : 10 } }
const prizes = (c) => (/ ex$| V$/.test(c.name) ? 2 : 1)
const good = (s) => { const b = s.board, dive = s.moves.find((x) => x.kind === 'attack' && x.label.startsWith('Phantom Dive')); if (!dive) return false
  const act = b.cards[b.foe.active], need = b.you.prizes_left - (act.hp_left <= 200 ? prizes(act) : 0); if (need < 1) return false
  const hurt = b.foe.bench.map((i) => b.cards[i]).filter((c) => prizes(c) >= need && c.hp_left <= 60).sort((x, y) => x.hp_left - y.hp_left); return hurt[0] && hurt[0].hp_left < 60 }
let m, s
for (let k = 0; k < 40 && !s; k++) { m = await match({ size, deck: 'Dragapult', foe, seed: 100 + k }); s = await m.until(good, rank); if (!s) await m.close() }
if (!s) { console.log('never'); process.exit() }
const { page } = m; await m.show()
const big = () => page.locator('.pk-end .t-end:visible').allInnerTexts(), last = async () => (await m.now()).last
const bd = s.board; console.log(size, 'seed match', m.id.slice(0, 4), 'turn', bd.turn, 'prizes', bd.you.prizes_left, 'active', bd.cards[bd.foe.active].name, bd.cards[bd.foe.active].hp_left, bd.foe.bench.map((b) => `${bd.cards[b].name} ${bd.cards[b].hp_left}`).join(', '))
const n = await last()
await m.tap(await m.mid('.pk-front[data-who=you] .pk-strike >> nth=1')); await W(700); await m.shot(`${size}-last0`)
if (press === 'target') await m.tap(await m.mid('.pk-front[data-who=foe] .pk-mon', .5, .3)); else await m.tap(await m.mid('.pk-front[data-who=you] .pk-strike >> nth=1'))
await W(3500); const t = await m.now(); console.log('pressed', press, 'made', t.last - n, 'asked', t.board.ask?.words)
if (!t.board.ask) { await m.shot(`${size}-last-no`); console.log(t.over, await m.problems()); await m.close(); process.exit() }
const need = t.board.you.prizes_left - (t.board.cards[t.board.foe.active]?.hp_left <= 0 ? prizes(t.board.cards[t.board.foe.active]) : 0), b = t.board.foe.bench.filter((i) => prizes(t.board.cards[i]) >= need).sort((x, y) => t.board.cards[x].hp_left - t.board.cards[y].hp_left)[0]
for (let i = 0; i < 6; i++) { if ((await page.locator('.pk-end .t-end:visible').first().getAttribute('data-lays')) !== null && !(await page.locator('.pk-end .t-end:visible').first().isDisabled())) break; await m.tap(await m.thing(b, .5, .45)); await W(120); console.log('laid', i + 1, await big()) }
await W(300); await m.shot(`${size}-last1`); const n1 = await last(); await m.tap(await m.mid('.pk-end .t-end')); await W(1500); await m.shot(`${size}-last2`); await W(4500); await m.shot(`${size}-last3`)
const e = await m.now(); console.log('made', e.last - n1, 'over', JSON.stringify(e.over).slice(0, 300), await m.problems()); await m.close()
