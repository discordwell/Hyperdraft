// Taking everything offered is no better than judging (ledger LN324; the owner, 2026-12-13: "I do think that taking
// everything as being the worst way to play is like a player should use judgment. This is good game design."). Read
// from the dud census's arms where a module offers what the player may leave (core HubActs.leave): the measuring player
// taking every such offer against the same player judging each, paired by seed. Taking everything that wins more runs,
// or more fights a run, beyond the noise fails: the offer asks for no judgement. A judging player that plays every run as
// the one taking everything weighs nothing, and the band is untrusted (LN323). A game whose modules offer nothing to
// leave is not read.

import type { Check, Fault, Verdict } from "../types.ts";
import { labCommand, labStamp, readOrMake } from "../content/lab-result.ts";

const ROW = "LN324";

const check: Check = {
  id: "balance.taking-everything-loses",
  rows: [ROW],
  gameRows: true,
  level: "lab",
  cls: "band",
  side: { is: "advice", why: "a balance measure; tuning takes it" },
  measures: ["census"],
  stages: ["T5", "A3", "A6"],
  on: { player: "reference", difficulty: "hard", acts: [1, 3] },
  target: "offers.judged",
  plants: ["balance.taking-everything-wins"],
  least: () => 0,
  needs: "The dud census's result for the content the gate reads (`pnpm discover:census --game <game>`), whose first player is read again taking every offer a module lets it leave; the gate makes it when it is missing or stale.",
  async run(game, ctx): Promise<Verdict> {
    const { offersRead, est } = await import("../../../packages/discover/src/census-read.ts");
    type M = import("../../../packages/discover/src/census-read.ts").CensusMeasured;
    const r = await readOrMake<M>(game, ctx, "census", ROW);
    const faults: Fault[] = [...r.faults];
    const m = r.result;
    const o = m === null ? null : offersRead(m);
    const stamp = labStamp(ctx, m);
    if (o === null) return { check: check.id, state: r.faults.length > 0 ? "fail" : "pass", examined: 0, stamp, faults, evidence: m === null ? `no census at ${r.shown}` : "no module offers what the player may leave: nothing to read" };
    const wins = (o.take.won.n >= 2 && o.take.won.lo > 0) || (o.take.score.n >= 2 && o.take.score.lo > 0);
    if (wins)
      faults.push({
        code: "balance.taking-everything-wins",
        path: r.shown,
        message: `taking every offer the player may leave beats judging each: ${est(o.take.score)} fights a run and ${est(o.take.won)} points of runs won over the same player judging, beyond the noise, so the offer asks for no judgement (LN324)`,
        row: ROW,
        fix: `give each offer a price that makes some of them worth leaving where the run stands (what it costs, when it comes due, what it shuts), so that judging beats taking everything; keep the offers' pay. Then run ${labCommand(ctx, "census")} again`,
      });
    const weighsNothing = o.sameAs.take === o.sameAs.runs;
    return {
      check: check.id,
      state: faults.length > 0 ? "fail" : weighsNothing ? "untrusted" : "pass",
      value: Math.round(o.take.score.mean * 100) / 100,
      examined: o.sameAs.runs,
      stamp,
      faults,
      evidence: [
        `${o.player} taking every offer against judging: ${est(o.take.score)} fights a run, ${est(o.take.won)} points of runs won; leaving every one: ${est(o.leave.score)}, ${est(o.leave.won)}`,
        ...(weighsNothing ? [`untrusted: the measuring player played all ${o.sameAs.runs} runs as the one taking every offer, so it judges nothing (LN323)`] : []),
      ].join("; "),
    };
  },
};

export default check;
