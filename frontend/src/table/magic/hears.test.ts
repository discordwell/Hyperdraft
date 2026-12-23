/** What a match of Magic lets be heard beside what its board says itself. */
import { expect, it } from 'vitest';
import { heardFirst, heardIn } from '../heard';
import type { Step } from '../types';
import { hears } from './hears';
import type { MagicBoard, Side } from './index';

const side = (id: string, more: Partial<Side> = {}): Side => ({
  id, life: 20, hand: [], hand_size: 0, library: 30, top: [], creatures: [], lands: [], others: [], graveyard: [], exile: [], mana: { total: 0 }, land_drop: false, ...more,
});
const board = (more: Partial<MagicBoard> = {}): MagicBoard => ({ turn: 6, active: 'foe', step: 'main1', you: side('p1'), foe: side('p2'), stack: [], combat: null, ask: null, stops: null, cards: {}, ...more });
const heard = (kind: string, by: 'you' | 'foe', before: MagicBoard, after: MagicBoard) => {
  const step: Step<MagicBoard> = { n: 2, by, kind, label: '', source: null, targets: [], placement: null, board: after, beats: [], undoes: null };
  const one = (is: 'move' | 'beat', usual: ReturnType<typeof heardIn>) => (hears({ is, step, beat: null, before, after, theirs: by === 'foe', usual }) ?? []).map((cue) => cue.voice);
  return [one('move', heardFirst(step, before)), one('beat', heardIn(before, after, step, null, false))];
};

it('life they lose without a blow is heard, as the life you lose is', () => {
  expect(heard('resolve', 'foe', board(), board({ foe: side('p2', { life: 18 }) }))[1]).toEqual(['hit']);
  expect(heard('resolve', 'foe', board(), board({ you: side('p1', { life: 18 }) }))[1]).toEqual(['hurt']);
});

it('a burn at their life is heard once, as it gets there: the board says it', () => {
  const shock = { id: 's', card: 's', name: 'Shock', text: 'Shock deals 2 damage to any target.', by: 'you', kind: 'spell', targets: ['p2'] } as unknown as MagicBoard['stack'][number];
  expect(heard('resolve', 'you', board({ stack: [shock] }), board({ foe: side('p2', { life: 18 }) }))[1]).toEqual([]);
});

it('a card of your hand is heard as it is chosen, and as it is put back', () => {
  const asks = (picked: string[]) => board({ you: side('p1', { hand: ['mountain', 'shock'] }), ask: { kind: 'choose', prompt: 'Discard up to two cards', source: null, options: [], picked } });
  expect(heard('mark', 'you', asks([]), asks(['mountain']))).toEqual([['lift'], []]);
  expect(heard('mark', 'you', asks(['mountain']), asks([]))).toEqual([['back'], []]);
});

it('a creature that grows by its own ability is heard; one that a spell is aimed at is said by its mark', () => {
  const has = (power: number, targets: string[] | null = null) => board({
    you: side('p1', { creatures: ['bash'] }), cards: { bash: { name: 'Burnout Bashtronaut', line: '', text: '', types: ['CREATURE'], art: '', face: '', power, toughness: 1 } },
    stack: targets ? [{ id: 'i1', card: null, name: 'Burnout Bashtronaut', text: '', by: 'you', kind: 'ability', targets } as unknown as MagicBoard['stack'][number]] : [],
  });
  expect(heard('resolve', 'you', has(1, []), has(2))[1]).toEqual(['grow']);
  expect(heard('resolve', 'you', has(1, ['bash']), has(2))[1]).toEqual([]);
  expect(heard('turn', 'you', has(1), has(2))[1]).toEqual([]);
});
