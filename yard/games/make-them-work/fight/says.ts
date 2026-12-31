// What somebody does, as a sentence and as signs, by the step they are on. Both are made from the numbers the rules read
// (people.ts). A sign is a glyph's name, a number or a small mark between two of them.

import { PASSES } from "./act3.ts";
import { JOBS } from "./jobs.ts";
import type { Side } from "./rules.ts";
import { AGAIN, ALONE_HANDS, DUE, EMAILS, GIVES, HIGHER_THERE, type Higher, ME, OPENS, PEOPLE, SHRUGS, numberOf, MONEY_LASTS, grown } from "./people.ts";

const many = (n: number, one: string): string => `${n} ${one}${n === 1 ? "" : "s"}`;
export const hours = (n: number): string => many(n, "hour");
const times = (k: number): string => (k > 1 ? `, ${k} times` : "");
/** What each step of a Chief of Staff adds: one of the others once more. */
const others = (k: number): string => (k > 1 ? `, and ${k === 2 ? "one" : k - 1} of them once more` : "");

/** What the owners of before acts 2 and 3 do in his row, by what is odd about them or by their job, whole and in few words; act2.ts and act3.ts have those of the others. */
const HIRED: Readonly<Record<string, (n: number, k: number) => readonly [says: string, brief: string]>> = {
  fails: (n) => [`${hours(n)}. When he is out of cans in the night, he starts again: a step higher, with ${AGAIN} new ones.`, `${hours(n)}. Out of cans at night, he starts again a step higher.`],
  opens: (n) => [`${hours(n)}. Every morning another one of him sits down, if two seats are free.`, `${hours(n)}. Every morning another one of him sits down.`],
  rent: (n) => [`${hours(n)} for everybody in the room up there.`, `${hours(n)} for everybody in the room up there.`],
  poach: (n, k) => [`${hours(n)}. Every morning whoever up there has the fewest hours free signs, if it is ${GIVES * k} or less.`, `${hours(n)}. Every morning somebody up there signs who has ${GIVES * k} free hours or less.`],
};
const hired = (who: string, n: number, k: number): readonly [string, string] | undefined => (PEOPLE[who]!.hired === true ? HIRED[PEOPLE[who]!.odd ?? PEOPLE[who]!.does]?.(n, k) : undefined);
/** What somebody does each time they work. `side`: 0 for him, 1 to him. `eased`: how much less Doug's own work costs him for each step, by what he wears. */
export function jobOf(who: string, k: number, side: Side, eased = 0, higher: Higher = HIGHER_THERE): string {
  const { does, odd } = PEOPLE[who]!, one = numberOf(who, side), n = one * k, row = side === 1 ? "the room" : "your row", hand = side === 1 ? "Hands you" : "Hands over";
  if (who === ME) return ((costs) => `${hand} ${hours(n)}${costs > 0 ? `, and loses ${costs} patience every time, which no shrug helps. The evening you win costs him none` : ". It costs him no patience"}.`)(Math.max(0, 1 - eased) * k);
  const says = ((): string => {
    switch (does) {
      case "strike": return `${hand} ${hours(n)}.`;
      case "emails": return `Writes ${many(n, "email")}.`;
      case "calls": return `Makes ${many(n, "call")}. ${n > 1 ? "They ring" : "It rings"} until somebody ${side === 1 ? "up there picks up" : "in your row picks up, overnight too"}.`;
      case "shrug": return `Shrugs off ${n}.`;
      case "push": return `Everybody who hands over hours after this one hands over ${n} more for the rest of the day, and ${n} more again each time this one works.`;
      case "perEmail": return `${hand} ${hours(n)}, and ${k} more for every ${EMAILS.every} emails${side === 1 ? " the room writes that evening" : ""}.`;
      case "perCall": return `Picks up every phone. ${hand} ${hours(n)}, and ${n} more for each call.`;
      case "perShrug": return `${hand} ${hours(n)}, and ${k} more for every ${SHRUGS.every} ${side === 1 ? "they shrug" : "you shrug"} off.`;
      case "perHead": return `${hand} ${hours(n)}, and ${k} more for everybody in ${row}.`;
      case "perDay": return `${hand} ${hours(n)} for every day this fight has lasted.`;
      case "emailsPerCall": return `Picks up every phone. ${hand} ${hours(n)} and ${k} more for each email${side === 1 ? " of theirs" : ""}, and all of that again for each call.`;
      case "callsToEmails": return `Picks up every phone. Writes ${n} emails for each call, and ${n} when there is none.`;
      case "again": return `Whoever stands before this one works again${times(k)}.${PASSES}`;
      case "again2": return `The ${["", "one", "two", "three", "four"][higher.before]} before this one work again${times(grown(higher, "again", k))}.${PASSES}`;
      case "callsToWork": if (higher.calls === "all") return `Everybody else in ${row} works again${others(k)}. Picks up every phone: for each call ${k > 1 ? `${k} of them work` : "one of them works"} once more, from left to right, but nobody who makes calls.${PASSES}`;
        return `Picks up every phone. For each call, and at least ${["", "once", "twice", "three times", "four times"][higher.calls]}, somebody works again${times(k)}, from the first in ${row} on.`;
      // "Once, or every day?" (a player by hand, 2026-12-29).
      case "interns": return `Brings ${k > 1 ? `${k} Interns` : "an Intern"} along${side === 1 ? ", with a short week" : " each time this one works"}.`;
      case "cans": return side === 1 ? `Tomorrow you draw ${k > 1 ? "two cards" : "a card"} less.` : ((n) => `Everybody else gets ${n > 1 ? `${n} cans` : "a can"}${higher.works ? ", once a day, however often this one works" : ""}.`)(grown(higher, "cans", k));
      case "lift": if (higher.works) return `Whoever is on the lowest step goes up a step and works${times(grown(higher, "raises", k))}.${PASSES}`;
        return `Whoever is on the lowest step goes up ${k > 1 ? `${k} steps, one by one` : "a step"}.`;
      case "rent": return `${hand} ${hours(n)} for everybody in your row.`;
      case "debt": return `On day 1 he gave you 3 energy and 2 cards. On day ${DUE} he wants ${n} hours back, and every day after that ${n} more.`;
      case "poach": return `${hand} ${hours(n)}. Then whoever is on the highest step in your row changes sides.`;
      case "next": return `Does what whoever ${side === 1 ? "stands" : "sits"} after this one does.`;
      case "crunch": return `${hand} ${hours(n)}. Then everybody else in the room works again.`;
      default: return JOBS[does]!.says({ k, n, one, side, row, hand });
    }
  })();
  if (side === 0 && hired(who, n, k) !== undefined) return `${hand} ${hired(who, n, k)![0]}`;
  if (odd === "rises") return side === 0 && higher.row > 0 ? `${hand} ${hours(higher.row * k)}. Every morning everybody in your row goes up a step.` : `${says} Goes up a step every morning.`;
  if (side === 1 && odd === "fails") return `${says} His money lasts for ${MONEY_LASTS} days. Then he closes and starts something new: half of his week is free again, he goes up a step, and two new people come in if there is room. When his week is full he starts again too, twice, and with new money.`;
  if (side === 1 && odd === "opens") return `${says} There are two of them, and another one every ${OPENS === 3 ? "third" : `${OPENS}th`} day. All of them have to be full on the same day, or in the morning the full ones are half free again.`;
  return says;
}

/**
 * The same in his own row in as few words as say it, for the card somebody is where his people are cards (joins.ts): with seven of them in the hand
 * their words were too small to read, and the picture was a strip (a player by hand, 2026-12-29).
 */
export function briefly(who: string, k: number, higher: Higher): string {
  // Three players took one and found three in their row (2026-12-30).
  const up = k > 1 ? ` Sits down on step ${k}.` : "";
  return PEOPLE[who]!.several === undefined ? shortly(who, k, higher) + up : `${["", "", "Two", "Three", "Four", "Five"][PEOPLE[who]!.several!] ?? PEOPLE[who]!.several} of them. ${shortly(who, k, higher)}${up}`;
}
function shortly(who: string, k: number, higher: Higher): string {
  const { does, odd } = PEOPLE[who]!, one = numberOf(who, 0), n = one * k, /* What is the same for all who have others work stands in the note. */ whole = (): string => jobOf(who, k, 0, 0, higher).replace(PASSES, "");
  if (odd === "rises") return `Hands over ${hours(higher.row * k)}. Every morning your whole row goes up a step.`;
  if (hired(who, n, k) !== undefined) return hired(who, n, k)![1];
  switch (does) {
    case "push": return `Everybody after this one hands over ${n} more hours. It adds up each time this one works.`;
    case "perEmail": return `${hours(n)}, and ${k} more for every ${EMAILS.every} emails.`;
    case "calls": return `Makes ${many(n, "call")}, for whoever picks up.`;
    case "perCall": return `Picks up every phone. ${hours(n)}, and ${n} more for each call.`;
    case "perShrug": return `${hours(n)}, and ${k} more for every ${SHRUGS.every} you shrug off.`;
    case "perHead": return `${hours(n)}, and ${k} more for everybody in your row.`;
    case "perDay": return `${hours(n)} for every day of this fight.`;
    case "emailsPerCall": return `${hours(n)}, ${k} more for each email, and all of it again for each call.`;
    case "callsToEmails": return `Picks up every phone. ${n} emails for each call, or ${n} for none.`;
    case "callsToWork": return higher.calls === "all" ? `Everybody else works again${others(k)}. Picks up every phone: for each call ${k > 1 ? `${k} of them work` : "one of them works"} once more, but nobody who makes calls.` : whole();
    case "cans": return whole().replace(", however often this one works", "");
    case "next": return k > 1 ? `Does what whoever sits after this one does, on step ${k}.` : whole();
    case "interns": return `${k > 1 ? `${k} Interns come` : "An Intern comes"} along each time this one works.`;
    // "The card does not say that it is three of them" (a player on Hard, 2026-12-30).
    default: return JOBS[does]?.brief({ k, n, one, side: 0, row: "your row", hand: "Hands over" }) ?? whole();
  }
}

/** What a boss with such a job hands over for each step when nobody else is left in the room; null for one who hands over anyway. */
export const aloneOf = (who: string, k: number): string | null => (["emails", "calls", "shrug", "push", "callsToEmails", "again", "again2", "callsToWork", "interns", "cans", "lift"].includes(PEOPLE[who]!.does) ? `Alone in the room, hands you ${hours(ALONE_HANDS * k)}.` : null);

/** The glyphs of the fight (client/glyphs.tsx), and what stands between them. */
export type Sign = "hours" | "email" | "call" | "shrug" | "work-again" | "person" | "can" | "step" | "before" | "after" | "health" | "draw";
export type Bit = { readonly sign: Sign; readonly small?: true } | { readonly n: string } | { readonly mark: string };
const g = (sign: Sign): Bit => ({ sign }), t = (n: number | string): Bit => ({ n: String(n) }), o = (mark: string): Bit => ({ mark });
/** The same in signs, for the plate under somebody. */
export function signsOf(who: string, k: number, side: Side, eased = 0, higher: Higher = HIGHER_THERE): readonly Bit[] {
  const { does, odd } = PEOPLE[who]!, one = numberOf(who, side), n = one * k, more = k > 1 ? [t(k)] : [];
  if (PEOPLE[who]!.odd === "rises" && side === 0 && higher.row > 0) return [g("hours"), t(higher.row * k), o("+"), g("step")];
  if (who === ME) return eased >= 1 ? [g("hours"), t(n)] : [g("hours"), t(n), o(" "), g("health"), t(`−${k}`)];
  if (side === 0 && PEOPLE[who]!.hired === true && (odd === "opens" || odd === "fails" || does === "poach")) return [g("hours"), t(n), o("+"), g(odd === "fails" ? "step" : "person")];
  switch (does) {
    case "strike": return [g("hours"), t(n)];
    case "emails": return [g("email"), t(`+${n}`)];
    case "calls": return [g("call"), t(`+${n}`)];
    case "shrug": return [g("shrug"), t(`+${n}`)];
    case "push": return [g("hours"), t(`+${n}`), o("›")];
    case "perEmail": return [g("hours"), t(n), o("+"), t(k), o("/"), t(EMAILS.every), g("email")];
    case "perCall": return [g("hours"), t(n), o("×"), g("call")];
    case "perShrug": return [g("hours"), t(n), o("+"), t(k), o("/"), t(SHRUGS.every), g("shrug")];
    case "perHead": return [g("hours"), t(n), o("+"), ...more, g("person")];
    case "perDay": return [g("hours"), t(n), o("× day")];
    case "emailsPerCall": return [g("hours"), t(n), o("+"), ...more, g("email"), o("×"), g("call")];
    case "callsToEmails": return [g("call"), o("›"), g("email"), t(n)];
    case "again": return [g("before"), g("work-again"), ...more];
    case "again2": return [g("before"), g("before"), g("work-again"), ...(grown(higher, "again", k) > 1 ? [t(grown(higher, "again", k))] : [])];
    case "callsToWork": if (higher.calls === "all") return [g("work-again"), ...(k > 1 ? [t(`+${k - 1}`)] : []), o("+"), g("call")];
      return [g("call"), o("›"), g("work-again"), ...more];
    case "interns": return [g("person"), t(`+${k}`)];
    case "cans": return side === 1 ? [g("draw"), t(`−${Math.min(2, k)}`)] : [g("can"), t(`+${grown(higher, "cans", k)}`)];
    case "lift": return [g("step"), t(`+${grown(higher, "raises", k)}`), ...(higher.works ? [g("work-again")] : [])];
    case "rent": return [g("hours"), t(n), o("×"), g("person")];
    case "debt": return side === 1 ? [o(`day ${DUE}`), g("hours"), t(n)] : [g("hours"), t(n)];
    case "poach": return [g("hours"), t(n), o("+"), g("person")];
    case "next": return [o("="), g("after")];
    case "crunch": return [g("hours"), t(n), o("+"), g("work-again")];
    default: return JOBS[does]!.signs({ k, n, one, side, row: side === 1 ? "the room" : "your row", hand: side === 1 ? "Hands you" : "Hands over" });
  }
}
