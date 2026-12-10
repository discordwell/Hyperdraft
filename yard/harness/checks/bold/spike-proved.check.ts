// A spike is proved with its partners (BRIEF 5.24; targets.ts `bold.spike-proved`, GOES_OFF.spike): every scaler of
// the pool that clears the growth line clears it only beside the partners the measure names. One that clears it alone
// (the starter and it) or among filler drawn at random from the pool is self-starting: the owner's "just put it at the
// end". The fix is a count the player has to arrange, never a cap (L125). It fails:
//
// - a result that is missing, stale, measured at another line, or that left module cards unread;
// - a self-starting scaler, each by name with its readings;
// - a pool with no scaler at all (`least`): "you want some scaling".

import type { Check, Fault, Verdict } from "../types.ts";
import { readRoutes, routesCommand, routesStamp } from "./routes-result.ts";

const ROW = "L124";

const check: Check = {
  id: "bold.spike-proved",
  rows: [ROW, "B5.24-routes"],
  level: "lab",
  cls: "band",
  stages: ["A3", "A6"],
  on: { player: "lab", difficulty: "hard", acts: [1, 3] },
  target: "bold.spike-proved",
  plants: ["bold.self-starting-scaler"],
  least: () => 1,
  async run(game, ctx): Promise<Verdict> {
    const r = await readRoutes(game, ctx, ROW, true);
    const faults: Fault[] = [...r.faults];
    const j = r.judged;
    if (j !== null) {
      for (const v of j.scalers.filter((x) => x.verdict === "self-starting"))
        faults.push({ code: "bold.self-starting", path: v.id, message: `${v.id} ${v.why}`, row: ROW, fix: "make what it reads a count the player has to arrange (a partner, an order, a thing to build), keep its height; never cap it (L125). Then run the measure again" });
      if (j.scalers.length === 0) faults.push({ code: "bold.no-scaler", path: r.file, message: "the pool holds no scaler: nothing grows with a count the game keeps", row: ROW, fix: `give the pool routes to break the game by (A3.md), then ${routesCommand(ctx)}` });
    }
    const examined = j?.scalers.length ?? 0;
    return {
      check: check.id,
      state: faults.length === 0 ? "pass" : "fail",
      value: j?.selfStarting.length ?? 0,
      examined,
      stamp: routesStamp(ctx, r.measured, "the lab's pilot"),
      faults,
      evidence: [
        r.measured === null ? `no result at ${r.file}` : `the scaling measure ${r.file}`,
        j === null ? "not judged" : `${examined} scalers at the line ${j.line}: ${j.scalers.map((v) => `${v.id} ${v.verdict} (alone ${v.growth.alone.toFixed(2)}, filler ${v.growth.filler.toFixed(2)}, partners ${v.growth.partners.toFixed(2)})`).join("; ")}`,
        faults.length === 0 ? "no fault" : `${faults.length} faults`,
      ].join("; "),
    };
  },
};

export default check;
