// What is said of the seats of his row and of who starts a fight, and of whoever goes onto his list after one: for the page (joins-page.tsx) and for whoever plays by a command line
// (packages/players/src/work).

import { HERO } from "../content/who.ts";
import { CHOICE, TUNE, inWords, seatsTaken, starters, whoOf } from "./joins.ts";
import { amid, inSentence } from "./people.ts";
import { type Fight, allRest, freeSeats } from "./rules.ts";

/** Who of them is there, and when, in the numbers of this list with whoever is taken now: what one more would change "is not said" (a player at a desk, 2026-12-30). */
export function withOneMore(n: number, o: { readonly difficulty: string; readonly act: number }): string {
  const k = starters(n);
  if (n === 1) return "Whoever you take is there as every fight begins, and costs nothing.";
  const has = `With one more you have ${inWords(n)} people.`;
  if (k === n) return `${has} ${n === 2 ? "Both" : "All of them"} are there as every fight begins, for nothing.`;
  return `${has} As a fight begins you choose ${k === 1 ? "who starts" : `${inWords(k)} who start`}, for nothing${n >= 2 * k ? `; whoever ${o.difficulty === "hard" && TUNE.hard.rest[o.act - 1]! > 0 ? "worked in" : "started"} the last one has the day off` : ""}. Another one comes up every morning.`;
}
/** Under somebody who would go onto his list: the seats they take, and how many of them he has. */
export const alsoHas = (who: string, has: number): string => ((seats) => [...(seats > 1 ? [`${has > 0 ? "" : "takes "}${seats} seats`] : []), ...(has > 0 ? [has === 1 ? "one on your list" : `${has} on your list`] : [])].join(", "))(seatsTaken(who));
/** Who is not among them, and why. */
const rests = (f: Fight): string => ((who) => (who.length === 0 ? "" : `${who.map((w, i) => (i === 0 ? inSentence(w) : amid(w))).join(" and ")} ${allRest(f) ? "worked in" : "started"} the last fight, and ${who.length === 1 ? "has" : "have"} the day off. `))((f.resting ?? []).flatMap((uid) => whoOf(f.cards.find((c) => c.uid === uid)?.id ?? "") ?? []));
/** How many he still chooses of those who came up: no more than there are in his hand. */
export const chooses = (f: Fight): number => Math.min(f.gratis ?? 0, f.hand.filter((uid) => whoOf(f.cards.find((c) => c.uid === uid)?.id ?? "") !== null).length);
/** How many seats are free, whoever is on their way home counted out, and how many of his people he still sets down for nothing. */
export const seatsNow = (f: Fight): { readonly free: number; readonly some: number } => ({ free: Math.max(0, freeSeats({ ...f, crew: f.crew.filter((m) => m.going !== true) })), some: freeSeats(f) > 0 ? chooses(f) : 0 });
export const seatsWord = (f: Fight): string => (({ free, some }) => (some > 0 ? `CHOOSE ${some === 1 ? "WHO STARTS" : `${some} WHO START`}` : free === 0 ? "NO SEAT FREE" : `${free} ${free === 1 ? "SEAT" : "SEATS"} FREE`))(seatsNow(f));
export const seatsNote = (f: Fight): { readonly title: string; readonly line: string } => (({ free, some }) => ({ title: free === 0 ? "No seat is free" : `${free} ${free === 1 ? "seat is" : "seats are"} free`, line: `${some === 0 ? "" : `${CHOICE(some)} ${rests(f)}`}Your row has ${f.rules["seats"]! + (f.stands.chairs ?? 0)}. White collar takes one, whoever is higher up ${TUNE.takes.executive}. Whoever signs needs a seat too: an Intern gives theirs up, and else they work once and go home. Anybody but ${HERO} goes home if you drag them onto your cards.` }))(seatsNow(f));
