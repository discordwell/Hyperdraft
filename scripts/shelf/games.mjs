/** What a game's picture needs that the script cannot find out by itself. A game not here is photographed by the general
 * rule: a roguelike in the fullest of its own fights, a card game on your turn with the most on the board.
 *   pick: which candidate (its name, as --look prints it; `door` is the game's door); window: the size of the browser window;
 *   start, play: for a roguelike that brings no moments of its own, the button that begins and the moves that lead to one;
 *   kept: for a roguelike that brings no moments of its own either, a run's save in moments/<id>.json that stands at one;
 *   trim: how much of a frame of the page's own to leave out on each side;
 *   blows, at: for a card game, the kinds of move that are its blows, and one before which it is photographed too;
 *   play: for a card game, the kinds of move it plays, each before the next and the strongest first, instead of weighing them all;
 *   seed, turns, level, decks: for a card game, the match to play and the turns to look at (SEED=11 before the command
 *   tries another deal); unready: what stands in its board only until it is all drawn; hide: what stays off the picture,
 *   such as paintings that are not ours to publish; dress: styles laid over the board for the picture, to show it as it is for a moment only;
 *   lay: its paintings are not ours to publish: the picture gets a window for each, and the page lays them behind it (pictures/laid.json); `cuts`: the outlines of figures it weaves out of them;
 *   crop: the part of the board that says at the size of a box what the game is, [left, top, width] as shares of it (of the page, for a roguelike's kept moment); full: how full a board is, where counting what lies under `you` does not tell. */
export const RECIPES = {
  // Early fights: a picture gives away no later boss.
  'four-dollars': { pick: 'v2-elite' },
  beast: { pick: 'encounter-beast_eyes', trim: 10 },
  delve: { pick: 'tor-flat' },
  mothlight: { pick: 'encounter-moth_1_reef' },
  'last-train': { pick: 'fight-three-places' },
  pelagic: { pick: 'fight-full' },
  moult: { pick: 'fight-played' },
  'only-skating': { pick: 'encounter-a3_boss', hide: '[data-region=spot-board]', whole: true }, // he is seen from the first minute of every run
  'put-it-down': { seed: 5, start: ['NEW RUN', 'START'], play: [/^Somebody/, /^Her end to 3/] }, // the piano tipped, and two of them down on the stairs
  'make-them-work': { kept: true, crop: [0.041, 0.0545, 0.656] }, // lunch with Bryce's father: they are grey upstairs, and whoever works for him has colours
  santa: { pick: 'encounter-yard' }, // the Watchdog in the snow, the village behind it
  viviston: { hide: '.hff-note, .hf-bar, .hf-bar *, .hf-signs, .hf-signs *', whole: true, start: 'Regular', play: [/a Fuse and a Scavenger/, /^Great Arm: take hold of Fuse/, /^Palm: take hold of Snatcher/, /^Palm: take hold of Scavenger/, /^Suture: take hold of Snatcher/] }, // act 1, three ships and a hand of hers on each
  hearthstone: { seed: 42, turns: [4], pick: 'turn4-played', crop: [0, 0, 0.625], hide: '.hs-trough, .hs-trough *, .hs-mana, .hs-hand, .hs-kiln', unready: '.hs-glass:not([data-ready])' },
  mtg: { seed: 3, turns: [3], pick: 'turn3-played', crop: [0.215, 0.03, 0.6], decks: { deck: 'sc32_2026_02_03_1st_mono_green_landfall_netdeck', foe_deck: 'golgari_midrange_netdeck' }, play: ['land', 'cast'], lay: { cuts: 'frontend/src/table/games/mtg/outlines.json' }, hide: '.ty-hand, .ty-banner, .ty-buttons, .ty-turn, .ty-backs' },
  cats: { turns: [6], pick: 'turn6', crop: [0.655, 0.385, 0.345] }, // everybody on the couch
  pokemon: { seed: 12, decks: { deck: 'Miraidon', foe_deck: 'Charizard' }, turns: [3], pick: 'turn3', crop: [0.24, 0.085, 0.52], lay: {}, hide: '.pk-tool, .pk-sign, .pk-foot > *, .pk-bench, .pk-prizes, .pk-their-hand, .pk-piles', dress: '.pk-foot { background: linear-gradient(transparent var(--turns), #25304fe6 var(--ends)); }' },
  draft: { pick: 'door', hide: '.dr-door-words, .t-door-head, .t-door-more', crop: [0, 0.03, 0.62] }, // its cards are Wizards' paintings; the carriage and the packs are ours
  finance: { seed: 14, turns: [5], pick: 'turn5', crop: [0.155, 0.165, 0.606], decks: { deck: 'The Deep End', foe_deck: 'Bull Run' } },
  kindling: { seed: 3, decks: { deck: 'tent', foe_deck: 'orchard' }, turns: [6], pick: 'turn6-played', crop: [0.262, 0.045, 0.55], hide: '.kin-bench, .kin-piles, .kin-hand, .kin-at, .kin-num, .kin-beads' },
  clankers: { seed: 7, decks: { deck: 'ethos', foe_deck: 'forge' }, turns: [5], pick: 'turn5', crop: [0.335, 0.222, 0.5], hide: '.clk-plate, .clk-shows, .clk-papers, .clk-crate, .clk-will' }, // two guns over the line, and the one who can stand in the way
  scp: { seed: 5, pick: 'back1', crop: [0, 0.1, 0.72], decks: { deck: 'graves', foe_deck: 'nightshift' }, turns: [2, 3, 4], blows: /^(run|break|open|take)$/, at: 'back', unready: '.scp-light:not([data-lit])' },
  yugioh: { seed: 3, decks: { deck: 'dragon', foe_deck: 'monarch' }, turns: [6], pick: 'turn6-played', crop: [0.255, 0.04, 0.6], lay: {}, hide: '.yg-hand, .yg-corner, .t-overlay' },
  depths: { seed: 4, decks: { deck: 'carrier', foe_deck: 'deep' }, turns: [5], pick: 'turn5', crop: [0.145, 0.01, 0.82], hide: '.dp-foe, .dp-hand, .dp-controls, .dp-purse, .dp-piles, .dp-rack, .dp-tubes, .dp-dial', unready: '.dp-sea:first-child:not([data-dry])' },
  minecraft: {
    seed: 9, turns: [5], decks: { deck: 'builder', foe_deck: 'raider' }, pick: 'turn5', crop: [0.12, 0.22, 0.62], unready: '.mc:not([data-ready])',
    full: (board) => board.lanes.reduce((n, lane) => n + 3 * lane.you.mobs.length, 0) + board.you.base.filter((s) => s.piece).length + Object.values(board.you.materials).reduce((a, b) => a + b, 0) / 10,
  },
};
