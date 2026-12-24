import { expect, it } from 'vitest';
import { PACE_MS, tellingOf } from '../../pace';
import type { Step } from '../../types';
import { beatOf, landsMs, roomNow, type CatBeat } from './beats';
import { countMs, countsAt, grownBy, sharesOf, uncounted, type Gains } from './count';
import type { CatsBoard, House, Who } from './types';

const gains: Gains = { foe: [['a', { couch: 2 }], ['b', { couch: 2, more: 1 }], ['c', { sunbeam: 2 }]] };
const house = { score: 12, points: { couch: 4, sunbeam: 6, bowl: 0, more: 2 } } as unknown as House;

it('counts cat by cat from what a house had to what it has', () => {
  const shares = sharesOf(gains), stood = shares.map((_, i) => uncounted(house, shares.slice(i))).concat(uncounted(house, []));
  expect(stood.map((h) => h.score)).toEqual([5, 7, 10, 12]);
  expect(stood[0].points).toEqual({ couch: 0, sunbeam: 4, bowl: 0, more: 1 });
  expect(stood[3]).toBe(house);
});

it('counts what a bowl costs whose cats are sick in the same way, down to what the house has then', () => {
  const now = { score: -5, points: { couch: 0, sunbeam: 0, bowl: -5, more: 0 } } as unknown as House, costs: Gains = { you: [['a', { bowl: -4 }], ['b', { bowl: -4 }], ['guest', { bowl: -1 }]] };
  const shares = sharesOf(costs), stood = shares.map((_, i) => uncounted(now, shares.slice(i))).concat(now);
  expect(stood.map((h) => [h.score, h.points.bowl])).toEqual([[4, 4], [0, 0], [-4, -4], [-5, -5]]);
  expect([grownBy(9), grownBy(0), grownBy(-9)].map((size) => Math.sign(size - 1))).toEqual([1, 0, -1]);
});

it('counts out on a house number that has waited, and leaves its places as they are', () => { // critic-12a, 24 December 2026: -8, up to 21 and down to 13 while ten cats walked
  const now = { score: 13, points: { couch: 0, sunbeam: 13, bowl: 0, more: 0 } } as unknown as House, walked: Gains = { foe: [['a', { score: 10 }], ['b', { score: 11 }]] };
  const shares = sharesOf(walked), stood = shares.map((_, i) => uncounted(now, shares.slice(i))).concat(now);
  expect(stood.map((h) => [h.score, h.points.sunbeam])).toEqual([[-8, 13], [2, 13], [13, 13]]);
});

it('takes little more than a second for however many cats, one after another, and leaves a moment for the sum', () => {
  for (const cats of [2, 5, 9, 14]) {
    const ms = countMs(cats), whens = countsAt(cats, ms, 140);
    expect(ms).toBeLessThanOrEqual(1200);
    expect(whens[0]).toBeGreaterThanOrEqual(140);
    expect([...whens].sort((a, b) => a - b)).toEqual(whens);
    expect(new Set(whens).size).toBe(cats);
    expect(ms - whens[cats - 1]).toBeGreaterThan(200);
  }
});

/** A trick by whose end `side` has much more: its loser goes home, and then the winner, `cat`, lies down among those who are worth more now. */
const told = (by: Who, cat: string, side: Who) => {
  const other = cat === 'mine' ? 'theirs' : 'mine', home = other === 'mine' ? 'you' : 'foe';
  const beats = [{ kind: 'lies', cat: other, side: home, place: 'bowl', set: { [`${home}.bowl`]: [other] } }, { kind: 'lies', cat, side, place: 'couch', set: { [`${side}.couch`]: [cat] } }, { kind: 'counts', side, gains: { [side]: gains.foe }, set: {} }];
  const board = { phase: 'answer', cards: { mine: { owner: 'you' }, theirs: { owner: 'foe' } }, trick: { by: 'you', lead: 'mine', answer: 'theirs', winner: side }, you: { couch: [], bowl: [] }, foe: { couch: [], bowl: [] } } as unknown as CatsBoard;
  const steps = [{ n: 0, by: null, source: null, targets: [], placement: null, undoes: null, board, beats: [] }, { n: 1, by, kind: 'answer', source: null, targets: [], placement: null, undoes: null, board: { ...board, phase: 'lead', trick: null, [side]: { couch: [cat], bowl: [] } }, beats }] as unknown as Step<CatsBoard>[];
  return tellingOf(steps, 1, { beat: beatOf, dies: () => false }, { others: (s) => s?.by === 'foe', read: () => true, waited: 0 });
};
it('begins when the cat that brings it is down, and has its time, whoever moved and wherever it lies', () => {
  for (const by of ['you', 'foe'] as const) for (const cat of ['mine', 'theirs']) for (const side of ['you', 'foe'] as const) {
    const { beats, inside } = told(by, cat, side), [, lies, counts] = beats.map((part) => part * PACE_MS);
    const waits = lies - landsMs(inside[1].beat as CatBeat, inside[0].board.trick, roomNow());
    expect(waits, `${by} ${cat} ${side}`).toBeGreaterThan(0);
    expect(waits, `${by} ${cat} ${side}`).toBeLessThan(130);
    expect(Math.abs(counts - countMs(3)), `${by} ${cat} ${side}`).toBeLessThan(5);
  }
});
