// The tutorial's lesson: six steps on the real board of its one fight (content/starts.ts), one at a time (lesson.tsx draws
// them). A run has none (2026-12-24, the owner: "as well as a tutorial that you can click on"). A step is over once it is
// done, by whatever way; one that cannot be done now lets the next come first, and where none can, nothing is said.
//   lay        a card laid on an empty carriage: first, and asked for until it is done, since a new player plays every card
//              and lays none, and the train is nothing without it (74 runs read, 2026-12-23); asked for again in a turn
//              that begins with nothing on the train, a foe having knocked it off, or, until `wide` is told, with fewer than
//              two carriages that the foes will leave on it
//   foe        a card played at a foe
//   end        the turn ended, once no card of the hand can go anywhere more; not with nothing on the train, for it would
//              ask for the very turn that is then said to have gone wrong
//   after      the health Daisy will have, from the next turn on, with something on the train; read, and over with the next card
//   highball   the lever's second notch, once it can be paid and a carriage activates
//   wide       its last, when the page's own forecast has it win the fight, or from the third turn on where a carriage lives
//              to burn; read, as `after`
// What is done stands in the slice, and UNDO takes it back with the card; opened again, the tutorial begins at the first. One a
// turn was ended under is not asked for again either, but its hole is punched only once it is done (`punched`).
// In its first two turns, one ended with nothing on the train, or with energy left while a card could still be played at a
// foe, plays out as it is; then the ticket says what was missed, with AGAIN beside it, which brings the same turn back
// (the shell's `Slice.holds`), its steps with it. Whatever else the player does goes on, and lets the turn stand.
// Pure: what the page shows of it follows from the observation and the steps done.

import { parsePayload } from "../mechanics/train/payload.ts";
import type { Local, LtAction, LtObs } from "./shape.tsx";
import { encounterOf, endsOf, laysOf, playsOf } from "./table.tsx";

export const STEPS = ["lay", "foe", "end", "after", "highball", "wide"] as const;
export type Step = (typeof STEPS)[number];

/** A turn of the lesson as it began: its name, and the steps done by then. */
type Turn = { readonly at: string; readonly done: readonly Step[] };
/** What a turn was ended without. */
export type Miss = Extract<Step, "lay" | "foe">;
/** `done`: asked for no more. `passed`: those of them that a turn was ended under, and that were not done. `over`: every one of them. `turn`: the one played now. `missed`: the one just ended, which AGAIN brings back. */
export type Lesson = { readonly done: readonly Step[]; readonly passed?: readonly Step[]; readonly over?: true; readonly turn?: Turn; readonly missed?: Turn & { readonly step: Miss } };

/** The steps a hole is punched for: those the player did. */
export const punched = (l: Pick<Lesson, "done" | "passed">): readonly Step[] => l.done.filter((s) => l.passed?.includes(s) !== true);
const passes = (passed: readonly Step[]): Pick<Lesson, "passed"> => (passed.length === 0 ? {} : { passed });

/** From this turn on Wide open is told though it does not win the fight. */
const WIDE_BY = 3;
type Told = Omit<Lesson, "missed">;

/** The last turn of a fight that AGAIN brings back. */
const AGAIN_BY = 2;
/** The steps there is nothing to do for but look: over with the next card, or the turn's end. */
const READ: readonly Step[] = ["after", "wide"];

/** Whether the page is the tutorial's fight, the one place there is a lesson. */
export const inTutorial = (o: LtObs): boolean => o.start?.id === "tutorial" && encounterOf(o) !== null;

/** The name of the turn on the page, while AGAIN may bring it back once it has ended; null for any other. */
function turnOf(o: LtObs, lesson: Told | undefined): string | null {
  const enc = encounterOf(o);
  return lesson === undefined || lesson.over === true || enc === null || enc.turn > AGAIN_BY || !inTutorial(o) ? null : `${o.inner.run.act}.${o.inner.run.day}.${enc.turn}`;
}

/** The turn the page holds, to bring it back whole: one the lesson has seen begin. */
export function turnHeld(o: LtObs, lesson: Told | undefined): string | null {
  const at = turnOf(o, lesson);
  return at !== null && at === lesson?.turn?.at ? at : null;
}

/** Nothing rides the train, and nothing is laid to. */
const bare = (o: LtObs): boolean => o.fight?.train.flatcars.every((f) => f.card === null) === true && o.lays.length === 0;

/**
 * Whether Wide open does now what its step says: it wins the fight, or, from the third turn on, a carriage lives to its second
 * turn alight. Regression (a stranger's look, 2026-12-24): the step stood while the dog was about to break the only
 * carriage, so the next turn it promises never came.
 */
function wideShows(o: LtObs): boolean {
  const wide = o.fight?.wide ?? null;
  return wide !== null && (wide.won || ((encounterOf(o)?.turn ?? 0) >= WIDE_BY && wide.fire?.gone.some((g) => g.at === "next") === true));
}

/** Whether the train is too short for Wide open, which is still to come: the foes will leave fewer than two carriages of it, the turn ended as it stands. */
function short(o: LtObs, done: readonly Step[]): boolean {
  if (done.includes("wide") || wideShows(o)) return false;
  const lost = o.fight?.end?.acts.flatMap((a) => a.loses) ?? [];
  const rides = o.fight?.train.flatcars.filter((f) => f.card !== null && !lost.includes(f.card.uid)) ?? [];
  return rides.length < 2;
}

/** What the turn is ended without, `stood` the step asked for as the lever is pulled: true of what is then seen, and only that. */
function missOf(o: LtObs, stood: Step | null): Miss | null {
  if (bare(o)) return "lay";
  return stood === "foe" && (encounterOf(o)?.energy ?? 0) > 0 ? "foe" : null;
}

/** What AGAIN is offered for: the turn that began at `from`, null for one the page no longer holds, was ended without what could have been done in it. */
export function missNow(lesson: Lesson, from: LtObs | null): Miss | null {
  const { missed } = lesson;
  if (missed === undefined || lesson.over === true || from === null) return null;
  return missed.step === "foe" || (encounterOf(from)?.hand ?? []).some((c) => laysOf(from.legal, c.uid as unknown as number).some((l) => l.over !== true)) ? missed.step : null;
}

/** The step that stands now, or null: no fight, a choice the game waits on, or no step left that can be done. */
export function stepNow(o: LtObs, lesson: Lesson | undefined): Step | null {
  const enc = encounterOf(o);
  const fight = o.fight;
  if (lesson === undefined || lesson.over === true || enc === null || fight === null || enc.pending !== null || !inTutorial(o)) return null;
  const ends = endsOf(o.legal);
  const hand = enc.hand.map((c) => c.uid as unknown as number);
  const plays = hand.flatMap((uid) => playsOf(o.legal, uid));
  const lays = hand.flatMap((uid) => laysOf(o.legal, uid));
  // One a foe has climbed on sits out: with no other there is nothing to pull the lever further for.
  const rides = fight.train.flatcars.some((f) => f.card !== null && f.sits === null);
  const highball = ends.highball !== null && rides && lesson.done.includes("end");
  // One more carriage waits for the next turn where the energy left is the lever's: else a turn spent on cards ends with
  // the notch never spoken of (the same look).
  const levers = highball && !lesson.done.includes("highball") && enc.energy <= fight.highballCost;
  const can: Readonly<Record<Step, boolean>> = {
    wide: ends.wide !== null && rides && wideShows(o),
    after: lesson.done.includes("end") && !bare(o) && fight.end !== null && (fight.end.daisy.sure || fight.end.daisy.falls),
    foe: plays.some((p) => p.target !== null),
    lay: !levers && lays.some((l) => l.over !== true),
    end: ends.endTurn !== null && plays.length === 0 && lays.length === 0 && !bare(o),
    highball,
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

/** The lesson after an action taken from `o` while `stood` stood. A step the turn is ended under is not said twice; the lay is. */
export function lessonAfter(was: Lesson, stands: Step | null, a: LtAction, o: LtObs): Lesson {
  if (was.over === true) return was;
  // Going on lets the turn before stand; its offer stood in the place of any step.
  const { missed, ...lesson } = was;
  const stood = missed === undefined ? stands : null;
  const by = doneBy(a);
  const ended = by.includes("end");
  const read = stood !== null && READ.includes(stood) && (by.length > 0 || (a.t === "inner" && a.action.t === "play")) ? [stood] : [];
  const did = [...by, ...read];
  const left = ended && stood !== null && stood !== "lay" && !did.includes(stood) ? stood : null;
  const done = STEPS.filter((s) => lesson.done.includes(s) || did.includes(s) || s === left);
  const passed = done.filter((s) => (lesson.passed?.includes(s) === true || s === left) && !did.includes(s));
  if (done.length === STEPS.length) return { done, ...passes(passed), over: true };
  const miss = ended && turnHeld(o, lesson) !== null ? missOf(o, stood) : null;
  if (missed === undefined && miss === null && done.length === lesson.done.length && passed.length === (lesson.passed ?? []).length) return was;
  const { passed: _then, ...rest } = lesson;
  return { ...rest, done, ...passes(passed), ...(miss === null ? {} : { missed: { ...lesson.turn!, step: miss } }) };
}

/**
 * The lesson as an observation settles: begun by the tutorial's fight, on its first turn. A turn that was missed and
 * stands on the page again was brought back, and the steps done in it are to be done again. `untouched`: nothing has been
 * done in the turn yet; one past a fight's first that begins with nothing on the train, or with too little for Wide open
 * to burn, asks for the lay again.
 */
export function lessonAt(kept: Lesson | undefined, o: LtObs, untouched: boolean): Lesson | undefined {
  const fresh = untouched || kept === undefined;
  const was: Lesson | undefined = kept ?? (inTutorial(o) ? { done: [] } : undefined);
  if (was === undefined || was.over === true) return was;
  const at = turnOf(o, was);
  const only = (l: Lesson, done: readonly Step[]): Lesson => {
    const { passed = [], ...rest } = l;
    return { ...rest, done, ...passes(passed.filter((s) => done.includes(s))) };
  };
  const { missed, ...rest } = was;
  if (at !== null && missed?.at === at) return { ...only(rest, missed.done), turn: { at, done: missed.done } };
  const lost = fresh && was.done.includes("lay") && (encounterOf(o)?.turn ?? 0) > 1 && (bare(o) || short(o, was.done));
  const lesson = lost ? only(was, was.done.filter((s) => s !== "lay")) : was;
  return at === null || !fresh || lesson.turn?.at === at ? lesson : { ...lesson, turn: { at, done: lesson.done } };
}

/** The local state with the lesson and the step that stands. */
export function withLesson(local: Local, lesson: Lesson | undefined, step: Step | null): Local {
  const { lesson: _was, step: _stood, ...rest } = local;
  return { ...rest, ...(lesson === undefined ? {} : { lesson }), ...(step === null ? {} : { step }) };
}
