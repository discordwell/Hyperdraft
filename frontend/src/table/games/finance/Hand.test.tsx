import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Here, type Play } from '../../here';
import type { Board } from '../../types';
import { Hand } from './Hand';

it('draws a card that a preview says will be drawn and does not name', () => {
  const unsure = { unsure: true } as const;
  const cards: Record<string, object> = {
    owl: { name: 'Night Owl', kind: 'trader', house: null, draw: 'night-owl', cost: 3, attack: 2, health: 3 },
    next: { name: unsure, kind: unsure, house: unsure, draw: unsure, cost: unsure },
  };
  const board = { turn: 3, you: { hand: ['owl'], cash: 4 }, foe: {}, cards } as unknown as Board;
  const play = {
    game: { Face: () => null }, board, table: { moves: [], beats: [], yours: true }, hold: null, raised: null, preview: null, aim: null, asked: { spots: new Map(), whole: [] }, gathered: new Set(),
    zone: () => [{ id: 'owl', ghost: false }, { id: 'next', ghost: true }], card: (id: string) => cards[id], bind: () => () => {}, el: () => null, standing: () => null, open: () => false,
  } as unknown as Play;
  render(<Here.Provider value={play}><Hand /></Here.Provider>);
  expect(screen.getByText('Night Owl')).toBeTruthy();
  expect(document.querySelectorAll('.t-hand-card')).toHaveLength(2);
});
