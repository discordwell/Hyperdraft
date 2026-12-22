import type { DraftGame } from '.';

export const POKEMON: DraftGame = {
  id: 'pokemon',
  decks: {
    kind: 'dealt',
    // The server shuffles make_fire_deck and make_water_deck between the seats
    // (src/server/routes/match.py, the `pokemon` branch; src/cards/pokemon/sv_starter.py).
    note: 'You get the Charizard ex deck or the Blastoise ex deck at random, 60 cards each.',
  },
};
