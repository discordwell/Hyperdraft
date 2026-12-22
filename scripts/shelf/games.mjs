/** What a game's picture needs that the script cannot find out by itself. A game not here is photographed by the general
 * rule: a roguelike in the fullest of its own fights, a card game on your turn with the most on the board.
 *   pick: which candidate (its name, as --look prints it); window: the size of the browser window;
 *   trim: how much of a frame of the page's own to leave out on each side;
 *   seed, turns, level, decks: for a card game, the match to play and the turns to look at. */
export const RECIPES = {
  // Early fights: a picture gives away no later boss.
  'four-dollars': { pick: 'v2-elite' },
  beast: { pick: 'encounter-beast_eyes-scare-light', trim: 10 },
  delve: { pick: 'encounter-delve_fight_7' },
  mothlight: { pick: 'fight-2' },
  'last-train': { pick: 'fight-three-places' },
  pelagic: { pick: 'compose-fight-blue' },
  'only-skating': { pick: 'fight-land-light' },
  hearthstone: { pick: 'turn4-played' },
  cats: { pick: 'turn3', window: { width: 1180, height: 738 } },
  minecraft: { pick: 'turn4', window: { width: 1180, height: 738 } },
};
