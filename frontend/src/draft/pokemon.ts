import type { DraftGame } from '.';

export const POKEMON: DraftGame = {
  id: 'pokemon',
  blurb: 'Take all six Prize cards first. Charizard ex against Blastoise ex.',
  rack: {
    subtitle: 'Prizes · Energy · evolution',
    stat: '2 decks',
    pickerStats: [
      { k: '6', v: 'Prizes' },
      { k: '2', v: 'decks' },
      { k: '60', v: 'cards a deck' },
    ],
  },
  rulesSheet: 'pokemon',
  difficulties: ['medium', 'hard'],
  watchBot: false,
  decks: {
    kind: 'dealt',
    // The server shuffles make_fire_deck and make_water_deck between the seats
    // (src/server/routes/match.py, the `pokemon` branch; src/cards/pokemon/sv_starter.py).
    note: 'You get the Charizard ex deck or the Blastoise ex deck at random, 60 cards each.',
  },
};
