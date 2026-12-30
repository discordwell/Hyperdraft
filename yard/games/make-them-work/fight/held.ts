// What is said of a card in his hand and of one that lies on his table, for the page (page.tsx) and for whoever plays by a command line (packages/players/src/work).

import { tooDear } from "../../../packages/shell/src/ui/hand/words.ts";
import { words } from "../content/words.ts";
import { stays } from "./cards.ts";
import { ALL as CARDS, alsoSays, higherIn, seatsOf, whoOf } from "./joins.ts";
import { amid, inSentence } from "./people.ts";
import { showsNew } from "./read.ts";
import { type Fight, type Man, type Missing, cardOf, costOf as costNow, foremost, forNothing, freeSeats, highest, hasSeat, idle, offerNow, reviewerOf } from "./rules.ts";
import { jobOf } from "./says.ts";

/** Of whom a card speaks that says "the highest": of several who are level it is one, and he is shown (two players by hand, 2026-12-29). */
const HIGHEST: Readonly<Record<string, (f: Fight) => Man | null>> = { month: highest, highest, thread: highest, party: foremost };
export const highestFor = (f: Fight, id: string | undefined): Man | null => (id === undefined ? null : ((v) => (v === undefined ? null : HIGHEST[v]!(f)))(CARDS[id]?.does.map((u) => u.v).find((v) => HIGHEST[v] !== undefined)));
/** Why a card that can be paid for can't be played now. */
const IDLE: Readonly<Record<Missing | "nobody", string>> = {
  emails: "You have too few emails for it.", desks: "No seat in your row is free.", rivals: "Nobody in your row outdoes anybody.", signed: "Nobody has signed today.", sleepers: "Nobody in your row sleeps.", awake: "Everybody in your row sleeps.",
  steps: "Nobody in your row is on the first step.", cans: "Nobody has cans enough for it.", row: "There are too few in your row for it.", nobody: "There is nobody it would do anything for now.",
};
/** What a card says besides that lies on the table from then on; and whom one can't outdo: two players had counted on a chain of three, and two of them had the same job (2026-12-30). On the card it was a line too much for a phone. */
const ONE_ONLY = "One can only outdo one, and the new one takes the place of whoever it was until now.", STAYS = "It stays until the fight is over.", SAME_JOB = "Nobody outdoes somebody with the same job: then it is the next one before him.";
export const noteOf = (id: string): string => [...(CARDS[id]?.does.some((u) => HIGHEST[u.v] !== undefined) ? [LEFTMOST] : []), ...(stays(id) ? [STAYS] : []), ...(id === "seating" || id === "openplan" ? [SAME_JOB] : []), ...(id === "team" ? [ONE_ONLY] : [])].join(" ");
const LEFTMOST = "Of several on the same step it is the first from the left.";
/** Whether it shows him something new, and so can't be taken back: with Fingerless Gloves on the last card of the hand draws one, and nothing had said so before UNDO was gone (a player on Hard, 2026-12-30). */
export const SHOWS = "A new card is drawn then, so you can't undo it.";
/** Why nobody can sit down now (joins.ts). */
const noSeat = (f: Fight, who: string): string => ((n, free) => (free === 0 ? "Every seat in your row is taken." : `${inSentence(who)} takes ${n} seats, and ${free === 1 ? "one is" : `${free} are`} free.`))(seatsOf(f, who), freeSeats(f));
/** Whether a card has two of his trade places, and not one outdo the other. */
export const swaps = (f: Fight, uid: string | undefined): boolean => uid !== undefined && CARDS[cardOf(f, uid).id]!.does[0]!.v === "swap";
/** What is said besides of a card, where it is somebody: that no seat is free for them. */
export const noSeatFor = (f: Fight, uid: string): string | null => ((who) => (who === null || hasSeat(f, who) ? null : noSeat(f, who)))(whoOf(cardOf(f, uid).id));
export const DAY_OFF = "Started the last fight, and has the day off. Comes up another morning.";

/** A card's words with what they come to in the row as it is now: "I have to count heads and multiply every time" (a player by hand, 2026-12-28). */
export const textNow = (f: Fight, uid: string, text: string, phone: boolean): string => ((most) => (most === null || whoOf(cardOf(f, uid).id) !== null ? text : phone ? text.replace(/at most (\d+) (.*?) for each.*$/, `at most ${most} $2.`) : text.replace(/at most (\d+) (.*?) for each/, `at most ${most} $2, $1 for each`)))(offerNow(f, uid));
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
  return `${jobOf(who, level + 1, 0, 0, higherIn(f))}${alsoSays(who, forNothing(f, uid))}${play !== undefined && showsNew(f, play) ? ` ${SHOWS}` : ""}${hasSeat(f, who) || play === undefined ? "" : " No seat is free: let go on somebody, and that one goes home."}`;
}

/** What is said besides of a card that lies on the table. */
export function stayNote(f: Fight, uid: string): readonly string[] {
  const { id } = cardOf(f, uid), him = highestFor(f, id);
  return [...(him === null ? [] : [`The highest is ${amid(him.who)} now.`]), ...(id === "tomorrow" && (f.last ?? []).length > 0 ? [`Back tomorrow: ${f.last!.map((x) => words.name(cardOf(f, x).id)).join(" and ")}.`] : [])];
}
/** What a Peer Reviewer does to the card he plays next: of `uid`, the one he holds, and else of whichever it is; null where nobody does. */
export function reviewSays(f: Fight, uid: string | undefined): string | null {
  if (reviewerOf(f) === null || f.hand.length === 0) return null;
  const cost = uid === undefined ? 0 : (costNow(f, uid) ?? 0);
  return uid === undefined ? "Peer review: today's first card comes back and does nothing, and its energy is gone" : `${words.name(cardOf(f, uid).id)} comes back and does nothing${cost > 0 ? `, and ${cost} energy is gone` : ""}`;
}
