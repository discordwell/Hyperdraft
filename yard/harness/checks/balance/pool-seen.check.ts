// A player cannot count on a given card or relic appearing in a run (ledger LN332, LN334, LN340, LN233, LN235, and a
// game's own rows bound to it: the second game's LN335 and LN234; BRIEF 5.43). The owner, 2026-12-13: "The thing is you
// don't need a huge amount of variety. You just need enough variety where people feel like, 'Okay they can't count on a
// given card appearing.'" Read from the pool census (`pnpm discover:pool-seen`): whole runs on Hard on the game's own
// offers, every card and relic shown counted.
//
// - A rarity of uncommons or rares, a game's relics or its boss relics, fails when a given one is shown in more runs
//   than the line (`pool.count-on-line`†), named with the pool that would reach it at the game's own offers (a pool
//   wider than that is never asked: LN334). Commons are read and never failed: the reference game's are counted on.
// - A named slot (a source that shows the same stated list in every run: an opening choice, a prize stop) fails when it
//   shows in more runs than the line: a player counts on what it names.
// - A run shown one card twice is read, never a fault alone: the reference game shows each common two and a half times
//   a run, and the rows' words are "again and again" (LN332); the repeats follow from the same offers against the same
//   pool that the chance reads.
// A band, not an advisory: LN332, LN335 and LN340 are kept complaints whose words name a state that can fail, and LN334
// sets the line; held at A3 and A6, the stages that build and judge a pool, so a pool stage cannot close on a pool the
// owner named one of the worst. T5 and F3 read the same census as an advisory (content.pool-seen-census).

import { LIMITS, POOL_REFERENCE } from "../../targets.ts";
import type { Check, Fault, Verdict } from "../types.ts";
import { labCommand, labStamp, readOrMake } from "../content/lab-result.ts";

const pc = (x: number): string => `${Math.round(100 * x)}%`;

const check: Check = {
  id: "balance.pool-seen",
  rows: ["LN332", "LN334", "LN340", "LN233", "LN235"],
  gameRows: true,
  level: "lab",
  cls: "band",
  side: { is: "advice", why: "a balance measure; tuning takes it" },
  measures: ["pool-seen"],
  stages: ["A3", "A6"],
  on: { player: "reference", difficulty: "hard", acts: [1, 3] },
  target: "pool.count-on",
  plants: ["balance.pool-counted-on", "balance.pool-same-again"],
  least: () => 1,
  needs: "The pool census's result for the content and engine the gate reads (`pnpm discover:pool-seen --game <game>`, whole runs on Hard on the game's own offers); the gate makes it when it is missing or stale.",
  async run(game, ctx): Promise<Verdict> {
    const { countedOn, gapSaid, sameAgain } = await import("../../../packages/discover/src/pool-seen-report.ts");
    type M = import("../../../packages/discover/src/pool-seen.ts").PoolSeenMeasured;
    const r = await readOrMake<M>(game, ctx, "pool-seen", "LN334");
    const faults: Fault[] = [...r.faults];
    const m = r.result;
    const line = LIMITS["pool.count-on-line"].value;
    const cmd = labCommand(ctx, "pool-seen");
    if (m !== null) {
      for (const c of countedOn(m, line)) {
        if (c.what === "slot") {
          const s = c.slot;
          faults.push({ code: "balance.pool-named-slot", path: s.source, message: `the ${s.source} shows the same ${s.kind}s in every run it comes up (${s.names.join(", ")}), in ${pc(s.runs)} of runs, over the line of ${pc(line)} (pool.count-on-line†): a player counts on what it names`, row: s.kind === "relic" ? "LN340" : "LN334", fix: `the ${s.source} draws its ${s.kind}s from the pool (or from a list long enough that a given one shows in at most ${pc(line)} of runs); then run ${cmd}` });
          continue;
        }
        const x = c.reading;
        const what = c.kind === "card" ? `${c.group} card` : c.group === "boss" ? "boss relic" : "relic";
        const ref = c.kind === "card" ? POOL_REFERENCE.cards[c.group as "uncommon" | "rare"].chance : POOL_REFERENCE.relics[c.group as "other" | "boss"].chance;
        const gap = gapSaid(m, c.kind, c.group, x);
        const fewer = Math.max(0, Math.floor(Math.log(1 - line) / Math.log(1 - 1 / x.pool)));
        faults.push({
          code: "balance.pool-counted-on",
          path: `${c.kind}s:${c.group}`,
          message: `a player can count on a given ${what}: one is shown in ${pc(x.chance)} of runs (${x.chanceMin === x.chanceMax ? "" : `${pc(x.chanceMin)} to ${pc(x.chanceMax)} by ${c.kind}, `}${x.offers} shown a run from a pool of ${x.pool}; an even draw gives ${pc(x.closed)}${gap === null ? "" : `, ${gap}`}), over the line of ${pc(line)} (pool.count-on-line†); the reference game shows a given ${what} in ${ref[0] === ref[1] ? pc(ref[0]) : `${pc(ref[0])} to ${pc(ref[1])}`} of runs`,
          row: c.kind === "relic" ? "LN340" : "LN334",
          fix: `${x.poolForLine === null ? `widen the ${what}s` : `widen the ${what}s to ${x.poolForLine} or more (the smallest pool that reaches the line at these offers; no wider is asked, LN334)`}, or show fewer a run (at the pool of ${x.pool}, ${fewer} a run reach it); then run ${cmd}`,
        });
      }
    }
    // A run shown the same ones again and again where an even draw from the pool would show far more (LN332, LN340; the HX
    // check): an offer rule that picks a few a run, which the count-on line cannot see.
    const share = LIMITS["pool.same-again-share"].value;
    for (const x of m === null ? [] : sameAgain(m, share)) {
      const what = x.kind === "card" ? `${x.group} card` : x.group === "boss" ? "boss relic" : "relic";
      const r0 = x.reading;
      faults.push({ code: "balance.pool-same-again", path: `${x.kind}s:${x.group}`, message: `a run is shown the same ${what}s again and again: ${r0.distinct.toFixed(1)} different of ${r0.offers.toFixed(1)} shown a run from a pool of ${r0.pool}, where an even draw from the pool shows ${x.even.toFixed(1)}; a given one is shown in ${pc(r0.chance)} of runs against ${pc(r0.closedByOffer)} by an even draw, under ${share} of it (pool.same-again-share†)`, row: x.kind === "relic" ? "LN340" : "LN332", fix: `draw each ${what} offer from the pool as the run goes (a rule may lean, never show a run the same few over and over); then run ${cmd}` });
    }
    const groups = m === null ? [] : [...(["common", "uncommon", "rare"] as const).map((g) => `${g}s ${pc(m.cards[g].chance)} (${m.cards[g].offers} a run from ${m.cards[g].pool}; reference ${pc(POOL_REFERENCE.cards[g].chance[0])} to ${pc(POOL_REFERENCE.cards[g].chance[1])}; repeats ${pc(m.cards[g].repeats)}, runs shown one twice ${pc(m.cards[g].twice)}, two runs alike ${pc(m.cards[g].alike)})`), ...(["other", "boss"] as const).flatMap((k) => (m.relics[k] === undefined ? [] : [`${k === "boss" ? "boss relics" : "relics"} ${pc(m.relics[k]!.chance)} (${m.relics[k]!.offers} a run from ${m.relics[k]!.pool}; reference ${pc(POOL_REFERENCE.relics[k].chance[0])}; runs shown one twice ${pc(m.relics[k]!.twice)})`]))];
    return {
      check: check.id,
      state: r.faults.length > 0 || m === null || m.whole === 0 ? "fail" : faults.length > 0 ? "fail" : "pass",
      examined: m?.whole ?? 0,
      stamp: labStamp(ctx, m),
      faults,
      evidence: [m === null ? `no result at ${r.shown}` : `the pool census ${r.shown} (${m.whole} whole runs of ${m.spent.runs})`, `the line: a given uncommon, rare, relic or boss relic shown in at most ${pc(line)} of runs (pool.count-on-line†)`, ...groups, ...(m === null ? [] : m.slots.map((s) => `named slot ${s.source}: ${s.names.join(", ")} in ${pc(s.runs)} of runs`))].join("; "),
    };
  },
};

export default check;
