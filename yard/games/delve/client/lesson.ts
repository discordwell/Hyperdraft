// The lesson's steps on the page (as asked, 2026-12-23): for each board of content/lesson.ts its one sentence, what is
// ringed, and what the player's Work came to. The shell draws them and opens the boards (packages/shell/src/app/Boards.tsx).

import type { Committed, BoardSeen, Delivered, LessonBoard } from "../../../packages/shell/src/game.ts";
import type { LessonStep } from "../content/lesson.ts";
import { LESSON_ROWS, LESSON_STEPS, lessonStart } from "../content/lesson.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { COURSE } from "../mechanics/types.ts";
import { FIGHT_WON, NEXT_COMES } from "./foe-looks.ts";
import type { DelveEvent, DelveObs, Laid, Shape } from "./shape.tsx";
import { CONTROL } from "./shape.tsx";

type Took = Committed<Shape>;

const foesIn = (o: DelveObs): number => (o.inner.screen.view === "encounter" ? o.inner.screen.enemies.length : 0);
/** Every event of a step's log, depth first. */
const events = (log: Took["shown"]): DelveEvent[] => log.flatMap((x) => ("children" in x ? events(x.children) : [x as DelveEvent]));
/** Whether a card on the face dug (the course's `dug`, or `quiet` for a dig made quiet). */
const dug = (c: Took): boolean => events(c.shown).some((e) => e.e === "mech" && e.by === COURSE && (e.ev === "dug" || e.ev === "quiet"));
/**
 * Whether the row is one to press Work on: two cards lie, or one does and no other fits. As asked, 2026-12-23, after a
 * stranger whom the lesson told to press Work after one card.
 */
const rowReady = (o: DelveObs): boolean => o.row.length > 1 || (o.row.length === 1 && !o.legal.some((l) => l.action.t === "lay"));
const allFell = (c: Took): boolean => foesIn(c.after) === 0;

/** Each step's sentence, by mouse and by finger where they differ, what it says once his row is ready for Work (`rowReady`), and whether a Work did what it asks. */
const STEPS: Readonly<Record<LessonStep, { readonly says: string; readonly tap?: string; readonly laid?: string; did(c: Took): boolean }>> = {
  // "Now WORK." is worded as asked, 2026-12-23.
  lay: { says: "Drag the Pick onto a block.", tap: "Tap the Pick, then a block.", laid: "Now WORK.", did: allFell },
  order: { says: "Cards work from the left. Fell him.", did: allFell },
  wall: { says: "Let a wall take his blow.", did: (c) => c.after.inner.run.hp === c.before.inner.run.hp },
  dig: { says: "Dig the seam, the last block.", did: dug },
  noise: { says: "Noise wakes what sleeps. Dig quietly.", did: (c) => dug(c) && foesIn(c.after) === foesIn(c.before) },
  two: { says: "Fell both in one Work.", did: allFell },
};

type Cue = Delivered<DelveEvent>;
/** The last of them lies there, the chime is heard, and the next is all but in his place. */
const won = (d: Cue): number | null => d.beats.flatMap((b) => (b.beat === "own" && b.move === FIGHT_WON ? [(b.n ?? 0) + NEXT_COMES.seen] : []))[0] ?? null;
/** So long after what the course tells here (`ev`). */
const told = (ev: string, ms: number) => ({ cue }: Cue): number | null => (cue.t === "event" && cue.event.e === "mech" && cue.event.by === COURSE && cue.event.ev === ev ? ms : null);
/** What each step asks for, as it is seen done: he is down, his blow is on the wall, the ore she dug is on her belt. */
const DONE: Readonly<Record<LessonStep, (d: Cue) => number | null>> = { lay: won, order: won, wall: told("walled", 200), dig: told("dug", 560), noise: told("dug", 560), two: won };

const WORK = `[data-control="${CONTROL.work}"]`;
const inHand = (uid: number): string => `[data-hand-card="${uid}"]`;
const block = (at: number): string => `[data-block="${at}"]`;

/** The next move of a row not laid yet: the card and its block, or Work once it lies. */
function nextOf(row: readonly (readonly [card: string, at: number])[], o: DelveObs): readonly string[] {
  for (const [card, at] of row) {
    const uid = o.inner.run.deck.find((d) => d.card === card)?.uid as number | undefined;
    if (uid !== undefined && !o.row.some((l: Laid) => l.uid === uid && l.at === at)) return [inHand(uid), block(at)];
  }
  return [WORK];
}

const rowOf = (step: LessonStep): readonly (readonly [card: string, at: number])[] => LESSON_ROWS[step].map(([card, at]) => [kindId(card), at]);

function ringed(step: LessonStep, { obs, shown }: BoardSeen<Shape>): readonly string[] {
  if (obs === null || obs.turn === null) return [];
  if (shown) return nextOf(rowOf(step), obs);
  if (step === "lay") return rowReady(obs) ? [WORK] : nextOf(rowOf(step), obs).slice(0, 1);
  // Where the last block is, before he has dug once.
  if (step === "dig") return nextOf(rowOf(step), obs).slice(-1);
  return [];
}

export const boards: readonly LessonBoard<Shape>[] = LESSON_STEPS.map((step) => ({
  start: lessonStart(step),
  says: (input, { obs }) => {
    const { says, tap, laid } = STEPS[step];
    if (laid !== undefined && obs !== null && rowReady(obs)) return laid;
    return input === "touch" ? (tap ?? says) : says;
  },
  at: (seen) => ringed(step, seen),
  came: (c) => (c.action.t === "work" ? STEPS[step].did(c) : null),
  done: DONE[step],
}));
