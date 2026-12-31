// What is said of a card in his hand and of one that lies on his table, for the page (page.tsx) and for whoever plays by a command line (packages/players/src/work).

import { tooDear } from "../../../packages/shell/src/ui/hand/words.ts";
import { words } from "../content/words.ts";
import { dropOn, inAnyOrder } from "./cards.ts";
import { ALL as CARDS, alsoSays, higherIn, inWords, seatsOf, spared, whoOf } from "./joins.ts";
import { amid, inSentence } from "./people.ts";
import { SHOWS, noteOf } from "./notes.ts";
import { showsNew } from "./read.ts";
import { TOP, type Fight, type Man, type Missing, allRest, cardOf, costOf as costNow, firstCans, foremost, forNothing, freeSeats, highest, hasSeat, idle, offerNow, reviewerOf, toRead } from "./rules.ts";
import { PASSES } from "./act3.ts";
import { passesNow } from "./board-says.ts";
import { jobOf } from "./says.ts";

/** Of whom a card speaks that says "the highest": of several who are level it is one, and he is shown (two players by hand, 2026-12-29). Where they go up a step it is the next one if they stand on the last. */
const HIGHEST: Readonly<Record<string, (f: Fight) => Man | null>> = { month: highest, highest, standup: highest, nepotism: highest, party: foremost };
export const highestFor = (f: Fight, id: string | undefined): Man | null => (id === undefined ? null : ((v) => (v === undefined ? null : HIGHEST[v]!(f)))(CARDS[id]?.does.map((u) => u.v).find((v) => HIGHEST[v] !== undefined)));
/**
 * Who that is now, in a sentence; null for a card that does not speak of the highest. Two cards named two people beside one another, "The highest is Bryce now" and "The highest is the Peer Reviewer now", for the one of them
 * looked for somebody who could still go up and did not say so (a player on Hard, 2026-12-30).
 */
export function highestSays(f: Fight, id: string | undefined, called: (m: Man) => string = (m) => amid(m.who)): string | null {
  const him = highestFor(f, id), top = foremost(f);
  return him === null ? null : him === top ? `The highest is ${called(him)} now.` : `The highest is ${called(top)}, and nobody goes higher than step ${TOP}: so it is the next one, ${called(him)}.`;
}
/** The same in a word or two, over their head. */
export const highestTag = (f: Fight, m: Man, phone: boolean): string => (m === foremost(f) || foremost(f).id === m.id ? (phone ? "highest" : "the highest") : phone ? "next" : "the next highest");
/** Why a card that can be paid for can't be played now. */
const IDLE: Readonly<Record<Missing | "nobody", string>> = {
  emails: "You have too few emails for it.", desks: "No seat in your row is free.", rivals: "Nobody in your row outdoes anybody.", signed: "Nobody has signed today.", sleepers: "Nobody in your row sleeps.", awake: "Everybody in your row sleeps.",
  steps: "Nobody in your row is on the first step.", cans: "Nobody has cans enough for it.", row: "There are too few in your row for it.", fridge: "You hold nothing from your fridge.", nobody: "There is nobody it would do anything for now.",
};
/** Why nobody can sit down now (joins.ts). */
const noSeat = (f: Fight, who: string): string => ((n, free) => (free === 0 ? "Every seat in your row is taken." : `${inSentence(who)} takes ${n} seats, and ${free === 1 ? "one is" : `${free} are`} free.`))(seatsOf(f, who), freeSeats(f));
/** Where a card for somebody goes that is let go on nobody: to the only one there is, or to whoever goes first. `plays`: the ways to play it. */
export const aimsAt = (f: Fight, uid: string, plays: readonly string[]): string | undefined =>
  whoOf(cardOf(f, uid).id) !== null || dropOn(cardOf(f, uid).id) === "two" || plays.length === 0 || plays.some((k) => k.split(":").length === 2) ? undefined : plays.length === 1 ? plays[0] : plays.find((k) => f.room.some((m) => m.id === f.aim[0]) && Number(k.split(":").at(-1)) === f.aim[0]);
/** What is asked over the first of two, by what the card does with them. */
const SECOND: Readonly<Record<string, string>> = { swap: "trades places with?", mutual: "and who else?" };
const doing = (f: Fight, uid: string | undefined): string => (uid === undefined ? "" : CARDS[cardOf(f, uid).id]!.does[0]!.v);
export const second = (f: Fight, uid: string | undefined): string => SECOND[doing(f, uid)] ?? "outdoes whom?";
export const swaps = (f: Fight, uid: string | undefined): boolean => uid !== undefined && inAnyOrder(cardOf(f, uid).id);
/** What is said besides of a card, where it is somebody: that no seat is free for them. */
export const noSeatFor = (f: Fight, uid: string): string | null => ((who) => (who === null || hasSeat(f, who) ? null : noSeat(f, who)))(whoOf(cardOf(f, uid).id));
export const dayOffSays = (f: Fight): string => `${allRest(f) ? "Worked in" : "Started"} the last fight, and has the day off. Comes up another morning.`;
/**
 * What setting somebody down takes besides: the next fight's day off, said of exactly those who will have it (five players on Hard had read it on all three of theirs through whole runs, and nobody ever had it, 31 December 2026).
 * Where not all of them can be spared it says who will: whoever does the most hours.
 */
export function restsNext(f: Fight, uid: string): string {
  const all = allRest(f), n = f.cards.filter((c) => whoOf(c.id) !== null).length, k = spared(n), left = f.gratis ?? 0;
  if (k === 0 || (!all && left === 0)) return "";
  if ((f.started ?? []).length + Math.max(1, left) <= k) return " Has the day off in the next fight.";
  // Whoever has it today comes after all others then.
  return f.resting?.includes(uid) === true ? "" : ` Of those who ${all ? "work in this fight" : "start"}, ${k === 1 ? "whoever does the most hours has" : `the ${inWords(k)} who do the most hours have`} the day off in the next.`;
}

/** What of a card's words is another number in this very fight: "I have to count heads and multiply every time" (a player by hand, 2026-12-28). A phone has no room for how it comes about. */
const NOW: Readonly<Record<string, (f: Fight, uid: string, text: string, phone: boolean) => string>> = {
  offer: (f, uid, text, phone) => ((most) => (phone ? text.replace(/at most (\d+) (.*?) for each.*$/, `at most ${most} $2.`) : text.replace(/at most (\d+) (.*?) for each/, `at most ${most} $2, $1 for each`)))(offerNow(f, uid)),
  thread: (f, _uid, text) => text.replace(/\d+(?= hours| emails)/g, (n) => String(Number(n) + (f.thread ?? 0))),
};
export const textNow = (f: Fight, uid: string, text: string, phone: boolean): string => ((c) => (whoOf(c.id) !== null ? text : (NOW[CARDS[c.id]!.does[0]!.v]?.(f, uid, text, phone) ?? text)))(cardOf(f, uid));
/** Why a card that nothing can be done with now can't be played. */
export function whyNow(f: Fight, uid: string): string {
  const { id } = cardOf(f, uid), most = offerNow(f, uid), who = whoOf(id);
  return tooDear(costNow(f, uid) ?? 0, f.energy) ?? (who !== null ? noSeat(f, who) : most === null ? IDLE[idle(f, uid) ?? "nobody"] : `Today somebody with at most ${most} free hours signs, ${f.room.some((x) => !x.full && x.free <= most) ? "but no boss does" : "and nobody up there has so few"}.`);
}
/** What its note says besides what stands on it. `play`: a way to play it, where there is one. */
export const moreNow = (f: Fight, uid: string, play: string | undefined): string => [noteOf(cardOf(f, uid).id), ...(play !== undefined && showsNew(f, play) ? [SHOWS] : [])].filter((x) => x !== "").join(" ");
/** All of its note, `text` being what stands on it; undefined where that is all. */
export function ruleNow(f: Fight, uid: string, text: string, play: string | undefined): string | undefined {
  const { id, level } = cardOf(f, uid), who = whoOf(id), more = moreNow(f, uid, play);
  if (who === null) return more === "" ? undefined : `${text} ${more}`;
  return `${jobOf(who, level + 1, 0, 0, higherIn(f)).replace(PASSES, passesNow(f, f.crew, 0))}${alsoSays(who, forNothing(f, uid), firstCans(f))}${restsNext(f, uid)}${play !== undefined && showsNew(f, play) ? ` ${SHOWS}` : ""}${hasSeat(f, who) || play === undefined ? "" : " No seat is free: let go on somebody, and that one goes home."}`;
}

/** What is said besides of a card that lies on the table. */
export function stayNote(f: Fight, uid: string): readonly string[] {
  const { id } = cardOf(f, uid), him = highestSays(f, id);
  return [...(him === null ? [] : [him]), ...(id === "receipts" && f.desk[0].emails > 0 ? [`This evening that is ${toRead(f).toLocaleString("en-US")} hours for each of them.`] : []), ...(id === "tomorrow" && (f.last ?? []).length > 0 ? [`Back tomorrow: ${f.last!.map((x) => words.name(cardOf(f, x).id)).join(" and ")}.`] : [])];
}
/** What a Peer Reviewer does to the card he plays next: of `uid`, the one he holds, and else of whichever it is; null where nobody does. */
export function reviewSays(f: Fight, uid: string | undefined): string | null {
  if (reviewerOf(f) === null || f.hand.length === 0) return null;
  const cost = uid === undefined ? 0 : (costNow(f, uid) ?? 0);
  return uid === undefined ? "Peer review: today's first card comes back and does nothing, and its energy is gone" : `${words.name(cardOf(f, uid).id)} comes back and does nothing${cost > 0 ? `, and ${cost} energy is gone` : ""}`;
}
