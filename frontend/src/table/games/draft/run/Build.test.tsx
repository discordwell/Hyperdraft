import { useState } from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { PackCard, Run, Settled } from './api';
import { Build, landsFor } from './Build';
import { DEAF_MS } from './feel';

let turns: ((newer: boolean) => void) | null = null;
vi.mock('../../../../anew', async (whole) => ({ ...await whole<object>(), newer: () => new Promise((then) => { turns = then; }) })); // asked before a page turns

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

// Found while the tutorial was built, 24 December 2026: a deck of 11 Plains and 6 Mountains was laid out, and one red card more left it 12 and 4.
it('the lesser of two colours has six lands, so a card of it that goes in takes none away', () => {
  const cards = { White: { cost: '{1}{W}' }, Red: { cost: '{1}{R}' }, Blue: { cost: '{U}' } } as unknown as Record<string, PackCard>;
  const lands = (white: number, red: number, blue = 0) => landsFor([...Array<string>(white).fill('White'), ...Array<string>(red).fill('Red'), ...Array<string>(blue).fill('Blue')], cards, 40);
  expect([lands(19, 4), lands(19, 5), lands(12, 11), lands(23, 0)]).toEqual([{ W: 11, R: 6 }, { W: 10, R: 6 }, { W: 9, R: 8 }, { W: 17 }]);
  expect(lands(15, 7, 1)).toMatchObject({ U: 1 });
});

// The critic, 24 December 2026: "Play Ada" became "Back to Ada" for half a second, and the cards were gone from the table, before the match was there.
it('"Play Ada" keeps its word until the match is there', async () => {
  const dealt = { ...run, phase: 'play', matches: [{ match: 'm1', name: 'Ada' }], next: null, prize: null, match: 'm1' };
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify(dealt)));
  const Table = () => {
    const [now, show] = useState<Run>(run);
    return <Build run={now as Settled} does={(ask) => ask} show={show} />;
  };
  render(<MemoryRouter initialEntries={['/run']}><Routes><Route path="/run" element={<Table />} /><Route path="/play/:id" element={<p>The match</p>} /></Routes></MemoryRouter>);
  await act(() => new Promise((then) => { setTimeout(then, DEAF_MS + 50); }));
  act(() => screen.getByRole('button', { name: 'Play Ada' }).click());
  await waitFor(() => expect(turns).not.toBeNull()); // the match is dealt, and the page is about to turn
  await act(() => new Promise((then) => { setTimeout(then, 30); }));
  expect(screen.getByRole('button', { name: 'Play Ada' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Grave Titan' })).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('hyperdraft:draft:run')!)[0].id).toBe('r'); // the door knows where it stands
  turns!(false);
  expect(await screen.findByText('The match')).toBeInTheDocument();
});
