import { matchAPI } from '../services/api';
import type { DraftGame } from '.';

export const YUGIOH: DraftGame = {
  id: 'yugioh',
  decks: {
    kind: 'served',
    load: async () => {
      const { decks } = await matchAPI.listYgoDecks();
      const options = decks.map((d) => ({
        value: d.id,
        label: d.is_optimized ? `${d.name} · ${d.archetype}` : d.name,
        group: d.is_optimized ? 'Optimized' : 'Starter',
      }));
      const pick = (id: string) => (decks.find((d) => d.id === id) ?? decks[0])?.id ?? '';
      return {
        player: { label: 'Your deck', options },
        opponent: { label: 'Opponent deck', options },
        initial: { player: pick('goat_control'), opponent: pick('dragon_beatdown') },
      };
    },
  },
};
