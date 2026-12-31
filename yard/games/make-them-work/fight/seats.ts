// What is said of the seats of his row and of who starts a fight, and of whoever goes onto his list after one: for the page (joins-page.tsx) and for whoever plays by a command line
// (packages/players/src/work).

import { HERO } from "../content/who.ts";
import { CHOICE, type Now, TUNE, dayOff, inWords, offRule, seatsTaken, spared, starters, whoOf } from "./joins.ts";
import { amid, inSentence } from "./people.ts";
import { type Fight, allRest, freeSeats } from "./rules.ts";

/** Who of them is there, and when, in the numbers of this list with whoever is taken now: what one more would change "is not said" (a player at a desk, 2026-12-30). */
export function withOneMore(n: number, o: Now): string {
  if (n === 1) return "Whoever you take is there as every fight begins, and costs nothing.";
  const k = Math.min(starters(n), n - spared(n));
  // With four people the two who did not start are all there is to choose from.
  return `With one more you have ${inWords(n)} people. As a fight begins ${n - starters(n) <= k ? `${inWords(k)} of them ${k === 1 ? "starts" : "start"}` : `you choose ${inWords(k)} who start`}, for nothing. ${offRule(n, o)} Another one comes up every morning.`;
}
/** Some of his people in a sentence, as it begins or not. */
const listed = (some: readonly string[], begins = true): string => some.map((w, i) => (i === 0 && begins ? inSentence(w) : some.indexOf(w) < i ? amid(w).replace(/^the /, "the other ") : amid(w))).join(", ").replace(/, ([^,]+)$/, " and $1");
/** Who has the day off in the next fight, by name, and who besides if he takes one more: with a fourth one the second best can be spared too. */
export function offNext(o: { readonly deck: readonly { readonly uid: string; readonly id: string }[]; readonly own: { readonly started?: readonly string[] } }): string {
  const his = o.deck.filter((c) => whoOf(c.id) !== null), off = (more: readonly string[]): readonly string[] => dayOff([...his.map((c) => c.uid), ...more], o.own.started ?? []).map((uid) => whoOf(his.find((c) => c.uid === uid)!.id)!);
  const now = off([]), then = off(["one more"]).slice(now.length), has = (some: readonly string[]): string => (some.length === 1 ? "has" : "have");
  return now.length === 0 ? (then.length === 0 ? "" : `If you take one more, ${listed(then, false)} ${has(then)} the day off in the next fight.`) : `${listed(now)} ${has(now)} the day off in the next fight${then.length === 0 ? "" : `, and if you take one more so ${has(then)} ${listed(then, false)}`}.`;
}
/** Under somebody who would go onto his list: the seats they take, and how many of them he has. */
export const alsoHas = (who: string, has: number): string => ((seats) => [...(seats > 1 ? [`${has > 0 ? "" : "takes "}${seats} seats`] : []), ...(has > 0 ? [has === 1 ? "one on your list" : `${has} on your list`] : [])].join(", "))(seatsTaken(who));
/** Who is not among them, and why. */
const rests = (f: Fight): string => ((who) => (who.length === 0 ? "" : `${listed(who)} ${allRest(f) ? "worked in" : "started"} the last fight, and ${who.length === 1 ? "has" : "have"} the day off. `))((f.resting ?? []).flatMap((uid) => whoOf(f.cards.find((c) => c.uid === uid)?.id ?? "") ?? []));
/** How many he still chooses of those who came up: no more than there are in his hand. */
export const chooses = (f: Fight): number => Math.min(f.gratis ?? 0, f.hand.filter((uid) => whoOf(f.cards.find((c) => c.uid === uid)?.id ?? "") !== null).length);
/** How many seats are free, whoever is on their way home counted out, and how many of his people he still sets down for nothing. */
export const seatsNow = (f: Fight): { readonly free: number; readonly some: number } => ({ free: Math.max(0, freeSeats({ ...f, crew: f.crew.filter((m) => m.going !== true) })), some: freeSeats(f) > 0 ? chooses(f) : 0 });
export const seatsWord = (f: Fight): string => (({ free, some }) => (some > 0 ? `CHOOSE ${some === 1 ? "WHO STARTS" : `${some} WHO START`}` : free === 0 ? "NO SEAT FREE" : `${free} ${free === 1 ? "SEAT" : "SEATS"} FREE`))(seatsNow(f));
export const seatsNote = (f: Fight): { readonly title: string; readonly line: string } => (({ free, some }) => ({ title: free === 0 ? "No seat is free" : `${free} ${free === 1 ? "seat is" : "seats are"} free`, line: `${some === 0 ? "" : `${CHOICE(some)} ${rests(f)}`}Your row has ${f.rules["seats"]! + (f.stands.chairs ?? 0)}. White collar takes one, whoever is higher up ${TUNE.takes.executive}. Whoever signs needs a seat too: an Intern gives theirs up, and else they work once and go home. Anybody but ${HERO} goes home if you drag them onto your cards.` }))(seatsNow(f));
