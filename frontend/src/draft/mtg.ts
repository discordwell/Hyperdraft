import { matchAPI } from '../services/api';
import type { DraftGame } from '.';

export const MTG: DraftGame = {
  id: 'mtg',
  decks: {
    kind: 'served',
    load: async () => {
      const { decks } = await matchAPI.listDecks();
      const options = decks.map((d) => ({ value: d.id, label: `${d.name} · ${d.archetype}` }));
      const pick = (id: string) => (decks.find((d) => d.id === id) ?? decks[0])?.id ?? '';
      return {
        player: { label: 'Your deck', options },
        opponent: { label: 'Opponent deck', options },
        initial: { player: pick('azorius_simulacrum_netdeck'), opponent: pick('mono_red_netdeck') },
      };
    },
  },
};
