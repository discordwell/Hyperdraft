// What a run shows of its pool, by rarity and relic kind, held beside the reference game's numbers (ledger LN333; BRIEF
// 5.43, the owner: "how many of your cards of each type are you likely to see in the course of a given run? ... Compare
// that proportionately to our games."). A census at T5 and F3, where a pool is still a probe's or is fixed: it lists
// each group a player can count on and each named slot, and fails nothing; the band at A3 and A6 is
// `balance.pool-seen`, on the same reading (`pnpm discover:pool-seen`).

import { LIMITS } from "../../targets.ts";
import type { Check, Verdict } from "../types.ts";
import { labStamp, readOrMake } from "./lab-result.ts";

const pc = (x: number): string => `${Math.round(100 * x)}%`;

const check: Check = {
  id: "content.pool-seen-census",
  rows: ["LN333"],
  gameRows: true,
  level: "lab",
  cls: "advisory",
  side: { is: "advice", why: "a census" },
  measures: ["pool-seen"],
  stages: ["T5", "F3"],
  on: { player: "reference", difficulty: "hard", acts: [1, 3] },
  target: "pool.seen",
  plants: ["balance.pool-counted-on"],
  needs: "The pool census's result for the content and engine the gate reads (`pnpm discover:pool-seen --game <game>`); the gate makes it when it is missing or stale.",
  async run(game, ctx): Promise<Verdict> {
    const { countedOn, renderPoolSeen } = await import("../../../packages/discover/src/pool-seen-report.ts");
    type M = import("../../../packages/discover/src/pool-seen.ts").PoolSeenMeasured;
    const r = await readOrMake<M>(game, ctx, "pool-seen", "LN333");
    const m = r.result;
    const line = LIMITS["pool.count-on-line"].value;
    const entries = m === null ? [] : countedOn(m, line).map((c) => ({ path: c.what === "slot" ? `named slot ${c.slot.source}: ${c.slot.names.join(", ")} in ${pc(c.slot.runs)} of runs` : `${c.kind === "card" ? `${c.group} cards` : c.group === "boss" ? "boss relics" : "relics"}: a given one in ${pc(c.reading.chance)} of runs; a pool of ${c.reading.poolForLine ?? "?"} at these offers reaches the line (it has ${c.reading.pool})` }));
    return {
      check: check.id,
      // An advisory lists; it is not `pass` while its list has entries, so a plant shows.
      state: m === null ? "fail" : entries.length === 0 ? "pass" : "fail",
      examined: m?.whole ?? 0,
      stamp: labStamp(ctx, m),
      faults: r.faults,
      entries,
      evidence: m === null ? `no result at ${r.shown}` : renderPoolSeen(m, line),
    };
  },
};

export default check;
