import { act, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { PackCard, Settled } from './api';
import { Build } from './Build';

const card = (name: string): PackCard => ({ name, cost: '{R}', line: 'Instant', text: '', types: [], value: 1, colors: ['R'], rarity: 'common', art: '/api/pic/cube/art/x', face: '/api/pic/cube/face/x' } as unknown as PackCard);
const deck = { spells: ['Shock'], lands: { R: 39 } };
const run = { id: 'r', phase: 'build', level: 'regular', pool: ['Shock', 'Bolt'], plan: null, picks: { made: 2, of: 2 }, least: 40, guest: null, cards: Object.fromEntries(['Shock', 'Bolt', 'Grave Titan'].map((n) => [n, card(n)])),
  deck, suggested: deck, record: [1, 0], matches: [], next: { foe: 1, name: 'Ada' }, prize: 'Grave Titan', swap: null, won: [], spoils: null, table: [] } as unknown as Settled;

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  HTMLElement.prototype.animate = vi.fn(() => ({ cancel() {}, id: '' })) as never;
  HTMLElement.prototype.getAnimations = () => [];
});
afterEach(() => vi.unstubAllGlobals());

const press = (el: Element, pointerType: string) => {
  const at = { bubbles: true, clientX: 5, clientY: 5, button: 0 };
  act(() => { for (const type of ['pointerdown', 'pointerup']) el.dispatchEvent(Object.assign(new MouseEvent(type, at), { pointerId: 1, isPrimary: true, pointerType })); });
};
const tap = (name: string) => press(screen.getByRole('button', { name }), 'mouse');

// The card won from a neighbour is in the hand already: tapped, it went into the deck as a card more, and the server refused the whole deck (23 December 2026).
it('the card that was won cannot be put into the deck', () => {
  render(<MemoryRouter><Build run={run} does={vi.fn()} show={vi.fn()} /></MemoryRouter>);
  tap('Grave Titan');
  expect(screen.getByRole('img', { name: '1 spell' })).toBeInTheDocument();
  tap('Bolt');
  expect(screen.getByRole('img', { name: '2 spells' })).toBeInTheDocument();
});

// The critic, 23 December 2026: on a phone a tap on a sliver of a heap had put a red card into a green deck, and nothing had asked.
it('a finger sees the card before it moves it, and what that does to the lands; Undo takes it back', () => {
  vi.stubGlobal('innerWidth', 390);
  const { container } = render(<MemoryRouter><Build run={run} does={vi.fn()} show={vi.fn()} /></MemoryRouter>);
  const inDeck = () => [...container.querySelectorAll('[data-drop=deck] .dr-line')].map((el) => (el as HTMLElement).dataset.card);
  press(screen.getByRole('button', { name: 'Bolt' }), 'touch');
  expect(inDeck()).toEqual(['Shock']);
  expect(screen.getByRole('tooltip', { name: 'Bolt' })).toHaveTextContent('+');
  expect(container.querySelector('.dr-more')).toHaveTextContent('−1'); // of 39 Mountains
  press(container.querySelector('.t-read-face')!, 'touch');
  expect(inDeck()).toEqual(['Bolt', 'Shock']);
  expect(screen.queryByRole('tooltip')).toBeNull();
  act(() => screen.getByRole('button', { name: 'Undo' }).click());
  expect(inDeck()).toEqual(['Shock']);
  expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull();
});
