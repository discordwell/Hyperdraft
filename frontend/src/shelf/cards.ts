/**
 * The card games on the shelf, in its order, each with the one thing a person would say about it. It is written here
 * and not asked of the server, so the shelf stands before the server has answered; a game the server has on the table
 * and this list has not still gets a box (Shelf.tsx).
 */
export interface CardGame {
  id: string;
  name: string;
  line: string;
}

export const CARD_GAMES: readonly CardGame[] = [
  { id: 'hearthstone', name: 'Hearthstone', line: 'Fill the table with minions and go for the other hero.' },
  { id: 'mtg', name: 'Magic', line: 'You’re a wizard with twenty life. So are they.' },
  { id: 'yugioh', name: 'Yu-Gi-Oh!', line: 'They’ve laid a card face down. Attack anyway?' },
  { id: 'pokemon', name: 'Pokémon', line: 'Raise something small into something huge and knock theirs out.' },
  { id: 'minecraft', name: 'Minecraft', line: 'Dig, build a base, and send your mobs at theirs.' },
  { id: 'cats', name: 'Cats', line: 'Everybody wants the couch.' },
  { id: 'depths', name: 'Depths', line: 'Two submarine fleets, and you can’t shoot what you can’t see.' },
  { id: 'scp', name: 'SCP: Subvert', line: 'One of you keeps the monsters locked up. The other breaks in.' },
  { id: 'clankers', name: 'Clankers', line: 'Build a robot out of parts and knock theirs to bits.' },
  { id: 'finance', name: 'Finance', line: 'Get rich on borrowed money before the bill comes.' },
];
