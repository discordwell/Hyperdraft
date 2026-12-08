// A resize that redraws from blank (B5.13-resize, the owner 2026-12-06: "awkwardly pops in"; the maintainer's reading:
// "never pops, jumps or redraws from blank"): in a real sweep of the fight screen, three frames in a row on the way up
// from 1440 by 900 show the stage's buffer resized and nothing drawn into it.

import type { Plant } from "../../checks/types.ts";
import { plantRecord, sweepBase } from "./base.ts";

const plant: Plant = {
  id: "screen.resize-blank",
  rows: ["B5.13-resize"],
  what: "three frames of the fight screen's sweep with the stage blank",
  async make(game, ctx) {
    const r = sweepBase();
    const s = r.screens[0]!;
    const at = s.samples.findIndex((x) => x.vw > 1440);
    const samples = s.samples.map((x, i) => (i >= at && i < at + 3 ? { ...x, blank: true } : x));
    return { game, ctx: plantRecord(ctx, plant.id, { ...r, screens: [{ ...s, samples }] }) };
  },
};

export default plant;
