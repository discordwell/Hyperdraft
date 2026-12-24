// What a sign or a place of the page is, that no text of the game's names: a page of the wiki (content/terms.ts), and no word
// marked in a sentence. In a file of its own, for RULES draws these signs in a client that has only the terms' own words
// (packages/shell/node/terms.ts).

import type { OwnPage } from "../../../packages/wiki/src/registry.ts";

export const OWN_PAGES: readonly OwnPage[] = [
  { id: "health", title: "Maren's health", text: "What Maren has left. Every strike that nobody guards against takes it, and when it is gone the run is over.\nIt carries over from fight to fight. A Rest heals it.", asks: ["health", "hp", "life", "heal", "hit points"] },
  { id: "rarity", title: "Rarity", text: "The stars in a card's corner say how rare it is: one is common, two uncommon, three rare.\nA Fight offers mostly common and uncommon cards. A Hard fight offers no common card, and a boss only rare ones.", asks: ["rarity", "rare", "common", "uncommon", "stars"] },
  { id: "boss", title: "Boss", text: "The hunter at the foot of an act's map, which every way down leads to. Win, and you go down to the next act.\nActs 1 and 2 have several bosses each, and a run meets one of them in each act. The last boss is always Carmine.\nOnce in the fight, a boss's own rule changes its turns.", asks: ["boss", "bosses", "last fight", "end of the act"] },
];
