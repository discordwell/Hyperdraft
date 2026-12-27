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

/** A card in a deck of no plan, and upgraded: about 250 fights each, sure to about 0.9, so each is drawn some way towards the other and towards nothing. */
export const CARDS: Readonly<Record<string, readonly [number, number?]>> = {
  after: [0.7, 1.0], already: [-0.1, 0.2], arm: [1.0, 1.3], back: [0.6, 0.9], backout: [-0.1, 0.2], barely: [0.0, 1.2], behind: [0.5, 1.1],
  better: [1.2, 1.7], bigger: [0.2, 0.8], brace: [1.0, 2.1], buckram: [0.1, 1.5], busy: [0.3, 1.0], cant: [-0.1, 0.2], chew: [0.1, 0.4],
  chin: [0.1, 0.4], claw: [0.2, 1.5], climb: [-0.2, 1.5], clout: [-0.3, 1.1], comeon: [0.1, 0.4], count: [-0.2, 0.6], cover: [0.5, 1.2],
  dead: [-0.4, 0.5], door: [-1.7, -1.4], drag: [0.8, 1.1], drop: [0.2, 0.5], eat: [0.5, 0.8], eatone: [-1.0, 0.6], elbow: [-0.0, 0.6],
  first: [0.5, 0.8], four: [0.0, 1.6], front: [0.2, 0.5], grip: [-0.2, 0.1], half: [-0.3, 0.0], halfway: [-0.8, -0.3],
  holding: [-1.1, -0.4], holdit: [0.3, 0.6], inside: [0.9, 1.2], isthat: [-1.2, 0.1], joint: [0.1, 1.2], left: [-0.2, 1.3], legs: [0.5, 1.7],
  letthem: [0.5, 1.4], lot: [-0.5, -0.2], makedo: [0.1, 0.7], mend: [-0.3, 0.0], milk: [0.2, 0.8], miss: [0.3, 0.6], nail: [-0.2, 0.1],
  notyet: [-1.0, 1.4], nut: [0.2, 0.5], one: [-0.1, 0.2], over: [-1.1, -0.1], pad: [-0.7, 0.2], paper: [0.1, 0.9], pay: [-1.0, 0.6], pick: [-0.1, 0.2],
  pickin: [0.3, 1.7], rap: [1.8, 2.1], rivet: [-2.1, -1.8], rivets: [0.9, 1.6], room: [0.4, 0.7], rope: [2.0, 3.2], same: [-0.2, 1.1],
  scab: [0.1, 0.4], set: [0.3, 0.8], shoulder: [0.6, 0.9], show: [1.3, 1.6], shutin: [1.0, 1.3], sit: [-0.7, 0.8], skin: [-0.5, 1.1],
  skinoff: [0.2, 1.1], slab: [-0.5, 2.2], slip: [1.9, 2.3], spall: [0.8, 1.2], split: [0.5, 0.9], stand: [0.8, 2.1], stick: [0.5, 0.8],
  stool: [0.9, 1.5], straps: [0.8, 1.1], stretch: [-0.1, 0.5], stripped: [-0.3, 0.0], swing: [1.2, 1.5], takedoor: [0.9, 1.2], teneral: [-0.2, 0.4],
  tight: [-0.6, 0.7], tomorrow: [0.2, 0.8], topple: [1.0, 1.6], tryon: [0.5, 0.8], twogrew: [-0.4, 1.4], under: [1.9, 2.4], wait: [1.9, 2.4], worry: [1.2, 1.8],
  // The twelve of 2026-12-24, about 600 fights each side, sure to about 0.8.
  attention: [-0.2, 0.2], backswing: [0.1, -0.8], hole: [-1.4, -1.3], loaded: [1.2, 0.9], missedme: [-1.1, -1.9], newone: [-1.5, -0.6], plenty: [-0.0, -1.1],
  scraps: [-1.4, 0.9], second: [0.9, 3.8], setting: [-0.8, -0.4], twomoves: [-1.1, -2.0], windback: [-3.3, -0.7],
};
/** What each is worth more in a boss's shell (deals/), or less, by what the shell does with it: thought out, and held to the runs of table.ts `play --shell`. */
export const IN_SHELL: Readonly<Record<string, Readonly<Record<string, number>>>> = {
  stag: {
    split: 2, skin: 2.5, halfway: 1.5, holdit: 1.5, paper: 2.5, cant: 2, takedoor: 1.5, tight: 1.5, straps: 1.5, bigger: 1.5, brace: 1, pad: 0.8, buckram: 0.8, stretch: 1, windback: 3.5, setting: 0.5,
    door: -2, backout: -1.5, barely: -1.5, half: -1.5, second: -2.5, newone: 0.5, bed: 4, key: 3, horn: 2, shoehorn: 2, stone: 1, jack: 1, steel: -1, sinkers: 0.5, cord: -1,
  },
  wallfish: { room: 1, lot: 1, sit: 1.5, shoulder: 0.8, setting: 1, bigger: -0.5, straps: 1.5, brace: -0.5, takedoor: -0.5, split: 0.5, spall: 0.5, second: 1, stone: 1, cover: 2, sinkers: 0.5, horn: 1, key: 1.5 },
  hornet: {
    twogrew: 4, four: 2, newone: 1.5, milk: 0.5, lot: 3.5, slab: 3, one: 2, under: 1.2, behind: 1.5, grip: 1, brace: 1.5, door: 1.5, legs: 1.2, holdit: 1, bigger: 1, barely: 1, stripped: 2, teneral: 1.5, rope: 1,
    comeon: -1, twomoves: -1, notyet: -1, arm: -1, eatone: -1.5, after: -0.5, drop: -0.8, nail: -0.8, claw: -0.8, topple: -0.5, bud: 4, splint: 2, moss: 1, hook: 0.5,
  },
  dor: {
    topple: 3, clout: 3, claw: 2, rope: 2, scraps: 3, loaded: 1, shutin: 1, eat: 1, tryon: 1.5, drag: 1, split: 1.5, paper: 2.5, cant: 2.5, spall: 1, aniseed: 0.5, bigger: 0.5, straps: 1,
    brace: -0.8, sit: -0.8, setting: -0.5, lodger: 3, stone: 1, key: 2, horn: 2, jack: 1.5, sinkers: -0.5,
  },
  "forty-legs": { slip: 1, under: 0.5, legs: 1, count: 1.5, missedme: 1.5, stripped: 1.5, teneral: 1.5, hole: 1.5, nail: 0.8, front: 0.8, wait: 0.5, chew: 0.8, comeon: -1, twomoves: -1, over: -0.5, brace: -0.5, silk: 1, blanket: 1.5, grease: 2, bed: 1 },
};
/** A relic in decks of all five ways, by `knows`, sure to about 0.6. A boss's that has changed since is left to what its kind is worth. */
export const RELICS: Readonly<Record<string, number>> = {
  stone: 1.4, bud: 2.9, peg: 2.1, jack: 1.3, gauge: 1.6, steel: 1.9, pauldron: 1.4, shirt: 1.8, hook: 2.2, aniseed: 2.4, splint: 0.9, moss: 1.4,
  couple: 1.1, blanket: 1.3, shoehorn: 1.0, apron: 1.7, cover: 1.1, sinkers: 2.0, cord: 3.5, gaff: 0.9, funnel: 1.7, oil: 2.6, silk: 4.8, cuirass: 3.3,
  kettle: 2.7, broom: 4.6, sledge: 2.1, key: 2.2, horn: 2.9, rasp: 2.2, hinge: 3.7, thumb: 3.5, fare: 2.3, jaws: 2.1,
};
