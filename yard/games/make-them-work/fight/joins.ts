// The trial of 29 December 2026: his people are cards of his deck. The owner, 2026-12-29: "place your dudes and have them fight their dudes. They
// do an initial draw and then your dudes come up as cards kind of", and "you have your main guy and then you get a few people and then more people
// come in in your deck". It is played as the variant `people` (?variant=people), and nothing of it is in a run that was not begun so.
//
// Doug is always there. After a fight one of those who signed goes onto his list, as a card. As a fight begins a few of them come up for certain and
// are set down for nothing; the others come as he draws, and cost energy. Whoever sits stays until the fight is over. What limits them is seen: the
// row has so many seats, and whoever is higher up takes more than one.

import type { Card, Rules } from "../../../packages/run/src/index.ts";
import type { Mine } from "../content/index.ts";
import type { PageRules } from "../../../packages/run/src/index.ts";
import { CARDS } from "./cards.ts";
import { HIGHER_THERE, HIGHER_TODAY, type Higher, PEOPLE, type Rung, canCome } from "./people.ts";

/** The name by which the shell keeps such runs. It is the game itself since 30 December 2026 (main, on the owner's "I think one in a bigger crew would actually be nice"), and the three chairs (along.ts) are only for a run that was begun with them. */
export const VARIANT = "people";
/** By this name the wiki is told that a run is played so, as it is told whom he has met: its pages of the trial open then (wiki/pages.ts). */
export const ON_CHAIRS = "three-chairs";

/** All that the counts turn. */
export const TUNE = {
  /** How many of his people come up as a fight begins, and are set down for nothing that day: at the least so many. */
  certain: 1,
  /** And one of so many of them, rounded up, so that his crew grows with the run and the sixth is worth having too; 0: never more. It was one in three as long as they were drawn by lot. */
  oneOf: 4,
  /**
   * How many more come up as a fight begins than may be set down for nothing: whoever starts is chosen among them, and not drawn. While they were drawn each weak one made it less likely that the best was
   * there, and a player on Hard turned everybody down eleven times running for it (30 December 2026). Among two more whoever knows the game won 70 of 100 on Hard, among one 48, and that is what Hard is to be.
   */
  more: 2,
  /**
   * Whether the others go back into the pile as soon as he has set down whoever starts, and may come another morning. While they stayed in his hand for what they cost, one more to choose among was one more
   * who sat there on the first day: "I set down both. No reason to hold one back" (a player on Hard, 30 December 2026).
   */
  back: true,
  /**
   * Nobody starts two fights in a row: whoever did last time is not among those he chooses from, and comes up later like the others. Then there is no lot in it, nobody he takes is ever in the way, and the same two
   * do not open every fight. By lot every one more made the opening worse, from five people to eight by an eighth: "after that more people hurt" (a player on Hard, 30 December 2026).
   */
  rests: true,
  /** So many of the others come up for him to choose from, at the most. */
  most: 6,
  /**
   * How many come up every morning after that, besides the cards of the day; 0: they lie among his cards and are drawn like them. So it was until 30 December 2026, and then
   * no other card was worth taking, for each kept his people in the pile: with good cards he won 80 of 100, with none 70, and now 62 and 27.
   */
  apart: 1,
  /**
   * The seats of his row, Doug's among them, act by act, and how many somebody takes. His people and theirs compete for them (the owner, 2026-12-30: "It's possible that maybe we
   * can only take some of their people to our side, even for the fight. Because by the time we fight the boss, we have his whole team").
   */
  seats: [6, 7, 8, 9] as readonly number[], takes: { white: 1, executive: 2, owner: 2 } as Record<Rung, number>,
  /** What it costs to set somebody down whom he has drawn. */
  costs: { white: 1, executive: 2, owner: 2 } as Record<Rung, number>,
  /** The cans whoever is set down has with them: so many, or as many as the fight has days. */
  cans: 1 as number | "days",
  /** How often whoever is set down works as they sit down, and whether those do who cost nothing that day. Two of three players had planned their first turn on it, for the card says so (30 December 2026). */
  works: 1, atOnce: true,
  /** The cards he draws for setting somebody down who came later. */
  draws: 0,
};

const PRE = "who:";
export const cardOfWho = (who: string): string => `${PRE}${who}`;
/** Whom a card is, or null for one that is a thing. */
export const whoOf = (id: string): string | null => (id.startsWith(PRE) ? id.slice(PRE.length) : null);

/** They are never offered nor sold as cards are, and so they have the one rarity that is not; what they are called on the page is their rung. */
export const PERSONS: Readonly<Record<string, Card>> = Object.fromEntries(Object.keys(PEOPLE).filter(canCome).map((who) => [cardOfWho(who), {
  rarity: "starter", build: "people", get cost() { return TUNE.costs[PEOPLE[who]!.rung]; }, does: [{ v: "joins", who, step: 1 }], up: [{ does: [{ v: "joins", who, step: 2 }] }],
} satisfies Card]));
export const ALL: Readonly<Record<string, Card>> = { ...CARDS, ...PERSONS };

/** Whoever is his between two fights: on his list where his people are cards, and else on his chairs. */
export const hisPeople = (s: { readonly deck: readonly { readonly id: string }[]; readonly own?: unknown }): readonly string[] => ((own) => (own?.people === "cards" ? s.deck.flatMap((c) => whoOf(c.id) ?? []) : (own?.along ?? [])))(s.own as Partial<Mine["own"]> | undefined);

/** What the fight's rules hold more in such a run. */
export const joinRules = (rules: Rules, act: number): Rules => ({ ...rules, people: 1, seats: TUNE.seats[act - 1]!, certain: TUNE.certain });
type Ruled = { readonly rules: Rules };
/** What whoever is higher up does in this fight, on either side of it. */
export const higherIn = (f: Ruled): Higher => (f.rules["people"] === undefined ? HIGHER_TODAY : HIGHER_THERE);
/** How many seats somebody takes; in a run without people as cards everybody one. */
export const seatsOf = (f: Ruled, who: string): number => (f.rules["people"] === undefined ? 1 : seatsTaken(who));

/** How many seats somebody takes where his people are cards. */
export const seatsTaken = (who: string): number => PEOPLE[who]!.seats ?? TUNE.takes[PEOPLE[who]!.rung];
/** How many of so many people start a fight, for nothing. */
export const starters = (n: number): number => Math.min(n, Math.max(TUNE.certain, TUNE.oneOf === 0 ? 0 : Math.ceil(n / TUNE.oneOf)));
/** What becomes of the others once so many have sat down. */
export const CHOICE = (k: number): string => `${k === 1 ? "Set down whoever starts today, for nothing." : `Set down ${k} who start today, for nothing.`} The others go back then, and may come another morning.`;
/** What is to say of them beside their job. `now`: they are one of those who came up as the fight began. */
export const alsoSays = (who: string, now = false): string => ((n) => `${n > 1 ? ` Takes ${n} seats.` : ""}${TUNE.works > 0 && (!now || TUNE.atOnce) ? " Works as you set them down." : ""}${now ? " Costs nothing today." : TUNE.draws === 0 ? "" : TUNE.draws === 1 ? " Draw a card." : ` Draw ${TUNE.draws} cards.`}`)(seatsTaken(who));

/** The page after a fight: one of those who signed goes onto his list, or nobody. */
export type JoinsAsk = { readonly ask: "joins"; readonly from: readonly string[] };
export type JoinsAct = { readonly do: "join"; readonly who: string };
export const JOINS_PAGE: PageRules<JoinsAsk, Mine> = {
  legal: (_book, _s, { from }) => [...from.map((who) => ({ key: `join:${who}`, do: "join" as const, who })), { key: "done", do: "done" as const }],
  act(w, a) {
    if (a.do === "join") w.addCard(cardOfWho(a.who), 0, false);
    w.s.asks.shift();
  },
};
