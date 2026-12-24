import { render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { table } from './api';
import { isUnsure, type Preview } from './types';

afterEach(() => vi.unstubAllGlobals());

// React drops the whole page over an object drawn as text: the draft's Jadelight Ranger and Pokemon's "Ready" both emptied it (2026-12-24).
it('what nobody can know yet reads "?" wherever a board draws it, and the page stands', async () => {
  const card = { name: 'Jadelight Ranger', power: { unsure: true }, toughness: 3 };
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ ok: true, sure: false, board: { turn: 1, you: { life: { unsure: true } }, foe: {}, cards: { c1: card } } })));
  const { board } = await table.preview('m1', 'play|c1', 0) as Extract<Preview, { ok: true }>;
  const power = board.cards.c1.power as never, life = board.you.life as never;
  const { container } = render(<p title={`${life}`}><b>{power}</b>/{board.cards.c1.toughness as number} <i>{life}</i></p>);
  expect([container.textContent, container.querySelector('p')!.title]).toEqual(['?/3 ?', '?']);
  expect([isUnsure(power), JSON.stringify(power)]).toEqual([true, '{"unsure":true}']);
});
