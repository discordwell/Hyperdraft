// A harder fight pays (BRIEF 5.24, the owner: "It's cool that you have some fights that are harder than others but does
// that give you any reward? Because generally if you're fighting tougher enemies, you get something for it."). On the
// content: every fight the game marks harder (its elite tier, the game's own word for it) pays more than every plain
// fight of its act, by the rewards as data (packages/sim/src/fight-pay.ts): more of something a player sees on the
// reward screen or spends (a relic, a card choice, a take of rares, a named thing, gold where the run has a shop), and
// less of none. A rarer card offer alone is odds, not pay a player sees: three cards are offered either way. A named
// thing is one of a kind, at the fight its story puts it: a plain fight that hands one out does not make a harder
// fight pay less (sim fight-pay.ts `ONE_OF_A_KIND`; the maintainer's ruling, 2026-12-11, for the owner to overrule).
//
// What a module pays in its own run resource as a fight closes (ore, say) is counted where the module says it as data
// (core `Mechanic.pays`; ask T7-pay-module).
//
// Held at T5 as well as A4 and F1 (ask delve T7-pay-order): the slice's screen gate (`screen.harder-way`) reads the same
// pay at T7, after T5 and before A4, so the pack reaches T7 paying its harder fights or T7 can never pass.
//
// What it cannot see: whether a plain fight's named thing is worth more to a run than all a harder fight pays, a
// module's pay the module does not say, whether the module's close pays what it says (the
// game's own test holds that), and what an optional step pays (that is `story.optional-step-pays`).

import type { Check, Fault, Verdict } from "../types.ts";

const ROW = "B5.24-harder-pays";

const check: Check = {
  id: "fights.harder-pays",
  rows: [ROW],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "a harder fight's pay; the run goes on" },
  stages: ["T5", "A4", "F1"],
  plants: ["fights.elite-pays-plain"],
  needs:
    "Every fight the pack marks harder pays more than every plain fight of its act in what a player sees on its reward or spends: the economy's gold for the elite tier where the run can spend it, its relic offer, a take of rares, a thing a case gives as it closes, or a module's own run resource said in its `pays` (core yard/packages/core/src/mechanic.ts); the slice's screens draw that pay on the harder way.",
  least: () => 1,
  async run(game, ctx): Promise<Verdict> {
    const { fightPays, payGap, seen } = await import("../../../packages/sim/src/index.ts");
    const pays = fightPays(game);
    const faults: Fault[] = [];
    const lines: string[] = [];
    const elites = pays.filter((p) => p.tier === "elite");
    for (const e of elites) {
      const plain = pays.filter((p) => p.tier === "normal" && p.act === e.act);
      const gaps = plain.map((p) => payGap(e.pay, p));
      const short = gaps.filter((g) => g.more.length === 0 || g.less.length > 0);
      const s = seen(e.pay);
      lines.push(`${e.name} (act ${e.act}): ${Object.entries(s).filter(([, n]) => n > 0).map(([k, n]) => `${k} ${n}`).join(", ") || "nothing seen"}; rares expected ${e.pay.rares}; out-pays ${plain.length - short.length} of ${plain.length} plain fights`);
      if (short.length === 0) continue;
      const g = short[0]!;
      const name = pays.find((p) => p.case === g.plain)?.name ?? g.plain;
      faults.push({
        code: "fights.harder-pays-no-more",
        path: e.case,
        message: `${e.name}, a harder fight of act ${e.act}, does not pay more than ${short.length} of its act's ${plain.length} plain fights in what a player sees (${name}: ${g.more.length === 0 ? "nothing more" : `more ${g.more.join(", ")}`}${g.less.length === 0 ? "" : `, less ${g.less.join(", ")}`}); its card offer's rares expected ${e.pay.rares} against ${pays.find((p) => p.case === g.plain)?.pay.rares ?? 0}`,
        row: ROW,
        fix: "pay the harder fight something a player sees: a relic or a choice of them, a take of rares, a named thing, gold where the run can spend it, or the module's own run resource, said in its `pays`",
      });
    }
    return {
      check: check.id,
      state: faults.length > 0 || elites.length < 1 ? "fail" : "pass",
      examined: elites.length,
      stamp: { ...ctx.stamp, player: "none", difficulty: "both", acts: "1-3", seeds: "none" },
      faults,
      evidence: lines.join("\n") || "the game marks no fight harder",
    };
  },
};

export default check;
