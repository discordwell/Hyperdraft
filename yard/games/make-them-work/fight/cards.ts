// The cards. A card is a list of verbs with their numbers, and its words are made from them. The first ones are lines from the
// list on his fridge. Of the others, whatever makes somebody else work is an executive's, and whatever stays on the table and
// takes its share of everything from then on is an owner's (the owner, 2026-12-27: "Rarity is white collar / executive / owner").

import { type Card, type UseOf, verb } from "../../../packages/run/src/index.ts";
import { HERO } from "../content/who.ts";
import { HIGHER_THERE } from "./people.ts";
import { briefly } from "./says.ts";

/** What stands on the table until the fight is over, by what it does; the number beside it is how much, all of them together. */
export type Stands = {
  /** Cans that whoever signs brings along. */
  firstday: number;
  /** Cans more for everybody, each morning. */
  noclocks: number;
  /** Steps for whoever is highest, each morning. */
  month: number;
  /** Whether whoever sits down in his row outdoes whoever sits before them. */
  openplan: number;
  /** Emails that come of each time one of his works. */
  copier: number;
  /** Hours more for each three emails, for each two, and for each one. */
  threes: number; twos: number; ones?: number;
  /** Mornings on which there are half as many emails again, and twice as many. */
  halves: number; doubles: number;
  /** Jobs for whoever is highest, each time somebody signs. */
  party: number;
  /** Nobody sleeps any more after a night. */
  bar: number;
  /** Jobs for whoever goes up a step. */
  options: number;
  /** Steps for each who outdoes somebody, now and every morning. */
  trophy: number;
  /** Hours for everybody up there for each email, every evening. */
  receipts: number;
  /** Energy in the morning for each who signed the day before. */
  referral: number;
  /** Seats more in his row. */
  chairs?: number;
  /** Relocating costs nothing, and whoever of his is relocated outdoes whoever sits before them. Not in a fight that has no such card out: one saved before there was any goes on (test/fight.test.ts). */
  moves?: number;
  // The ten of 30 December 2026, each absent as `moves` is until its card is out.
  /** How often more whoever sits last does all they do. */
  corner?: number;
  /** Whoever signs starts on the step of the highest. */
  nepotism?: number;
  /** Exit Interview: jobs for whoever goes home, before they go, for each evening they have stayed; and he can have any of his go home. */
  farewell?: number;
  /** The same as it was until 31 December 2026: so many for anybody. Only a fight that was saved then has it. */
  exit?: number;
  /** From the second round of a night on all that his hand over is so many times more: 1 doubled, 2 three times. */
  redeye?: number;
  /** Whoever picks up leaves all of them ringing. */
  hold?: number;
  /** How often what is shrugged off goes back up. */
  returns?: number;
  /** Jobs for whoever sits after Doug, each time energy is paid for a card. */
  micro?: number;
  /** How many of the last cards of a day are there again the next. */
  tomorrow?: number;
  /** The patience that is left to him when somebody goes home in his place. */
  parachute?: number;
  /** How many after them in the row join in where somebody works because of another. */
  fomo?: number;
};
export const NOTHING: Stands = { firstday: 0, noclocks: 0, month: 0, openplan: 0, copier: 0, threes: 0, twos: 0, halves: 0, doubles: 0, party: 0, bar: 0, options: 0, trophy: 0, receipts: 0, referral: 0 };

/** The round of a night from which on The Red-Eye counts. */
export const LATE_NIGHT = 2;
/** What a verb of the fight may do (rules.ts). `it`: whom the card was let go on. */
export type Work = {
  hand(n: number): void;
  /** Whoever it is let go on: so many hours, and so many more for each email. */
  handEmails(n: number, each: number): void;
  allHand(n: number): void;
  shrug(n: number): void;
  /** Until the evening is over so many emails for each hour that is shrugged off. */
  answers(each: number): void;
  draw(n: number): void;
  energy(n: number): void;
  works(times: number): void;
  /** The same, and he writes an email for each hour he hands over by it, but not for what others have him do meanwhile. */
  urgent(times: number): void;
  step(n: number): void;
  same(): void;
  intern(n: number): void;
  sign(): void;
  /** Cans: for all who are awake, for whoever signed today, for all rivals. */
  cans(n: number, who: "all" | "new" | "rivals"): void;
  sip(times: number): void;
  /** One of his moves to the end of his row, and works. */
  last(times: number): void;
  /** Two of his take each other's places, and work. */
  swap(times: number): void;
  /** Somebody of his sits down on the place they were let go on (joins.ts). */
  joins(who: string, step: number): void;
  wake(): void;
  everybody(): void;
  highest(times: number): void;
  calls(n: number): void;
  titles(): void;
  rival(): void;
  /** Two of his outdo each other, and work so many times. */
  mutual(works: number): void;
  /** The highest goes up so many steps, and everybody who outdoes somebody. */
  standup(n: number): void;
  drawRivals(more: number): void;
  call(n: number): void;
  stand(what: keyof Stands, n: number): void;

  // What another kind has made is counted here, and pays in this one.
  /** So much energy, or so many cards, for every so many in his row. */
  perPeople(what: "energy" | "cards", every: number): void;
  /** Until the evening is over an email goes for every so many hours that get past his shrugs, and no patience. */
  screens(hours: number): void;
  /** Whoever signed today brings an Intern each. */
  friends(): void;
  /** One of his goes home, and so many others of his people come up for him, for nothing. */
  letGo(n: number): void;
  /** Hours for somebody, or shrugs, by what is counted: the cans of his row, the step of whoever is highest. */
  handBy(what: "cans" | "highest", each: number): void;
  shrugRivals(n: number, each: number): void;
  shrugBy(what: "sleepers" | "highest", each: number, least: number): void;
  /** Whoever sleeps works so many times, and sleeps on. */
  sleepwalk(times: number): void;
  /** One of his sleeps until tomorrow, and goes up so many steps. */
  dayOff(n: number): void;
  /** Emails for each step in his row. */
  emails(n: number, by: "steps" | "one"): void;
  worksBySteps(): void;
  /** Whoever has the most cans drinks them all, and goes up a step for every so many. */
  cake(every: number): void;
  /** One of his outdoes another, and goes up until he is so many steps above him. */
  podium(above: number): void;
  seating(): void;
  /** A card, and all emails go: an energy for every so many. While it drew a card for each energy too, 1,012 emails had been 253 of both, the whole list again and again, and five fights of an act were won on their first day (a player on Hard, 30 December 2026). */
  inboxZero(every: number): void;
  /** The one long thread of the run: so many hours for somebody and as many emails, and both get longer by so many. */
  thread(n: number, more: number): void;
  /** What he had on his fridge is gone from his hand for this fight, and a card is drawn for each. */
  unsubscribe(more: number): void;
  sleepIn(): void;
  /** Somebody up there goes down to the first step. */
  demote(): void;
  /** So many of his people come up besides, and cost nothing today (joins.ts). */
  brings(n: number): void;
};
type N = { readonly n: number };
const one = (n: number, what: string, many = `${what}s`): string => (n === 1 ? (/^(?:[aeiou]|hour)/.test(what) ? `an ${what}` : `a ${what}`) : `${n} ${many}`);
const times = (n: number): string => (n === 1 ? "" : n === 2 ? " twice" : ` ${n} times`);
type Named = { readonly at: "foe" } | { readonly at: "mine" };
/** `at`: on whom it is let go. The kit knows only somebody of theirs and a place, so one of his own is a place. */
const on = (w: Named["at"]) => ({ aims: w === "foe" ? ("foe" as const) : ("place" as const) });

export const FIGHT_VERBS = {
  hand: verb<N, Work>({ ...on("foe"), run: (c, p) => c.hand(p.n), words: (p) => `Hand somebody ${p.n} hours`, worth: (p) => p.n }),
  hands: verb<N & { readonly times: number }, Work>({ ...on("foe"), run: (c, p) => { for (let i = 0; i < p.times; i++) c.hand(p.n); }, words: (p) => `Hand somebody ${p.n} hours, ${p.times} times`, worth: (p) => p.n * p.times }),
  perEmail: verb<N & { readonly each: number }, Work>({ ...on("foe"), run: (c, p) => c.handEmails(p.n, p.each), words: (p) => `Hand somebody ${p.n} hours, ${p.each} more for each email`, worth: (p) => p.n + p.each * 4, reads: ["emails"] }),
  allhands: verb<N, Work>({ run: (c, p) => c.allHand(p.n), words: (p) => `Everybody in your row hands over ${p.n} hours`, worth: (p) => p.n * 5, reads: ["people"] }),
  shrug: verb<N, Work>({ run: (c, p) => c.shrug(p.n), words: (p) => `Shrug off ${p.n}`, worth: (p) => p.n * 0.9 }),
  outOfOffice: verb<N & { readonly each: number }, Work>({ run: (c, p) => { c.shrug(p.n); c.answers(p.each); }, words: (p) => `Shrug off ${p.n}. Write ${one(p.each, "email")} for each hour you shrug off today`, worth: (p) => p.n * (0.9 + 0.5 * p.each), makes: ["emails"] }),
  draw: verb<N, Work>({ run: (c, p) => c.draw(p.n), words: (p) => `Draw ${one(p.n, "card")}`, worth: (p) => p.n * 3 }),
  energy: verb<N, Work>({ run: (c, p) => c.energy(p.n), words: (p) => `Get ${p.n} energy`, worth: (p) => p.n * 3 }),
  works: verb<{ readonly times: number }, Work>({ ...on("mine"), run: (c, p) => c.works(p.times), words: (p) => `${HERO} or one of yours works${times(p.times)} now`, worth: (p) => p.times * 7 }),
  step: verb<N, Work>({ ...on("mine"), run: (c, p) => c.step(p.n), words: (p) => (p.n < 0 ? `${HERO} or one of yours goes down a step` : `${HERO} or one of yours goes up ${one(p.n, "step")}`), worth: (p) => p.n * 8, makes: ["steps"] }),
  same: verb<{}, Work>({ ...on("mine"), run: (c) => c.same(), words: () => `${HERO} or one of yours goes up to the highest step in your row`, worth: () => 14, reads: ["steps"] }),
  intern: verb<N, Work>({ run: (c, p) => c.intern(p.n), words: (p) => (p.n === 1 ? "An Intern sits down and works now" : `${p.n} Interns sit down and work now`), worth: (p) => p.n * 9, makes: ["people"] }),
  offer: verb<{ readonly each: number }, Work>({ ...on("foe"), run: (c) => c.sign(), words: (p) => `Somebody signs who has at most ${p.each} free hours for each in your row`, worth: (p) => 8 + p.each * 2, reads: ["people"], makes: ["people"] }),
  cans: verb<N, Work>({ run: (c, p) => c.cans(p.n, "all"), words: (p) => `Everybody awake gets ${one(p.n, "can")}`, worth: (p) => p.n * 6, makes: ["cans"] }),
  newcans: verb<N, Work>({ run: (c, p) => c.cans(p.n, "new"), words: (p) => `Whoever signed today gets ${one(p.n, "can")}`, worth: (p) => p.n * 3, makes: ["cans"], reads: ["people"] }),
  rivalcans: verb<N, Work>({ run: (c, p) => c.cans(p.n, "rivals"), words: (p) => `Whoever outdoes or is outdone gets ${one(p.n, "can")}`, worth: (p) => p.n * 4, makes: ["cans"], reads: ["rivals"] }),
  last: verb<{ readonly times: number }, Work>({ ...on("mine"), run: (c, p) => c.last(p.times), words: (p) => `Relocate one of yours to the end of your row. He works${times(p.times)}`, worth: (p) => 8 * p.times }),
  swap: verb<{ readonly times: number }, Work>({ ...on("mine"), run: (c, p) => c.swap(p.times), words: (p) => `Two in your row relocate to each other's places and work${times(p.times)} now`, worth: (p) => 13 * p.times, reads: ["people"] }),
  joins: verb<{ readonly who: string; readonly step: number }, Work>({ ...on("mine"), run: (c, p) => c.joins(p.who, p.step), words: (p) => briefly(p.who, p.step, HIGHER_THERE).replace(/\.$/, ""), worth: (p) => 26 + 6 * p.step, makes: ["people"] }),
  package: verb<{}, Work>({ run: (c) => c.stand("moves", 1), words: () => "Relocating is free. Whoever moves outdoes the one before him", worth: () => 24, reads: ["people"], makes: ["rivals"] }),
  sip: verb<{ readonly times: number }, Work>({ ...on("mine"), run: (c, p) => c.sip(p.times), words: (p) => `${HERO} or one of yours drinks a can and works${times(p.times)} now`, worth: (p) => p.times * 6, reads: ["cans"] }),
  wake: verb<{}, Work>({ run: (c) => c.wake(), words: () => "Sleepers wake up. Nobody sleeps tomorrow", worth: () => 8, reads: ["cans"] }),
  everybody: verb<{}, Work>({ run: (c) => c.everybody(), words: () => "Everybody works now", worth: () => 16, reads: ["people", "steps"] }),
  highest: verb<{ readonly times: number }, Work>({ run: (c, p) => c.highest(p.times), words: (p) => `Whoever is highest goes up a step and works${times(p.times)} now`, worth: (p) => 8 + 6 * p.times, makes: ["steps"] }),
  titles: verb<{}, Work>({ run: (c) => c.titles(), words: () => "Everybody on the first step goes up a step", worth: () => 16, makes: ["steps"], reads: ["people"] }),
  rival: verb<{}, Work>({ ...on("mine"), run: (c) => c.rival(), words: () => "Two in your row: the first outdoes the second", worth: () => 11, makes: ["rivals"] }),
  standup: verb<N, Work>({ run: (c, p) => c.standup(p.n), words: (p) => `Your highest goes up ${one(p.n, "step")}, and so does everybody who outdoes somebody`, worth: (p) => 8 + 8 * p.n, reads: ["rivals"], makes: ["steps"] }),
  drawRivals: verb<{ readonly more: number }, Work>({ run: (c, p) => c.drawRivals(p.more), words: (p) => `Draw ${p.more === 0 ? "" : `${one(p.more, "card")}, and `}a card for each who outdoes somebody${p.more === 0 ? ", at least one" : ""}`, worth: (p) => 5 + 3 * p.more, reads: ["rivals"] }),
  call: verb<N, Work>({ ...on("mine"), run: (c, p) => c.call(p.n), words: (p) => `Make ${one(p.n, "call")}. ${HERO} or one of yours works now, and again for each call, unless they make calls`, worth: (p) => 8 + 6 * p.n, reads: ["calls"] }),
  firstday: verb<N, Work>({ run: (c, p) => c.stand("firstday", p.n), words: (p) => `Whoever signs brings ${one(p.n, "can")}`, worth: (p) => 10 + 5 * p.n, makes: ["cans"], reads: ["people"] }),
  noclocks: verb<N, Work>({ run: (c, p) => c.stand("noclocks", p.n), words: (p) => `Everybody awake gets ${one(p.n, "can")}, now and every morning`, worth: (p) => 16 * p.n, makes: ["cans"] }),
  month: verb<N, Work>({ run: (c, p) => c.stand("month", p.n), words: () => "The highest goes up a step, now and every morning", worth: () => 20, makes: ["steps"] }),
  openplan: verb<N, Work>({ run: (c, p) => c.stand("openplan", p.n), words: () => "Whoever sits down in your row outdoes whoever sits before them", worth: () => 18, makes: ["rivals"], reads: ["people"] }),
  copier: verb<N, Work>({ run: (c, p) => c.stand("copier", p.n), words: (p) => `Whenever one of yours works, he also writes ${one(p.n, "email")}`, worth: (p) => 12 * p.n, makes: ["emails"], reads: ["people"] }),
  each: verb<{ readonly every: 1 | 2 | 3 }, Work>({ run: (c, p) => c.stand(p.every === 3 ? "threes" : p.every === 2 ? "twos" : "ones", 1), words: (p) => `Whatever yours hand over is 1 hour more for each ${p.every === 1 ? "email" : `${p.every} emails`}`, worth: (p) => 36 / p.every, reads: ["emails"] }),
  headcount: verb<{ readonly every: number }, Work>({ run: (c, p) => c.perPeople("energy", p.every), words: (p) => `Get 1 energy for every ${p.every} in your row`, worth: (p) => 18 / p.every, reads: ["people"] }),
  wedding: verb<{ readonly every: number }, Work>({ run: (c, p) => c.perPeople("cards", p.every), words: (p) => `Draw a card for every ${p.every} in your row, at least one`, worth: (p) => 24 / p.every, reads: ["people"] }),
  voicemail: verb<{ readonly hours: number }, Work>({ run: (c, p) => c.screens(p.hours), words: (p) => `Today the rest takes your emails first, one ${p.hours === 1 ? "an hour" : `for every ${p.hours} hours`}`, worth: (p) => 8 + 5 * p.hours, reads: ["emails"] }),
  friends: verb<{}, Work>({ run: (c) => c.friends(), words: () => "Everybody who signed today brings an Intern", worth: () => 12, reads: ["people"], makes: ["people"] }),
  letGo: verb<N, Work>({ ...on("mine"), run: (c, p) => c.letGo(p.n), words: (p) => `One of yours goes home. ${p.n === 1 ? "Another comes" : `${p.n} others come`} up from your list, free`, worth: (p) => 12 * p.n, reads: ["people"], makes: ["people"] }),
  party: verb<N, Work>({ run: (c, p) => c.stand("party", p.n), words: (p) => `When somebody signs, whoever is highest works${times(p.n)}`, worth: () => 20, reads: ["people", "steps"] }),
  handCans: verb<N & { readonly each: number }, Work>({ ...on("foe"), run: (c, p) => c.handBy("cans", p.each), words: (p) => (p.n > 0 ? `Hand somebody ${p.n} hours, and ${p.each} for each can in your row` : `Hand somebody ${p.each === 1 ? "an hour" : `${p.each} hours`} for each can in your row`), worth: (p) => 8 * p.each, reads: ["cans", "people"] }),
  handSteps: verb<N & { readonly each: number }, Work>({ ...on("foe"), run: (c, p) => c.handBy("highest", p.each), words: (p) => (p.n > 0 ? `Hand somebody ${p.n} hours, and ${p.each} for each step of the highest` : `Hand somebody ${p.each} hours for each step of the highest`), worth: (p) => 2.5 * p.each, reads: ["steps"] }),
  shrugSteps: verb<N & { readonly each: number }, Work>({ run: (c, p) => c.shrugBy("highest", p.each, 0), words: (p) => (p.n > 0 ? `Shrug off ${p.n}, and ${p.each} for each step of the highest` : `Shrug off ${p.each} for each step of the highest`), worth: (p) => 2.2 * p.each, reads: ["steps"] }),
  shrugSleep: verb<N & { readonly each: number; readonly least: number }, Work>({ run: (c, p) => c.shrugBy("sleepers", p.each, p.least), words: (p) => `Shrug off ${p.each} for each of yours who sleeps, at least ${p.least}${p.n > 0 ? `, and ${p.n} more` : ""}`, worth: (p) => p.least + p.each, reads: ["cans", "people"] }),
  sleepwalk: verb<{ readonly times: number }, Work>({ run: (c, p) => c.sleepwalk(p.times), words: (p) => `Everybody who sleeps works${times(p.times)} now, and sleeps on`, worth: (p) => 7 * p.times, reads: ["cans", "people"] }),
  openbar: verb<{}, Work>({ run: (c) => { c.wake(); c.stand("bar", 1); }, words: () => "Sleepers wake up. Nobody sleeps after Overtime any more", worth: () => 20, reads: ["cans"] }),
  dayOff: verb<N, Work>({ ...on("mine"), run: (c, p) => c.dayOff(p.n), words: (p) => `One of yours sleeps until tomorrow and goes up ${one(p.n, "step")}`, worth: (p) => 5 * p.n, reads: ["cans"], makes: ["steps"] }),
  emailSteps: verb<N, Work>({ run: (c, p) => c.emails(p.n, "steps"), words: (p) => `Write ${one(p.n, "email")} for each step in your row`, worth: (p) => 8 * p.n, reads: ["steps", "people"], makes: ["emails"] }),
  mutual: verb<{ readonly works: number }, Work>({ ...on("mine"), run: (c, p) => c.mutual(p.works), words: (p) => `Two in your row: each outdoes the other${p.works > 0 ? `. Both work${times(p.works)} now` : ""}`, worth: (p) => 18 + 8 * p.works, makes: ["rivals"] }),
  urgent: verb<{ readonly times: number }, Work>({ ...on("mine"), run: (c, p) => c.urgent(p.times), words: (p) => `One of yours works${times(p.times)}, and writes an email for each hour of it`, worth: (p) => 11 * p.times, makes: ["emails"] }),
  write: verb<N, Work>({ run: (c, p) => c.emails(p.n, "one"), words: (p) => `Write ${one(p.n, "email")}`, worth: (p) => 1.1 * p.n, makes: ["emails"] }),
  bySteps: verb<{}, Work>({ ...on("mine"), run: (c) => c.worksBySteps(), words: () => `${HERO} or one of yours works now, once for each step he is on`, worth: () => 16, reads: ["steps"] }),
  cake: verb<{ readonly every: number }, Work>({ run: (c, p) => c.cake(p.every), words: (p) => `Whoever has most cans drinks them all: a step up for ${p.every === 1 ? "each" : `every ${p.every}`}`, worth: (p) => 20 / p.every, reads: ["cans"], makes: ["steps"] }),
  options: verb<N, Work>({ run: (c, p) => c.stand("options", p.n), words: (p) => `Whenever one of yours goes up a step, he works${times(p.n)}`, worth: () => 20, reads: ["steps"] }),
  shrugRivals: verb<N & { readonly each: number }, Work>({ run: (c, p) => c.shrugRivals(p.n, p.each), words: (p) => `Shrug off ${p.n}, and ${p.each} for each of yours who outdoes somebody`, worth: (p) => p.n + p.each, reads: ["rivals"] }),
  olympics: verb<{ readonly above: number }, Work>({ ...on("mine"), run: (c, p) => c.podium(p.above), words: (p) => `One of yours outdoes another, and goes up to ${p.above === 1 ? "a step" : `${p.above} steps`} above him`, worth: (p) => 14 + 5 * p.above, makes: ["steps", "rivals"] }),
  seating: verb<{}, Work>({ run: (c) => c.seating(), words: () => "Everybody now in your row outdoes the one before him", worth: () => 22, reads: ["people"], makes: ["rivals"] }),
  trophy: verb<N, Work>({ run: (c, p) => c.stand("trophy", p.n), words: (p) => `Now and every morning, whoever outdoes somebody goes up ${one(p.n, "step")}`, worth: (p) => 18 * p.n, reads: ["rivals"], makes: ["steps"] }),
  inboxZero: verb<{ readonly every: number }, Work>({ run: (c, p) => c.inboxZero(p.every), words: (p) => `Draw a card. All your emails go: 1 energy for every ${p.every}`, worth: (p) => 3 + 60 / p.every, reads: ["emails"] }),
  thread: verb<N & { readonly more: number }, Work>({ ...on("foe"), run: (c, p) => c.thread(p.n, p.more), words: (p) => `Hand somebody ${p.n} hours, write ${p.n} emails. Grows by ${p.more} for good`, worth: (p) => 2 * p.n + 3 * p.more, makes: ["emails"] }),
  unsubscribe: verb<{ readonly more: number }, Work>({ run: (c, p) => c.unsubscribe(p.more), words: (p) => `What you hold from your fridge leaves this fight. Draw as many${p.more > 0 ? `, and ${p.more}` : ""}`, worth: (p) => 9 + 3 * p.more }),
  receipts: verb<N, Work>({ run: (c, p) => c.stand("receipts", p.n), words: (p) => `Each evening all of theirs read your emails, ${one(p.n, "hour")} an email`, worth: (p) => 16 * p.n, reads: ["emails"] }),
  referral: verb<N, Work>({ run: (c, p) => c.stand("referral", p.n), words: (p) => `Every morning you get ${p.n} energy for each who signed the day before`, worth: (p) => 18 * p.n }),
  demote: verb<{}, Work>({ ...on("foe"), run: (c) => c.demote(), words: () => "Somebody up there goes down to the first step", worth: () => 9 }),
  corner: verb<N, Work>({ run: (c, p) => c.stand("corner", p.n), words: (p) => `Whoever sits last in your row does everything ${p.n === 1 ? "twice" : `${p.n + 1} times`}`, worth: (p) => 22 * p.n, reads: ["people"] }),
  chairs: verb<N, Work>({ run: (c, p) => { c.stand("chairs", p.n); c.brings(p.n); }, words: (p) => `There are ${p.n} more seats in your row. ${["", "One", "Two", "Three", "Four"][p.n]} of yours come up for them, and cost nothing today`, worth: (p) => 12 * p.n, makes: ["people"] }),
  nepotism: verb<N, Work>({ run: (c, p) => { for (let i = 0; i < p.n; i++) c.highest(0); c.stand("nepotism", 1); }, words: (p) => `Your highest goes up ${one(p.n, "step")}. Whoever signs starts on the same one`, worth: (p) => 14 + 7 * p.n, reads: ["steps", "people"], makes: ["steps"] }),
  exit: verb<N, Work>({ run: (c, p) => c.stand("farewell", p.n), words: (p) => `From now on whoever goes home works first, ${p.n} times for each evening they stayed`, worth: (p) => 8 * p.n, reads: ["people"] }),
  redeye: verb<N, Work>({ run: (c, p) => { c.cans(1, "all"); c.stand("redeye", p.n); }, words: (p) => `Everybody awake gets a can. After one round of Overtime hours count ${p.n === 1 ? "double" : p.n === 2 ? "triple" : `${p.n + 1} times`}`, worth: (p) => 6 + 16 * p.n, makes: ["cans"], reads: ["cans"] }),
  hold: verb<N, Work>({ run: (c, p) => { c.calls(p.n); c.stand("hold", 1); }, words: (p) => `Make ${one(p.n, "call")}. Whoever picks up leaves them ringing`, worth: (p) => 12 + 4 * p.n, reads: ["calls"], makes: ["calls"] }),
  returns: verb<N, Work>({ run: (c, p) => c.stand("returns", p.n), words: (p) => `Whatever you shrug off goes back up to them as hours${times(p.n).replace(/^ /, ", ")}`, worth: (p) => 10 * p.n }),
  micro: verb<N, Work>({ run: (c, p) => c.stand("micro", p.n), words: (p) => `Pay energy for a card: whoever sits after ${HERO} works${times(p.n)}`, worth: (p) => 20 * p.n, reads: ["people"] }),
  tomorrow: verb<N, Work>({ run: (c, p) => c.stand("tomorrow", p.n), words: (p) => (p.n === 1 ? "The day's last card comes back tomorrow, free" : `The day's last ${p.n} cards come back tomorrow, free`), worth: (p) => 14 * p.n }),
  parachute: verb<N, Work>({ run: (c, p) => c.stand("parachute", p.n), words: (p) => `Out of patience? Your highest goes home. Keep ${p.n}`, worth: (p) => 14 + p.n, reads: ["steps", "people"] }),
  fomo: verb<N, Work>({ run: (c, p) => c.stand("fomo", p.n), words: (p) => `If one of yours works because of another, the next ${p.n} join in, each once a round`, worth: (p) => 18 * p.n, reads: ["people"] }),
  sleepIn: verb<{}, Work>({ ...on("foe"), run: (c) => c.sleepIn(), words: () => "Somebody up there does nothing today", worth: () => 9 }),
  archive: verb<{ readonly all: boolean }, Work>({ run: (c, p) => c.stand(p.all ? "doubles" : "halves", 1), words: (p) => `Your emails ${p.all ? "double" : "grow by half"}, now and every morning`, worth: (p) => (p.all ? 16 : 10), makes: ["emails"], reads: ["emails"] }),
};
export type FightVerb = keyof typeof FIGHT_VERBS;
const STANDING: ReadonlySet<string> = new Set<FightVerb>(["firstday", "noclocks", "month", "openplan", "copier", "each", "archive", "party", "openbar", "options", "trophy", "receipts", "referral", "package", "corner", "nepotism", "chairs", "exit", "redeye", "hold", "returns", "micro", "tomorrow", "parachute", "fomo"]);

type Does = UseOf<typeof FIGHT_VERBS>[];
/** What a deck can be built around, by the cards that want each other. */
export type Build = "starter" | "chores" | "people" | "night" | "steps" | "rivals" | "emails";
const card = (rarity: Card["rarity"], build: Build, cost: number, does: Does, up: { readonly cost?: number; readonly does?: Does }): Card => ({ rarity, build, cost, does, up: [up] });
/** A line from the list on the fridge: they differ in what is written on them, and in nothing else (main, 2026-12-27). */
const line = card("starter", "starter", 1, [{ v: "hand", n: 6 }], { does: [{ v: "hand", n: 10 }] });

export const CARDS: Readonly<Record<string, Card>> = {
  lawn: line, gutters: line, garage: line, drawer: line,
  duck: card("starter", "starter", 1, [{ v: "shrug", n: 6 }], { does: [{ v: "shrug", n: 10 }] }),
  you: card("starter", "starter", 1, [{ v: "works", times: 1 }], { does: [{ v: "works", times: 2 }] }),
  promotion: card("starter", "starter", 1, [{ v: "step", n: 1 }], { does: [{ v: "step", n: 2 }] }),

  agency: card("common", "people", 1, [{ v: "intern", n: 2 }], { does: [{ v: "intern", n: 3 }] }),
  allhands: card("common", "people", 1, [{ v: "allhands", n: 5 }], { does: [{ v: "allhands", n: 9 }] }),
  welcome: card("common", "people", 0, [{ v: "newcans", n: 2 }, { v: "draw", n: 1 }], { does: [{ v: "newcans", n: 4 }, { v: "draw", n: 1 }] }),
  // Who sits before whom decides for whoever makes the ones before them work (main, 2026-12-28: a run of his own for each who is higher up).
  // The owner, 2026-12-29: "I'd like the option to spend energy to relocate people." These three make something of it.
  hotdesk: card("common", "people", 1, [{ v: "last", times: 2 }], { does: [{ v: "last", times: 3 }] }),
  swap: card("uncommon", "people", 1, [{ v: "swap", times: 1 }], { does: [{ v: "swap", times: 2 }] }),
  package: card("rare", "people", 1, [{ v: "package" }], { cost: 0 }),
  offer: card("uncommon", "people", 1, [{ v: "offer", each: 6 }], { does: [{ v: "offer", each: 10 }] }),
  firstday: card("rare", "people", 1, [{ v: "firstday", n: 3 }], { does: [{ v: "firstday", n: 5 }] }),

  nightshift: card("common", "night", 1, [{ v: "cans", n: 3 }], { does: [{ v: "cans", n: 5 }] }),
  quick: card("common", "night", 0, [{ v: "sip", times: 1 }, { v: "draw", n: 1 }], { does: [{ v: "sip", times: 2 }, { v: "draw", n: 1 }] }),
  alarm: card("common", "night", 1, [{ v: "wake" }], { cost: 0 }),
  everyone: card("uncommon", "night", 1, [{ v: "everybody" }], { cost: 0 }),
  noclocks: card("rare", "night", 1, [{ v: "noclocks", n: 1 }], { does: [{ v: "noclocks", n: 2 }] }),

  fasttrack: card("common", "steps", 1, [{ v: "highest", times: 1 }], { does: [{ v: "highest", times: 2 }] }),
  demotion: card("common", "steps", 1, [{ v: "demote" }], { cost: 0 }),
  titles: card("uncommon", "steps", 2, [{ v: "titles" }], { cost: 1 }),
  sametitle: card("uncommon", "steps", 1, [{ v: "same" }], { cost: 0 }),
  month: card("rare", "steps", 1, [{ v: "month", n: 1 }], { cost: 0 }),

  // Made better it cost nothing, and with somebody who has others work again it won whole fights of acts 3 and 4 on the first day, one after the other (a player on Hard, 30 December 2026).
  team: card("common", "rivals", 1, [{ v: "rival" }], { does: [{ v: "rival" }, { v: "draw", n: 1 }] }),
  gossip: card("common", "rivals", 0, [{ v: "drawRivals", more: 0 }], { does: [{ v: "drawRivals", more: 1 }] }),
  carpool: card("common", "rivals", 0, [{ v: "rivalcans", n: 2 }], { does: [{ v: "rivalcans", n: 3 }] }),
  meeting: card("uncommon", "rivals", 1, [{ v: "standup", n: 1 }], { does: [{ v: "standup", n: 2 }] }),
  openplan: card("rare", "rivals", 1, [{ v: "openplan", n: 1 }], { cost: 0 }),

  readout: card("common", "emails", 1, [{ v: "perEmail", n: 14, each: 5 }], { does: [{ v: "perEmail", n: 14, each: 10 }] }),
  ooo: card("common", "emails", 1, [{ v: "outOfOffice", n: 6, each: 1 }], { does: [{ v: "outOfOffice", n: 6, each: 2 }] }),
  conference: card("uncommon", "emails", 1, [{ v: "call", n: 2 }], { does: [{ v: "call", n: 4 }] }),
  copier: card("rare", "emails", 1, [{ v: "copier", n: 1 }], { does: [{ v: "copier", n: 2 }] }),
  everybody: card("rare", "emails", 1, [{ v: "each", every: 1 }], { cost: 0 }),
  archive: card("rare", "emails", 1, [{ v: "write", n: 5 }, { v: "archive", all: false }], { does: [{ v: "write", n: 5 }, { v: "archive", all: true }] }),

  // Things put off, by him and by everybody else.
  hedge: card("common", "chores", 1, [{ v: "hand", n: 18 }], { does: [{ v: "hand", n: 32 }] }),
  recycling: card("common", "chores", 1, [{ v: "hands", n: 6, times: 3 }], { does: [{ v: "hands", n: 6, times: 6 }] }),
  sowhat: card("common", "chores", 1, [{ v: "shrug", n: 6 }, { v: "draw", n: 1 }], { does: [{ v: "shrug", n: 10 }, { v: "draw", n: 1 }] }),
  // For nothing, the two of them took away the morning after and the boss, "without thinking" (players by hand, 2026-12-28).
  sleepin: card("uncommon", "chores", 1, [{ v: "sleepIn" }], { does: [{ v: "sleepIn" }, { v: "draw", n: 1 }] }),

  referral: card("rare", "chores", 1, [{ v: "referral", n: 1 }], { does: [{ v: "referral", n: 2 }] }),

  // main, 2026-12-27: "a card is what makes mixing pay when its amount is what ANOTHER kind has made". Each of these stands in one
  // kind and counts what another has made; what it counts is under `reads` of its verb.
  headcount: card("uncommon", "people", 0, [{ v: "headcount", every: 3 }], { does: [{ v: "headcount", every: 2 }] }),
  wedding: card("common", "people", 1, [{ v: "wedding", every: 2 }], { cost: 0 }),
  friends: card("uncommon", "people", 0, [{ v: "friends" }], { does: [{ v: "friends" }, { v: "draw", n: 2 }] }),
  letgo: card("common", "people", 0, [{ v: "letGo", n: 1 }], { does: [{ v: "letGo", n: 2 }] }),
  party: card("rare", "people", 1, [{ v: "party", n: 2 }], { does: [{ v: "party", n: 3 }] }),

  treadmill: card("common", "night", 1, [{ v: "handCans", n: 0, each: 4 }], { does: [{ v: "handCans", n: 0, each: 7 }] }),
  sleepwalk: card("common", "night", 1, [{ v: "sleepwalk", times: 2 }], { does: [{ v: "sleepwalk", times: 4 }] }),
  snooze: card("common", "night", 1, [{ v: "shrugSleep", n: 0, each: 3, least: 5 }], { does: [{ v: "shrugSleep", n: 0, each: 5, least: 8 }] }),
  dayoff: card("uncommon", "night", 0, [{ v: "dayOff", n: 1 }], { does: [{ v: "dayOff", n: 2 }] }),
  openbar: card("rare", "night", 1, [{ v: "openbar" }], { cost: 0 }),

  attic: card("common", "steps", 1, [{ v: "shrugSteps", n: 0, each: 4 }], { does: [{ v: "shrugSteps", n: 0, each: 6 }] }),
  bookcase: card("common", "steps", 1, [{ v: "handSteps", n: 0, each: 12 }], { does: [{ v: "handSteps", n: 0, each: 20 }] }),
  passwords: card("common", "steps", 1, [{ v: "emailSteps", n: 3 }], { does: [{ v: "emailSteps", n: 5 }] }),
  overqualified: card("uncommon", "steps", 1, [{ v: "bySteps" }], { cost: 0 }),
  cake: card("uncommon", "steps", 0, [{ v: "cake", every: 2 }], { does: [{ v: "cake", every: 1 }] }),
  options: card("rare", "steps", 1, [{ v: "options", n: 1 }], { does: [{ v: "options", n: 2 }] }),

  groupchat: card("uncommon", "rivals", 1, [{ v: "mutual", works: 0 }], { does: [{ v: "mutual", works: 1 }] }),
  parking: card("common", "rivals", 1, [{ v: "shrugRivals", n: 7, each: 7 }], { does: [{ v: "shrugRivals", n: 7, each: 14 }] }),
  olympics: card("uncommon", "rivals", 2, [{ v: "olympics", above: 1 }], { cost: 1 }),
  // For nothing it took a day from 219 hours to 831, and another from 430 to 1,552, in four of the last five fights of a run (two players on Hard, 31 December 2026).
  seating: card("uncommon", "rivals", 1, [{ v: "seating" }], { does: [{ v: "seating" }, { v: "draw", n: 2 }] }),
  trophy: card("rare", "rivals", 1, [{ v: "trophy", n: 1 }], { does: [{ v: "trophy", n: 2 }] }),

  urgent: card("common", "emails", 1, [{ v: "urgent", times: 1 }], { does: [{ v: "urgent", times: 2 }] }),
  voicemail: card("common", "emails", 1, [{ v: "shrug", n: 5 }, { v: "voicemail", hours: 1 }], { does: [{ v: "shrug", n: 5 }, { v: "voicemail", hours: 2 }] }),
  unsubscribe: card("common", "emails", 0, [{ v: "unsubscribe", more: 0 }], { does: [{ v: "unsubscribe", more: 1 }] }),
  thread: card("uncommon", "emails", 1, [{ v: "thread", n: 6, more: 2 }], { does: [{ v: "thread", n: 6, more: 4 }] }),
  inboxzero: card("uncommon", "emails", 0, [{ v: "inboxZero", every: 4 }], { does: [{ v: "inboxZero", every: 2 }] }),
  // Ten more of what stays (30 December 2026): a given rare came in seven of ten runs, and people won where cards did not. Each does what no other card
  // does, and each may be the card a run is built on. Five of them ask who sits where, who goes home, or what a night is for.
  corner: card("rare", "people", 1, [{ v: "corner", n: 1 }], { does: [{ v: "corner", n: 2 }] }),
  // Five times for whoever went, also for who had come the same morning, was the end of a room before its first evening, and nothing one had to wait or choose for (31 December 2026, players/notes/late.md).
  exit: card("rare", "people", 1, [{ v: "exit", n: 3 }], { does: [{ v: "exit", n: 5 }] }),
  parachute: card("rare", "people", 1, [{ v: "parachute", n: 1 }], { does: [{ v: "parachute", n: 10 }] }),
  redeye: card("rare", "night", 1, [{ v: "redeye", n: 1 }], { does: [{ v: "redeye", n: 2 }] }),
  // His people and theirs share the seats, and here are two more of them (main, 30 December 2026: "a card, a piece of clothing or an act that brings one more chair is a find worth having").
  chairs: card("rare", "people", 2, [{ v: "chairs", n: 2 }], { cost: 1 }),
  nepotism: card("rare", "steps", 1, [{ v: "nepotism", n: 1 }], { does: [{ v: "nepotism", n: 2 }] }),
  fomo: card("rare", "rivals", 1, [{ v: "fomo", n: 2 }], { does: [{ v: "fomo", n: 3 }] }),
  hold: card("rare", "emails", 1, [{ v: "hold", n: 2 }], { does: [{ v: "hold", n: 4 }] }),
  returns: card("rare", "chores", 0, [{ v: "returns", n: 2 }], { does: [{ v: "returns", n: 3 }] }),
  micro: card("rare", "chores", 1, [{ v: "micro", n: 1 }], { does: [{ v: "micro", n: 2 }] }),
  tomorrow: card("rare", "chores", 0, [{ v: "tomorrow", n: 1 }], { does: [{ v: "tomorrow", n: 2 }] }),
  receipts: card("rare", "emails", 1, [{ v: "write", n: 6 }, { v: "receipts", n: 1 }], { does: [{ v: "write", n: 6 }, { v: "receipts", n: 2 }] }),
};

/** What he has on the first morning: main, 2026-12-27, four lines from the list on his fridge, THIS WEEKEND. */
export const STARTER: readonly string[] = ["lawn", "gutters", "garage", "drawer", "duck", "duck", "duck", "you", "you", "promotion"];

/** It stays on the table until the fight is over. */
export const stays = (id: string): boolean => CARDS[id]?.does.some((u) => STANDING.has(u.v)) ?? false;
/** Whom it is let go on: one of theirs, one of his, two of his, a place in his row (somebody of his who is a card, joins.ts), or the open table. */
export type DropOn = "foe" | "mine" | "two" | "seat" | "none";
export const dropOn = (id: string): DropOn => {
  if (id.startsWith("who:")) return "seat";
  const [use] = CARDS[id]?.does ?? [], v = FIGHT_VERBS[use?.v as FightVerb];
  return use?.v === "rival" || use?.v === "olympics" || use?.v === "mutual" || use?.v === "swap" ? "two" : v?.aims === "foe" ? "foe" : v?.aims === "place" ? "mine" : "none";
};
/** Whether a card for two of his does the same whichever of them is the first: they trade places, or each outdoes the other. */
export const inAnyOrder = (id: string): boolean => ["swap", "mutual"].includes(CARDS[id]?.does[0]?.v ?? "");
