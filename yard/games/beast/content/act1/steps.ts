// Act 1's optional steps (A4 r1, the act-one author, 2026-12-19; ask A1-optional-steps): each room's own, under the
// bible's name for it (bible/story.ts 7.1 `optional`) and paying what the bible says it pays, with what the fight must
// show for it. The core's optional step is filled by symbols (core content.ts `OptionalStepDef`), and the Beast's cards
// carry none, so these are data the cage module judges as the fight closes, from the cells it shut (mechanics/types.ts
// `CageState.cells`, `cornered`). Each act writes its steps onto its cases with `cageStep` (A4 r1, the fixer), and the
// cage judges, shows and pays them (mechanics/cage/steps.ts).
//
// None is handed over for nothing (LN325; A1 r1, the verifier's finding 8): a step is a harder way to win the fight it
// stands in (a thing caged first or last, nothing let out, everything behind one door), or it is one of two, taken in
// place of the room's prize money. That one is for a room of more than one thing: a thing alone pays 1, and nobody weighs
// 1 prize money against 7 health (a player, 2026-12-22, over the Padded Cell's blanket).

import type { Pay } from "../../../../packages/lint/src/story/types.ts";
import type { CageStep, StepPay } from "../../mechanics/types.ts";
import { STEP_PAYS } from "../../mechanics/types.ts";
import type { Foe } from "./index.ts";

/** What the fight must show for the step, read from the cells it shut. */
export type StepJudge =
  /** This kind is in the fight's first cell. */
  | { readonly judge: "first"; readonly thing: Foe }
  /** This kind is in the fight's last cell. */
  | { readonly judge: "last"; readonly thing: Foe }
  /** No thing got out of the open cage all fight (`cornered` empty). */
  | { readonly judge: "clean" }
  /** Every thing of the fight is behind one door: one cell shut. */
  | { readonly judge: "one-cell" }
  /** One of two: as the fight closes, the step's pay in place of the room's prize money. */
  | { readonly judge: "or-prize" };

export type ActOneStep = {
  /** The piece's key (act1/index.ts `ACT_ONE_PIECES`). */
  readonly piece: string;
  /** The bible's name for it, as the fight's page shows it. */
  readonly name: string;
  /** What to do, in his words' plain register, under the name. */
  readonly does: string;
  readonly judge: StepJudge;
  /** What it pays, the bible's (`Optional.pays`). */
  readonly pays: Pay;
};

export const ACT_ONE_STEPS: readonly ActOneStep[] = [
  { piece: "tenant", name: "Stay for tea", does: "Shut the moth in without it once getting out of the cage.", judge: { judge: "clean" }, pays: { kind: "heal" } },
  { piece: "guards", name: "Keep the nets", does: "Shut both guards in behind one door.", judge: { judge: "one-cell" }, pays: { kind: "gold" } },
  { piece: "moths", name: "Leave a light on for them", does: "Shut all three moths in behind one door.", judge: { judge: "one-cell" }, pays: { kind: "gold" } },
  { piece: "drain", name: "Shake hands on it", does: "Shut the hands and the moth in behind one door.", judge: { judge: "one-cell" }, pays: { kind: "card" } },
  { piece: "coat_rack", name: "Cage it with its moths", does: "Shut the chair and its moths in behind one door.", judge: { judge: "one-cell" }, pays: { kind: "card" } },
  { piece: "laundry", name: "Go through the pockets", does: "Shut every moth in without one getting out of the cage.", judge: { judge: "clean" }, pays: { kind: "gold" } },
  { piece: "chairs", name: "Ride one to its cell", does: "Shut a chair in before the guard.", judge: { judge: "first", thing: "chair" }, pays: { kind: "gold" } },
  { piece: "barricade", name: "Leave them an enormous tip", does: "Give up this room's prize money for it.", judge: { judge: "or-prize" }, pays: { kind: "tip" } },
  { piece: "prizes", name: "Take the lot", does: "Shut both heaps of shoes in behind one door.", judge: { judge: "one-cell" }, pays: { kind: "card" } },
  { piece: "showers", name: "Wash the night off", does: "Give up this room's prize money for it.", judge: { judge: "or-prize" }, pays: { kind: "heal" } },
  { piece: "fire_door", name: "Read the notice on the door", does: "Shut both in without either getting out of the cage.", judge: { judge: "clean" }, pays: { kind: "tip" } },
  { piece: "padded", name: "Fetch it a blanket", does: "Shut it in without it once getting out of the cage.", judge: { judge: "clean" }, pays: { kind: "heal" } },
  { piece: "crates", name: "Count to ten before you start looking", does: "Shut the shoes in last.", judge: { judge: "last", thing: "shoes" }, pays: { kind: "card" } },
  { piece: "mirror", name: "Have a proper look first", does: "Give up this room's prize money for it.", judge: { judge: "or-prize" }, pays: { kind: "tip" } },
  { piece: "wish", name: "Ask for a second wish", does: "Shut it in, hands and all, behind one door.", judge: { judge: "one-cell" }, pays: { kind: "card" } },
  { piece: "gym", name: "Count them with him", does: "Shut the shoes in before the guard.", judge: { judge: "first", thing: "shoes" }, pays: { kind: "card" } },
  { piece: "years", name: "Sit in with it for a minute", does: "Shut everything in without one getting out of the cage.", judge: { judge: "clean" }, pays: { kind: "heal" } },
];

/**
 * A step of any act as the cage reads it on its case (`CaseData.step`; A4 r1, the fixer, 2026-12-19): its thing, where it
 * names one, by its enemy id (`idOf`, the act's own), and its pay of the bible's kinds the cage pays.
 */
export function cageStep<K extends string>(
  step: { readonly name: string; readonly does: string; readonly judge: { readonly judge: CageStep["judge"]["judge"]; readonly thing?: K }; readonly pays: Pay },
  idOf: (k: K) => string,
): CageStep {
  const pays = step.pays.kind;
  if (!STEP_PAYS.includes(pays as StepPay)) throw new Error(`the step ${step.name} pays ${pays}, which the cage does not pay`);
  const j = step.judge;
  const judge = j.judge === "first" || j.judge === "last" ? { judge: j.judge, thing: idOf(j.thing as K) } : { judge: j.judge };
  return { name: step.name, does: step.does, judge: judge as CageStep["judge"], pays: pays as StepPay };
}
