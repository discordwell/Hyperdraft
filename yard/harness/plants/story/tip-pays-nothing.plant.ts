// Default 10's reward (B 5.14: "if it is an objective, something should happen because of it"), on the built content:
// the first optional step whose reward is a tip (rule 187) has the tip taken out, so it pays nothing when it fills. The
// content reader counts a tip as a pay (HI-A, 2026-12-09); `story.optional-step-pays` must still find a step with none.

import type { Plant } from "../../checks/types.ts";
import type { Game } from "../../checks/types.ts";
import { onContent } from "./base.ts";

const tipped = (reward: readonly unknown[]): boolean => reward.some((op) => (op as { readonly op?: string }).op === "tip");

/** The game with its first tipped step's tip taken out, or null when no step pays a tip. */
function untip(game: Game): Game | null {
  const cases = Object.values(game.content.cases);
  const k = cases.find((c) => c.optional !== null && tipped(c.optional.reward));
  if (k === undefined || k.optional === null) return null;
  const reward = k.optional.reward.filter((op) => (op as { readonly op?: string }).op !== "tip");
  const changed = { ...k, optional: { ...k.optional, reward } };
  return { ...game, content: { ...game.content, cases: { ...game.content.cases, [k.id]: changed } } };
}

const plant: Plant = {
  id: "story.tip-pays-nothing",
  rows: ["B5.14-optional-pays"],
  what: "on the built content, the first optional step paid by a tip has the tip taken out of its reward",
  make: (game, ctx) => onContent(game, ctx, untip),
};

export default plant;
