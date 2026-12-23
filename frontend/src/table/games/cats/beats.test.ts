import { expect, it } from 'vitest';
import { landsMs, type CatBeat } from './beats';
import { layoutOf } from './layout';
import type { Trick } from './types';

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
