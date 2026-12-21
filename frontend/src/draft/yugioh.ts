import { matchAPI } from '../services/api';
import type { DraftGame } from '.';

// The server lists 4 optimized and 4 starter decks (`/match/ygo-decks`,
// src/server/routes/match.py list_ygo_decks), counted 2026-12-12. Play runs no chain
// (the chain manager has no caller in play, docs/draft-door/games/yugioh.md:347).
const DECKS = 8;

export const YUGIOH: DraftGame = {
  id: 'yugioh',
  blurb: 'Summon monsters, set spells and traps, and take the opponent from 8000 Life Points to 0.',
  rack: {
    subtitle: 'monsters · spells · traps',
    stat: `${DECKS} decks`,
    pickerStats: [
      { k: '8000', v: 'Life Points' },
      { k: String(DECKS), v: 'decks' },
    ],
  },
  rulesSheet: 'yugioh',
  difficulties: ['medium', 'hard'],
  watchBot: true,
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
