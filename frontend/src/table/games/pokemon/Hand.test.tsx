import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Here, type Play } from '../../here';
import { PokemonHand } from './Hand';
import type { PokemonBoard } from './types';

const cards: Record<string, object> = { bird: { name: 'Raikou', kind: 'Pokémon', stage: 'Basic' }, ball: { name: 'Nest Ball', kind: 'Item' } };
const board = (hand: unknown) => ({ you: { hand, discard: [] }, foe: { hand: [], discard: [] }, cards }) as unknown as PokemonBoard;
function backs(now: string[], then: unknown, ghosts: number) {
  const zone = () => [...now.map((id) => ({ id, ghost: false })), ...Array.from({ length: ghosts }, (_, i) => ({ id: `?${i}`, ghost: true }))];
  const play = {
    game: { Face: () => null }, board: board(now), table: { moves: [], beats: [], step: { n: 1, kind: 'play', beats: [] }, yours: true }, hold: { source: 'c2', picked: [] }, raised: null, looking: null, preview: { board: board(then), move: {}, sure: false, change: () => null, fate: () => null },
    aim: null, asked: { spots: new Map(), whole: [] }, gathered: new Set(), laid: new Map(), pointer: { current: {} }, zone, card: (id: string) => cards[id], bind: () => () => {}, el: () => null, standing: () => null, open: () => false,
  } as unknown as Play;
  const { container } = render(<Here.Provider value={play}><PokemonHand /></Here.Provider>);
  return [...container.querySelectorAll('.t-hand-card')].slice(now.length).map((e) => e.textContent);
}

// Squawk and Seize drew six, and one back came into the hand (2026-12-23).
it('says beside the back how many are drawn where other cards go', () => {
  expect(backs(['bird', 'ball'], Array(6).fill(null), 1)).toEqual(['×6']);
  expect(backs(['bird', 'ball'], Array(2).fill(null), 0)).toEqual(['×2']);
  expect(backs(['bird'], ['bird', null, null], 2)).toEqual(['', '']);
  expect(backs(['bird', 'ball'], ['bird'], 0)).toEqual([]);
});

// "Go first" was pointed at, and the page fell: before the deal a preview knows no hand, not even how many (2026-12-23).
it('stands while a preview cannot say what the hand will be', () => {
  expect(backs(['bird'], { unsure: true }, 0)).toEqual([]);
});
