import type { DraftGame } from '.';

export const FINANCE: DraftGame = {
  id: 'finance',
  blurb: 'Two firms with 30 Capital each. Leverage, Arbitrage and the Dark Pool.',
  rack: {
    subtitle: 'Leverage · Arbitrage · Dark Pool',
    stat: '2 decks',
    pickerStats: [
      { k: '30', v: 'Capital' },
      { k: '2', v: 'decks' },
      { k: '40', v: 'cards a deck' },
    ],
  },
  rulesSheet: 'finance',
  difficulties: ['medium', 'hard'],
  watchBot: false,
  decks: {
    kind: 'dealt',
    // With no deck sent the server seats FINA_high_frequency against FINA_quant
    // (src/server/routes/match.py, the `finance` branch).
    note: 'You play High Frequency and the bot plays Quant, 40 cards each.',
  },
};
