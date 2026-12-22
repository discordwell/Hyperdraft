import type { DraftGame } from '.';

export const FINANCE: DraftGame = {
  id: 'finance',
  decks: {
    kind: 'dealt',
    // With no deck sent the server seats FINA_high_frequency against FINA_quant
    // (src/server/routes/match.py, the `finance` branch).
    note: 'You play High Frequency and the bot plays Quant, 40 cards each.',
  },
};
