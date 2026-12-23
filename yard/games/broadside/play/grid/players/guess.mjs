// What a fight would cost her as she is now, for the map: guess(toy, run, fight) -> { hull, ships, lost, times }: hull and ships lost on average, and how many of the times she was lost herself.
// A quick player plays it a few times, never with the deal that waits there, so it gives nothing away. It plays like a person in a hurry and pays about 2.5 of 12 more than `looks` (COUNTS.md): a warning and no promise.
// Three fights take a third of a second on a desk; the same run and fight always give the same answer. In a page: guessing() is the same in slices, one turn at each next().
import { player } from './who.mjs'

export const HURRY = { far: 1, width: { ships: 5, sets: 2, cards: 3, first: 6, again: 0 } }
const LONG = 12 // turns: what is not over by then costs what it has cost
export function* guessing(toy, run, id, times = 3) {
  const play = player('looks', HURRY), sum = { hull: 0, ships: 0, lost: 0 }
  for (let i = 0; i < times; i++) {
    let f = toy.start((run.seed * 131 + run.act * 17 + run.at * 7 + 977 * (i + 1)) >>> 0, id, run.hard, { deck: run.deck, parts: run.parts, lights: run.hull, of: run.of, act: run.act, at: run.at + 1, taken: [], next: run.next ?? [] })
    for (let n = 0; n < LONG && !toy.over(f); n++) { for (const k of [...play(f), 'end']) if (!toy.over(f)) f = toy.step(f, k).state; yield null }
    const lost = toy.over(f) === 'lost'; sum.lost += lost; sum.hull += lost ? run.hull : Math.max(0, run.hull - f.lights); sum.ships += f.gone.length
  }
  return { hull: sum.hull / times, ships: sum.ships / times, lost: sum.lost / times, times }
}
export function guess(...of) { const it = guessing(...of); for (;;) { const r = it.next(); if (r.done) return r.value } }
