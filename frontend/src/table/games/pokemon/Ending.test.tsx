import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import type { EndingProps } from '../../module';
import { Ending } from './Ending';
import type { PokemonBoard } from './types';

/** 2026-12-24 (the critic): a match won 6 to 0 ended on who struck last, and said nowhere how it stood. */
it.each([[6, 0, 'Prize cards taken: 6 to 0'], [2, 6, 'Prize cards taken: 2 to 6'], [0, 0, null]])('the last page says how it stood, yours first: %i to %i', (you, foe, name) => {
  const page = { decks: { you: { name: 'Miraidon' }, foe: { name: 'Gardevoir' } }, watch: false, guest: null };
  const all = { won: you > foe, words: 'You won', cause: 'You took your last Prize card', told: null, did: null, board: { you: { prizes_taken: you }, foe: { prizes_taken: foe } }, table: { page, steps: [] }, tell: () => null };
  render(<Ending {...(all as unknown as EndingProps<PokemonBoard> & { tell: () => null })} />);
  const score = screen.queryByRole('img', { name: /^Prize cards taken/ });
  expect(score?.getAttribute('aria-label') ?? null).toBe(name);
  if (score) expect([...score.querySelectorAll('b')].map((b) => b.textContent)).toEqual([String(you), String(foe)]);
});
