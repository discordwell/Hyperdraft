// Two movers, a grand piano, forty floors. The run is a Book for packages/run: what stands in it the game has,
// and what does not it has not (packages/run/README.md lists the parts). The fight stands behind `door` (../fight).

import type { Book, RunState } from "../../../packages/run/src/index.ts";
import { lookOf, restsOf, rows, runOf, seamMends } from "../../../packages/run/src/index.ts";
import { CARDS } from "../fight/cards.ts";
import { door } from "../fight/door.ts";
import { GROUPS, WASHING, WET } from "../fight/foes.ts";
import { ARTIFACTS } from "./artifacts.ts";
import { EVENTS } from "./events.ts";
import { ACTS, BOOK, FLOORS, HITS, STARTER } from "./house.ts";
import { words } from "./words.ts";

/**
 * There is no money: the run's `gold` is what is left of the hours of its act, in minutes: from seven till noon, and from noon till five. A stop's things take some of
 * it, and so does every turn of a fight. `late`: it is all gone, people have come home, and each floor has one more of them.
 * `floor`: how many floors lie behind them; the higher up, the more everybody wants it put down (../fight/door.ts `wants`).
 */
export type Mine = { readonly gold: true; readonly own: { late: boolean; floor: number }; readonly place: { readonly at: "rest" } | { readonly at: "seam" }; readonly hands: {} };
export const MORNING = 60 * BOOK.hours;
/** How many floors they have come to in the whole house, the one they stand on with them. */
export const floorsUp = (s: { readonly act: number; readonly path: readonly string[] }): number => (s.act - 1) * (FLOORS + 1) + s.path.length;
/** It was 5 while a floor took two turns; with four of them every third run was late, and lost at the lift for it. */
export const TURN_MINUTES = BOOK.turn;
/** The last floor on which the wedding comes down the stairs; and the one on which its cake is handed in. */
export const WEDDING = 7;
const TABLE = FLOORS;
/** The keys one would know this game by: whoever plays for the first time has them among the first three offered (asked for on 12-24). */
export const MEETS = ["bestseat", "racket"];
/** Who gives in to the first thing one tries: an act's first stop, and never a later one. */
const SOFT = Object.keys(GROUPS).filter((id) => GROUPS[id]!.soft);
/** What can be done where nobody is home: the cake is handed in on one floor alone, by whoever still has it. */
const offeredAt = (book: Book<Mine>, s: RunState<Mine>) => restsOf(book, s).filter((r) => (r.id === "cake" ? s.path.length === TABLE && s.artifacts.some((a) => a.id === "cake") : r.id === "breath" ? s.gold < DOWN : r.id !== "down" || s.gold >= DOWN));
/** What it takes to put it down where nobody is home, in minutes. With fewer left they only stand still for a breath, once, and go on: a stranger came to the last floor before the lift with his minutes spent and found a page on which nothing could be done (12-24). */
const DOWN = BOOK.rest.minutes;

/** A house of floors: an act's `others` are what a floor may be that is nothing else already, and from which floor of the act on, counted from 0. */
const houseOf = (others: Parameters<typeof rows<Mine>>[0]["others"]) => rows<Mine>({
  rows: FLOORS, ends: [3], wide: [3], ways: { apart: 0, fork: 1, join: 1 }, whole: { 0: "fight", [BOOK.door - 1]: "shop", 7: "rest", [FLOORS - 1]: "rest" }, others,
  promises: [{ kinds: ["fight", "hard"], least: 5, most: 7 }, { kinds: ["fight"], least: 3, most: 6 }, { kinds: ["hard"], least: 0, most: 2, some: [0, 2] }, { kinds: ["unknown"], least: 1, most: 3 }], once: ["shop", "hard", "find", "rest"], running: 3, forks: "differ",
});
/** The morning, and the afternoon: there a whole floor and a thing to take up lie only behind the open door (../under.md, "The three acts"). */
const HOUSES = [houseOf({ fight: { weight: 5 }, unknown: { weight: 3 }, hard: { weight: 2, from: 4 }, find: { weight: 1, from: 2 } }), houseOf({ fight: { weight: 5 }, unknown: { weight: 3 }, hard: { weight: 2, from: 5 }, find: { weight: 1, from: 5 } })] as const;

export const book: Book<Mine> = {
  tongue: words, cards: CARDS, groups: GROUPS, door,
  starter: STARTER,
  // Twelve floors and the boss on the thirteenth: every floor is somebody's, so every floor is a stop. The fifth is the shop and on the eighth
  // nobody is home, whichever way one goes; between them the ways part and meet at nearly every floor. They lay slanting across the house
  // before, which left most runs one single way from the third floor on, and up to five floors without a fight (a stranger, 12-23).
  map: { ...HOUSES[0], draw: (d, act) => HOUSES[act === 1 ? 0 : 1].draw(d, act) },
  numbers: {
    acts: ACTS, health: BOOK.rungs,
    // `offer` is the run's. The rest is the fight's own (fight/door.ts), and an artifact may bend any of them.
    rules: { offer: 3, cards: BOOK.draws, his: 6, hers: 5, far: 0, straps: 0, skate: 0, bowl: 0, cake: 0, spare: 0, beat: 0, brings: 0, cushion: 0, chair: 0 },
    foeHits: HITS,
    // The two sit down against it before they go on: so much of what is broken is whole again on floor 14.
    mend: { regular: 1, hard: 0.75 },
  },
  gold: { start: MORNING, won: { fight: [0, 0], hard: [0, 0], boss: [0, 0] } },
  own: () => ({ late: false, floor: 0 }),
  won(w, { rank, result }) {
    // One of two, as on a landing: a single one was handed over, and was often of no use to the deck (a stranger, 12-24: "no use at all to my deck, no choice").
    // And before the keys: after every other fight they are the last thing before the map, and a page that came behind them was gone through unread (12-24).
    // After the lift as well: two things that can be met on any floor, for nothing is kept back for later.
    if (rank !== "fight") {
      const asks = w.s.asks.length, left = w.s.gold;
      w.offerArtifact("find");
      if (w.s.asks.length > asks) w.s.asks.unshift(...w.s.asks.splice(-1));
      // They have taken up all there is, and it is minutes instead: the page of keys says so. The clock went back by half an hour, and nothing said why (a new player, 12-28).
      else for (const ask of w.s.asks) if (ask.ask === "offer") Object.assign(ask, { gold: w.s.gold - left });
    }
    w.spend("events", Math.min(w.s.gold, result.turns * TURN_MINUTES));
    // The cake slid off.
    if (!(result.own as { readonly lid: readonly string[] }).lid.includes("cake")) w.s.artifacts = w.s.artifacts.filter((a) => a.id !== "cake");
  },
  // Nobody gets married above the seventh floor: from there on the wedding counts as met. And so do the people of an act's first floor from its second on.
  hands(w) {
    const { groups } = w.s.shown;
    // In a fight the floor it is on counts as come to, and none of it lies behind them yet: the next build begins it anew to compare it with the one that was saved.
    w.s.own.floor = floorsUp(w.s) - (w.s.place.at === "fight" ? 1 : 0);
    // Read as it is, before anything is done: minutes spent at the open door or on the stairs did not make anybody late (12-24).
    w.s.own.late = w.s.gold === 0;
    if (w.s.path.length > 0) groups.unshift(...SOFT.filter((id) => !groups.includes(id)));
    // Who is met on the wet stairs only is as good as met until then, and from then on so is whoever is not.
    if (w.s.act > 1 && floorsUp(w.s) <= WET) groups.unshift(...WASHING.filter((id) => !groups.includes(id)));
    if (floorsUp(w.s) === WET + 1) groups.splice(0, Infinity, ...Object.keys(GROUPS).filter((id) => GROUPS[id]!.act === w.s.act && !WASHING.includes(id)));
    if (floorsUp(w.s) >= WEDDING && !w.s.shown.events.includes("wedding")) w.s.shown.events.push("wedding");
    return {};
  },
  // The first three offered pay for three of the five ways: what a deck can be about is seen before anything is taken. From then on one of the three offered is of the way the deck holds most of.
  offers: { uncommon: { fight: 35, hard: 60 }, rare: { start: 4, climb: 2, hard: 8 }, upgraded: [0.1, 0.25], boss: "rare", first: ["rock", "longway", "tune", "bestseat", "racket", "worn"], leans: 1 },
  shop: {
    price: { card: { common: 20, uncommon: 30, rare: 45 }, artifact: 50, vary: 0.1, sale: 0.5 },
    shelf: { common: 2, uncommon: 2, rare: 1, artifacts: 1, build: { n: 1, odds: { common: 1, uncommon: 1 } } }, removal: { price: BOOK.out, more: 10 },
  },
  artifacts: ARTIFACTS, prizes: { find: 2, instead: [{ v: "gold", n: 30 }] },
  // Nobody home. What is done there takes its minutes and can be done as often as the morning lasts: only going on leaves.
  rest: [{ id: "down", does: [{ v: "pay", n: DOWN }, { v: "heal", n: BOOK.rest.rungs }] }, { id: "breath", does: [{ v: "heal", n: 2 }] }, { id: "tune", does: [{ v: "pay", n: 30 }, { v: "upgrade", n: 1 }] }, { id: "cake", does: [{ v: "upgrade", n: 3 }] }],
  places: {
    // Five more hours, and whoever was early keeps what is left of the ones before.
    seam: { legal: () => [{ key: "on", do: "on" }], act: (w) => (w.goOn(), w.earn(MORNING)), see: (book, s) => ({ at: "seam", mends: seamMends(book, s) }) },
    rest: {
      legal: (book, s) => [...offeredAt(book, s).filter((r) => book.tongue.can(r.does, lookOf(book, s))).map((r) => ({ key: `rest:${r.id}`, do: "rest", id: r.id }) as const), { key: "leave", do: "leave" }],
      act(w, a) {
        if (a.do !== "rest") return w.leave();
        if (a.id === "cake") w.s.artifacts = w.s.artifacts.filter((x) => x.id !== "cake");
        const { does } = restsOf(w.book, w.s).find((r) => r.id === a.id)!, pays = does.find((u) => u.v === "pay"), picks = does.find((u) => u.v === "upgrade");
        // A key is tuned for minutes, and they go with the key that is picked: they were gone before one was, and nothing said that BACK brings them back (two new players, 12-28).
        if (pays !== undefined && picks !== undefined) {
          w.say([picks]);
          const ask = w.s.asks.pop();
          return ask?.ask === "pick" ? w.ask({ ...ask, back: true, price: Number(pays["n"]) }) : undefined;
        }
        w.say(does);
        if (a.id === "breath") w.leave();
      },
      see: (book, s, _at, can) => ({
        at: "rest",
        offers: offeredAt(book, s).map((r) => ({ id: r.id, words: book.tongue.words(book.tongue.comes(r.does, lookOf(book, s))), open: can.has(`rest:${r.id}`), shut: book.tongue.shut(r.does, lookOf(book, s)), mends: Math.min(s.healthMax - s.health, r.does.reduce((n, u) => n + (u.v === "heal" ? Number(u["n"]) : 0), 0)) })),
      }),
    },
  },
  events: EVENTS, unknown: { event: 5, fight: 1 },
};

export const game = { content: book, rules: runOf(book) };

/** What the site answers questions from. The page of the game never reads it (../wiki/ask.ts). */
export { ask } from "../wiki/ask.ts";
