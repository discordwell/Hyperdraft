// Does the built page open and play? node grid/shadow/open.check.mjs, from play/, after `node grid/board/build.mjs grid/shadow`. It goes from the start of a run into a fight, lays every kind of foe on the board at once, ends a turn there, and fails on any error of the page. A few seconds.
import { FOES } from './core.mjs'
import { DECKS, FOES_OF, start } from './rules.mjs'
import { holds } from '../../_bench/page.mjs'

FOES_OF['one of each'] = Object.keys(FOES).filter((kind) => !FOES[kind].great /* half of a captain: with him only */).map((kind, i) => [0, kind, 12 - 5 * (i % 5), i < 5 ? 6 : -7])
await holds({
  'the page opens, the keys of a run lead to a fight, and a turn with every kind of foe comes to its end': [{ calm: false }, async (hand) => {
    const place = await hand.page.evaluate(() => { const r = window.table.road, R = r.rules; let s = R.start(3, 'hard'), n = 5; const die = () => { n = (Math.imul(n, 1103515245) + 12345) >>> 0; return (n >>> 8) / 16777216 }; for (let i = 0; i < 400 && !s.end && s.place !== 'fight'; i++) { const k = R.legal(s); s = R.step(s, k[Math.floor(die() * k.length)].key).state; r.state = s } return s.place }); if (place !== 'fight') return `it leads to ${place}`
    const s = start(1, 'one of each', 'hard', { deck: DECKS.first }); await hand.begin(s); await hand.page.evaluate(() => window.table.press('end')); return await hand.page.evaluate(() => window.table.state.turn) === s.turn + 1 || 'the turn did not end' }],
  // 23 December, by hand: he had answered before the turn was over, and what he ordered was thrown away: his ships simply lay elsewhere.
  'what he orders is seen once her turn has begun': [{ calm: false }, async (hand) => { await hand.begin(start(3, 'match.boarder', 'hard')); return await hand.page.evaluate(async () => { const t = window.table, lie = () => t.seen.small.filter((q) => !q.mine).map((q) => `${q.id} ${t.scene.cellOf(q.id)}`).join(); let seen = 0
    for (let i = 0; i < 3; i++) { const e = t.press('end'); while (t.busy) await new Promise((go) => setTimeout(go, 5)); const was = lie(); await e; seen += lie() !== was } return seen }) > 0 || 'in three turns none of his is seen to move or to come out' }],
  // 23 December: a torpedo that his Destroyer let go had no place to be drawn at, and the page stood still until it was tapped. Whatever fails in the picture, the turn ends.
  'a fault in the picture never holds a fight up': [{ calm: false }, async (hand) => {
    const s = start(5, 'match.fullside'); await hand.begin(s); await hand.page.evaluate(() => { window.table.scene.run = async () => { throw new Error('as if: the picture') }; void window.table.press('end') }); await hand.page.waitForFunction((turn) => !window.table.busy && window.table.state.turn === turn, s.turn + 1, { timeout: 15000 })
    hand.errors.splice(0, hand.errors.length, ...hand.errors.filter((e) => !/as if: /.test(e))); return true }],
})
