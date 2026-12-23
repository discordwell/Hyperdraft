/** What a game's picture needs that the script cannot find out by itself. A game not here is photographed by the general
 * rule: a roguelike in the fullest of its own fights, a card game on your turn with the most on the board.
 *   pick: which candidate (its name, as --look prints it); window: the size of the browser window;
 *   trim: how much of a frame of the page's own to leave out on each side;
 *   blows, at: for a card game, the kinds of move that are its blows, and one before which it is photographed too;
 *   seed, turns, level, decks: for a card game, the match to play and the turns to look at (SEED=11 before the command
 *   tries another deal); unready: what stands in its board only until it is all drawn; hide: what stays off the picture,
 *   such as paintings that are not ours to publish; full: how full a board is, where counting what lies under `you` does not tell. */
export const RECIPES = {
  // Early fights: a picture gives away no later boss.
  'four-dollars': { pick: 'v2-elite' },
  beast: { pick: 'encounter-beast_eyes', trim: 10 },
  delve: { pick: 'tor-flat' },
  mothlight: { pick: 'encounter-moth_1_reef' },
  'last-train': { pick: 'fight-three-places' },
  pelagic: { pick: 'compose-fight-blue' },
  'only-skating': { pick: 'encounter-a1_statue', hide: '[data-region=spot-board]' },
  viviston: { hide: '.hff-note', start: 'Regular', play: [/ and /, /^Palm: take hold of (?!Container)/, /^Great Arm: take hold of (?!Container|Palm|Snatcher)/] }, // two hands on two ships
  hearthstone: { seed: 42, pick: 'turn8', unready: '.hs-glass:not([data-ready])' },
  mtg: { seed: 11, pick: 'turn8', hide: '.ty-fig, .ty-banner, .ty-plate, .ty-hand, .ty-shield, .ty-badge, .ty-grave, .ty-exile, .ty-offer, .mx-again, .mx-buried, .ty-buttons, .ty-turn' },
  cats: { pick: 'turn7' },
  pokemon: { pick: 'turn8' },
  draft: { pick: 'pack3' },
  finance: { pick: 'turn8', decks: { deck: 'The Deep End', foe_deck: 'Bull Run' } },
  kindling: { seed: 5, decks: { deck: 'tent', foe_deck: 'orchard' }, pick: 'turn4' },
  clankers: { seed: 7, decks: { deck: 'ethos', foe_deck: 'forge' }, pick: 'turn5' },
  scp: { seed: 3, pick: 'break1', decks: { deck: 'graves', foe_deck: 'nightshift' }, turns: [2, 3, 4], blows: /^(run|break|open|take)$/, at: 'break', unready: '.scp-light:not([data-lit])' },
  yugioh: { seed: 13, decks: { deck: 'warrior', foe_deck: 'dragon' }, turns: [7], pick: 'turn7' }, // asked: an attack, both numbers, and what waits
  depths: { seed: 21, decks: { deck: 'carrier', foe_deck: 'deep' }, pick: 'turn4', unready: '.dp-sea:first-child:not([data-dry])' },
  minecraft: {
    seed: 5, decks: { deck: 'builder', foe_deck: 'raider' }, pick: 'turn3-played', window: { width: 1440, height: 900 }, unready: '.mc:not([data-ready])',
    full: (board) => board.lanes.reduce((n, lane) => n + 3 * lane.you.mobs.length, 0) + board.you.base.filter((s) => s.piece).length + Object.values(board.you.materials).reduce((a, b) => a + b, 0) / 10,
  },
};
