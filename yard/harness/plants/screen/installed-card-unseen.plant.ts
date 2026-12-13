// An installed card the page does not draw (LN222, the owner on the fourth game: "Every installed carriage visibly
// changes your train."): the base fight page whose state places card 7 in carriage 2, with no card 7 drawn.
// `screen.installed-card-seen` must fail it.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

const plant: Plant = {
  id: "screen.installed-card-unseen",
  rows: [],
  what: "a fight page whose state stands card 7 in carriage 2 (car:2), with no card 7 drawn",
  async make(game, ctx) {
    const f = baseFrameV2("fight");
    for (const p of Object.values(f.pages) as Mutable<FrameFactsV2>[]) {
      p.frame = { ...p.frame, id: "plant/installed-card-unseen" };
      p.game = { ...(p.game ?? { budget: null, reach: [], truth: {} }), where: { "card:7": "car:2" } };
      p.cards = p.cards.filter((c) => c.uid !== 7) as Mutable<FrameFactsV2>["cards"];
    }
    return { game, ctx: plantRoot(ctx, plant.id, [{ ...f, id: "plant/installed-card-unseen", hash: `${f.hash}-installed-card-unseen` }]) };
  },
};

export default plant;
