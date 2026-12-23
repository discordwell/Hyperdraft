// What a ship says when it cannot go where it is dragged. (A stranger, 2026-12-23: dragged to a foe four times, refused four times, and told nothing.) node --test says.test.mjs
import assert from 'node:assert/strict'
import test from 'node:test'
import { board } from './lessons.mjs'
import { refuses, see } from './rules.mjs'

const says = (s) => { const q = see(s), foe = q.foes[0]; return refuses(s, q.ships[0].id).find((r) => r.to.cell && String(r.to.cell) === String(foe.at))?.why }
test('too far, and how far it goes', () => { assert.equal(says(board([['chaser', 13, 1, 2]], { ships: [['tug', 3, 10]] })), `Too far: ${see(board([['chaser', 13, 1, 2]], { ships: [['tug', 3, 10]] })).ships[0].move} spaces a turn`) })
test('no room beside it', () => { const at = [9, 9], round = [[8, 9], [10, 9], [9, 8], [9, 10]]; assert.equal(says(board([['chaser', ...at, 0], ...round.map(([x, y]) => ['chaser', x, y, 0])], { ships: [['corvette', 7, 9]] })), 'No room beside it') })
test('one that can go there is refused nowhere near it', () => { assert.equal(says(board([['chaser', 9, 9, 0]], { ships: [['corvette', 7, 9]] })), undefined) })
