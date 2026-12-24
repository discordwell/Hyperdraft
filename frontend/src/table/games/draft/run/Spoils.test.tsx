import { render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { PackCard, Settled } from './api';
import { Spoils } from './Spoils';

const card = (name: string, cost: string): PackCard => ({ name, cost, line: 'Instant', text: '', types: [], value: 1, colors: [], rarity: 'common', art: '/api/pic/cube/art/x', face: '/api/pic/cube/face/x' } as unknown as PackCard);
const cards = Object.fromEntries([['Opt', '{U}'], ['Shock', '{R}'], ['Terminate', '{B}{R}'], ['Figure of Destiny', '{R/W}'], ['Triskelion', '{6}']].map(([n, c]) => [n, card(n, c)]));

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  HTMLElement.prototype.animate = vi.fn(() => ({ cancel() {}, id: '' })) as never;
  HTMLElement.prototype.getAnimations = () => [];
});
afterEach(() => vi.unstubAllGlobals());

// The critic, 24 December 2026: after a win 23 cards lay there alike, and 22 of them he could not pay for.
it('the cards your lands pay for come first, and the others are pale', () => {
  const run = { id: 'r', phase: 'spoils', level: 'regular', pool: ['Shock'], guest: null, cards, deck: { spells: ['Shock'], lands: { R: 9, W: 8 } }, spoils: { name: 'Ada', cards: ['Opt', 'Shock', 'Terminate', 'Figure of Destiny', 'Triskelion'] } } as unknown as Settled;
  const { container } = render(<Spoils run={run} does={vi.fn()} show={vi.fn()} />);
  const lies = [...container.querySelectorAll<HTMLElement>('.dr-pack-card')];
  expect(lies.map((el) => el.dataset.card)).toEqual(['Shock', 'Figure of Destiny', 'Triskelion', 'Opt', 'Terminate']);
  expect(lies.filter((el) => el.dataset.pale !== undefined).map((el) => el.dataset.card)).toEqual(['Opt', 'Terminate']);
});
