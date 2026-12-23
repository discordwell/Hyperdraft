// What things have been measured to be worth, in health a fight, to the players that know the game. Nobody a page is
// drawn for reads this. `node games/moult/players/worths.ts` measures it again.

import type { Way } from "../content/cards/index.ts";
import { leans } from "../content/cards/index.ts";

export type { Way } from "../content/cards/index.ts";
const STARTERS = ["cut", "plate", "crusher", "eyes"];
/** How much a card is of each way: whole where it serves one, less where it serves two. */
export const WAYS: Readonly<Record<Way, Readonly<Record<string, number>>>> = Object.fromEntries(
  (["long", "quick", "butter", "short", "suits"] as const).map((way) => [way, Object.fromEntries(Object.entries(leans).flatMap(([card, ways]) => (ways.includes(way) && !STARTERS.includes(card) ? [[card, ways.length === 1 ? 1 : 0.7]] : [])))]),
) as Record<Way, Record<string, number>>;

/** A card in a deck of no plan, and upgraded: 200 fights each, sure to about 2, so each is drawn some way towards the other and towards nothing. */
export const CARDS: Readonly<Record<string, readonly [number, number?]>> = {
  after: [2.9, 3.4], already: [-1.3, -0.8], arm: [4.7, 5.2], back: [1.7, 2.2], backout: [3.0, 3.5], behind: [2.1, 3.2], better: [3.8, 4.4],
  brace: [5.2, 6.1], buckram: [-0.3, 2.8], busy: [1.5, 2.0], chew: [4.4, 4.9], chin: [-0.8, -0.1], claw: [2.8, 3.6], climb: [0.9, 2.1],
  clout: [-0.5, 2.0], comeon: [2.2, 2.7], count: [-0.1, 0.4], cover: [1.9, 2.4], dead: [2.3, 4.1], door: [-3.2, -1.8], drag: [5.0, 5.5],
  drop: [-0.4, 0.5], eat: [-0.3, 0.2], eatone: [0.5, 2.8], elbow: [1.4, 2.0], fifth: [-2.2, -1.0], first: [3.7, 4.2], four: [3.5, 4.7],
  front: [3.7, 5.0], grip: [0.5, 2.4], half: [0.1, 0.6], halfway: [-0.7, -0.2], holding: [-0.3, 0.2], holdit: [1.9, 3.0], inside: [-2.5, -2.0],
  isthat: [0.6, 2.8], joint: [2.1, 3.9], left: [1.9, 3.5], legs: [3.7, 4.6], letthem: [4.2, 5.3], lot: [-2.4, -0.2], makedo: [-2.2, -1.7],
  miss: [-1.3, -0.0], nail: [0.4, 0.9], notyet: [1.4, 2.8], nut: [-0.2, 1.0], one: [0.6, 1.1], over: [-0.4, 0.1], pad: [-0.4, 0.1], pay: [0.4, 1.5],
  pick: [-0.4, 0.1], pickin: [3.9, 6.7], rap: [3.3, 3.8], rivets: [-2.9, -2.4], room: [5.3, 5.8], rope: [4.6, 6.5], same: [0.4, 3.5],
  scab: [-0.5, -0.0], shoulder: [1.3, 1.8], show: [3.0, 3.5], shutin: [1.3, 1.8], sit: [2.5, 4.7], skin: [-1.5, 0.9], skinoff: [-0.3, 1.0],
  slab: [-0.9, 5.2], slip: [4.4, 5.2], spall: [2.2, 5.3], split: [-0.8, 0.9], stand: [-0.1, 1.4], stick: [4.2, 4.7], stool: [4.3, 5.2],
  straps: [-2.9, -1.6], stretch: [-1.0, -0.1], stripped: [2.6, 3.9], swing: [3.2, 3.7], takedoor: [-3.2, -1.2], teneral: [2.4, 2.9],
  tight: [-3.6, -2.7], tomorrow: [1.2, 3.9], topple: [-0.7, -0.2], tryon: [2.9, 3.4], twogrew: [-1.5, -1.0], under: [6.8, 9.9], worry: [3.7, 4.2],
};
export const RELICS: Readonly<Record<string, number>> = {};
