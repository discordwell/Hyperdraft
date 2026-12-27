// The cards. A card is a list of verbs with their numbers, and its words are made from them. The first ones are lines from the
// list on his fridge. Of the others, whatever makes somebody else work is an executive's, and whatever stays on the table and
// takes its share of everything from then on is an owner's (the owner, 2026-12-27: "Rarity is white collar / executive / owner").

import { type Card, type UseOf, verb } from "../../../packages/run/src/index.ts";
import { HERO } from "../content/who.ts";

/** What stands on the table until the fight is over, by what it does; the number beside it is how much, all of them together. */
export type Stands = {
  /** Cans that whoever signs brings along. */
  firstday: number;
  /** Cans more for everybody, each morning. */
  noclocks: number;
  /** Steps for whoever is highest, each morning. */
  month: number;
  /** Whether whoever signs outdoes the last in the row. */
  openplan: number;
  /** Emails that come of each time one of his works. */
  copier: number;
  /** Hours more for each three emails, and for each two. */
  threes: number; twos: number;
  /** Mornings on which there are half as many emails again, and twice as many. */
  halves: number; doubles: number;
};
export const NOTHING: Stands = { firstday: 0, noclocks: 0, month: 0, openplan: 0, copier: 0, threes: 0, twos: 0, halves: 0, doubles: 0 };

/** What a verb of the fight may do (rules.ts). `it`: whom the card was let go on. */
export type Work = {
  hand(n: number): void;
  /** Whoever it is let go on: so many hours, and so many more for each email. */
  handEmails(n: number, each: number): void;
  allHand(n: number): void;
  shrug(n: number): void;
  shrugEmails(n: number, every: number): void;
  draw(n: number): void;
  energy(n: number): void;
  works(times: number): void;
  step(n: number): void;
  same(): void;
  intern(n: number): void;
  sign(): void;
  /** Cans: for all who are awake, for whoever signed today, for all rivals. */
  cans(n: number, who: "all" | "new" | "rivals"): void;
  sip(times: number): void;
  wake(): void;
  everybody(): void;
  highest(times: number): void;
  titles(): void;
  rival(): void;
  rivalsWork(times: number): void;
  drawRivals(more: number): void;
  call(n: number): void;
  stand(what: keyof Stands, n: number): void;
};
type N = { readonly n: number };
const one = (n: number, what: string, many = `${what}s`): string => (n === 1 ? (/^[aeiou]/.test(what) ? `an ${what}` : `a ${what}`) : `${n} ${many}`);
const times = (n: number): string => (n === 1 ? "" : n === 2 ? ", twice" : `, ${n} times`);
type Named = { readonly at: "foe" } | { readonly at: "mine" };
/** `at`: on whom it is let go. The kit knows only somebody of theirs and a place, so one of his own is a place. */
const on = (w: Named["at"]) => ({ aims: w === "foe" ? ("foe" as const) : ("place" as const) });

export const FIGHT_VERBS = {
  hand: verb<N, Work>({ ...on("foe"), run: (c, p) => c.hand(p.n), words: (p) => `Hand somebody ${p.n} hours`, worth: (p) => p.n }),
  perEmail: verb<N & { readonly each: number }, Work>({ ...on("foe"), run: (c, p) => c.handEmails(p.n, p.each), words: (p) => `Hand somebody ${p.n} hours, and ${p.each} more for each email`, worth: (p) => p.n + p.each * 4, reads: ["emails"] }),
  allhands: verb<N, Work>({ run: (c, p) => c.allHand(p.n), words: (p) => `Everybody in your row hands over ${p.n} hours`, worth: (p) => p.n * 5, reads: ["people"] }),
  shrug: verb<N, Work>({ run: (c, p) => c.shrug(p.n), words: (p) => `Shrug off ${p.n}`, worth: (p) => p.n * 0.9 }),
  shrugEmails: verb<N & { readonly every: number }, Work>({ run: (c, p) => c.shrugEmails(p.n, p.every), words: (p) => `Shrug off ${p.n}, and 1 more for ${p.every === 1 ? "each email" : `every ${p.every} emails`}`, worth: (p) => p.n + 8 / p.every, reads: ["emails"] }),
  draw: verb<N, Work>({ run: (c, p) => c.draw(p.n), words: (p) => `Draw ${one(p.n, "card")}`, worth: (p) => p.n * 3 }),
  energy: verb<N, Work>({ run: (c, p) => c.energy(p.n), words: (p) => `Get ${p.n} energy`, worth: (p) => p.n * 3 }),
  works: verb<{ readonly times: number }, Work>({ ...on("mine"), run: (c, p) => c.works(p.times), words: (p) => `${HERO} or one of yours works now${times(p.times)}`, worth: (p) => p.times * 7 }),
  step: verb<N, Work>({ ...on("mine"), run: (c, p) => c.step(p.n), words: (p) => (p.n < 0 ? "One of yours goes down a step" : `${HERO} or one of yours goes up ${one(p.n, "step")}`), worth: (p) => p.n * 8, makes: ["steps"] }),
  same: verb<{}, Work>({ ...on("mine"), run: (c) => c.same(), words: () => "One of yours goes up to the highest step in your row", worth: () => 14, reads: ["steps"] }),
  intern: verb<N, Work>({ run: (c, p) => c.intern(p.n), words: (p) => (p.n === 1 ? "An Intern sits down with you and works at once" : `${p.n} Interns sit down with you and work at once`), worth: (p) => p.n * 9, makes: ["people"] }),
  offer: verb<{ readonly each: number }, Work>({ ...on("foe"), run: (c) => c.sign(), words: (p) => `Somebody signs now who has no more than ${p.each} free hours for each in your row`, worth: (p) => 8 + p.each * 2, reads: ["people"], makes: ["people"] }),
  cans: verb<N, Work>({ run: (c, p) => c.cans(p.n, "all"), words: (p) => `Everybody gets ${one(p.n, "can")}`, worth: (p) => p.n * 6, makes: ["cans"] }),
  newcans: verb<N, Work>({ run: (c, p) => c.cans(p.n, "new"), words: (p) => `Whoever signed today gets ${one(p.n, "can")}`, worth: (p) => p.n * 3, makes: ["cans"], reads: ["people"] }),
  rivalcans: verb<N, Work>({ run: (c, p) => c.cans(p.n, "rivals"), words: (p) => `Everybody who outdoes somebody, or is outdone, gets ${one(p.n, "can")}`, worth: (p) => p.n * 4, makes: ["cans"], reads: ["rivals"] }),
  sip: verb<{ readonly times: number }, Work>({ ...on("mine"), run: (c, p) => c.sip(p.times), words: (p) => `One of yours drinks a can and works now${times(p.times)}`, worth: (p) => p.times * 6, reads: ["cans"] }),
  wake: verb<{}, Work>({ run: (c) => c.wake(), words: () => "Whoever sleeps wakes up. Nobody sleeps tomorrow", worth: () => 8, reads: ["cans"] }),
  everybody: verb<{}, Work>({ run: (c) => c.everybody(), words: () => "Everybody works now", worth: () => 16, reads: ["people", "steps"] }),
  highest: verb<{ readonly times: number }, Work>({ run: (c, p) => c.highest(p.times), words: (p) => `Whoever is highest goes up one more step and works now${times(p.times)}`, worth: (p) => 8 + 6 * p.times, makes: ["steps"] }),
  titles: verb<{}, Work>({ run: (c) => c.titles(), words: () => "Everybody on the first step goes up a step", worth: () => 16, makes: ["steps"], reads: ["people"] }),
  rival: verb<{}, Work>({ ...on("mine"), run: (c) => c.rival(), words: () => "Drop it on one of yours, then on another. The first now outdoes the second", worth: () => 11, makes: ["rivals"] }),
  rivalsWork: verb<{ readonly times: number }, Work>({ run: (c, p) => c.rivalsWork(p.times), words: (p) => `Everybody who outdoes somebody, or is outdone, works now${times(p.times)}`, worth: (p) => 10 * p.times, reads: ["rivals"] }),
  drawRivals: verb<{ readonly more: number }, Work>({ run: (c, p) => c.drawRivals(p.more), words: (p) => `Draw a card for each one who outdoes somebody, and at least ${p.more === 0 ? "one" : p.more + 1}`, worth: (p) => 5 + 3 * p.more, reads: ["rivals"] }),
  call: verb<N, Work>({ ...on("mine"), run: (c, p) => c.call(p.n), words: (p) => `Make ${one(p.n, "call")}. Then one of yours takes all calls: he works now, and once more for each one`, worth: (p) => 8 + 6 * p.n, reads: ["calls"] }),
  firstday: verb<N, Work>({ run: (c, p) => c.stand("firstday", p.n), words: (p) => `Whoever signs brings ${one(p.n, "can")}`, worth: (p) => 10 + 5 * p.n, makes: ["cans"], reads: ["people"] }),
  noclocks: verb<N, Work>({ run: (c, p) => c.stand("noclocks", p.n), words: (p) => `Every morning everybody gets ${p.n === 1 ? "one can" : `${p.n} cans`} more`, worth: (p) => 16 * p.n, makes: ["cans"] }),
  month: verb<N, Work>({ run: (c, p) => c.stand("month", p.n), words: () => "Every morning whoever is highest goes up one more step", worth: () => 20, makes: ["steps"] }),
  openplan: verb<N, Work>({ run: (c, p) => c.stand("openplan", p.n), words: () => "Whoever signs outdoes the last one in your row", worth: () => 16, makes: ["rivals"], reads: ["people"] }),
  copier: verb<N, Work>({ run: (c, p) => c.stand("copier", p.n), words: (p) => `Whenever one of yours works, he also writes ${one(p.n, "email")}`, worth: (p) => 12 * p.n, makes: ["emails"], reads: ["people"] }),
  each: verb<{ readonly every: 2 | 3 }, Work>({ run: (c, p) => c.stand(p.every === 3 ? "threes" : "twos", 1), words: (p) => `Whatever yours hand over is 1 hour more for each ${p.every} emails`, worth: (p) => 36 / p.every, reads: ["emails"] }),
  archive: verb<{ readonly all: boolean }, Work>({ run: (c, p) => c.stand(p.all ? "doubles" : "halves", 1), words: (p) => (p.all ? "Every morning you have twice as many emails" : "Every morning you have half as many emails again"), worth: (p) => (p.all ? 16 : 10), makes: ["emails"], reads: ["emails"] }),
};
export type FightVerb = keyof typeof FIGHT_VERBS;
const STANDING: ReadonlySet<string> = new Set<FightVerb>(["firstday", "noclocks", "month", "openplan", "copier", "each", "archive"]);

type Does = UseOf<typeof FIGHT_VERBS>[];
/** What a deck can be built around, by the cards that want each other. */
export type Build = "starter" | "people" | "night" | "steps" | "rivals" | "emails";
const card = (rarity: Card["rarity"], build: Build, cost: number, does: Does, up: { readonly cost?: number; readonly does?: Does }): Card => ({ rarity, build, cost, does, up: [up] });
/** A line from the list on the fridge: they differ in what is written on them, and in nothing else (main, 2026-12-27). */
const line = card("starter", "starter", 1, [{ v: "hand", n: 6 }], { does: [{ v: "hand", n: 10 }] });

export const CARDS: Readonly<Record<string, Card>> = {
  lawn: line, gutters: line, garage: line, drawer: line,
  duck: card("starter", "starter", 1, [{ v: "shrug", n: 6 }], { does: [{ v: "shrug", n: 10 }] }),
  you: card("starter", "starter", 1, [{ v: "works", times: 1 }], { does: [{ v: "works", times: 2 }] }),
  promotion: card("starter", "starter", 1, [{ v: "step", n: 1 }], { does: [{ v: "step", n: 2 }] }),

  agency: card("common", "people", 1, [{ v: "intern", n: 1 }], { does: [{ v: "intern", n: 2 }] }),
  allhands: card("common", "people", 1, [{ v: "allhands", n: 2 }], { does: [{ v: "allhands", n: 4 }] }),
  welcome: card("common", "people", 0, [{ v: "newcans", n: 2 }, { v: "draw", n: 1 }], { does: [{ v: "newcans", n: 4 }, { v: "draw", n: 1 }] }),
  offer: card("uncommon", "people", 1, [{ v: "offer", each: 4 }], { does: [{ v: "offer", each: 7 }] }),
  firstday: card("rare", "people", 1, [{ v: "firstday", n: 1 }], { does: [{ v: "firstday", n: 2 }] }),

  nightshift: card("common", "night", 1, [{ v: "cans", n: 2 }], { does: [{ v: "cans", n: 3 }] }),
  quick: card("common", "night", 0, [{ v: "sip", times: 1 }, { v: "draw", n: 1 }], { does: [{ v: "sip", times: 2 }, { v: "draw", n: 1 }] }),
  alarm: card("common", "night", 0, [{ v: "wake" }], { does: [{ v: "wake" }, { v: "draw", n: 1 }] }),
  everyone: card("uncommon", "night", 1, [{ v: "everybody" }], { cost: 0 }),
  noclocks: card("rare", "night", 1, [{ v: "noclocks", n: 1 }], { cost: 0 }),

  fasttrack: card("common", "steps", 1, [{ v: "highest", times: 1 }], { does: [{ v: "highest", times: 2 }] }),
  demotion: card("common", "steps", 0, [{ v: "step", n: -1 }, { v: "energy", n: 2 }], { does: [{ v: "step", n: -1 }, { v: "energy", n: 3 }] }),
  titles: card("uncommon", "steps", 2, [{ v: "titles" }], { cost: 1 }),
  sametitle: card("uncommon", "steps", 2, [{ v: "same" }], { cost: 1 }),
  month: card("rare", "steps", 2, [{ v: "month", n: 1 }], { cost: 1 }),

  team: card("common", "rivals", 1, [{ v: "rival" }], { cost: 0 }),
  gossip: card("common", "rivals", 0, [{ v: "drawRivals", more: 0 }], { does: [{ v: "drawRivals", more: 1 }] }),
  carpool: card("common", "rivals", 0, [{ v: "rivalcans", n: 1 }], { does: [{ v: "rivalcans", n: 2 }] }),
  meeting: card("uncommon", "rivals", 1, [{ v: "rivalsWork", times: 1 }], { does: [{ v: "rivalsWork", times: 2 }] }),
  openplan: card("rare", "rivals", 1, [{ v: "openplan", n: 1 }], { cost: 0 }),

  readout: card("common", "emails", 1, [{ v: "perEmail", n: 4, each: 2 }], { does: [{ v: "perEmail", n: 4, each: 4 }] }),
  ooo: card("common", "emails", 1, [{ v: "shrugEmails", n: 3, every: 2 }], { does: [{ v: "shrugEmails", n: 3, every: 1 }] }),
  conference: card("uncommon", "emails", 1, [{ v: "call", n: 1 }], { does: [{ v: "call", n: 3 }] }),
  copier: card("rare", "emails", 1, [{ v: "copier", n: 1 }], { does: [{ v: "copier", n: 2 }] }),
  everybody: card("rare", "emails", 1, [{ v: "each", every: 3 }], { does: [{ v: "each", every: 2 }] }),
  archive: card("rare", "emails", 1, [{ v: "archive", all: false }], { does: [{ v: "archive", all: true }] }),
};

/** What he has on the first morning: main, 2026-12-27, four lines from the list on his fridge, THIS WEEKEND. */
export const STARTER: readonly string[] = ["lawn", "gutters", "garage", "drawer", "duck", "duck", "duck", "you", "you", "promotion"];

/** It stays on the table until the fight is over. */
export const stays = (id: string): boolean => CARDS[id]?.does.some((u) => STANDING.has(u.v)) ?? false;
/** Whom it is let go on: one of theirs, one of his, two of his, or the open table. */
export const dropOn = (id: string): "foe" | "mine" | "two" | "none" => {
  const [use] = CARDS[id]?.does ?? [], v = FIGHT_VERBS[use?.v as FightVerb];
  return use?.v === "rival" ? "two" : v?.aims === "foe" ? "foe" : v?.aims === "place" ? "mine" : "none";
};
