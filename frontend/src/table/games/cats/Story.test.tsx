import { fireEvent, render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { Step } from '../../types';
import { Story, seenIn, turningOf, type Round } from './Story';
import type { CatsBoard } from './types';

/** How far you are ahead after each round, and the round that is named. */
const named = (...stood: number[]) => turningOf(stood.map((n, i) => ({ round: i + 1, swing: n - (stood[i - 1] ?? 0) })), stood[stood.length - 1], stood.length);

it('names the round that decided the match, not a larger one after it', () => {
  expect(named(0, 2, 0, -3, -11, -17, -17, -17, -20, -29)).toBe(5);
});

it('names the round that took the lead away, also when the match stayed open to its last trick', () => {
  expect(named(2, 0, 4, 3, 1, 5, 7, 9, -1, -2)).toBe(9);
});

it('does not name a round the loser made good again', () => {
  expect(named(-8, -6, 1, 3, 0, 2, -4, -6, -7, -9)).toBe(7);
  expect(named(4, 0, 2, 0, 1, 0, 2, 3, 1, 0)).toBeNull();
});

it('a finger reads the rounds, and goes back to the one it has read', () => {
  const board = (turn: number, you: number, trick: object | null = null) => ({ turn, rounds: 3, you: { score: you }, foe: { score: 0 }, trick, cards: { a: { key: 'tabitha', name: 'Tabitha' }, b: { key: 'greg', name: 'Greg' } } });
  const steps = [board(1, 0), ...[2, 3, 9].map((score, i) => board(i + 2, score, { by: 'you' }))].map((b, n) => ({
    n, undoes: null, board: { ...b, trick: { by: 'you' } }, beats: n ? [{ kind: 'fight', winner: 'you', lead: 'a', answer: 'b', place: 'couch' }] : [],
  })) as unknown as Step<CatsBoard>[];
  const back = vi.fn(), { container } = render(<Story steps={steps} onRound={back} />), rounds = [...container.querySelectorAll('.cats-story-rounds button')], line = () => container.querySelector('.cats-story-line')!;
  const strip = container.querySelector('.cats-story-rounds')!;
  strip.getBoundingClientRect = () => ({ left: 0, width: 300 }) as DOMRect;
  const touches = (x: number) => {
    const on = rounds[Math.floor(x / 100)];
    fireEvent(on, Object.assign(new MouseEvent('pointerdown', { bubbles: true, clientX: x }), { pointerType: 'touch' }));
    fireEvent.click(on);
  };
  const first = line().textContent;
  touches(first?.startsWith('Round 1') ? 150 : 50);
  expect(line().textContent).not.toBe(first);
  expect(back).not.toHaveBeenCalled();
  fireEvent.click(line());
  expect(back).toHaveBeenCalledTimes(1);
});

it('tells of a round in which many points were counted out what one saw of it', () => {
  const round = (who: 'you' | 'foe', swing: number, more: object = {}) => ({ swing, sick: null, counted: { who, cats: ['a', 'b', 'c'], points: 7, came: 'a', side: who, place: 'couch', ...more } }) as unknown as Round;
  const name = (id: string) => ({ a: 'Mittens' })[id];
  expect(seenIn(round('foe', -5), name)).toBe('Mittens came to their couch, and 3 cats sat up for 7 points');
  expect(seenIn(round('you', 7, { came: null }), name)).toBe('3 of your cats sat up for 7 points');
  expect(seenIn(round('you', -2), name)).toBeNull(); // it went the other way all the same
});
