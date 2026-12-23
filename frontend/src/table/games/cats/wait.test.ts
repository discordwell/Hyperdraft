import { describe, expect, it } from 'vitest';
import { PACE_MS, tellingOf } from '../../pace';
import { leapMs } from '../../kit/motion';
import type { Step } from '../../types';
import { GLARES, boutOf, lastsOf } from './fight';
import game from './index';
import type { Breed, CatsBoard, Trick } from './types';
import { STALKS, firstMet, growlsAt, stageOf } from './wait';

const here = { beat: null, lookingBack: false, over: null, page: null };
const asked = { phase: 'answer', trick: { by: 'you', lead: 'mine', winner: undefined } as unknown as Trick } as const;

const cat = (key: string, owner = 'foe') => ({ name: key, kind: 'cat', key, text: `What ${key} does.`, number: 5, breed: 'sleek', owner });
const cards = { mine: cat('mine', 'you'), tufts: cat('tufts'), kevin: cat('kevin') } as unknown as CatsBoard['cards'];
const house = { couch: [], sunbeam: [], bowl: [], hand: [], hand_size: 3, library: 3, score: 0, points: {}, counts: {} };
const boardOf = (trick: Partial<Trick> | null, more: object = {}) => ({ phase: trick ? 'answer' : 'lead', turn: 2, rounds: 10, leader: 'you', you: house, foe: house, gone: [], marks: {}, bets: {}, trick, cards, ...more }) as unknown as CatsBoard;
const stepOf = (n: number, by: Step['by'], kind: string, board: CatsBoard, more: Partial<Step<CatsBoard>> = {}) => ({ n, by, kind, label: '', source: null, targets: [], placement: null, beats: [], undoes: null, board, ...more }) as Step<CatsBoard>;

describe('while they choose who comes to meet your cat', () => {
  it('waits the same whatever they hold: how many, whom you know of, and what they can do', () => {
    const boards = [{ foe: { hand: [], hand_size: 1 } }, { foe: { hand: ['tufts'], hand_size: 5 } }, { bets: { mine: 'anything' } }].map((more) => ({ ...asked, ...more }));
    expect(new Set(boards.map((board) => stageOf(board, here)))).toEqual(new Set(['wait']));
  });

  it('nobody waits for the person, nor for anybody in a look back or when the match is over', () => {
    expect(stageOf({ ...asked, trick: { ...asked.trick, by: 'foe' } }, here)).toBeNull();
    expect(stageOf(asked, { ...here, lookingBack: true })).toBeNull();
    expect(stageOf(asked, { ...here, over: { won: true } as never })).toBeNull();
    expect(stageOf({ phase: 'lead', trick: null }, here)).toBeNull();
  });

  it('growls sooner and sooner, and is at its place when the first of it is over', () => {
    const at = growlsAt(PACE_MS), gaps = at.slice(1).map((ms, i) => ms - at[i]);
    expect(gaps).toEqual([...gaps].sort((a, b) => b - a));
    expect(at[at.length - 1]).toBeGreaterThan(STALKS.ms);
  });
});

describe('what a cat of theirs does stands beside it once in a match', () => {
  const led = { by: 'foe', lead: 'tufts' } as const, steps = [stepOf(0, null, 'begin', boardOf(null)), stepOf(1, 'foe', 'lead', boardOf(led))];
  it('the first time it is on the sill, however long it stays there', () => {
    expect(firstMet(steps[1].board, steps, 1)?.key).toBe('tufts');
    const longer = [...steps, stepOf(2, 'you', 'think', boardOf(led))];
    expect(firstMet(longer[2].board, longer, 2)?.key).toBe('tufts');
  });

  it('and not when it comes again, to lead or to answer', () => {
    const again = boardOf({ by: 'you', lead: 'mine', answer: 'tufts' });
    expect(firstMet(again, [...steps, stepOf(2, null, 'on', boardOf(null)), stepOf(3, 'you', 'lead', boardOf({ by: 'you', lead: 'mine' }))], 3)).toBeNull();
    const fought = stepOf(1, 'foe', 'answer', boardOf(null), { beats: [{ kind: 'fight', lead: 'mine', answer: 'tufts' }] as never });
    expect(firstMet(boardOf(led), [steps[0], fought, stepOf(2, 'foe', 'lead', boardOf(led))], 2)).toBeNull();
  });
});

describe('from a paw that is let go to the blow', () => {
  const lead = boardOf({ by: 'you', lead: 'mine', place: 'couch', number: 5 });
  const toldOf = (winner: 'you' | 'foe', known: string[]) => {
    const met = { ...lead.trick!, answer: 'tufts', answer_number: 8, winner, why: 'bigger' } as Trick, fight = { lead: 'mine', answer: 'tufts', winner, numbers: [5, 8] };
    const { tufts, ...rest } = cards, asked = { ...lead, foe: { ...house, hand: known }, cards: known.length ? cards : rest } as unknown as CatsBoard;
    const steps = [
      stepOf(0, null, 'begin', boardOf(null)), stepOf(1, 'you', 'lead', asked, { source: 'mine' }),
      stepOf(2, 'foe', 'answer', boardOf(null, { phase: 'lead' }), { source: 'tufts', beats: [{ kind: 'meets', ...fight, set: { trick: met, 'cards.tufts': tufts, 'foe.hand': [], 'foe.hand_size': 2 } }, { kind: 'fight', ...fight, set: {} }] as never }),
    ];
    return tellingOf(steps, 2, game, { others: (s: Step | undefined) => s?.by === 'foe', read: () => true, waited: 0, still: 0 } as never);
  };
  const told = toldOf('foe', []);
  const [meets, bout] = told.beats.map((part) => part * PACE_MS); // nobody has read what this one does

  it('there is no second pause: the first hit lands within a second of the cat that came', () => {
    const lands = Math.min(660, meets * 0.97);
    for (const breed of ['sleek', 'fluffy', 'scrappy', 'sneaky'] as Breed[]) for (const glare of Object.values(GLARES)) {
      const ms = (bout / lastsOf(GLARES.fresh, true)) * lastsOf(glare, true), hits = meets + boutOf(breed, 300, 0.5, ms, 1, 142, 1.65, glare).hits[0];
      expect(hits - lands).toBeLessThan(1000);
      expect(hits - lands).toBeGreaterThan(250); // they are seen to stand before each other
    }
  });

  it('it takes as long whoever wins, and whether you knew that one was in their hand', () => {
    for (const winner of ['you', 'foe'] as const) for (const known of [[], ['tufts']]) expect(toldOf(winner, known)).toMatchObject({ beats: told.beats, before: told.before, stands: told.stands });
  });

  it('they are asked for as long as your cat needs to come down, and a little longer, however soon they know', () => {
    const asks = (told.before + told.stands) * PACE_MS;
    expect(asks).toBeGreaterThan(leapMs(800));
    expect(asks).toBeLessThan(1000);
  });
});
