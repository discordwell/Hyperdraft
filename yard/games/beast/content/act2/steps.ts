// Act 2's optional steps (A4 r1, the act-two author, 2026-12-19; ask A1-optional-steps): each room's own, under the
// bible's name for it (bible/story.ts 7.2 `optional`) and paying what the bible says it pays, with what the fight must
// show for it. They are in act one's shape (content/act1/steps.ts), so the one judge the stage's integrator wires into
// the cage module (its line on the fight's page and its pay) reads both acts' steps.
//
// None is handed over for nothing (LN325; A1 r1, the verifier's finding 8): a step is a harder way to win the fight it
// stands in (a thing caged last, nothing let out, everything behind one door), or it is one of two, taken in place of the
// room's prize money.

import type { Pay } from "../../../../packages/lint/src/story/types.ts";
import type { ActTwoThingKey } from "./things.ts";

/** What the fight must show for the step, read from the cells it shut (act one's `StepJudge`, with Act 2's things). */
export type ActTwoStepJudge =
  /** This kind is in the fight's last cell. */
  | { readonly judge: "last"; readonly thing: ActTwoThingKey }
  /** No thing got out of the open cage all fight (`cornered` empty). */
  | { readonly judge: "clean" }
  /** Every thing of the fight is behind one door: one cell shut. */
  | { readonly judge: "one-cell" }
  /** One of two: as the fight closes, the step's pay in place of the room's prize money. */
  | { readonly judge: "or-prize" };

export type ActTwoStep = {
  /** The piece's key (act2/index.ts `ACT_TWO_PIECES`). */
  readonly piece: string;
  /** The bible's name for it, as the fight's page shows it. */
  readonly name: string;
  /** What to do, in his words' plain register, under the name. */
  readonly does: string;
  readonly judge: ActTwoStepJudge;
  /** What it pays, the bible's (`Optional.pays`). */
  readonly pays: Pay;
};

/** None says how many: on Hard one more may stand at the door (content/hard.ts). */
export const ACT_TWO_STEPS: readonly ActTwoStep[] = [
  { piece: "a2_typing", name: "Read the page", does: "Shut everything in behind one door.", judge: { judge: "one-cell" }, pays: { kind: "tip" } },
  { piece: "a2_filing", name: "Shut every drawer", does: "Shut everything in, and let nothing out of the cage.", judge: { judge: "clean" }, pays: { kind: "gold" } },
  // 2026-12-22: nobody goes in before the Head does (mechanics/cage/foes), so it can no longer be the last one in alone.
  { piece: "a2_meeting", name: "Take the minutes", does: "Shut the whole meeting in behind one door.", judge: { judge: "one-cell" }, pays: { kind: "tip" } },
  { piece: "a2_overtime", name: "Give every one of them a prize", does: "Give up this room's prize money for it.", judge: { judge: "or-prize" }, pays: { kind: "card" } },
  { piece: "a2_lab", name: "Give each of them a nicer cell than the lab did", does: "Shut everything in, and let nothing out of the cage.", judge: { judge: "clean" }, pays: { kind: "card" } },
  { piece: "a2_white_room", name: "Give it its hundredth day", does: "Shut everything in, and let nothing out of the cage.", judge: { judge: "clean" }, pays: { kind: "gold" } },
  { piece: "a2_desk", name: "Read what she wrote about you", does: "Shut everything in behind one door.", judge: { judge: "one-cell" }, pays: { kind: "card" } },
  { piece: "a2_quiet_room", name: "Sit in the quiet for a minute", does: "Give up this room's prize money for it.", judge: { judge: "or-prize" }, pays: { kind: "heal" } },
  { piece: "a2_department", name: "See what's ringed for tonight", does: "Shut all three in without one getting out of the cage.", judge: { judge: "clean" }, pays: { kind: "tip" } },
];
