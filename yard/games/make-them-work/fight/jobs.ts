// What the people of acts 2 and 3 do. Whoever came later than the first days has their job here and not in the long lists of rules.ts and says.ts: one entry
// for each, with its rule, its words and its signs. The people themselves, and the buildings they are in, stand in act2.ts and act3.ts.

import { ACT2_JOBS } from "./act2.ts";
import { ACT3_JOBS } from "./act3.ts";
import { ACT4_JOBS } from "./act4.ts";
import { ACT4B_JOBS } from "./act4b.ts";
import type { Due, Fight, Log, Man, Side, Table } from "./rules.ts";
import type { Bit } from "./says.ts";
import type { Asked } from "./survey.ts";

/** What a job acts with: whoever does it, on which side, on which step, and the hands of the rules. */
export type Hands = {
  readonly f: Fight; readonly side: Side; readonly m: Man;
  /** The step they are on, and their number for one step (people.ts `n`). */
  readonly k: number; readonly n: number;
  /** Everybody on their side, in order; whoever is at it from upstairs is the last. */
  readonly row: readonly Man[];
  readonly ev: Log;
  hand(hours: number): void;
  /** How many of them stand on this place, and so many hours from each of them. */
  readonly many: number;
  handEach(hours: number): void;
  /** So many more of somebody on the place they have, and so many new ones of a kind that comes in numbers, with those who are there already. */
  gains(q: Man, n: number): void;
  brings(who: string, n: number): void;
  make(what: keyof Table, n: number): void;
  /** Has somebody of the row work, because of them. */
  works(q: Man): void;
  up(q: Man, n: number): void;
  /** From now on `b` works whenever `a` does. */
  pair(a: Man, b: Man): void;
  /** Something of theirs is due later: it stands on them until then. */
  books(what: Omit<Due, "by">): void;
  /** Asks him something (survey.ts). */
  ask(what: Asked): void;
  /** Whether nobody has a place there any more: all of the room's taken, or no seat of his row free. */
  full(): boolean;
  /** Has everybody else in the row work so many times. That happens once: whoever they set off with it has nobody work this way. */
  everyone(times: number): void;
  /** Whatever comes at this side is put off until tomorrow, up to so many hours. */
  putsOff(side: Side, n: number): void;
  /** So many hours as they are: what lies on the table and what everything is worth in this place is in them already. */
  same(n: number): void;
  /** Whoever is highest on that side: but for Doug, and for the boss. */
  highest(side: Side): Man | null;
  /** A number under `n`, by the dice of the fight. */
  chance(n: number): number;

  // What an answer can come to.
  /** Somebody comes up to the others in the room, or waits upstairs if it is full; in his row they sit down. */
  comes(who: string, step: number, /** It is a copy of one of his (act4.ts). */ copied?: boolean): void;
  /** So much patience is gone, which no shrug helps. */
  hurts(n: number): void;
  /** A patience for how often this one of his has worked today. */
  fine(who: Man): void;
  cards(n: number): void;
  energy(n: number): void;
  /** So many cans for everybody in his row who is awake, or none for anybody any more. */
  cans(n: number | null): void;
  /** One of his and one of theirs change places. */
  swaps(his: Man | null, theirs: Man | null): void;
  home(m: Man): void;
  /** They do nothing for the rest of the day. */
  sleeps(m: Man): void;
  /** His row turns round, whoever sat last sits first: once a morning, however many up there want it. */
  turns(): void;
  /** Whoever of his has handed over the most today is kept up all night, and sleeps tomorrow: nobody, where nobody has, or where nobody sleeps tomorrow. */
  guest(): void;
  /** The hours of whoever of his has handed over the most today. */
  best(): number;
  /** So many hours for each in the room, and for him, if it is not said that he has none. */
  everybody(n: number, him?: boolean): void;
};
/** What its words are made of: `n` is their number for the step they are on, `one` for one step. */
export type Say = { readonly k: number; readonly n: number; readonly one: number; readonly side: Side; readonly row: "the room" | "your row"; readonly hand: "Hands you" | "Hands over" };
export type Job = {
  /** What they do each time they work. */
  readonly run: (h: Hands) => void;
  /** It hands over hours by itself: a boss with it hands over none besides (`BOSS_HANDS`). */
  readonly hands?: true;
  /** It grows with the days by itself: a boss with it does not go up a step every morning. */
  readonly clock?: true;
  /** They work from home: in the room's building from upstairs too, before anybody can hand them anything. */
  readonly home?: true;
  /**
   * Up there: of what one person of his row hands over in a day no more comes that day than half of the boss's week has, and the rest tomorrow evening (rules.ts `mark`). On Hard from upstairs too, and `afar` is what stands in their window for it.
   * Nothing is lost by it, and a row of which several do the work is hardly held up. Two of three strong lists won act 3 in one great day after the other, by one person each, and no evening of a room ever came (31 December 2026).
   */
  readonly most?: true; readonly afar?: readonly Bit[];
  /** They are the first at it in the evening, wherever they stand. */
  readonly first?: true;
  /** It sets others off: where there is nobody to set off, its sign is pale. */
  readonly sets?: true;
  /** Every morning, the first too, once everybody is there and the cards are dealt: what they ask him. */
  readonly dawn?: (h: Hands) => void;
  /** Every morning but the first, before anything is dealt; also from upstairs, if they are at it from there. */
  readonly morning?: (h: Hands) => void;
  /** At the end of the day, once theirs have worked; not for those upstairs and in the room on a day the horn has taken from them. */
  readonly evening?: (h: Hands) => void;
  /** Somebody else has just left their row for good: in the room whoever signs, in his row whoever goes home or is taken back. `at`: where they were, and so whoever is there now came after them. */
  readonly leaves?: (h: Hands, gone: Man, at: number) => void;
  /** They do it once a day, however often they work: nothing is said of how often that is. */
  readonly once?: true;
  /** Another week of theirs has just begun, in the middle of whatever filled the last one. */
  readonly renews?: (h: Hands) => void;
  /** Nobody gets past them: as long as they are in the room his hours go to them, and no card is let go on anybody else. */
  readonly gate?: true;
  /** In his row: so many hours a day that are meant for him go to them first, by the step they are on. They write an email about each. */
  readonly takes?: (m: Man) => number;
  /** Whoever leaves is there again the next morning: in the room another one like them, in his row they themselves, if there is a seat. */
  readonly back?: true;
  /** As long as they are at it: so many hours less of each thing that is handed to their side, by their number. */
  readonly less?: (m: Man, n: number, /** Theirs. */ side: Side) => number;
  /** Hours have come over them, or he has answered what they asked: whether more follows from it. */
  readonly landed?: (h: Hands) => void;
  /** At the top, with a full week: whether something is still to come before they sign. */
  readonly holds?: (f: Fight, m: Man) => boolean;
  /** At the top: when a week of theirs is full they go home for the day, and the next one begins in the morning. `doubles`: each new week of theirs is twice as long as the one before, and they hand over twice as much in it. */
  readonly daily?: true; readonly doubles?: true;
  /** They go by what each of his has handed over today, and how often each has worked (rules.ts `tally`). */
  readonly counts?: true;
  /** One of his has just worked, and they are up there and see it. */
  readonly fines?: (h: Hands, who: Man) => void;
  /** Somebody else in their row has just done their job once. */
  readonly worked?: (h: Hands, who: Man) => void;
  /** What they do, as a sentence; in as few words as say it, for the card they are in his hand; and in signs. */
  readonly says: (x: Say) => string;
  readonly brief: (x: Say) => string;
  readonly signs: (x: Say) => readonly Bit[];
  /** What stands over them as the turn is now, where they hand over no hours; absent: nothing. */
  readonly now?: (f: Fight, m: Man, side: Side, /** The free seats of his row. */ free: number) => readonly Bit[];
  /** What they say aloud, as the row is now. */
  readonly aside?: (f: Fight, m: Man, side: Side) => string | null;
  /** What their note says besides, of this very moment. */
  readonly notes?: (f: Fight, m: Man, side: Side) => readonly string[];
};
export const JOBS: Readonly<Record<string, Job>> = { ...ACT2_JOBS, ...ACT3_JOBS, ...ACT4_JOBS, ...ACT4B_JOBS };
