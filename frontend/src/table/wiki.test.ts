import { expect, it } from 'vitest';
import { CARD_GAMES } from '../shelf/cards';
import { loadGame } from './module';

it.each(CARD_GAMES.map((g) => g.id))('%s leads to its wiki', async (id) => {
  // Cats had a whole wiki, and neither its door nor its match nor a card of it led there (2026-12-24). Every game's pages are in `src/wiki`.
  expect((await loadGame(id))!.wiki).toBe(true);
}, 30_000);
