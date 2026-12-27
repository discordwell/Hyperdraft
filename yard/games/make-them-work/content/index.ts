// Only a few people still have to work, so he goes from city to city and signs up the ones who love it. The run
// is a Book for packages/run: what stands in it the game has, and what does not it has not (packages/run/README.md lists
// the parts). The fight stands behind `door` (../fight) and is a stand-in until the owner has picked one.

import type { Book, CardInDeck } from "../../../packages/run/src/index.ts";
import { runOf } from "../../../packages/run/src/index.ts";
import { CARDS } from "../fight/cards.ts";
import type { Signed } from "../fight/door.ts";
import { door } from "../fight/door.ts";
import { GROUPS } from "../fight/people.ts";
import { map, moreOf } from "./cities.ts";
import { EVENTS } from "./events.ts";
import { further } from "./far.ts";
import type { GearAct, GearAsk, GearHands } from "./gear.ts";
import { CHART, DRESSING, GEAR, findAny, found } from "./gear.ts";
import { words } from "./words.ts";

/**
 * The run's opening, two screens: his Saturday and what he makes of it, and then the list he takes along. The owner's
 * story, 2026-12-27 (letter 699): on his fridge hangs a yellowed list, THIS WEEKEND; he takes it along on the first
 * morning, and that list is the deck.
 */
export const OPENING = ["Saturday, seven in the morning. The machines do nearly everything now, and only a few people still have to work. One of them is mowing already.", "If only a few people have to work, make it them. They are so good at it."];
export const FRIDGE = ["On the fridge hangs a list, THIS WEEKEND. It has gone yellow.", "None of it is done. He takes it along: somebody out there will do it for him."];

/**
 * What the run keeps for itself. `far`: how far he is (far.ts), for his picture and for nothing a page says. `bag`: the
 * pieces he has and does not wear. `signed`: everybody who has signed, in order, by who they are (fight/people.ts).
 * `crossed`: the cards he got rid of, which stay on his list crossed out (letter 699).
 */
export type Own = { far: number; bag: string[]; signed: string[]; crossed: CardInDeck[] };
/** `bus`: the fight that begins now has the night bus outside. */
export type Mine = { readonly gold: true; readonly begin: "bus"; readonly own: Own; readonly ask: GearAsk; readonly page: GearAsk; readonly act: GearAct; readonly hands: GearHands };

/** What stands on the list on his fridge, line by line. */
export const STARTER = ["ask", "ask", "ask", "gutters", "garage", "note", "shrug", "shrug", "shrug", "shrug"] as const;

export const book: Book<Mine> = {
  tongue: words, cards: CARDS, groups: GROUPS, door, map,
  starter: STARTER,
  numbers: {
    acts: 4, health: 60,
    // `offer`, `price` and `rest` are the run's. The others are the stand-in fight's own (fight/door.ts), and what he wears may bend any of them.
    rules: { offer: 3, energy: 3, cards: 5, louder: 0, thicker: 0, ready: 0, early: 0 },
    foeHits: { regular: 1, hard: 1.35 }, mend: { regular: 1, hard: 0.6 },
  },
  gold: { start: 30, won: { fight: [14, 20], hard: [26, 34], boss: [40, 50] } },
  offers: { uncommon: { fight: 35, hard: 60 }, rare: { start: 4, climb: 2, hard: 8 }, boss: "rare", upgraded: [0, 0.1, 0.25, 0.4] },
  shop: {
    price: { card: { common: 28, uncommon: 42, rare: 70 }, vary: 0.1, sale: 0.5 },
    shelf: { common: 2, uncommon: 2, rare: 1 }, removal: { price: 25, more: 15 },
  },
  artifacts: GEAR, prizes: { opening: 3 },
  rest: [{ id: "lie", does: [{ v: "mend", share: 0.35 }] }, { id: "feedback", does: [{ v: "upgrade", n: 1 }] }],
  events: EVENTS, unknown: { event: 5, fight: 1 },
  own: () => ({ far: 0, bag: [], signed: [], crossed: [] }),
  came(w) {
    further(w);
    const at = w.s.chart.stops.find((x) => x.id === w.s.path.at(-1));
    if (at !== undefined && moreOf(at)?.bus === true) w.s.begins.push("bus");
  },
  parted: (w, card) => void w.s.own.crossed.push(card),
  won(w, { rank, result }) {
    w.s.own.signed.push(...(result.own as Signed).signed);
    if (rank === "hard" || (rank === "fight" && w.die("gear")() < 0.3)) findAny(w);
  },
  asks: { gear: DRESSING },
  hands: (w) => ({ found: (id) => found(w, id) }),
  // The kit's own map, with one thing more to do on it: `places` is for places of a game's own, and this one takes the place of the kit's.
  ...({ places: { chart: CHART } } as object),
};

export const game = { content: book, rules: runOf(book) };

/** What the rules' panel in the page and the wiki beside it say. */
export { ask } from "../wiki/pages.ts";
