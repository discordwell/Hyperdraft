// The first fight's lesson: six steps on the real board, one at a time (lesson.tsx draws them). A step is over once it is
// done, by whatever way; one that cannot be done now lets the next come first, and where none can, nothing is said.
//   lay        a card laid on an empty carriage: first, and asked for until it is done, since a new player plays every card
//              and lays none, and the train is nothing without it (74 runs read, 2026-12-23)
//   foe        a card played at a foe
//   end        the turn ended, once no card of the hand can go anywhere more
//   after      the health Daisy will have, from the next turn on; read, and over with the next card
//   highball   the lever's second notch, once it can be paid and a carriage activates
//   wide       its last, when the page's own forecast has it win the fight, or in the fourth turn; read, as `after`
// What is done stands on this device (slice.tsx `device`), so UNDO, a reload and the next fight ask for no step again.
// Pure: what the page shows of it follows from the observation and the steps done.

import { parsePayload } from "../mechanics/train/payload.ts";
import type { Local, LtAction, LtObs } from "./shape.tsx";
import { encounterOf, endsOf, laysOf, playsOf } from "./table.tsx";

export const STEPS = ["lay", "foe", "end", "after", "highball", "wide"] as const;
export type Step = (typeof STEPS)[number];

/** `over`: done or skipped, for good. `again`: the player asked for it, on a device that has had it. */
export type Lesson = { readonly done: readonly Step[]; readonly over?: true; readonly again?: true };

/** The turn that shows Wide open whatever it would do. */
const WIDE_BY = 4;
/** The steps there is nothing to do for but look: over with the next card, or the turn's end. */
const READ: readonly Step[] = ["after", "wide"];

/** Whether a run stands in the fight the lesson begins in: its first, on the first day. */
const begins = (o: LtObs): boolean => o.start === undefined && o.inner.run.act === 1 && o.inner.run.day === 1 && encounterOf(o) !== null;

/** The step that stands now, or null: no fight, a choice the game waits on, or no step left that can be done. */
export function stepNow(o: LtObs, lesson: Lesson | undefined): Step | null {
  const enc = encounterOf(o);
  const fight = o.fight;
  if (lesson === undefined || lesson.over === true || enc === null || fight === null || enc.pending !== null || o.start !== undefined) return null;
  const ends = endsOf(o.legal);
  const hand = enc.hand.map((c) => c.uid as unknown as number);
  const plays = hand.flatMap((uid) => playsOf(o.legal, uid));
  const lays = hand.flatMap((uid) => laysOf(o.legal, uid));
  // One a foe has climbed on sits out: with no other there is nothing to pull the lever further for.
  const rides = fight.train.flatcars.some((f) => f.card !== null && f.sits === null);
  const can: Readonly<Record<Step, boolean>> = {
    wide: ends.wide !== null && rides && (fight.wide?.won === true || enc.turn >= WIDE_BY),
    after: lesson.done.includes("end") && fight.end !== null && (fight.end.daisy.sure || fight.end.daisy.falls),
    foe: plays.some((p) => p.target !== null),
    lay: lays.some((l) => l.over !== true),
    end: ends.endTurn !== null && plays.length === 0 && lays.length === 0,
    highball: ends.highball !== null && rides && lesson.done.includes("end"),
  };
  return (["wide", "after", "lay", "foe", "end", "highball"] as const).find((s) => can[s] && !lesson.done.includes(s)) ?? null;
}

/** What an action does of the lesson. */
function doneBy(a: LtAction): readonly Step[] {
  if (a.t === "lay") return ["lay"];
  if (a.t !== "inner") return [];
  if (a.action.t === "play") return a.action.target === null ? [] : ["foe"];
  if (a.action.t !== "endTurn") return [];
  const lever = parsePayload(a.action.payload)?.lever;
  return lever === "highball" || lever === "wide" ? ["end", lever] : ["end"];
}

/** The lesson after an action taken while `stood` stood. A step the turn ended under has been read, and is not said twice; the lay is. */
export function lessonAfter(lesson: Lesson, stood: Step | null, a: LtAction): Lesson {
  if (lesson.over === true) return lesson;
  const by = doneBy(a);
  const ended = by.includes("end");
  const read = stood !== null && (ended ? stood !== "lay" : READ.includes(stood) && (by.length > 0 || (a.t === "inner" && a.action.t === "play"))) ? [stood] : [];
  const done = STEPS.filter((s) => lesson.done.includes(s) || by.includes(s) || read.includes(s));
  return done.length === STEPS.length ? { done, over: true } : done.length === lesson.done.length ? lesson : { ...lesson, done };
}

/** The lesson as an observation settles: begun by the first fight of a run on a device that has had none. */
export const lessonAt = (lesson: Lesson | undefined, o: LtObs): Lesson | undefined => lesson ?? (begins(o) ? { done: [] } : undefined);

/** The local state with the lesson and the step that stands. */
export function withLesson(local: Local, lesson: Lesson | undefined, step: Step | null): Local {
  const { lesson: _was, step: _stood, ...rest } = local;
  return { ...rest, ...(lesson === undefined ? {} : { lesson }), ...(step === null ? {} : { step }) };
}

/** What the device kept of it, read back; undefined for nothing it can read. */
export function readLesson(raw: unknown): Lesson | undefined {
  if (typeof raw !== "object" || raw === null) return undefined;
  const { done, over, again } = raw as { readonly done?: unknown; readonly over?: unknown; readonly again?: unknown };
  if (!Array.isArray(done)) return undefined;
  return { done: STEPS.filter((s) => done.includes(s)), ...(over === true ? { over } : {}), ...(again === true ? { again } : {}) };
}
