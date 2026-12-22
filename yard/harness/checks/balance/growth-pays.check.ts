// Taking cards pays (ledger LN75, LN77; targets.ts `growth.pays`). The owner, 2026-12-10: "generally small decks are
// stronger because they are more consistent"; "this is why you have empty rubbles so the effect is lessened when you
// increase your deck size. This is also why the starter cards, at least inspired, are weak attacks and blocks that are
// sort of the basic for any deck." `pnpm discover:growth` plays whole runs on Hard by the strongest player taking no
// card, every first offer, one of each offer at random, and by a table of worths, paired by seed.
//
// It fails when no drafter beats taking none by the read act's boss (`growth.act`): the run as it stood at that act's
// end. The fault prints what the starter's next cards cost, live and dead, and how often its engine meets in one hand:
// the reading of why (the second game's starter was an engine, so every card taken diluted it). It never fails a route
// because more copies of its own card do not lift it (LN75): nothing here reads copies.

import { LIMITS } from "../../targets.ts";
import type { Check, Fault, Verdict } from "../types.ts";
import { labCommand, labStamp, nobodyWins, readLab, readOrMake, readOrMakeTrust, trustFaults, trustSaid, trustedState } from "../content/lab-result.ts";

/** Whether a growth result's table drafter ran with no census of its content (bin/growth.ts `tableSaid`). */
export const tableWithoutCensus = (table: string): boolean => table.startsWith("none: no census") || table.startsWith("none: the census");

const ROW = "LN77";

const check: Check = {
  id: "balance.growth-pays",
  rows: [ROW, "LN75"],
  level: "lab",
  cls: "band",
  side: { is: "advice", why: "a balance measure; tuning takes it" },
  measures: ["player-cause", "census", "growth"],
  stages: ["T5", "A3", "A6", "F3"],
  on: { player: "reference", difficulty: "hard", acts: [1, 3] },
  target: "growth.pays",
  plants: ["balance.growth-never-pays"],
  least: () => 1,
  needs: "The growth measure's result for the content, engine and players the gate reads (`pnpm discover:growth --game <game>`, which reads the census beside it for its table drafter); the gate makes the census first and then the growth measure when either is missing or stale.",
  async run(game, ctx): Promise<Verdict> {
    const { judgeGrowth } = await import("../../../packages/discover/src/growth.ts");
    const { est } = await import("../../../packages/discover/src/census-read.ts");
    type M = import("../../../packages/discover/src/growth.ts").GrowthMeasured;
    // Ask beast T5-growth-table: the growth measure's table drafter reads the census beside it, so at a gate after a
    // change of content the census is made first; a growth result whose table found no census of this content while one
    // is there now is read again (its table arm read "none" at beast's T5 r5 and r6 though the gate made the census).
    const census = ctx.plant === null ? await readOrMake(game, ctx, "census", ROW) : await readLab(game, ctx, "census", ROW);
    const r = await readOrMake<M>(game, ctx, "growth", ROW, undefined, (m) => (census.result !== null && tableWithoutCensus(m.table) ? `its table drafter took nothing (the table: ${m.table}), and the census of this content is beside it now` : null));
    const faults: Fault[] = [...r.faults];
    const m = r.result;
    const j = m === null ? null : judgeGrowth(m);
    const pct = (x: number): string => `${Math.round(100 * x)}%`;
    const why =
      j === null
        ? ""
        : [
            ...j.costs.filter((c) => c.k === 1).map((c) => `one ${c.kind} card added costs ${est(c.score)} fights a run (${c.won.mean >= 0 ? "+" : ""}${c.won.mean.toFixed(1)} points of runs won)`),
            ...j.costs.filter((c) => c.k === 5 && c.kind === "dead").map((c) => `five dead cards cost ${est(c.score)}`),
            ...j.meet.filter((x) => x.byAct.length > 0).map((x) => `the starter's engine meets in one hand in ${x.byAct.map((a) => `${pct(a.share)} of act ${a.act}'s turns`).join(", ")} (${x.arm === "draft:none" ? "the starter" : x.arm === "dead:1" ? "a dead card added" : "a live card added"})`),
          ].join("; ");
    if (j !== null && j.fails)
      faults.push({
        code: "balance.growth-never-pays",
        path: m!.game,
        message: `no way of taking cards beats taking none by act ${j.act}'s boss (the run as it stood at that act's end, by the ${m!.players[0]!.name} player): ${j.drafters.filter((d) => d.drafter !== "none").map((d) => `${d.drafter === "first" ? "every first offer" : d.drafter === "random" ? "at random" : "by the table"} ${est(d.byEnd)}`).join(", ")}; the boss beaten ${j.drafters.map((d) => `${d.drafter} ${d.beaten}%`).join(", ")}. Why, as measured: ${why}`,
        row: ROW,
        fix: `make growing worth it by design (LN77): the starter's cards weak basic attacks and blocks any deck holds, so a card taken is better than the cards it sits among, and a means in the game that lessens what a larger deck costs; never fail or cut a route because more copies of its own card do not lift it (LN75). Then run ${labCommand(ctx, "growth")} again`,
      });
    const trust = await readOrMakeTrust(ctx, game);
    faults.push(...trustFaults(trust));
    // The growth measure reads at its act's boss: where no drafter's runs beat it, every arm is a loss there. Read on the
    // best drafter's own runs, against the full sample (on a budget an arm reads fewer; harness unit ID).
    const best = j === null || j.drafters.length === 0 ? null : j.drafters.reduce((a, d) => (d.beaten > a.beaten ? d : a));
    const losing = best === null ? null : nobodyWins(Math.round((best.beaten * best.runs) / 100), best.runs, `past act ${j!.act}'s boss by the best way of drafting`, m!.seeds.runs);
    return {
      check: check.id,
      state: trustedState(r.faults.length, faults.length, m !== null, trust, losing),
      examined: m?.arms.length ?? 0,
      stamp: labStamp(ctx, m),
      faults,
      evidence: [
        m === null ? `no result at ${r.shown}` : `the growth measure ${r.shown} (${m.spent.runs} runs, ${m.spent.threadHours} thread-hours; the table: ${m.table})`,
        ...(losing === null ? [] : [losing]),
        trustSaid(trust),
        `read by act ${j?.act ?? LIMITS["growth.act"].value}'s boss (growth.act)`,
        ...(j === null ? [] : j.drafters.filter((d) => d.drafter !== "none").map((d) => `${d.drafter} against none ${est(d.byEnd)} on ${d.runs} runs${d.beats ? ", beats it" : d.open ? ", not settled: listed for tuning, faulted nowhere" : ""}`)),
        why,
      ]
        .filter((x) => x !== "")
        .join("; "),
    };
  },
};

export default check;
