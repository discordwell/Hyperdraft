// What somebody asks him in the morning, and what comes of each answer. Surveygirl of Austin has a question every day (the owner, 30 December 2026: "Okay make it an Aellagirl
// reference"; the ten of them and their words: letter of the stories, the same day). What stands on a button is all of the rule. Whoever does not answer lets the gnome answer:
// he stands beside one of the two from the morning on, and his is the one that hurts more (main, the same day).

// Only types are imported here, and in act3.ts and act4b.ts, but for the questions themselves: people.ts takes all of them in while it loads itself.

import { BUILDS } from "./act4b.ts";
import type { Hands } from "./jobs.ts";
import type { Fight, Man } from "./rules.ts";

/** Somebody has asked him something: who, which question, on which step they were, and for whom the gnome stands there. */
export type Asked = { readonly by: number; readonly q: string; readonly k: number; readonly gnome?: 0 | 1; /** The answer that counts if he gives none, where no gnome stands beside it. */ readonly silent?: 0 | 1 };
type Moment = { readonly f: Fight; readonly k: number; /** What somebody is called in the middle of a sentence. */ readonly name: (m: Man | null) => string };
type Answer = { /** What whoever asked says to it. */ readonly then?: string; readonly word: string | ((x: Moment) => string); readonly does: (h: Hands, k: number) => void };
export type Question = {
  readonly asks: string | ((x: Moment) => string);
  readonly answers: readonly [Answer, Answer];
  /** Whether it can be asked as things are; absent: always. */
  readonly can?: (f: Fight, /** Whether the row of whoever asks is full. */ full: boolean) => boolean;
  /** How many of a hundred gave the first answer: her chart. */
  readonly share?: number;
  /** The answer that hurts more; absent: whoever does not answer has none of it. */
  readonly gnome?: 0 | 1 | ((f: Fight) => 0 | 1);
  /** It needs nothing explained, and is a first question. */
  readonly first?: true;
};
const highest = (of: readonly Man[]): Man | null => of.reduce<Man | null>((a, b) => (a === null || b.step > a.step ? b : a), null);
/** The highest of his row but for Doug, who has the first id, and the highest of hers but for herself. */
const best = (f: Fight): Man | null => highest(f.crew.filter((m) => m.id !== 1)), others = (f: Fight): readonly Man[] => f.room.filter((m) => m.top !== true), hers = (f: Fight): Man | null => highest(others(f));
/** What it costs now, and what a little every evening. */
const NOW = (k: number): number => 8 + 2 * k, LITTLE = (k: number): number => 2 + k, WORK = (k: number): number => 8 + 3 * k;

export const QUESTIONS: Readonly<Record<string, Question>> = {
  interns: {
    asks: "Would you rather fight one Intern on step five, or five on step one?", share: 71, gnome: 1,
    answers: [{ word: "One on step five", does: (h) => h.comes("intern", 5) }, { word: "Five on step one", does: (h) => [1, 2, 3, 4, 5].forEach(() => h.comes("intern", 1)) }],
  },
  bandage: {
    asks: "How do you pull off a bandage?", share: 88, gnome: 0,
    answers: [{ word: ({ k }) => `All at once: ${NOW(k)} patience, now`, does: (h, k) => h.hurts(NOW(k)) }, { word: ({ k }) => `Slowly: ${LITTLE(k)} patience, every evening`, does: (h, k) => h.books({ day: h.f.day, side: 1, n: LITTLE(k), on: true, bare: true }) }],
  },
  cards: {
    asks: "On a scale from now to tomorrow, when would you like your cards?", share: 64, gnome: 0, first: true,
    answers: [{ word: "Now: 2", does: (h) => h.cards(2) }, { word: "Tomorrow: 4", does: (h) => void (h.f.fewer -= 4) }],
  },
  cans: {
    asks: "Everybody should get a can. Do you agree?", share: 97, gnome: 1,
    answers: [{ word: "Strongly agree: everybody gets one", does: (h) => h.cans(1) }, { word: "Strongly disagree: all the cans are gone", does: (h) => h.cans(null) }],
  },
  fair: {
    asks: "Is it fair that some people are higher up than others?", share: 50, can: (f) => best(f) !== null, gnome: (f) => ((best(f)?.step ?? 1) > 1 ? 1 : 0),
    answers: [
      { word: "Yes: the highest go up a step", does: ({ f, up }) => [best(f), hers(f)].forEach((m) => m !== null && up(m, 1)) },
      { word: "No: everybody goes down to step one", does: ({ f, up }) => [...f.crew, ...f.room, ...f.lift.filter((m) => m.top === true)].forEach((m) => m.step > 1 && up(m, 1 - m.step)) },
    ],
  },
  five: {
    asks: "Should we all stop at five today?", share: 99, gnome: 1,
    answers: [{ word: "Yes: nobody works this evening", does: (h) => void (h.f.tonight = 0) }, { word: "No: everybody works twice", does: (h) => void (h.f.tonight = 2) }],
  },
  swap: {
    asks: ({ f, name }) => `Would you swap ${name(best(f))} for ${name(hers(f))}?`, share: 93, gnome: 0,
    can: (f) => ((a, b) => a !== null && b !== null && a.who !== b.who)(best(f), hers(f)),
    answers: [{ word: "Yes: they change places", does: (h) => h.swaps(best(h.f), hers(h.f)) }, { word: ({ f, name }) => `No: ${name(best(f))} heard that, and goes up a step`, does: ({ f, up }) => ((m) => m !== null && up(m, 1))(best(f)) }],
  },
  friend: {
    asks: "Would you rather lose your best friend, or your sleep?", share: 45, can: (f) => best(f) !== null, gnome: 0,
    answers: [{ word: ({ f, name }) => `My best friend: ${name(best(f))} goes home`, does: (h) => ((m) => m !== null && h.home(m))(best(h.f)) }, { word: ({ k }) => `My sleep: ${NOW(k)} patience`, does: (h, k) => h.hurts(NOW(k)) }],
  },
  button: {
    asks: ({ k }) => `Would you press a button that gives everybody ${WORK(k)} hours of work, you too?`, share: 41, gnome: 0,
    answers: [{ word: "Yes", does: (h, k) => h.everybody(WORK(k)) }, { word: "No", does: () => {} }],
  },
  time: {
    asks: "Would you rather have more to do, or more time to do it?", share: 10, gnome: 0, first: true,
    answers: [{ word: "More to do: 3 cards", does: (h) => h.cards(3) }, { word: "More time: 2 energy", does: (h) => h.energy(2) }],
  },
};
/** What she asks once she works for him: two good things, and he chooses. */
export const GOOD: Readonly<Record<string, Question>> = {
  enough: { asks: "What do you never have enough of?", answers: [{ word: "Ideas: 3 cards", does: (h) => h.cards(3) }, { word: "Time: 2 energy", does: (h) => h.energy(2) }] },
  slept: { asks: "How did you sleep?", answers: [{ word: ({ k }) => `Well: shrug off ${15 * k}`, does: (h, k) => h.make("shrug", 15 * k) }, { word: "I didn't: a can for everybody", does: (h) => h.cans(1) }] },
  ideas: { asks: "Where do you have your best ideas?", answers: [{ word: "Right here: 3 cards", does: (h) => h.cards(3) }, { word: "In the shower: 6 cards tomorrow", does: (h) => void (h.f.fewer -= 6) }] },
  bed: {
    asks: "Somebody up there has to stay in bed today. Who?", // Only while the highest is none of the first two: one answer would hold the other.
    can: (f) => ((m) => m !== null && others(f).indexOf(m) > 1)(hers(f)),
    answers: [{ word: "The highest", does: (h) => ((m) => m !== null && h.sleeps(m))(hers(h.f)) }, { word: "The first two", does: (h) => others(h.f).slice(0, 2).forEach((m) => h.sleeps(m)) }],
  },
  work: { asks: "Who up there would be happy about some more work?", answers: [{ word: ({ k }) => `The first one: ${50 * k} hours`, does: (h, k) => h.hand(50 * k) }, { word: ({ k }) => `All of them: ${15 * k} hours each`, does: (h, k) => h.everybody(15 * k, false) }] },
  newfriend: {
    asks: "Would you like a new friend, or a better one?", can: (f, full) => !full && best(f) !== null,
    answers: [{ word: "A new one: an Intern sits down with you", does: (h) => h.comes("intern", 1) }, { word: ({ f, name }) => `A better one: ${name(best(f))} goes up a step`, does: ({ f, up }) => ((m) => m !== null && up(m, 1))(best(f)) }],
  },
  down: {
    asks: "Who up there should come down a little?", can: (f) => (hers(f)?.step ?? 1) > 2,
    answers: [{ word: "Everybody, by a step", does: ({ f, up }) => f.room.forEach((m) => m.step > 1 && up(m, -1)) }, { word: "The highest, to step one", does: ({ f, up }) => ((m) => m !== null && up(m, 1 - m.step))(hers(f)) }],
  },
};
/** What a Lobbyist's lunch costs him if he says no: patience, by the step the Lobbyist is on. While a no was free nobody ever said yes, and nobody noticed him. */
const OFFENDED = (k: number): number => 2 + k;
/** What he is only offered, by whoever would like something for it: he may say no, and saying nothing is no. Neither is for nothing. */
export const OFFERS: Readonly<Record<string, Question>> = {
  loan: { asks: "Take it. We're friends.", answers: [{ word: ({ k }) => `Sure: 3 energy, 2 cards, then ${WORK(k)} h an evening`, does: (h, k) => (h.energy(3), h.cards(2), h.books({ day: h.f.day + 1, side: 1, n: WORK(k), on: true })) },
    // Every player who met him said no every morning, for it cost nothing, and he took nothing from any of the five (31 December 2026).
    { word: "No: he lends it to them, all go up a step", does: ({ f, up }) => f.room.slice().forEach((m) => m.top !== true && up(m, 1)) }] },
  lunch: { asks: ({ f, name }) => `May I take ${name(best(f))} out to lunch?`, can: (f) => best(f) !== null, answers: [{ word: ({ f, name }) => "Sure: 2 energy, and they do nothing today", does: (h) => (h.energy(2), ((m) => m !== null && h.sleeps(m))(best(h.f))) }, { word: ({ k }) => `No: he takes it personally, ${OFFENDED(k)} patience`, does: (h, k) => h.hurts(OFFENDED(k)) }] },
};
export const questionOf = (q: string): Question => QUESTIONS[q] ?? GOOD[q] ?? OFFERS[q] ?? BUILDS[q]!;
/** What the gnome is there for, beside his answer (main, 30 December 2026, after a player "never learned whether that is advice"); and what stands beside the one that counts where nobody gives any. */
export const ANSWERS = "Answers if you don't.", SILENT = "if you don't answer";
const said = (w: string | ((x: Moment) => string), x: Moment): string => (typeof w === "string" ? w : w(x));
/** What she says, and what stands on the two buttons. */
export function askedNow(f: Fight, a: Asked, called: (who: string) => string): { readonly asks: string; readonly words: readonly [string, string] } {
  const q = questionOf(a.q), x: Moment = { f, k: a.k, name: (m) => (m === null ? "nobody" : called(m.who)) };
  return { asks: said(q.asks, x), words: [said(q.answers[0].word, x), said(q.answers[1].word, x)] };
}
export const whoAsks = (f: Fight, a: Asked): Man | undefined => [...f.room, ...f.lift, ...f.crew].find((m) => m.id === a.by);
