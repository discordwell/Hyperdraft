/** What a game's picture needs that the script cannot find out by itself. A game not here is photographed by the general
 * rule: a roguelike in the fullest of its own fights, a card game on your turn with the most on the board.
 *   pick: which candidate (its name, as --look prints it); window: the size of the browser window;
 *   trim: how much of a frame of the page's own to leave out on each side;
 *   seed, turns, level, decks: for a card game, the match to play and the turns to look at (SEED=11 before the command
 *   tries another deal); unready: what stands in its board only until it is all drawn; full: how full a board is, where
 *   counting what lies under `you` does not tell. */
export const RECIPES = {
  // Early fights: a picture gives away no later boss.
  'four-dollars': { pick: 'v2-elite' },
  beast: { pick: 'encounter-beast_eyes-scare-light', trim: 10 },
  delve: { pick: 'encounter-delve_fight_7' },
  mothlight: { pick: 'fight-2' },
  'last-train': { pick: 'fight-three-places' },
  pelagic: { pick: 'compose-fight-blue' },
  'only-skating': { pick: 'fight-land-light' },
  hearthstone: { seed: 42, pick: 'turn8', unready: '.hs-glass:not([data-ready])' },
  mtg: { seed: 11, pick: 'turn8-played' },
  cats: { pick: 'turn7' },
  pokemon: { pick: 'turn8' },
  draft: { pick: 'pack3' },
  finance: { pick: 'turn8', decks: { deck: 'The Deep End', foe_deck: 'Bull Run' } },
  kindling: { seed: 7, decks: { deck: 'tent', foe_deck: 'orchard' }, turns: [2, 3, 4, 5], pick: 'turn7' },
  kindling: { seed: 5, decks: { deck: 'tent', foe_deck: 'orchard' }, pick: 'turn4' },
  clankers: { seed: 5, decks: { deck: 'forge', foe_deck: 'mirth' } },
  scp: { seed: 11, decks: { deck: 'graves', foe_deck: 'nightshift' }, turns: [2, 3, 4], unready: '.scp-light:not([data-lit])' },
  minecraft: {
    seed: 5, decks: { deck: 'builder', foe_deck: 'raider' }, pick: 'turn3-played', window: { width: 1440, height: 900 }, unready: '.mc:not([data-ready])',
    full: (board) => board.lanes.reduce((n, lane) => n + 3 * lane.you.mobs.length, 0) + board.you.base.filter((s) => s.piece).length + Object.values(board.you.materials).reduce((a, b) => a + b, 0) / 10,
  },
};
