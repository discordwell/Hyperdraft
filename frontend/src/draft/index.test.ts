import { describe, expect, it } from 'vitest';
import { DRAFT_GAMES } from '.';

describe('the old match route’s decks', () => {
  it('starts on decks it offers', () => {
    for (const game of Object.values(DRAFT_GAMES)) {
      if (game.decks.kind !== 'fixed') continue;
      const { player, opponent, initial } = game.decks.choice;
      expect(player.options.map((o) => o.value), game.id).toContain(initial.player);
      expect(opponent.options.map((o) => o.value), game.id).toContain(initial.opponent);
    }
  });
});
