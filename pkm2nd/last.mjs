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
import { readFileSync } from 'node:fs'
const row = readFileSync('/tmp/pkm2nd/hunt.jsonl', 'utf8').trim().split('\n').map((x) => JSON.parse(x))[+(process.argv[5] ?? 0)]
const m = await match({ size, deck: 'Dragapult', foe: row.foe, seed: row.seed })
for (const mv of row.moves) { let s = await m.now(); while (s.turn !== 'you' && !s.over) { await W(120); s = await m.now() } if (!s.moves.some((x) => x.id === mv)) { console.log('went another way at', mv); break } await m.make(mv, s.last) }
let s = await m.now(); while (s.turn !== 'you' && !s.over) { await W(120); s = await m.now() }
console.log('stands as hunted', good(s), JSON.stringify(row.hurt), 'need', row.need)
const { page } = m; await m.show()
const big = () => page.locator('.pk-end .t-end:visible').allInnerTexts(), last = async () => (await m.now()).last
const bd = s.board; console.log(size, 'seed match', m.id.slice(0, 4), 'turn', bd.turn, 'prizes', bd.you.prizes_left, 'active', bd.cards[bd.foe.active].name, bd.cards[bd.foe.active].hp_left, bd.foe.bench.map((b) => `${bd.cards[b].name} ${bd.cards[b].hp_left}`).join(', '))
const n = await last()
await m.tap(await m.mid('.pk-front[data-who=you] .pk-strike >> nth=1')); await W(700); await m.shot(`${size}-last0`)
if (press === 'target') await m.tap(await m.mid('.pk-front[data-who=foe] .pk-mon', .5, .3)); else await m.tap(await m.mid('.pk-front[data-who=you] .pk-strike >> nth=1'))
await W(3500); const t = await m.now(); console.log('pressed', press, 'made', t.last - n, 'asked', t.board.ask?.words)
if (!t.board.ask) { await m.shot(`${size}-last-no`); console.log(t.over, await m.problems()); await m.close(); process.exit() }
const cs = t.board.cards, active = cs[t.board.foe.active], need = t.board.you.prizes_left - (active && active.hp_left <= 0 ? prizes(active) : 0), sorted = [...t.board.foe.bench].sort((x, y) => cs[x].hp_left - cs[y].hp_left), b = sorted.find((i) => prizes(cs[i]) >= need) ?? sorted[0]; console.log("need", need, "their active", active?.hp_left, "lay on", cs[b]?.name, cs[b]?.hp_left)
for (let i = 0; i < 6; i++) { if ((await page.locator('.pk-end .t-end:visible').first().getAttribute('data-lays')) !== null && !(await page.locator('.pk-end .t-end:visible').first().isDisabled())) break; await m.tap(await m.thing(b, .5, .45)); await W(120); console.log('laid', i + 1, await big()) }
await W(300); await m.shot(`${size}-last1`); const n1 = await last(); await m.tap(await m.mid('.pk-end .t-end')); await W(1500); await m.shot(`${size}-last2`); await W(4500); await m.shot(`${size}-last3`)
const e = await m.now(); console.log('made', e.last - n1, 'over', JSON.stringify(e.over).slice(0, 300), await m.problems()); await m.close()
