import { describe, expect, it } from 'vitest';

import { GAME_MODES } from '../components/brand/modes';
import { DIFFICULTY_LABEL, DRAFT_GAMES } from '.';

describe('the Draft registry', () => {
  it('holds one config per game on the rack, keyed by its id, opening its own rules sheet', () => {
    expect(Object.keys(DRAFT_GAMES).sort()).toEqual(GAME_MODES.map((m) => m.id).sort());
    for (const [id, game] of Object.entries(DRAFT_GAMES)) {
      expect(game.id).toBe(id);
      expect(game.rulesSheet).toBe(id);
    }
  });

  it('offers Regular and Hard, sent as medium and hard, for every game', () => {
    expect(DIFFICULTY_LABEL).toEqual({ medium: 'Regular', hard: 'Hard' });
    for (const game of Object.values(DRAFT_GAMES)) {
      expect(game.difficulties).toEqual(['medium', 'hard']);
    }
  });

  it('counts on the rack the decks a fixed list offers, and starts on decks it offers', () => {
    for (const game of Object.values(DRAFT_GAMES)) {
      if (game.decks.kind !== 'fixed') continue;
      const { player, opponent, initial } = game.decks.choice;
      const offered = new Set([...player.options, ...opponent.options].map((o) => o.value));
      const counted = /(\d+) (?:decks|fleets)/.exec(game.rack.stat);
      expect(counted, `${game.id} rack stat "${game.rack.stat}"`).not.toBeNull();
      expect(Number(counted![1]), game.id).toBe(offered.size);
      expect(player.options.map((o) => o.value), game.id).toContain(initial.player);
      expect(opponent.options.map((o) => o.value), game.id).toContain(initial.opponent);
    }
  });
});
