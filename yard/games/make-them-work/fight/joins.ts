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
import { type Building, HIGHER_THERE, HIGHER_TODAY, type Higher, PEOPLE, isSeveral, type Rung, canCome } from "./people.ts";

/** The name by which the shell keeps such runs. It is the game itself since 30 December 2026 (main, on the owner's "I think one in a bigger crew would actually be nice"), and the three chairs (along.ts) are only for a run that was begun with them. */
export const VARIANT = "people";
/** By this name the wiki is told that a run is played so, as it is told whom he has met: its pages of the trial open then (wiki/pages.ts). */
export const ON_CHAIRS = "three-chairs";

/** All that the counts turn. */
export const TUNE = {
  /** How many of his people come up as a fight begins, and are set down for nothing that day: at the least so many. */
  certain: 2,
  /** One of so many of them starts a fight, rounded up, set down for nothing; 0: never more than are certain. */
  oneOf: 4,
  /**
   * So many come up for him to choose from, at the most: everybody who did not start the last fight, for nobody starts two in a row. As soon as those who start have sat down the others go back into the pile, and may
   * come another morning. By lot each one more made the opening worse: "after that more people hurt", and a player on Hard turned everybody down eleven times running. Among everybody the same two would open every
   * fight. Counted on Hard with five, six, seven and eight people at the most: 22, 37, 48 and 47 of 100 won (30 December 2026).
   */
  most: 6,
  /**
   * How many times as long every week of an act is as its table says. Whoever knows the game was through with a room of the last act in two or three days, and with one of the first in four or five: what somebody up there does
   * from the third day on nobody ever saw (30 December 2026).
   */
  size: [1, 1, 1.05, 1.1] as readonly number[],
  /**
   * What Hard adds, act by act; Regular has nothing of it. In the first act it takes something away: with 60 patience and the first ten cards that act cost six players who read 32 to 63, as much as the dearest act after it (31 December
   * 2026), and nothing they had built was asked for in it. A little of everything, and nothing by patience: `boss`, so many steps higher whoever sits at the top is from the first day on (whoever makes the whole room more
   * hands over as much more himself); `first`, so many more of them are down on the first morning; `size`, how many times as long their weeks are; `rest`, whoever was set down in a fight at all has the day off in the next one,
   * and not only those who started it. The first two acts are easy for whoever knows them, and the danger is in the last two.
   * Counted on Hard, whoever knows the game, 60 runs each (±12): without any of it 75 of 100 won, with 50 patience in place of 60 still 67; the boss higher 67, whoever worked rests 65, both 63; the boss higher and one more
   * of them 70, with rest 63; those two and weeks of 1.26 and 1.44 times the table 50, and all four 45. As it stands, with the last bosses of that evening, 41 over 120 runs. A step more for everybody is no such thing: a boss who has others work makes several of each, and the first evening of The Help Line took
   * 241 from somebody with 60 patience (30 December 2026).
   * The weeks were 1.2 and 1.3 until the evening of that day, when emails and outdoing became ways to win and the mixed list got better by their cards too: it won 51 of 100 (120 runs). With 1.3 and 1.5 it was 35 where it had been 53 (40 runs), with these 42 where it had been 45 (60).
   */
  hard: { boss: [0, 0, 1, 1], first: [0, 0, 1, 1], size: [0.7, 1, 1.15, 1.3], rest: [0, 0, 1, 1] } as Readonly<Record<"boss" | "first" | "size" | "rest", readonly number[]>>,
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
  /**
   * The cans whoever is set down has with them. None: a night on the first day needs a card that was paid for it, and whoever signs has none either. A player on Hard filled the last boss of the run in eleven rounds of
   * the first day, 60 patience before and 60 after (30 December 2026; main: "it should cost several days or several cards").
   */
  cans: 0 as number | "days",
  /** Whether whoever is out of cans in a night is asleep, and nobody can have them work: one with ten cans who has others work had kept a whole row going for ten rounds. A usual night of the third day is as large as before. */
  awake: true,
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

/** What Hard adds in this act (content/index.ts `foeHits` says which strength it is); a run on three chairs goes on without. */
export const hardBy = (rules: Rules, act: number): { /** So many steps higher whoever sits at the top is, from the first day on. */ readonly boss: number; /** So many more of them are down on the first morning. */ readonly first: number; /** Whoever was set down in a fight at all has the day off in the next, and not only those who started it. */ readonly rest: boolean } => ((on) => ({ boss: on * TUNE.hard.boss[act - 1]!, first: on * TUNE.hard.first[act - 1]!, rest: on * TUNE.hard.rest[act - 1]! > 0 }))((rules["foeHits"] ?? 1) > 1 && rules["people"] !== undefined ? 1 : 0);
/** How many times as long the weeks of a building are as its table says. */
export const longAs = (b: Pick<Building, "act">, hard: boolean): number => TUNE.size[b.act - 1]! * (hard ? TUNE.hard.size[b.act - 1]! : 1);
/** What the fight's rules hold more in such a run. */
export const joinRules = (rules: Rules, act: number): Rules => ({ ...rules, people: 1, seats: TUNE.seats[act - 1]!, certain: TUNE.certain });
type Ruled = { readonly rules: Rules };
/** What whoever is higher up does in this fight, on either side of it. */
export const higherIn = (f: Ruled): Higher => (f.rules["people"] === undefined ? HIGHER_TODAY : HIGHER_THERE);
/** How many seats somebody takes; in a run without people as cards everybody one. */
export const seatsOf = (f: Ruled, who: string): number => (f.rules["people"] === undefined ? 1 : seatsTaken(who));

/** How many seats somebody takes where his people are cards. */
export const seatsTaken = (who: string): number => PEOPLE[who]!.seats ?? TUNE.takes[PEOPLE[who]!.rung];
/** So many, in a sentence. */
export const inWords = (n: number): string => ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][n] ?? String(n);
/** How many of so many people start a fight, for nothing. */
export const starters = (n: number): number => Math.min(n, Math.max(TUNE.certain, TUNE.oneOf === 0 ? 0 : Math.ceil(n / TUNE.oneOf)));
/** How many of so many people can have the day off in one fight: all but those who start it, and one of them also where that leaves one too few to start. Whoever is alone has none. */
export const spared = (n: number): number => (n < 2 ? 0 : Math.max(1, n - starters(n)));
/**
 * Which of his people have the day off in the next fight. `started`: who started the last one, or on Hard from the third act on who worked in it at all, in the order of rules.ts `mostFirst`; where not all of them can be spared,
 * those have it who did the most hours, and nobody twice in a row. Until 31 December 2026 nobody had it then: with exactly three people nobody ever rested, six of twelve players on Hard turned everybody else down for it, and the same one did 80 to 99 of
 * 100 hours in every fight.
 */
export const dayOff = (his: readonly string[], started: readonly string[]): readonly string[] => started.filter((uid) => his.includes(uid)).slice(0, spared(his.length));
/** What a run is asked for who has the day off: on Hard from the third act on it is whoever worked in the last fight at all. */
export type Now = { readonly difficulty: string; readonly act: number };
const allOf = (o: Now): boolean => o.difficulty === "hard" && TUNE.hard.rest[o.act - 1]! > 0;
/** Who of so many people has the day off, as a rule. */
export function offRule(n: number, o: Now): string {
  const who = allOf(o) ? "worked in" : "started", k = spared(n);
  return k === 0 ? "" : k === 1 ? `Of those who ${who} the last fight, whoever did the most hours has the day off.` : `Whoever ${who} the last fight has the day off${allOf(o) ? `, those with the most hours first, as long as ${inWords(starters(n))} are left to start` : ""}.`;
}
/** That one more starts from so many people on is said over the list when so few are missing: a phone's list has room for little else. */
const SOON = 3;
/** The same over his list, and from how many on it is one more: only the pick that got one there had said so (a player on Hard, 2026-12-30). */
export function startsOf(n: number, o: Now): string {
  const k = starters(n), up = Array.from({ length: 60 }, (_, i) => n + 1 + i).find((x) => starters(x) > k);
  const who = n === 1 ? "the one person you have starts" : n - spared(n) < k ? `${inWords(n - spared(n))} of your ${inWords(n)} people starts` : `${inWords(k)} of your ${inWords(n)} people start`;
  return `In each fight ${who}. ${offRule(n, o)}${up === undefined || up - n > SOON ? "" : ` From ${inWords(up)} people on ${inWords(starters(up))} start.`}`.trim();
}
/** What becomes of the others once so many have sat down. */
export const CHOICE = (k: number): string => `${k === 1 ? "Set down whoever starts today, for nothing." : `Set down ${k} who start today, for nothing.`} The others go back then, and may come another morning.`;
/** What is to say of them beside their job. `now`: they are one of those who came up as the fight began. */
export const alsoSays = (who: string, now = false, /** The cans they have at once (rules.ts `firstCans`). */ cans = 0): string => ((n) => `${isSeveral(who) ? ` ${PEOPLE[who]!.several} of them come, on one seat, with those who sit there already.` : ""}${n > 1 ? ` Takes ${n} seats.` : ""}${TUNE.works > 0 && (!now || TUNE.atOnce) ? ` Works as you set them down, and has ${cans === 0 ? "no can until tomorrow" : cans === 1 ? "one can" : `${inWords(cans)} cans`}.` : ""}${now ? " Costs nothing today." : TUNE.draws === 0 ? "" : TUNE.draws === 1 ? " Draw a card." : ` Draw ${TUNE.draws} cards.`}`)(seatsTaken(who));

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
