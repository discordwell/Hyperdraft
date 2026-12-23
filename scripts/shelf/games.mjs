/** What a game's picture needs that the script cannot find out by itself. A game not here is photographed by the general
 * rule: a roguelike in the fullest of its own fights, a card game on your turn with the most on the board.
 *   pick: which candidate (its name, as --look prints it; `door` is the game's door); window: the size of the browser window;
 *   start, play: for a roguelike that brings no moments of its own, the button that begins and the moves that lead to one;
 *   trim: how much of a frame of the page's own to leave out on each side;
 *   blows, at: for a card game, the kinds of move that are its blows, and one before which it is photographed too;
 *   seed, turns, level, decks: for a card game, the match to play and the turns to look at (SEED=11 before the command
 *   tries another deal); unready: what stands in its board only until it is all drawn; hide: what stays off the picture,
 *   such as paintings that are not ours to publish; dress: styles laid over the board for the picture, to show it as it is for a moment only;
 *   lay: its printed cards, which are not ours to publish: the picture gets a window for each, and the page lays them behind it (pictures/laid.json);
 *   crop: the part of the board that says at the size of a box what the game is, [left, top, width] as shares of it; full: how full a board is, where counting what lies under `you` does not tell. */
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
  hearthstone: { seed: 42, pick: 'turn6-played', crop: [0, 0, 0.6], unready: '.hs-glass:not([data-ready])' },
  mtg: { seed: 11, turns: [6], pick: 'turn6', crop: [0, 0.3, 0.45], window: { width: 1000, height: 640 }, decks: { deck: 'sc32_2026_02_03_1st_mono_green_landfall_netdeck', foe_deck: 'jeskai_control_netdeck' }, hide: '.ty-fig, .ty-banner, .ty-plate, .ty-hand, .ty-shield, .ty-badge, .ty-grave, .ty-exile, .ty-offer, .mx-again, .mx-buried, .ty-buttons, .ty-turn' },
  cats: { pick: 'turn8', crop: [0.47, 0.4, 0.5] },
  pokemon: { seed: 12, decks: { deck: 'Miraidon', foe_deck: 'Charizard' }, turns: [4], pick: 'turn4', crop: [0.18, 0.015, 0.64], lay: '.pk-scan', hide: '.pk-tool, .pk-sign, .pk-foot > *', dress: '.pk-foot { background: linear-gradient(transparent var(--turns), #25304fe6 var(--ends)); }' },
  draft: { pick: 'door', hide: '.dr-door-words, .t-door-head, .t-door-more', crop: [0, 0.03, 0.62] }, // its cards are Wizards' paintings; the carriage and the packs are ours
  finance: { pick: 'turn4', crop: [0.17, 0.13, 0.66], decks: { deck: 'The Deep End', foe_deck: 'Bull Run' } },
  kindling: { seed: 5, decks: { deck: 'tent', foe_deck: 'orchard' }, pick: 'turn4-played', crop: [0.15, 0, 0.7] },
  clankers: { seed: 7, decks: { deck: 'ethos', foe_deck: 'forge' }, pick: 'turn5', crop: [0.32, 0.17, 0.55] },
  scp: { seed: 5, pick: 'back1', crop: [0, 0.1, 0.72], decks: { deck: 'graves', foe_deck: 'nightshift' }, turns: [2, 3, 4], blows: /^(run|break|open|take)$/, at: 'back', unready: '.scp-light:not([data-lit])' },
  yugioh: { // its cards are printed paintings; the court, the stones and the light under them are ours: three lie face-down, and stir
    seed: 3, decks: { deck: 'warrior', foe_deck: 'goat' }, turns: [1], pick: 'turn1', crop: [0.25, 0.02, 0.5],
    hide: '.yg-hand, .yg-corner, .yg-mon, .yg-back[data-side=you], .yg-danger, .yg-edge, .yg-passed, .yg-pits, .t-overlay',
    dress: '.yg-hush { opacity: 1; } .yg-back[data-side=foe] .yg-glim { opacity: 1; scale: 1.15; } .yg-back[data-side=foe]:nth-child(2n + 1 of .yg-back) .yg-body { translate: 0 -9px; rotate: -4deg; } .yg-back[data-side=foe]:nth-child(2n of .yg-back) .yg-body { translate: 0 -20px; rotate: 5deg; }',
  },
  depths: { seed: 21, decks: { deck: 'carrier', foe_deck: 'deep' }, pick: 'turn4', crop: [0, 0, 0.78], unready: '.dp-sea:first-child:not([data-dry])' },
  minecraft: {
    seed: 9, turns: [5], decks: { deck: 'builder', foe_deck: 'raider' }, pick: 'turn5', crop: [0.12, 0.22, 0.62], unready: '.mc:not([data-ready])',
    full: (board) => board.lanes.reduce((n, lane) => n + 3 * lane.you.mobs.length, 0) + board.you.base.filter((s) => s.piece).length + Object.values(board.you.materials).reduce((a, b) => a + b, 0) / 10,
  },
};
