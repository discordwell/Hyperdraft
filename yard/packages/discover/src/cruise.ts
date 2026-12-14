// Whether one early pick turns the rest of a run into a cruise (harness unit HX-b; ledger LN296; BRIEF 5.40, the owner of
// the second game's Temper: "the first couple of fights are hard if you pick Temper and then it's just cruising"). Read
// from the dud census's arms (census.ts): each is the strongest player's whole runs on Hard with one card added to the
// starter as the run starts, and no card taken after it. So an arm is the run with that pick and no later choice of a
// card, on the same seeds as the starter alone. A pick carries the run when, with nothing taken after it,
//
// - its runs win far over the band (`cruise.wins-line`†): the rest of the run's card choices do not matter, and
// - its later fights cost a small share of its first act's (`cruise.cost-share`†), less than half the starter's own share
//   on the same seeds: once it is online the fights ask nothing.
//
// A strong card that does not carry the run lifts the runs won and still leaves later fights costing what the game's
// rising foes cost, or wins within the band with no picks after it. An arm whose runs reach too few later fights is not
// read (its pick never comes online for the measuring player), and says so.

import type { CensusMeasured } from "./census-read.ts";
import { armId } from "./census-read.ts";
import type { ArmAgg, CensusRun } from "./census.ts";
import { emptyAgg } from "./census.ts";

export type CruiseLine = { readonly wins: number; readonly costShare: number; readonly leastLate: number };

export type CruiseCost = {
  /** Runs, and the share won. */
  readonly runs: number;
  readonly wins: number;
  /** The health a fight cost as a share of the most, in Act 1 and after it; fights read after it. */
  readonly early: number | null;
  readonly late: number | null;
  readonly lateFights: number;
  /** Later fights' cost over Act 1's, or null where either is unread. */
  readonly share: number | null;
};

export type CruiseArm = CruiseCost & { readonly card: string; readonly name: string; readonly carries: boolean; readonly unread: string | null };

export type CruiseRead = { readonly player: string; readonly starter: CruiseCost; readonly arms: readonly CruiseArm[]; readonly unread: string | null };

const r3 = (x: number): number => Math.round(x * 1000) / 1000;

/** What an arm's fights cost, early and late, and its runs won. */
export function costOf(runs: readonly CensusRun[], agg: ArmAgg, leastLate: number): CruiseCost {
  const cost = agg.cost ?? [];
  const fights = agg.costFights ?? [];
  const earlyFights = fights[0] ?? 0;
  const lateFights = fights.slice(1).reduce((a, b) => a + b, 0);
  const early = earlyFights === 0 ? null : (cost[0] ?? 0) / earlyFights;
  const late = lateFights < leastLate ? null : cost.slice(1).reduce((a, b) => a + b, 0) / lateFights;
  return {
    runs: runs.length,
    wins: runs.length === 0 ? 0 : r3(runs.filter((r) => r.result === "won").length / runs.length),
    early: early === null ? null : r3(early),
    late: late === null ? null : r3(late),
    lateFights,
    share: early === null || late === null || early <= 0 ? null : r3(late / early),
  };
}

/** Why a census cannot be read for cruising: one read before it kept a fight's cost. */
export const cruiseStale = (m: Pick<CensusMeasured, "arms">): string | null => (m.arms.some((a) => a.agg.cost === undefined) ? "the census was read before it kept what each fight cost (2026-12-14): read it again" : null);

/** Each card's arm read for cruising, by the census's first (strongest) player. */
export function readCruise(m: CensusMeasured, line: CruiseLine): CruiseRead {
  const player = m.players[0]?.name ?? "strongest";
  const byId = new Map(m.arms.map((a) => [a.arm.id, a] as const));
  const base = byId.get(armId(player, "base"));
  const starter = costOf(base?.runs ?? [], base?.agg ?? emptyAgg(), line.leastLate);
  const stale = cruiseStale(m);
  const arms: CruiseArm[] = [];
  for (const c of m.cards) {
    const a = byId.get(armId(player, `card:${c.card}`));
    if (a === undefined) continue;
    const x = costOf(a.runs, a.agg, line.leastLate);
    const unread = stale ?? (x.share === null ? (x.lateFights < line.leastLate ? `its runs reach ${x.lateFights} fights after Act 1, under the ${line.leastLate} the reading needs: the pick never comes online for the measuring player` : "its first act's fights cost nothing to read against") : null);
    const fewerThanStarter = starter.share === null || x.share === null ? true : x.share <= starter.share / 2;
    const carries = unread === null && x.wins >= line.wins && x.share !== null && x.share <= line.costShare && fewerThanStarter;
    arms.push({ ...x, card: c.card, name: c.name, carries, unread });
  }
  return { player, starter, arms, unread: stale ?? (arms.length === 0 ? "the census holds no card's arm" : arms.every((a) => a.unread !== null) ? "no card's runs reach enough fights after Act 1" : null) };
}
