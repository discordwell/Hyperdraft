// A control with no tooltip (ask T7-tip-every-control, the second game's slice, 2026-12-11: with Work's tooltip removed
// every client test, loop and gate passed): the contract page's fight, each of its controls anchoring a tooltip at every
// size but the turn's end at 1440 by 900, which anchors none. `screen.tip-every-control` must fail it.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

const SIZE = "1440x900";

const plant: Plant = {
  id: "screen.tip-missing",
  rows: ["B5.4-tip-every-control"],
  what: "the fight's END TURN anchoring no tooltip at 1440 by 900, every other control anchoring one",
  async make(game, ctx) {
    const f = baseFrameV2("fight");
    for (const [size, p] of Object.entries(f.pages)) {
      const page = p as Mutable<FrameFactsV2>;
      for (const c of page.controls) c.tip = { at: "own", title: c.aria ?? c.text ?? c.id, line: "What it does." };
      if (size !== SIZE) continue;
      const end = page.controls.find((c) => c.moveOn !== null);
      if (end === undefined) throw new Error("the base fight has no control that moves it on");
      end.tip = null;
    }
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
