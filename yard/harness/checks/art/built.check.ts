// Built (DESIGN 7.3): what a model route can get wrong, on a built style's finals: a figure standing off its baseline
// on a loose part under its feet, a pose that is the idle again, and two figures that are one model with its colours
// swapped ("every enemy has a picture of its own", B 5.14). A painted style's finals hold no `built.json`, and the check
// has nothing of theirs to read: it passes them, saying so.

import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Check } from "../types.ts";
import type { ArtCtx } from "./run.ts";
import { gameSource, runParts } from "./run.ts";

const check: Check = {
  id: "art.built",
  rows: ["B5.14-skin"],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "a figure's stance or pose; the game plays" },
  stages: ["G1", "G3", "F1"],
  plants: ["art.built-off-baseline", "art.built-idle-again", "art.built-recolour", "art.built-stale"],
  run: async (game, ctx) => {
    const source = (ctx as ArtCtx).art ?? (await gameSource(ctx.gameId));
    if (source !== null && source.dir !== "" && existsSync(source.dir) && !existsSync(join(source.dir, "built.json")))
      return { check: "art.built", state: "pass", examined: 0, stamp: ctx.stamp, evidence: `${source.what}: a painted style (no built.json beside its finals), so nothing built to read` };
    return runParts("art.built", ["built"], { built: "B5.14-skin" }, game, ctx);
  },
};

export default check;
