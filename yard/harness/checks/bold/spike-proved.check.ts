// A spike is proved with its partners (BRIEF 5.24; targets.ts `bold.spike-proved`, GOES_OFF.spike): every scaler of
// the pool that clears the growth line clears it only beside the partners the measure names. One that clears it alone
// (the starter and it) is self-starting: the owner's "just put it at the end". One that any of the pool's cards take
// over it is pool-fed: "you don't have to do much to set it up. It just kind of happens." The fix is a count the player
// has to arrange, never a cap (L125). It fails:
//
// - a result that is missing, stale (filler read as one draw included), measured at another line, or that left module
//   cards unread;
// - a self-starting scaler, each by name with its readings;
// - a pool-fed scaler: hands of three drawn at random from the pool take it over the line pooled, or in a share not
//   shown under the target's (`bold.spike-proved`, the high end of the share's 90% interval), so its partners are any
//   cards and a deck need arrange nothing; read over many hands, so the verdict does not turn on which hands were drawn;
// - a pool with no scaler at all (`least`): "you want some scaling".

import type { Check, Fault, Verdict } from "../types.ts";
import { keptApart } from "./kept.ts";
import { readRoutes, routesCommand, routesStamp } from "./routes-result.ts";

const ROW = "L124";

const check: Check = {
  id: "bold.spike-proved",
  rows: [ROW, "B5.24-routes"],
  level: "lab",
  cls: "band",
  holds: { stage: false, why: "a measure of power spikes; tuning takes it" },
  stages: ["A3", "A6"],
  on: { player: "lab", difficulty: "hard", acts: [1, 3] },
  target: "bold.spike-proved",
  needs: "A card an owner's kept row holds as built goes in the plan's `kept` (games/<game>/bible/plan.ts) with the row's id: its faults are listed apart with the row, and the check fails only on the others.",
  plants: ["bold.self-starting-scaler", "bold.starts-on-some-hands"],
  least: () => 1,
  async run(game, ctx): Promise<Verdict> {
    const r = await readRoutes(game, ctx, ROW, true);
    const faults: Fault[] = [...r.faults];
    const j = r.judged;
    if (j !== null) {
      for (const v of j.scalers.filter((x) => x.verdict === "self-starting"))
        faults.push({ code: "bold.self-starting", path: v.id, message: `${v.id} ${v.why}`, row: ROW, fix: "make what it reads a count the player has to arrange (a partner, an order, a thing to build), keep its height; never cap it (L125). Then run the measure again" });
      for (const v of j.scalers.filter((x) => x.verdict === "pool-fed"))
        faults.push({ code: "bold.pool-fed", path: v.id, message: `${v.id}: ${v.why}`, row: ROW, fix: "make what it counts something only some of the pool's cards give, so a deck must be built for it (fewer cards that feed it, or a count of one kind of thing); keep its height, never cap it (L125). Then run the measure again" });
      if (j.scalers.length === 0) faults.push({ code: "bold.no-scaler", path: r.file, message: "the pool holds no scaler: nothing grows with a count the game keeps", row: ROW, fix: `give the pool routes to break the game by (A3.md), then ${routesCommand(ctx)}` });
    }
    // A card an owner's kept row holds as built is read apart, with its row (ask delve A3-kept-verdict).
    const { faults: held, apart } = keptApart(faults, ctx, ROW);
    faults.length = 0;
    faults.push(...held);
    const examined = j?.scalers.length ?? 0;
    return {
      check: check.id,
      state: faults.length === 0 ? "pass" : "fail",
      ...(apart.length > 0 ? { entries: apart.map((a) => ({ path: a.path })) } : {}),
      value: (j?.selfStarting.length ?? 0) + (j?.poolFed.length ?? 0),
      examined,
      stamp: routesStamp(ctx, r.measured, "the lab's pilot"),
      faults,
      evidence: [
        ...apart.map((a) => a.line),
        r.measured === null ? `no result at ${r.file}` : `the scaling measure ${r.file}`,
        j === null ? "not judged" : `${examined} scalers at the line ${j.line}: ${j.scalers.map((v) => `${v.id} ${v.verdict} (alone ${v.growth.alone.toFixed(2)}, filler ${v.growth.filler.toFixed(2)}, ${v.hands.started} of ${v.hands.read} hands start it, partners ${v.growth.partners.toFixed(2)})`).join("; ")}`,
        faults.length === 0 ? "no fault" : `${faults.length} faults`,
      ].join("; "),
    };
  },
};

export default check;
