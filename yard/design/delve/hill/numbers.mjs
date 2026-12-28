// Every number of the toy that is not the grid's. They are set by runs of players.mjs (table.mjs prints how each one fares) and
// touch nothing in the game.

/** So much ore makes one level, at the anvil in every room and in the hall. */
export const forgeAt = 3;

/** So much ore in one swing, and nobody has heard it: a great dig. */
export const greatAt = 9;
/** One of them, for whoever wants to see it: the blocks dug before it, and then its own orders. test.mjs holds that it still is one. */
export const SHOWN = { seed: 109, before: [[20, 19, 37, 52], [67, 82, 81, 96]], orders: [[125], [154, 169]] };

export const NUM = {
  /** The noises of a geode, and of a keg. A keg has to be so loud that it is worth a swing or three to light it unheard. */
  bell: 5, blast: 10,
  /** The coins in a block of gold, and what a level costs at the stall. */
  purse: 2, price: 4,
  /** What a won fight pays in ore and in coins. */
  pays: { fight: 1, hard: 4 }, coins: { fight: 1, hard: 2 },
  /** What a night in a bunk gives back, and a loaf. */
  sleep: 12, bread: 12,
  /** So many swings are not heard with moss round the pick; so many noises more the bear sleeps through with wool in its ears. */
  muffled: 5, wool: 10,
  /** The strongroom: each blow on its iron door makes `iron` noises, `knocks` of them open it, and `vault` ore is in it. */
  iron: 5, knocks: 3, vault: 9,
  /** So many thick seams lie in the slate of a hill, each of so many blocks. */
  seams: 3, thick: 2,
  /** So many noises the bear sits still when the hill has hit it. */
  daze: 6,
  /** So much of its strength it keeps each time the hill has hit it. */
  hit: 2 / 3,
  /** Once the bear is up, so many steps of hers through open ground are as good as a noise to it. */
  steps: 2,
  /** Through rock it goes a block for each noise, through open ground so many. */
  pace: 3,
  // `fight` and `hard` are what a room of each layer takes from her at level 0, `per` what each level takes off that, `ahead` what
  // each who went on before her adds. `boss` and `bossPer` are the same for the hall, `bear` and `bearPer` for the bear; neither ever
  // takes less than `least`. The bear sleeps through `breath` noises; the next one wakes it. As long as it sleeps the boss takes `asleep` less.
  regular: { health: 50, breath: 58, fight: [6, 10, 14, 18, 22], hard: [12, 16, 21, 26, 31], per: 2, ahead: [3, 4, 5, 6, 7, 8], boss: 72, bossPer: 3, asleep: 8, bear: 70, bearPer: 3, least: 2 },
  hard: { health: 40, breath: 54, fight: [7, 11, 16, 21, 26], hard: [13, 18, 24, 30, 36], per: 2, ahead: [4, 5, 6, 7, 8, 10], boss: 76, bossPer: 3, asleep: 8, bear: 86, bearPer: 4, least: 2 },
};
