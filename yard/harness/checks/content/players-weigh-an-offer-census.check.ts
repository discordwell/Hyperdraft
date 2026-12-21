// The harness's players weigh an offer they may leave (ledger LN323; the owner, 2026-12-13: "If your simulated players
// always take the Gods offer, this is not necessarily good"). Read from the dud census's arms where a module offers what
// the player may leave (core HubActs.leave): the measuring player judging each offer (the base arm) beside the same
// player taking every one and leaving every one, on the same seeds. A judging player that plays every run as one of
// them weighs nothing: it is listed as untrusted, a fault of the player or of the offer, before any measure it made is
// trusted. A game whose modules offer nothing to leave is not read.

import type { Check, Verdict } from "../types.ts";
import { labStamp, readOrMake } from "./lab-result.ts";

const ROW = "LN323";

const check: Check = {
  id: "content.players-weigh-an-offer-census",
  rows: [ROW],
  gameRows: true,
  level: "lab",
  cls: "advisory",
  side: { is: "advice", why: "a census" },
  measures: ["census"],
  stages: ["T5", "A3", "A6", "F3"],
  plants: ["content.player-takes-every-offer"],
  needs: "The dud census's result for the content the gate reads (`pnpm discover:census --game <game>`), whose first player is read again taking every offer a module lets it leave and leaving every one.",
  async run(game, ctx): Promise<Verdict> {
    const { offersRead, est } = await import("../../../packages/discover/src/census-read.ts");
    type M = import("../../../packages/discover/src/census-read.ts").CensusMeasured;
    const r = await readOrMake<M>(game, ctx, "census", ROW);
    const m = r.result;
    const o = m === null ? null : offersRead(m);
    const stamp = labStamp(ctx, m);
    if (o === null)
      return { check: check.id, state: "pass", examined: 0, stamp, faults: [...r.faults], evidence: m === null ? `no census at ${r.shown}` : `no module offers what the player may leave (the census read no arm taking or leaving every offer)` };
    const weighsNothing = o.sameAs.take === o.sameAs.runs ? "take" : o.sameAs.leave === o.sameAs.runs ? "leave" : null;
    const said = `${o.player}: taking every offer against judging ${est(o.take.score)} fights a run (${est(o.take.won)} points of runs won), leaving every one ${est(o.leave.score)} (${est(o.leave.won)}); it played ${o.sameAs.take} of its ${o.sameAs.runs} runs as the player that takes every offer, ${o.sameAs.leave} as the one that leaves every one`;
    return {
      check: check.id,
      state: r.faults.length > 0 ? "fail" : weighsNothing === null ? "pass" : "untrusted",
      examined: o.sameAs.runs,
      stamp,
      faults: [...r.faults],
      entries: weighsNothing === null ? [] : [{ path: r.shown }],
      evidence: [
        weighsNothing === null
          ? "the measuring player weighs the offers it may leave"
          : `untrusted: the measuring player ${weighsNothing === "take" ? "takes every offer it may leave" : "leaves every offer it may leave"}, run for run, so it weighs nothing; a fault of the player (its run policy's worth of an offer, core HubActs.leave.worth, or its lookahead's rollouts) or of the offer (one no judgement tells apart), found before any measure it made is trusted (LN323)`,
        said,
      ].join("; "),
    };
  },
};

export default check;
