// A status as a word and not a chip with a count (L74: "Street Fighter style ... under your character"): on an exhaust
// choice at 1280 by 720, the first status drawn with no count, as a word away from its owner.

import type { FrameFactsV1 as FrameFacts } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrame, plantRoot } from "./base.ts";

export const SIZE = "1280x720";

const plant: Plant = {
  id: "screen.status-without-count",
  rows: ["L74"],
  what: "a status drawn as a word with no count, away from the enemy it is on, on a choice at 1280 by 720",
  async make(game, ctx) {
    const f = baseFrame("exhaust");
    const page = f.pages[SIZE] as Mutable<FrameFacts>;
    const enemy = page.controls.find((c) => "enemy-uid" in c.attrs);
    if (enemy === undefined) throw new Error("the base choice has no enemy");
    const owner = enemy.attrs["enemy-uid"]!;
    page.statuses.push({ owner, status: "exposed", shown: null, box: { x: 4, y: 4, w: 80, h: 20 } });
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
