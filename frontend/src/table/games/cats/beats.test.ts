import { expect, it } from 'vitest';
import { PACE_MS, tellingOf } from '../../pace';
import type { Step } from '../../types';
import { beatOf, landsMs, roomNow, type CatBeat } from './beats';
import { layoutOf } from './layout';
import type { CatsBoard, Trick } from './types';

const at = layoutOf(1728, 894), trick = { by: 'foe', lead: 'theirs', answer: 'yours' } as Trick;
const beat = (kind: string, more: Partial<CatBeat>) => ({ kind, ...more }) as CatBeat;

it('has the points change when the cat that brings them comes down, the later the farther it goes', () => {
  const near = landsMs(beat('lies', { cat: 'theirs', side: 'foe', place: 'couch' }), trick, at), far = landsMs(beat('lies', { cat: 'yours', side: 'foe', place: 'couch' }), trick, at);
  expect(near).toBeGreaterThan(380);
  expect(far).toBeGreaterThan(near);
  expect(far).toBeLessThanOrEqual(720);
});

it('keeps nobody waiting where no cat goes anywhere', () => {
  expect(landsMs(beat('points', { cat: 'yours', side: 'you', points: 2 }), trick, at)).toBe(0);
  expect(landsMs(null, trick, at)).toBe(0);
});

it('lets a friend who is brought run all her way in before anything else begins, while who brings her still jumps', () => {
  for (const by of ['you', 'foe'] as const) for (const side of ['you', 'foe'] as const) {
    const board = { phase: 'answer', cards: { a: { owner: side } }, trick: { by: 'you', lead: 'a', winner: side }, you: { couch: [] }, foe: { couch: [] } } as unknown as CatsBoard;
    const beats = [{ kind: 'lies', cat: 'a', side, place: 'couch', set: { [`${side}.couch`]: ['a'] } }, { kind: 'visits', cat: 'b', side, place: 'couch', set: { [`${side}.couch`]: ['a', 'b'] } }];
    const step = { source: null, targets: [], placement: null, undoes: null, beats: [] };
    const steps = [{ ...step, n: 0, by: null, board }, { ...step, n: 1, by, kind: 'answer', board: { ...board, phase: 'lead', trick: null, [side]: { couch: ['a', 'b'] } }, beats }] as unknown as Step<CatsBoard>[];
    const told = tellingOf(steps, 1, { beat: beatOf, dies: () => false }, { others: (s) => s?.by === 'foe', read: () => true, waited: 0 }), [brings, runs] = told.beats.map((part) => part * PACE_MS);
    const [lies, visits] = told.inside.map((b) => landsMs(b.beat as CatBeat, board.trick, roomNow()));
    expect(brings, `${by} ${side}`).toBeLessThan(lies);
    expect(runs, `${by} ${side}`).toBeGreaterThan(visits);
    expect(brings + visits, `${by} ${side}`).toBeGreaterThan(lies); // she lies down after who brings her
  }
});
