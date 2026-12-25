// Act 3's optional steps (A4 r1, the act-three author, 2026-12-19; ask A1-optional-steps): each room's own, under the
// bible's name for it (bible/story.ts 7.3 `optional`) and paying what the bible says it pays, with what the fight must
// show for it. They are in act one's shape (content/act1/steps.ts), so the one judge the stage's integrator wires into
// the cage module (its line on the fight's page and its pay) reads every act's steps.
//
// None is handed over for nothing (LN325; A1 r1, the verifier's finding 8): a step is a harder way to win the fight it
// stands in (a hiding thing found and caged first, a thing caged last, nothing let out, everything behind one door), or
// it is one of two, taken in place of the room's prize money. A room whose things come in more than one wave never asks
// for one door: the first wave is shut in before the next comes (section 9), so that step could not be met.

import type { Pay } from "../../../../packages/lint/src/story/types.ts";
import type { ActThreeThingKey } from "./things.ts";

/** What the fight must show for the step, read from the cells it shut (act one's `StepJudge`, with Act 3's things). */
export type ActThreeStepJudge =
  /** This kind is in the fight's first cell. */
  | { readonly judge: "first"; readonly thing: ActThreeThingKey }
  /** This kind is in the fight's last cell. */
  | { readonly judge: "last"; readonly thing: ActThreeThingKey }
  /** No thing got out of the open cage all fight (`cornered` empty). */
  | { readonly judge: "clean" }
  /** Every thing of the fight is behind one door: one cell shut. */
  | { readonly judge: "one-cell" }
  /** One of two: as the fight closes, the step's pay in place of the room's prize money. */
  | { readonly judge: "or-prize" };

export type ActThreeStep = {
  /** The piece's key (act3/index.ts `ACT_THREE_PIECES`). */
  readonly piece: string;
  /** The bible's name for it, as the fight's page shows it. */
  readonly name: string;
  /** What to do, in his words' plain register, under the name. */
  readonly does: string;
  readonly judge: ActThreeStepJudge;
  /** What it pays, the bible's (`Optional.pays`). */
  readonly pays: Pay;
};

export const ACT_THREE_STEPS: readonly ActThreeStep[] = [
  { piece: "a3_fence", name: "Close the gap", does: "Shut everything that came over the fence in without one getting out of the cage.", judge: { judge: "clean" }, pays: { kind: "card" } },
  { piece: "a3_radio", name: "Tell the town it's a storage company having a busy night", does: "Find what's knocking in the radio room and shut it in before the Fox Captain.", judge: { judge: "first", thing: "squid" }, pays: { kind: "tip" } },
  { piece: "a3_floodlights", name: "Leave one light on for them", does: "Give up this room's prize money for it.", judge: { judge: "or-prize" }, pays: { kind: "heal" } },
  { piece: "a3_kennels", name: "Read the kennel chart", does: "Shut both dogs and the man in without one of them getting out of the cage.", judge: { judge: "clean" }, pays: { kind: "tip" } },
  { piece: "a3_storm_drains", name: "Feel down the drain", does: "Shut everything that comes up the drain in without one getting out of the cage.", judge: { judge: "clean" }, pays: { kind: "gold" } },
  { piece: "a3_gatehouse", name: "Drink their tea while it's hot", does: "Give up this room's prize money for it.", judge: { judge: "or-prize" }, pays: { kind: "heal" } },
  { piece: "a3_watchtower", name: "Turn the searchlight on", does: "Shut everything in behind one door.", judge: { judge: "one-cell" }, pays: { kind: "tip" } },
];
