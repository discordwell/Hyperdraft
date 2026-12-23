// What a ship says when it cannot go where it is dragged. (A stranger, 2026-12-23: dragged to a foe four times, refused four times, and told nothing.) node --test says.test.mjs
import assert from 'node:assert/strict'
import test from 'node:test'
import { board } from './lessons.mjs'
import { refuses, see, start, step } from './rules.mjs'
import { WORDS } from './words.mjs'

const says = (s) => { const q = see(s), foe = q.foes[0]; return refuses(s, q.ships[0].id).find((r) => r.to.cell && String(r.to.cell) === String(foe.at))?.why }
test('too far, and how far it goes', () => { assert.equal(says(board([['chaser', 13, 1, 2]], { ships: [['tug', 3, 10]] })), `Too far: ${see(board([['chaser', 13, 1, 2]], { ships: [['tug', 3, 10]] })).ships[0].move} spaces a turn`) })
test('no room beside it', () => { const at = [9, 9], round = [[8, 9], [10, 9], [9, 8], [9, 10]]; assert.equal(says(board([['chaser', ...at, 0], ...round.map(([x, y]) => ['chaser', x, y, 0])], { ships: [['corvette', 7, 9]] })), 'No room beside it') })
test('one that can go there is refused nowhere near it', () => { assert.equal(says(board([['chaser', 9, 9, 0]], { ships: [['corvette', 7, 9]] })), undefined) })

// How a match ends was told nowhere on the page. (A player on the phone, 2026-12-23: one captain gave up at 3 of 6, the next fought on at 2 of 6, "so I do not know the giving-up rule at all".)
const match = (turn, left) => { const s = start(5, 'match.headlong', 'hard'), h = s.him; Object.assign(s, { turn, waits: 0, helm: null, rubble: [], ships: [], hand: [], bays: Array(6).fill(null) }); Object.assign(h, { helm: null, ships: [], hand: [], bays: Array(6).fill(null), lights: left(h.lightsMax) }); return s }
test('the notch in his bar is the rule: with that much left when he breaks off he is beaten, with one more he gets away', () => {
  const { half, of } = WORDS.lasts(see(match(1, (all) => all)))
  for (const [more, ends] of [[0, 'won'], [1, 'away']]) { const s = match(of, () => half + more); assert.equal(see(s).left, 1); assert.equal(step(s, 'end').state.over, ends) }
  assert.equal(step(match(of - 1, () => half), 'end').state.over, null, 'one turn sooner nobody breaks off')
})
test('his last three turns say how he would leave, and nothing says it before, nor of one who stays', () => {
  const { of, half } = WORDS.lasts(see(match(1, (all) => all))), says = (turn, n) => WORDS.lasts(see(match(turn, () => n))).soon?.join(', ')
  assert.equal(says(of - 3, half), undefined); assert.equal(says(of - 2, half), 'Breaks off in 3 turns, beaten as he stands'); assert.equal(says(of - 1, half + 1), 'Breaks off in 2 turns, gets away as he stands'); assert.equal(says(of, half), 'Breaks off this turn')
  assert.equal(WORDS.lasts(see(start(5, 'match.carrier', 'hard'))), null)
})
