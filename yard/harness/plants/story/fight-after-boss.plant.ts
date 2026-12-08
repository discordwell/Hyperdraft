// Default 8 (B 5.14: "instead of going from a force battle to a force battle, you heal"): the trunk's seam. Act 2 opens
// straight on its first case, with no safe place after the Ragman's loft, and that case is a fight.

import type { Plant } from "../../checks/types.ts";
import { onBible, withScene } from "./base.ts";

const plant: Plant = {
  id: "story.fight-after-boss",
  rows: ["B5.14-seams"],
  what: "the seam into Act 2 has no safe place, and Section Four, its first case, has enemies to fight",
  make: (game, ctx) =>
    onBible(game, ctx, (s) => ({
      ...withScene(s, "a2.section-four", (x) => ({ ...x, fight: true })),
      seams: s.seams.map((m) => (m.from === 1 ? { ...m, steps: m.steps.filter((x) => x.kind !== "safe") } : m)),
    })),
};

export default plant;
