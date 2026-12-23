// What a fight would cost her as she is now, for the map: guess(toy, run, fight) -> { hull, ships, lost, times }: hull and ships lost on average, and how many of the times she was lost herself.
// A quick player plays it a few times, never with the deal that waits there, so it gives nothing away. It plays like a person in a hurry and pays about 2.5 of 12 more than `looks` (COUNTS.md): a warning and no promise.
// Against a captain both chairs are played, both in a hurry. Three fights take a third of a second on a desk; the same run and fight always give the same answer. In a page: guessing() is the same in slices, one turn or less at each next().
import { turning } from './captain.mjs'
import { player } from './who.mjs'

export const HURRY = { far: 1, width: { ships: 5, sets: 2, cards: 3, first: 6, again: 0 } }
const MATCH = { ships: 3, sets: 1, cards: 2, plans: 3, last: 0, far: 1 } // both chairs: a match in a tenth of a second, and it costs her about as much as one between two that look far
const LONG = 12, STAYS = 20 // turns: what is not over by then costs what it has cost. A captain who holds an end does not go
export function* guessing(toy, run, id, times = toy.CAPTAIN_OF?.[id] ? 5 : 3) {
  const play = player('looks', HURRY), sum = { hull: 0, ships: 0, lost: 0 }
  for (let i = 0; i < times; i++) {
    let f = toy.start((run.seed * 131 + run.act * 17 + run.at * 7 + 977 * (i + 1)) >>> 0, id, run.hard, { deck: run.deck, parts: run.parts, lights: run.hull, of: run.of, act: run.act, at: run.at + 1, taken: [], next: run.next ?? [] })
    for (let n = 0; n < (f.captain ? STAYS : LONG) && !toy.over(f); n++) { if (f.captain) { f = yield* turning(toy, f, { how: MATCH, his: MATCH }); continue } for (const k of [...play(f), 'end']) if (!toy.over(f)) f = toy.step(f, k).state; yield null }
    const lost = toy.over(f) === 'lost'; sum.lost += lost; sum.hull += lost ? run.hull : Math.max(0, run.hull - f.lights); sum.ships += f.gone.length
  }
  return { hull: sum.hull / times, ships: sum.ships / times, lost: sum.lost / times, times }
}
export function guess(...of) { const it = guessing(...of); for (;;) { const r = it.next(); if (r.done) return r.value } }
