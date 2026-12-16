import type { DeckOption, DraftGame } from '.';

/** Every deck in CATS_DECKS (src/cards/cats/CATS/decks.py). */
const COLONIES: readonly DeckOption[] = [
  { value: 'Couch Empire', label: 'Couch Empire · Territory Control' },
  { value: 'Naptime Tyrants', label: 'Naptime Tyrants · Nap Stuffing' },
  { value: 'Snack Rush', label: 'Snack Rush · Snack Forcing' },
  { value: 'Shadow Cats', label: 'Shadow Cats · Sneaky + Mood Chaos' },
  { value: "Greg's Diary", label: "Greg's Diary · Midrange" },
  { value: 'Naptime Denial', label: 'Naptime Denial · Anti-Nap Control' },
];

export const CATS: DraftGame = {
  id: 'cats',
  blurb: 'Trick-taking and pile-building over nine rounds.',
  rack: {
    subtitle: 'trick-taking · pile-building · 9 rounds',
    stat: `${COLONIES.length} decks`,
    pickerStats: [
      { k: String(COLONIES.length), v: 'decks' },
      { k: '9', v: 'rounds' },
      // Territory, Nap and Snack: SCORING_PILES in src/engine/cats_core.py.
      { k: '3', v: 'piles' },
    ],
  },
  rulesSheet: 'cats',
  difficulties: ['medium', 'hard'],
  watchBot: true,
  decks: {
    kind: 'fixed',
    choice: {
      player: { label: 'Your colony', options: COLONIES },
      opponent: { label: 'Opponent colony', options: COLONIES },
      initial: { player: 'Couch Empire', opponent: 'Naptime Tyrants' },
    },
  },
};
