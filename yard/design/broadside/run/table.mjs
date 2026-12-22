// The one table of a run: every pool size, chance, price, count of stops and gain. The game, the wiki's `plan.ts` and the walk read it; no number of the run stands anywhere else (test.mjs).
// Why each is so: docs/yard/broadside/world-ship/run.md. The numbers are Hard's; `REGULAR` says what is kinder there. Offers have the form of the wiki's `Offer` (packages/wiki/src/plan/plan.ts): how, draws, odds, luck, improved.

/** Her lights when a road begins, by road; and what she has when the last lamp is lit. */
export const LIGHTS = { hard: [12, 16, 20], regular: [16, 20, 24], whole: 24, lamp: 4 }
export const REGULAR = { mended: 2, lampMends: 1, foes: 0.9 }

/** The first stop of a road comes before row 1 and the lamp after the last row; neither is counted in `rows`. `holds`: what the free rows hold, in every run the same. */
export const ROADS = [
  { id: 'harbor', name: 'The Harbor', abreast: 3, rows: 9, crossings: 0.7, hardFrom: 4, fires: 1, places: 3,
    first: 'fight', last: ['quiet', 'works', 'quiet'], holds: { fight: 8, hard: 3, hail: 5, wreck: 1, quiet: 2, works: 2 }, falseLights: 0,
    pages: ['about', 'astern', 'over', 'stand'], end: 'The Harbormaster' },
  { id: 'dark', name: 'The Dark', abreast: 4, rows: 9, crossings: 0.7, hardFrom: 2, fires: 4, places: 5,
    first: null, last: ['quiet', 'quiet', 'quiet', 'quiet'], holds: { fight: 10, hard: 4, hail: 9, wreck: 4, quiet: 2, works: 3 }, falseLights: 3, // of the nine lights on the chart
    pages: ['anchor', 'roll', 'drift', 'makeWay'], end: 'The Decoy' },
  { id: 'mile', name: 'The Last Mile', abreast: 2, rows: 6, crossings: 0.8, hardFrom: 1, fires: 8, places: 7,
    first: null, last: ['quiet', 'works'], holds: { fight: 4, hard: 3, hail: 2, wreck: 0, quiet: 1, works: 0 }, falseLights: 0,
    pages: ['letThemBy', 'castOff'], end: 'The Prompt' },
]
/** No way through a chart passes more fights than this one after another, hard ones counted; and none passes two of these running. */
export const RUNNING = { fights: 3, never: ['hard', 'works', 'quiet', 'wreck'] }
/** An order on the chart that is taken back brings so many petitions. */
export const TAKEN_BACK = { petitions: 1 }

/** How many there are once the pool is whole. A trade is one of the picked fight's three plans. */
export const POOLS = {
  trades: 3, order: { plain: 15, seldom: 12, old: 9 }, // the same share of each for every trade
  ship: 6, machine: { small: 18, great: 12 }, page: 10, hall: 6, hail: { harbor: 9, dark: 10, mile: 5 },
  fight: 3, // different fights for each trade, on each road
  hard: { harbor: 4, dark: 5, mile: 6 },
}
/** What she sets out with. The first deck is the picked fight's own: 12 orders in Full Side and Six Sides, 10 in Her Shadow. */
export const START = { deck: 12, goodwill: 20, offer: { how: 'choose', draws: [{ pool: 'each trade', times: 3, odds: { plain: 1, seldom: 1 } }], improved: [1] }, desk: 1 }

const ODDS = { plain: 62, seldom: 33, old: 5 }
/** An old order comes likelier by 1 with every order shown that was not one, and starts over when one comes. */
export const LUCK = { old: { raises: 'old', from: 'plain', start: 0, adds: { plain: 1, seldom: 1 } } }
export const FIGHT = {
  goodwill: 1, // for each light still lit
  mended: 1,
  offer: { how: 'choose', draws: [{ pool: 'their trade', times: 2, odds: ODDS, luck: 'old' }, { pool: 'another trade', times: 1, odds: ODDS, luck: 'old' }], improved: [0, 0.25, 1] },
  petition: { atMost: 0.5, brings: 1 }, // a fight that ends with this share of her lights or less; never at a lamp
  people: 60, // aboard, for each size of a foe
}
export const HARD = { goodwill: 2, mended: 1, offer: { how: 'given', draws: [{ pool: 'machine' }] } }
export const LAMP = { goodwill: 2, mends: 0.5, lights: LIGHTS.lamp, offer: { how: 'choose', draws: [{ pool: 'hall', times: 3 }] } }
export const WRECK = { how: 'found', odds: { old: 45, machine: 25, oil: 30 }, oil: 3, looks: [0, 2, 3] } // what each look costs in lights
export const QUIET = { watches: 3, mend: { watches: 1, lights: 2 }, answer: { watches: 1 }, drill: { watches: 2 } }
export const WORKS = { machines: 3, price: { small: 40, great: 60 }, page: 30, strike: 20, more: 10 }
export const PAGES = { most: 2 }
export const HALLS = {
  kitchens: { name: 'The Winter Kitchens', watches: 1, dearer: 10 },
  loft: { name: 'The Choir Loft', orders: 1, mended: 0 },
  signal: { name: 'The Signal Room', wheelNow: true, next: 'first' },
  reading: { name: 'The Reading Room', shown: 5, must: true },
  stores: { name: 'The Long Stores', places: 2, price: 0.5, watches: -1 },
  nurseries: { name: 'The Night Nurseries', lights: 4, petition: 1 },
}
/** How the next fight begins harder: a price in kind. */
export const NEXT = {
  tailed: 'one more of them, already astern', turned: 'she starts faced away', cold: 'she starts stopped, and the wheel answers a turn later',
  underWay: 'she starts with the wheel over, and it cannot be taken back', first: 'they go first',
}

/** The wise one's numbers for the page of a run beside ours: docs/yard/research/spire-economy.md, sections 2, 5 to 8. `null`: it has no such thing. */
export const SPIRE = {
  fights: 22, hard: '3 to 5', last: 3, rests: 7, shops: '2 to 3', events: 9, treasure: 3, wrecks: null,
  money: 'about 720 and 99', shown: 84, old: 9, deck: '24 to 25', improved: 'a third to a half', machines: '12 to 16', minutes: 64, each: '1.8, 0.6, 0.5', won: '9, whoever plays',
}

/**
 * The stand-in for a fight, until the picked one is in. `lost`: lights a fight costs of 12, in tenths from the best to the worst, for the player who looks three turns ahead on Hard with nearly the first deck, counted 2026-12-22 on the
 * three toys (run.md, "The numbers"). A fight here is the toys' first one, a last fight their second and third. Those two cost more than half her lights, and nobody would go to one by choice, so a hard fight is `hard` of a last one: that is what the picked fight has to be set to.
 * What a run has makes a fight cheaper; everything from `half` on is a guess, and goes with the stand-in.
 */
export const STAND_IN = {
  of: 12, lost: { fight: [0, 0, 0, 0, 0, 1, 2, 3, 4, 7], lamp: [0, 2, 4, 5, 5, 6, 8, 10, 13, 15] }, hard: 0.6,
  half: 7, halves: 0.5, // so much more strength than the road asks halves what a fight costs
  runs: 400, ruin: 30, ownTrade: 2,
  asks: [0, 7, 18, 30], // the strength a road asks where it begins, and the last lamp
  strength: { good: 1, old: 1.6, drilled: 0.7, middling: -0.4, petition: -0.5, strike: 0.4, ship: 0.8, small: 1.4, great: 2.4, page: 0.8, hall: 1.5 },
  fits: { own: 0.75, other: 0.25 }, // how often an order of her own trade, or of another, is a good one for the deck
  harder: 1.3, minutes: { fight: 4, stop: 0.8 },
  hail: { goodwill: 15, lights: 2 },
  manners: {
    careful: { says: 'No hard fight, no light in doubt, mends first', wants: { fight: 2, hard: -20, hail: 3, light: 1, wreck: 3, quiet: 5, works: 4 }, floor: 1, mendTo: 0.95, looks: 1, ships: 1, takes: 'good' },
    planning: { says: 'A hard fight when her lights allow it, passes what does not fit', wants: { fight: 2, hard: 7, hail: 3, light: 2, wreck: 5, quiet: 4, works: 4 }, floor: 0.7, mendTo: 0.85, looks: 2, ships: 3, takes: 'good' },
    greedy: { says: 'Every hard fight, every order, drills and never mends', wants: { fight: 2, hard: 12, hail: 3, light: 3, wreck: 6, quiet: 2, works: 4 }, floor: 0, mendTo: 0, looks: 3, ships: 9, takes: 'any' },
  },
}
