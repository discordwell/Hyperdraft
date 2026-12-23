// The one table of a run: every pool size, chance, price, count of stops and gain. The game, the wiki's `plan.ts` and the walk read it; no number of the run stands anywhere else (test.mjs).
// Why each is so: docs/yard/broadside/world-ship/run.md. The numbers are Hard's; `REGULAR` says what is kinder there. Offers have the form of the wiki's `Offer` (packages/wiki/src/plan/plan.ts): how, draws, odds, luck, improved.

/** Her districts when a road begins, by road; and what she has when the last wall is open. */
export const DISTRICTS = { hard: [12, 16, 20], regular: [16, 20, 24], whole: 24, wall: 4 }
export const REGULAR = { mended: 2, wallMends: 1, foes: 0.9 }

/** The first stop of a road comes before row 1 and the wall after the last row; neither is counted in `rows`. `holds`: what the free rows hold, in every run the same. */
export const ROADS = [
  { id: 'harbor', name: 'The Harbor', where: 'in the Harbor', abreast: 3, rows: 9, crossings: 0.85, hardFrom: 4, engines: 1, places: 3,
    first: 'fight', last: ['quiet', 'works', 'quiet'], holds: { fight: 8, hard: 3, hail: 5, wreck: 1, quiet: 2, works: 2 }, falseFlags: 0,
    pages: ['about', 'astern', 'over', 'stand'], end: 'The Harbormaster' },
  { id: 'cracks', name: 'The Cracks', where: 'in the Cracks', abreast: 4, rows: 9, crossings: 0.85, hardFrom: 2, engines: 4, places: 5,
    first: null, last: ['quiet', 'quiet', 'quiet', 'quiet'], holds: { fight: 11, hard: 4, hail: 9, wreck: 3, quiet: 2, works: 3 }, falseFlags: 3, // of the nine flags on the chart
    pages: ['anchor', 'roll', 'drift', 'makeWay'], end: 'The Press' },
  { id: 'mile', name: 'The Last Mile', where: 'on the Last Mile', abreast: 2, rows: 6, crossings: 0.8, hardFrom: 1, engines: 8, places: 7,
    first: null, last: ['quiet', 'works'], holds: { fight: 4, hard: 3, hail: 2, wreck: 0, quiet: 1, works: 0 }, falseFlags: 0,
    pages: ['letThemBy', 'castOff'], end: 'The Prompt' },
]
/** No way through a chart passes more fights than this one after another, hard ones counted; and none passes two of these running. */
export const RUNNING = { fights: 3, never: ['hard', 'works', 'quiet', 'wreck'] }
/** An order with one answer is a click and no order. No way through a chart has two of them running, and none has more than this in all. (Until 23 December it was 4 of the 8 after her quay, up to six; a fresh player: "from quiet water only one way on, so ordering was not a choice here".) */
export const ALONE = { most: 3 }
/** An order on the chart that is taken back brings so many petitions. (One until 23 December: quiet water answered it with a watch that was left over, and a fresh player called it almost nothing. Two take the day a card would be drilled in.) */
export const TAKEN_BACK = { petitions: 2 }

/** How many there are once the pool is whole. A trade is one of the picked fight's three plans. */
export const POOLS = {
  trades: 3, order: { plain: 15, seldom: 12, old: 9 }, // the same share of each for every trade
  ship: 6, machine: { small: 18, great: 12 }, page: 10, hall: 6, hail: { harbor: 9, cracks: 10, mile: 5 },
  fight: 3, // different fights for each trade, on each road
  hard: { harbor: 4, cracks: 5, mile: 6 },
}
/** What she sets out with. The first deck is the picked fight's own: 12 orders in Full Side and Six Sides, 10 in Her Shadow. */
export const START = { deck: 12, goodwill: 20, offer: { how: 'choose', draws: [{ pool: 'each trade', times: 3, odds: { plain: 1, seldom: 1 } }], improved: [1] }, desk: 1 }

const ODDS = { plain: 62, seldom: 33, old: 5 }
/** An old order comes likelier by 1 with every order shown that was not one, and starts over when one comes. */
export const LUCK = { old: { raises: 'old', from: 'plain', start: 0, adds: { plain: 1, seldom: 1 } } }
export const FIGHT = {
  goodwill: 1, // for each district still at work
  mended: 1,
  offer: { how: 'choose', draws: [{ pool: 'their trade', times: 2, odds: ODDS, luck: 'old' }, { pool: 'another trade', times: 1, odds: ODDS, luck: 'old' }], improved: [0, 0.25, 1] },
  again: { price: 10, more: 10 }, // goodwill for three others instead of the three that lie there, and what each further time at the same stop costs more
  petition: { atMost: 0.5, brings: 1 }, // a fight that ends with this share of her districts or less; never at a wall
  people: 60, // aboard, for each size of a foe
}
/** No offer shows a card that was refused at one of the last so many. Where a trade has nothing else, it comes back drilled. */
export const REFUSED = 2
export const HARD = {
  goodwill: 2, mended: 1, offer: { how: 'given', draws: [{ pool: 'machine' }] }, // the one the chart has shown on its deck
  captain: { how: 'given', draws: [{ pool: 'her trade', odds: { seldom: 70, old: 30 } }], improved: FIGHT.offer.improved }, // the one order its captain teaches; it may be left
}
export const WALL = { goodwill: 2, stoves: 1, mends: 0.5, districts: DISTRICTS.wall, offer: { how: 'choose', draws: [{ pool: 'hall', times: 3 }] } }
export const WRECK = { how: 'found', odds: { old: 45, machine: 25, spares: 30 }, spares: 3, looks: [0, 2, 3] } // `spares`: so many districts back. `looks`: what each look costs in districts
export const QUIET = { watches: 3, mend: { watches: 1, districts: 2 }, answer: { watches: 1 }, drill: { watches: 2 }, ice: { watches: 1, goodwill: 6 } } // `ice`: what a watch buys that has nothing to mend and nothing to answer, as often as he likes
export const WORKS = { machines: 3, price: { small: 40, great: 60 }, page: 30, strike: 20, more: 10 }
export const PAGES = { most: 2 }
export const HALLS = {
  kitchens: { name: 'The Winter Kitchens', watches: 1, dearer: 10 },
  loft: { name: 'The Bellows Loft', orders: 1, mended: 0 },
  signal: { name: 'The Signal Room', wheelNow: true, next: 'first' },
  reading: { name: 'The Reading Room', shown: 5, none: { petition: 1 } }, // whoever takes none of the five
  stores: { name: 'The Long Stores', places: 2, price: 0.5, watches: -1 },
  nurseries: { name: 'The Night Nurseries', districts: 4, petition: 1 },
}
/**
 * Whatever has a drawback can be left where it is, wherever it comes from: a fight, a captain, a wreck, an answer, a promise kept, a wall. This stands beside it as one more choice and says what stays as it is.
 * It costs nothing and pays nothing, and what else belongs to the same answer or promise is given all the same.
 */
export const LEFT = {
  order: 'No card. The deck stays as it is.', machine: 'No part. Her places stay as they are.', ship: 'They sail home. The deck stays as it is.', hall: 'No hall. Nothing aboard her changes.',
}
/** How the next fight begins harder: a price in kind. */
export const NEXT = {
  tailed: 'one more of them, already astern', turned: 'she starts faced away', cold: 'she starts stopped, and the wheel answers a turn later',
  underWay: 'she starts with the wheel over, and it cannot be taken back', first: 'they go first',
}


/** What a promise gives when it is kept, and where. `first`: at the first stop of that road, before anything else is said; `last`: at its last. */
export const PROMISES = {
  harbor: { name: 'Boilers for the Harbor', road: 'cracks', at: 'first', gives: { ship: 'fighters', goodwill: 20 } },
  six: { name: 'The six', road: 'mile', at: 'first', gives: { ship: 'tug', districts: 3 } },
  behind: { name: 'Those who followed', road: 'mile', at: 'first', gives: { order: 'old' } },
  crate: { name: 'The crate', road: 'mile', at: 'last', gives: { districts: 4 } },
  prompt: { name: 'What the Prompt never mentions', road: 'mile', at: 'last', gives: { fewer: 1 } },
}
/** The twelve stops that have their words: docs/yard/broadside/world-ship/first-stops.md. `at`: first or last of its road, or a hail. `ship`: who comes along in one of a hail's answers. */
export const STOPS = {
  bell: { name: 'The Bell', road: 'harbor', at: 'first', choices: { desk: [{}, { desk: 1 }], drawer: [{}, { drawer: 1 }], leave: [{}, {}] } },
  sixBehind: { name: 'Six Behind One', road: 'harbor', at: 'hail', ship: 'tug', choices: { wait: [{ next: 'underWay' }, { promise: 'six' }], aboard: [{ petition: 1 }, { ship: 'tug' }], on: [{}, {}] } },
  yard: { name: "The Breaker's Yard", road: 'harbor', at: 'hail', ship: 'fighters', choices: { pay: [{ goodwill: 30 }, { machine: 'small' }], once: [{ districts: 2 }, { drill: 1 }], boy: [{ next: 'tailed' }, { ship: 'fighters' }], leave: [{}, { goodwill: 8 }] } },
  mouth: { name: 'Two in the Way', road: 'harbor', at: 'hail', ship: 'third', choices: { grain: [{ next: 'tailed' }, { goodwill: 25 }], us: [{ petition: 1 }, { ship: 'third' }], wait: [{}, { districts: 1 }] } },
  chain: { name: 'The Chain', road: 'harbor', at: 'last', choices: { boilers: [{ districts: 2 }, { promise: 'harbor' }], ask: [{ now: 'first' }, { order: 'seldom' }], on: [{}, {}] } },
  lane: { name: 'The Lane Behind', road: 'cracks', at: 'first', choices: { slow: [{ next: 'tailed' }, { promise: 'behind' }], tow: [{ districts: 1 }, { order: 'seldom' }], on: [{}, {}] } },
  byHand: { name: 'By Hand', road: 'cracks', at: 'hail', ship: 'third', choices: { beside: [{ next: 'turned' }, { drill: 1 }], aboard: [{ next: 'cold' }, { ship: 'third' }], tea: [{}, {}] } },
  crate: { name: 'The Crate', road: 'cracks', at: 'hail', ship: 'fighters', choices: { carry: [{ carry: 'crate' }, { promise: 'crate' }], open: [{ districts: 2 }, { goodwill: 25 }], boatman: [{ next: 'first' }, { ship: 'fighters' }], back: [{}, {}] } },
  press: { name: 'The Press', road: 'cracks', at: 'last', choices: { take: [{ districts: 2 }, { fewer: 1 }], ask: [{ now: 'first' }, { machine: 'small' }], on: [{}, {}] } },
  mooring: { name: 'The Mooring', road: 'mile', at: 'first', choices: { tie: [{ next: 'cold' }, { districts: 4 }], sign: [{ petition: 1 }, { goodwill: 30 }], by: [{}, { goodwill: 10 }] } },
  adrift: { name: 'Adrift', road: 'mile', at: 'hail', ship: 'tug', choices: { night: [{ districts: 2 }, { promise: 'prompt' }], line: [{ petition: 1 }, { ship: 'tug' }], past: [{}, {}] } },
  prompt: { name: 'The Prompt', road: 'mile', at: 'last', choices: { tell: [{ now: 'first' }, { order: 'old' }], place: [{}, {}] } },
}
/** While the road where a promise is kept is not built, its answer gives this instead: nothing that only another road can use. `chain`: kept before the last fight of the Harbor. An entry goes when its road is there. (A fresh player, 23 December: "not built yet" inside the Harbormaster's offer broke the spell, and talked him out of the boilers.) */
export const UNTIL = { harbor: { fewer: 1 }, six: { chain: 'six' } }
/** An answer as it stands today: [costs, gives]. */
export const choice = (stop, id) => { const [costs, { promise, ...gives }] = STOPS[stop].choices[id]; return [costs, promise ? { ...gives, ...(UNTIL[promise] ?? { promise }) } : gives] }
/** The small ship that stands for each name in the picked fight: Full Side, Six Sides, Her Shadow. */
export const SHIPS = { tug: ['Tug', 'Tug', 'Tug'], fighters: ['Fighters', 'Fighters', 'Fighters'], third: ['Bombers', 'Decoy', 'Bombers'] }

const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`
/** What the page says of prices and gains. (The lead, 2026-12-22: a turn's actions are called orders in the fights, so here they are card, rare card, part, small ship, district, goodwill. "An order" for a card is said only by people.) */
const COSTS = {
  districts: (n) => many(n, 'district'), goodwill: (n) => `${n} goodwill`, petition: () => 'A petition: a card that does nothing until quiet water answers it', carry: () => 'A place in the deck: the crate, which does nothing until it is handed over',
  next: (how) => `The next fight: ${NEXT[how]}`, now: (how) => `This fight: ${NEXT[how]}`,
}
const GIVES = {
  districts: (n) => `${many(n, 'district')} back`, goodwill: (n) => `${n} goodwill`, drill: () => 'One card drilled, and you say which', order: (r) => (r === 'old' ? 'A rare card' : 'An uncommon card'), machine: () => 'A part',
  ship: (id) => `${{ tug: 'A Tug comes', fighters: 'Fighters come', third: 'A small ship comes' }[id]} along`, fewer: () => 'One of them fewer in the last fight',
  promise: (id) => { const { road, at } = PROMISES[id]; return `A promise, kept at the ${at} stop ${ROADS.find((q) => q.id === road).where}: ${keeps(id)}` }, chain: (id) => `A promise, kept at the Chain: ${keeps(id)}`, desk: () => 'One card of the three, drilled, in the first hand', drawer: () => 'The last card the last captain learned',
}
const keeps = (id) => Object.entries(PROMISES[id].gives).map(([v, x]) => GIVES[v](x).replace(/^(A|An|One) /, (a) => a.toLowerCase())).join(', and ')
const said = (verbs, what) => { const all = Object.entries(what).map(([v, x]) => verbs[v](x)); return all.length ? `${all.join('. ')}.` : 'Nothing.' }
/** A choice, or a promise kept, as the page says it. */
export const told = ([costs, gives]) => ({ costs: said(COSTS, costs), gives: said(GIVES, gives) })

/** What a run of Slay the Spire pays, to stand beside ours: docs/yard/research/spire-economy.md, sections 2 and 5 to 8. */
export const SPIRE = {
  fights: 22, hard: '3 to 5', last: 3, rests: 7, shops: '2 to 3', events: 9, treasure: 3,
  money: 'about 720 and 99', shown: 84, old: 9, deck: '24 to 25', improved: 'a third to a half', machines: '12 to 16', minutes: 64, offers: 'about 28 of three', each: '1.8, 0.6, 0.5', won: '9, whoever plays',
}

/**
 * The stand-in for a fight, until the picked one is in. `lost`: districts a fight costs of 12, in tenths from the best to the worst, for the player who looks three turns ahead on Hard with nearly the first deck, counted 2026-12-22 on the
 * three toys (run.md, "The numbers"). A fight here is the toys' first one, a last fight their second and third. Those two cost more than half her districts, and nobody would go to one by choice, so a hard fight is `hard` of a last one: that is what the picked fight has to be set to.
 * What a run has makes a fight cheaper; everything from `half` on is a guess, and goes with the stand-in.
 */
export const STAND_IN = {
  of: 12, lost: { fight: [0, 0, 0, 0, 0, 1, 2, 3, 4, 7], wall: [0, 2, 4, 5, 5, 6, 8, 10, 13, 15] }, hard: 0.6,
  half: 7, halves: 0.5, // so much more strength than the road asks halves what a fight costs
  runs: 400, ruin: 30, ownTrade: 2,
  asks: [0, 8, 20, 33], // the strength a road asks where it begins, and the last wall
  strength: { good: 1, old: 1.6, drilled: 0.7, middling: -0.4, petition: -0.5, strike: 0.4, ship: 0.8, small: 1.4, great: 2.4, page: 0.8, hall: 1.5 },
  fits: { own: 0.75, other: 0.25 }, // how often an order of her own trade, or of another, is a good one for the deck
  harder: 1.3, minutes: { fight: 4, stop: 0.8 },
  hail: { goodwill: 15, districts: 2 },
  manners: {
    careful: { says: 'No hard fight, no flag in doubt, mends first', wants: { fight: 3, hard: -20, hail: 3, flag: 1, wreck: 3, quiet: 5, works: 4 }, floor: 1, mendTo: 0.95, looks: 1, ships: 1, takes: 'good' },
    planning: { says: 'A hard fight when her districts allow it, passes what does not fit', wants: { fight: 4, hard: 7, hail: 3, flag: 2, wreck: 5, quiet: 4, works: 4 }, floor: 0.7, mendTo: 0.85, looks: 2, ships: 3, takes: 'good' },
    greedy: { says: 'Every hard fight, every card, drills and never mends', wants: { fight: 4, hard: 12, hail: 3, flag: 3, wreck: 6, quiet: 2, works: 4 }, floor: 0, mendTo: 0, looks: 3, ships: 9, takes: 'any' },
  },
}
