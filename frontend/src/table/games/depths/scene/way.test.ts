import { expect, it } from 'vitest';
import { calm, glide, run } from './way';

/** How far it has come at each hundredth of a second, if they answer after `answer` seconds and it strikes `dur` later, `long` pixels off. */
const goes = (answer: number, dur: number, long = 600): number[] => Array.from({ length: Math.round((answer + dur) * 100) + 1 }, (_, i) => {
  const s = i / 100;
  return s <= answer ? glide(s, calm(long, false)).at : run(glide(answer, calm(long, false)), dur, (s - answer) / dur);
});

/** 2026-12-23: the torpedo hung in the water while they decided, and drew back once more before it ran: one saw it stand, and then it was there. */
it('never stands or goes back, however long they think, and is fastest where it strikes', () => {
  for (const [answer, dur, long] of [[0.3, 0.34], [0.45, 0.45], [0.7, 0.55], [0.7, 0.55, 220], [3, 0.55], [20, 0.55]]) {
    const way = goes(answer, dur, long), steps = way.slice(1).map((at, i) => at - way[i]);
    expect(way[0]).toBe(0);
    expect(way[way.length - 1]).toBeCloseTo(1);
    expect(Math.min(...steps), `${answer} s`).toBeGreaterThan(0);
    expect(Math.max(...steps), `${answer} s`).toBe(steps[steps.length - 1]);
    const decided = steps.slice(Math.round(answer * 100));
    decided.slice(1).forEach((step, i) => expect(step, `${answer} s`).toBeGreaterThanOrEqual(decided[i] - 1e-9));
  }
});

it('says nothing of whether anybody can answer: until they have, it goes the same way', () => {
  expect(goes(0.45, 0.45).slice(0, 45)).toEqual(goes(2, 0.55).slice(0, 45));
});
