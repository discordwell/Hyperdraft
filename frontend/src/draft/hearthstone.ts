import type { DraftGame } from '.';

export const HEARTHSTONE: DraftGame = {
  id: 'hearthstone',
  blurb: 'Minions, spells and a hero power. Three variants add rules of their own.',
  rack: {
    subtitle: 'battlecry · deathrattle · taunt',
    stat: '4 variants',
    pickerStats: [
      { k: '30', v: 'card decks' },
      { k: '4', v: 'variants' },
      { k: '7', v: 'minions a side' },
    ],
  },
  rulesSheet: 'hearthstone',
  difficulties: ['medium', 'hard'],
  watchBot: false,
  decks: {
    kind: 'dealt',
    // A variant deals each hero its deck; Vanilla deals two random classes of the nine
    // (src/server/routes/match.py, the variant and `hearthstone` branches).
    note: 'Each side plays a fixed 30-card deck.',
  },
  variants: {
    label: 'Hearthstone variant',
    initial: 'riftclash',
    options: [
      { id: 'riftclash', label: 'Riftclash', heroes: ['Pyromancer', 'Cryomancer'] },
      { id: 'stormrift', label: 'Stormrift', heroes: ['Pyromancer', 'Cryomancer'] },
      { id: 'frierenrift', label: 'Frierenrift', heroes: ['Frieren', 'Macht'] },
      { id: null, label: 'Vanilla HS', heroes: [] },
    ],
  },
};
