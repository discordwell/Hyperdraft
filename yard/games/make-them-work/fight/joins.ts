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
import { HIGHER_THERE, HIGHER_TODAY, type Higher, ME, PEOPLE, type Rung, isOwner } from "./people.ts";

export const VARIANT = "people";
/** By this name the wiki is told that a run is played so, as it is told whom he has met: its pages of the trial open then (wiki/pages.ts). */
export const IN_TRIAL = "people-as-cards";

/** All that the counts turn. */
export const TUNE = {
  /**
   * How many of his people come up as a fight begins, and are set down for nothing that day. The one dial of the trial: on Hard one, two and three
   * of them win 16, 47 and 70 of 100 (29 December 2026).
   */
  certain: 2,
  /** Or one of so many of his people, where that is more than those; 0: never more. */
  oneOf: 0,
  /** How many of his people come up every morning after the first, besides the cards of the day; 0: they lie among his cards and are drawn like them. */
  apart: 0,
  /** The seats of his row, Doug's among them, and how many somebody takes. */
  seats: 10, takes: { white: 1, executive: 2, owner: 3 } as Record<Rung, number>,
  /** What it costs to set somebody down whom he has drawn. */
  costs: { white: 1, executive: 2, owner: 2 } as Record<Rung, number>,
  /** The cans whoever is set down has with them: so many, or as many as the fight has days. */
  cans: 1 as number | "days",
  /** How often whoever he has drawn works as they sit down. */
  works: 1,
  /** The cards he draws for setting somebody down whom he has drawn: whoever comes late is worth less than half of whoever was there from the first day (counted), and so he costs no card. */
  draws: 1,
};

const PRE = "who:";
export const cardOfWho = (who: string): string => `${PRE}${who}`;
/** Whom a card is, or null for one that is a thing. */
export const whoOf = (id: string): string | null => (id.startsWith(PRE) ? id.slice(PRE.length) : null);
/** Who can be a card: whoever can come along today. */
const canJoin = (who: string): boolean => who !== ME && (!isOwner(who) || who === "rival");

/** They are never offered nor sold as cards are, and so they have the one rarity that is not; what they are called on the page is their rung. */
export const PERSONS: Readonly<Record<string, Card>> = Object.fromEntries(Object.keys(PEOPLE).filter(canJoin).map((who) => [cardOfWho(who), {
  rarity: "starter", build: "people", get cost() { return TUNE.costs[PEOPLE[who]!.rung]; }, does: [{ v: "joins", who, step: 1 }], up: [{ does: [{ v: "joins", who, step: 2 }] }],
} satisfies Card]));
export const ALL: Readonly<Record<string, Card>> = { ...CARDS, ...PERSONS };

/** Whoever is his between two fights: on his list where his people are cards, and else on his chairs. */
export const hisPeople = (s: { readonly deck: readonly { readonly id: string }[]; readonly own?: unknown }): readonly string[] => ((own) => (own?.people === "cards" ? s.deck.flatMap((c) => whoOf(c.id) ?? []) : (own?.along ?? [])))(s.own as Partial<Mine["own"]> | undefined);

/** What the fight's rules hold more in such a run. */
export const joinRules = (rules: Rules): Rules => ({ ...rules, people: 1, seats: TUNE.seats, certain: TUNE.certain });
type Ruled = { readonly rules: Rules };
/** What whoever is higher up does in this fight, on either side of it. */
export const higherIn = (f: Ruled): Higher => (f.rules["people"] === undefined ? HIGHER_TODAY : HIGHER_THERE);
/** How many seats somebody takes; in a run without people as cards everybody one. */
export const seatsOf = (f: Ruled, who: string): number => (f.rules["people"] === undefined ? 1 : TUNE.takes[PEOPLE[who]!.rung]);

/** How many seats somebody takes where his people are cards. */
export const seatsTaken = (who: string): number => TUNE.takes[PEOPLE[who]!.rung];
/** What is to say of them beside their job. `now`: they are one of those who came up as the fight began. */
export const alsoSays = (who: string, now = false): string => ((n) => `${n > 1 ? ` Takes ${n} seats.` : ""}${now ? "" : `${TUNE.works > 0 ? " Works as you set them down." : ""}`}${now ? " Came up by lot, and costs nothing today." : TUNE.draws === 0 ? "" : TUNE.draws === 1 ? " Draw a card." : ` Draw ${TUNE.draws} cards.`}`)(seatsTaken(who));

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
