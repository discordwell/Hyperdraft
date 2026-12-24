import { expect, it } from 'vitest';
import { PACE_MS, tellingOf } from '../../pace';
import type { Step } from '../../types';
import { beatOf, landsMs, roomNow, type CatBeat } from './beats';
import { countMs } from './count';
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

it('has who drives others off lie there before they run', () => {
  for (const by of ['you', 'foe'] as const) for (const side of ['you', 'foe'] as const) {
    const board = { phase: 'answer', cards: { kevin: { owner: side }, b: { owner: side } }, trick: { by, lead: 'kevin', winner: by } } as unknown as CatsBoard;
    const beats = [{ kind: 'lies', cat: 'kevin', side, place: 'couch', set: {} }, { kind: 'moves', cat: 'b', sent_by: 'kevin', does: 'drives', side, place: 'couch', to_side: side, to_place: 'sunbeam', set: {} }];
    const step = { source: null, targets: [], placement: null, undoes: null, beats: [] };
    const steps = [{ ...step, n: 0, by: null, board }, { ...step, n: 1, by, kind: 'answer', board: { ...board, phase: 'lead', trick: null }, beats }] as unknown as Step<CatsBoard>[];
    const told = tellingOf(steps, 1, { beat: beatOf, dies: () => false }, { others: (s) => s?.by === 'foe', read: () => true, waited: 0 });
    expect(told.beats[0] * PACE_MS, `${by} ${side}`).toBeGreaterThan(landsMs(told.inside[0].beat as CatBeat, board.trick, roomNow()));
  }
});

it('shows who filled a bowl when that one is down there, then has them sick, and only then counts what it costs', () => {
  for (const by of ['you', 'foe'] as const) for (const side of ['you', 'foe'] as const) for (const lies of ['you', 'foe'] as const) {
    const board = { phase: 'answer', cards: { dinners: { owner: 'foe' }, b: { owner: side } }, trick: { by, lead: 'dinners', winner: by } } as unknown as CatsBoard;
    const beats = [{ kind: 'lies', cat: 'dinners', side: lies, place: 'bowl', set: {} }, { kind: 'fills', cat: 'dinners', side, place: 'bowl', set: {} }, { kind: 'sick', side, set: { [`${side}.sick`]: true } }, { kind: 'falls', side, gains: { [side]: [['a', { bowl: -4 }], ['b', { bowl: -4 }], ['dinners', { bowl: -1 }]] }, set: { [`${side}.score`]: -5 } }];
    const step = { source: null, targets: [], placement: null, undoes: null, beats: [] };
    const steps = [{ ...step, n: 0, by: null, board }, { ...step, n: 1, by, kind: 'answer', board: { ...board, phase: 'lead', trick: null }, beats }] as unknown as Step<CatsBoard>[];
    const told = tellingOf(steps, 1, { beat: beatOf, dies: () => false }, { others: (s) => s?.by === 'foe', read: () => true, waited: 0 }), [comes, fills, sick, falls] = told.beats.map((part) => part * PACE_MS), who = `${by} moves, ${side} is sick, he lies at ${lies}`;
    expect(comes, who).toBeGreaterThan(landsMs(told.inside[0].beat as CatBeat, board.trick, roomNow()));
    expect(fills, who).toBeGreaterThan(300);
    expect(sick, who).toBeGreaterThan(760); // the voice `splat` comes at 720
    expect(falls, who).toBeGreaterThanOrEqual(countMs(3) - 5);
    expect(fills + sick + falls, who).toBeLessThan(2100);
  }
});

it('names in the record who sent a cat away, and says of one that goes by itself that it goes', () => {
  const board = { cards: { kevin: { name: 'Loud Kevin' }, crumpet: { name: 'Crumpet' } } } as unknown as CatsBoard, step = { by: 'you', board, beats: [] } as unknown as Step<CatsBoard>;
  const says = (kind: string, more: object) => beatOf({ kind, cat: 'crumpet', side: 'you', place: 'couch', ...more }, board, step)?.says;
  const drives = { sent_by: 'kevin', does: 'drives' }, runs = { to_side: 'you', to_place: 'sunbeam' };
  expect(says('moves', { ...runs, ...drives })).toBe('Loud Kevin drives Crumpet to your sunbeam');
  expect(says('leaves', drives)).toBe('Loud Kevin drives Crumpet away');
  expect(says('moves', { ...runs, sent_by: 'crumpet', does: 'sends' })).toBe('Crumpet goes to your sunbeam');
  expect(says('moves', runs)).toBe('Crumpet goes to your sunbeam'); // a match begun before they were named
});
