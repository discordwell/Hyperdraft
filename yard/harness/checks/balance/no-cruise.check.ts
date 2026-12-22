// No pick turns the rest of a run into a cruise (ledger LN296, and a game's own rows bound to it; BRIEF 5.40, the owner
// of the second game's Temper: "the first couple of fights are hard if you pick Temper and then it's just cruising").
// It holds LN380 too (BRIEF 5.46: "No one card should be run-winning by itself"): a card far stronger than the rest is
// no fault (`bold.far-stronger` lists it for tuning); a card that wins the run by itself is, and it is this check's.
// Read from the dud census's arms (packages/discover/src/cruise.ts): each card added to the starter as the run starts,
// no card taken after it, the strongest player's whole runs on Hard. A card fails when, with nothing taken after it, its
// runs win far over the band and its cost curve is flat where the starter's climbs (its later fights' cost over its first
// few's, a small part of the starter's own on the same seeds): once online it carries the run and nothing after asks
// anything. A card whose runs reach too few
// later fights is listed as not read, with why; a reading made where the measuring player is the cause is untrusted.

import { LIMITS } from "../../targets.ts";
import type { Check, Fault, Verdict } from "../types.ts";
import { labCommand, labStamp, readOrMake, readOrMakeTrust, trustFaults, trustSaid, trustedState } from "../content/lab-result.ts";

const pc = (x: number): string => `${Math.round(100 * x)}%`;

const check: Check = {
  id: "balance.no-cruise",
  rows: ["LN296", "LN380"],
  gameRows: true,
  level: "lab",
  cls: "band",
  side: { is: "advice", why: "a balance measure; tuning takes it" },
  measures: ["player-cause", "census"],
  stages: ["T5", "A3", "A6"],
  on: { player: "reference", difficulty: "hard", acts: [1, 3] },
  target: "cruise.none",
  plants: ["balance.pick-carries-run"],
  least: () => 1,
  needs: "The dud census's result for the content, engine and players the gate reads (`pnpm discover:census --game <game>`), read since it keeps each fight's cost; the gate makes it when it is missing or stale.",
  async run(game, ctx): Promise<Verdict> {
    const { readCruise, cruiseStale } = await import("../../../packages/discover/src/cruise.ts");
    type M = import("../../../packages/discover/src/census-read.ts").CensusMeasured;
    const r = await readOrMake<M>(game, ctx, "census", "LN296", undefined, cruiseStale);
    const faults: Fault[] = [...r.faults];
    const m = r.result;
    const line = { wins: LIMITS["cruise.wins-line"].value, costShare: LIMITS["cruise.cost-share"].value, leastLate: LIMITS["cruise.least-late-fights"].value, earlyFights: LIMITS["cruise.early-fights"].value };
    const read = m === null ? null : readCruise(m, line);
    const cmd = labCommand(ctx, "census");
    const s = read?.starter;
    for (const a of read?.arms.filter((x) => x.carries) ?? [])
      faults.push({
        code: "balance.pick-carries-run",
        path: a.card,
        message: `${a.name}, taken first with no card after it, carries the run: its runs win ${pc(a.wins)} of Hard runs (the starter alone ${pc(s!.wins)}), at or over the line of ${pc(line.wins)} (cruise.wins-line†), and its fights after each run's first ${line.earlyFights} cost ${pc(a.late!)} of the most against ${pc(a.early!)} in those, ${a.share!.toFixed(2)} times as much, where the starter's cost ${s!.share === null ? "(not read)" : `${s!.share.toFixed(2)} times as much`}: ${a.relative!.toFixed(2)} of the starter's climb, at or under ${line.costShare} (cruise.cost-share†). Once it is online, the rest of the run asks nothing`,
        row: "LN296",
        fix: `keep ${a.name} strong and give its route something to decide in every fight after it comes online (a cost that grows with what it carries, a foe that answers it, a choice of what to feed it), as LN296 asks: hard for its first fights, still asking something after. Never cut it for being strong (LN85). Then run ${cmd}`,
      });
    const trust = await readOrMakeTrust(ctx, game);
    faults.push(...trustFaults(trust));
    const unread = read?.arms.filter((a) => a.unread !== null) ?? [];
    const lines = read === null ? [] : [`${read.player}: the starter alone wins ${pc(read.starter.wins)}, its fights cost ${read.starter.early === null ? "?" : pc(read.starter.early)} of the most in a run's first ${line.earlyFights} and ${read.starter.late === null ? "?" : pc(read.starter.late)} after (${read.starter.share?.toFixed(2) ?? "not read"} times as much)`, ...read.arms.filter((a) => a.unread === null).sort((x, y) => y.wins - x.wins).slice(0, 5).map((a) => `${a.name} wins ${pc(a.wins)}, later fights ${a.share!.toFixed(2)} times its first (${a.relative!.toFixed(2)} of the starter's climb)${a.carries ? ", carries" : ""}`), unread.length === 0 ? "every card's arm read" : `not read, its runs reach too few fights after their first ${line.earlyFights}: ${unread.map((a) => a.name).join(", ")}`];
    return {
      check: check.id,
      state: read?.unread != null ? "untrusted" : trustedState(r.faults.length, faults.length, (read?.arms.length ?? 0) >= 1, trust),
      examined: read?.arms.filter((a) => a.unread === null).length ?? 0,
      stamp: labStamp(ctx, m),
      faults,
      evidence: [m === null ? `no result at ${r.shown}` : `the dud census ${r.shown}`, ...(read?.unread == null ? [] : [`untrusted: ${read.unread}`]), trustSaid(trust), `the lines: runs won at or over ${pc(line.wins)} (cruise.wins-line†) and a cost curve at or under ${line.costShare} of the starter's climb (cruise.cost-share†)`, ...lines].join("; "),
    };
  },
};

export default check;
