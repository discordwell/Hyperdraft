// Whether taking cards pays (ledger LN75, LN77; the second game's WHY ask 5). The owner, 2026-12-10: "generally small
// decks are stronger because they are more consistent"; "this is why you have empty rubbles so the effect is lessened
// when you increase your deck size. This is also why the starter cards [...] are weak attacks and blocks". Whole runs by
// the strongest player, every arm on the same seeds (census.ts):
//
// - **Drafters**: take none, take every first offer, take one from every offer at random, and take by a table (the
//   census's pay, or the selective drafter's when it lands). Growing pays when some drafter beats taking none by the
//   read act's boss: the run as it stood at that act's end (fights won by then and the health left), its interval above
//   zero. The boss beaten is printed beside it; read alone it says nothing where taking none beats that boss every
//   run. More copies of a route's own card not lifting it is how the kind plays (LN75): nothing here reads copies.
// - **What the next cards cost**: the starter with one, two and five cards added, dead (never played) and live (pool
//   cards drawn from the seed), each against the starter.
// - **Where the engine meets**: the share of turns whose hand and standing cards hold every card of the starter's
//   engine, by act, for the starter and with one card added: the reading that told the second game's starter was an
//   engine, not weak basics.

import type { Difficulty } from "@yard/core";
import { seedsOf } from "@yard/sim";
import type { ArmResult, CensusArm, Drafter } from "./census.ts";
import { CENSUS_DEAD, pairBy, scoreBy, scoreOf, wonOf } from "./census.ts";
import type { CensusInput, CensusPlayer } from "./census-read.ts";
import { armId, censusJobOf } from "./census-read.ts";
import type { StampedArm } from "./arm-standing.ts";
import type { BudgetRead, ArmReading, Sampled } from "./breadth.ts";
import { budgetLine, readArm, sampleArms, spreadsOf } from "./breadth.ts";
import type { Making } from "./standing.ts";
import type { Est } from "./stats.ts";
import { rng } from "./stats.ts";

/** Cards added to the starter for the cost of the next cards: the next, the second and the fifth. */
export const GROWTH_SIZES = [1, 2, 5] as const;

export type GrowthMeasured = {
  readonly tool: "discover:growth";
  readonly game: string;
  readonly contentHash: string;
  readonly engineHash: string;
  readonly playerHash: string;
  readonly difficulty: Difficulty;
  readonly players: readonly CensusPlayer[];
  readonly seeds: { readonly pool: "dev" | "confirm"; readonly from: number; readonly runs: number };
  readonly deck: readonly string[];
  /** The act whose boss is read (the last act a game has built, when it has fewer). */
  readonly act: number;
  /** Where the table drafter's worths came from, in words. */
  readonly table: string;
  /** The live cards added, in order (the first k for size k). */
  readonly live: readonly string[];
  readonly engine: readonly string[];
  readonly arms: readonly StampedArm[];
  readonly spent: { readonly runs: number; readonly threadHours: number };
  /** How its arms were come by (standing.ts). */
  readonly making?: Making;
  /** How far its passes went on its budget (breadth.ts); absent in a result made before 2026-12-15. */
  readonly budget?: BudgetRead;
};

export const DRAFTERS = ["none", "first", "random", "table"] as const;
export type DrafterName = (typeof DRAFTERS)[number];

/** The pool cards a live arm adds, drawn once from `seed`, so every size adds to the smaller one's cards. */
export function liveCards(pool: readonly string[], seed: number, n: number): string[] {
  const draw = rng(seed);
  const left = [...pool];
  const out: string[] = [];
  while (out.length < n && left.length > 0) out.push(left.splice(Math.floor(draw() * left.length), 1)[0]!);
  // A pool smaller than the largest size gives its cards again in the same order.
  while (out.length < n && pool.length > 0) out.push(out[out.length % pool.length]!);
  return out;
}

/**
 * What the growth measure judges each arm on while it samples it (breadth.ts): a drafter against taking none by the
 * read act's end, at zero (it beats taking none, or it does not); the next cards' cost against taking none, at zero.
 * Taking none is read only as their reference.
 */
export function growthReading(act: number): (id: string) => ArmReading | null {
  return (id) => {
    const m = /^([^:]+):(draft:(?!none$)[^:]+|dead:\d+|live:\d+)$/.exec(id);
    if (m === null) return null;
    const p = m[1]!;
    return m[2]!.startsWith("draft:")
      ? { against: armId(p, "draft:none"), what: `against taking none by act ${act}'s end`, scale: `act:${p}`, by: scoreBy(act), line: 0, decides: true }
      : { against: armId(p, "draft:none"), what: "the cards added against the starter", scale: `score:${p}`, by: scoreOf, line: 0 };
  };
}

/** The growth measure's arms for one player. */
export function growthArms(player: string, table: Readonly<Record<string, number>>, live: readonly string[]): CensusArm[] {
  const draft = (d: DrafterName): Drafter => (d === "table" ? { table } : d);
  return [
    ...DRAFTERS.map((d): CensusArm => ({ id: armId(player, `draft:${d}`), player, added: [], draft: draft(d), dealAny: [] })),
    ...GROWTH_SIZES.flatMap((k): CensusArm[] => [
      { id: armId(player, `dead:${k}`), player, added: Array.from({ length: k }, () => CENSUS_DEAD), draft: "none", dealAny: [] },
      { id: armId(player, `live:${k}`), player, added: live.slice(0, k), draft: "none", dealAny: [] },
    ]),
  ];
}

export type GrowthInput = Pick<CensusInput, "pool" | "ref" | "difficulty" | "runs" | "seedPool" | "from" | "per" | "engine" | "stand" | "first" | "budget" | "onPass" | "log"> & {
  readonly player: CensusPlayer;
  readonly table: Readonly<Record<string, number>>;
  readonly live: readonly string[];
  /** The act whose boss is read. */
  readonly act: number;
};

/** The growth measure, breadth first (breadth.ts): taking none first, then each drafter and each size, widened while not settled. */
export async function measureGrowth(x: GrowthInput): Promise<Sampled[]> {
  const wants = growthArms(x.player.name, x.table, x.live).map((arm) => ({ arm, bot: x.player.spec }));
  const first = Math.min(x.runs, x.first ?? x.runs);
  x.log(`growth: ${wants.length} arms, ${first} runs each first, up to ${x.runs}`);
  const stand = x.stand;
  const { arms } = await sampleArms({
    pool: x.pool,
    shape: { first, full: x.runs, per: x.per },
    seeds: seedsOf(x.seedPool, x.runs, x.from),
    jobOf: (w, seeds) => censusJobOf(x, w, seeds),
    wants: () => wants,
    reading: growthReading(x.act),
    stand: stand === undefined ? async (ws) => ws.map(() => ({ kept: null, widen: true })) : (ws) => stand.stand(x, ws),
    budget: x.budget ?? null,
    ...(x.onPass === undefined ? {} : { onPass: x.onPass }),
    log: x.log,
  });
  return [...arms];
}

export type GrowthJudged = {
  readonly act: number;
  /** Each drafter against taking none: the read act's boss beaten, in points, and the run's score. */
  readonly drafters: readonly { readonly drafter: DrafterName; readonly beaten: number; readonly boss: Est; readonly byEnd: Est; readonly score: Est; readonly won: number; readonly beats: boolean; readonly runs: number; readonly open: boolean }[];
  /** None beats taking none, every one settled at or below it: a drafter not settled is listed (`open`), never a fault. */
  readonly fails: boolean;
  /** The drafters not settled against taking none at the runs they rest on: listed for tuning, faulted nowhere. */
  readonly open: readonly DrafterName[];
  /** What the next cards cost: the starter less the starter with k cards added, by score and by runs won. */
  readonly costs: readonly { readonly k: number; readonly kind: "dead" | "live"; readonly score: Est; readonly won: Est }[];
  /** The engine met in one hand, by act: the starter, with one dead card and with one live card. */
  readonly meet: readonly { readonly arm: string; readonly byAct: readonly { readonly act: number; readonly share: number; readonly turns: number }[] }[];
};

export function judgeGrowth(m: GrowthMeasured): GrowthJudged {
  const p = m.players[0]!.name;
  const byId = new Map(m.arms.map((a) => [a.arm.id, a] as const));
  const none = byId.get(armId(p, "draft:none"))!;
  const bossBy = (r: ArmResult["runs"][number]): number => (r.bosses.includes(m.act) ? 100 : 0);
  // The intervals the measure settled its arms by (breadth.ts): a drafter beats taking none only past them.
  const readingOf = growthReading(m.act);
  const spreads = spreadsOf(byId, readingOf);
  const drafters = DRAFTERS.flatMap((d) => {
    const id = armId(p, `draft:${d}`);
    const a = byId.get(id);
    if (a === undefined) return [];
    const r = readingOf(id);
    const read = r === null ? null : readArm(byId, id, r, spreads);
    const byEnd = read?.est ?? pairBy(a, none, scoreBy(m.act));
    return [{ drafter: d, beaten: Math.round((a.runs.filter((x) => x.bosses.includes(m.act)).length * 1000) / Math.max(1, a.runs.length)) / 10, boss: pairBy(a, none, bossBy), byEnd, score: pairBy(a, none, scoreOf), won: Math.round((a.runs.filter((x) => x.result === "won").length * 1000) / Math.max(1, a.runs.length)) / 10, beats: d !== "none" && read?.settled === "above", runs: byEnd.n, open: d !== "none" && read?.settled === "open" }];
  });
  const costs = GROWTH_SIZES.flatMap((k) =>
    (["dead", "live"] as const).flatMap((kind) => {
      const a = byId.get(armId(p, `${kind}:${k}`));
      return a === undefined ? [] : [{ k, kind, score: pairBy(none, a, scoreOf), won: pairBy(none, a, wonOf) }];
    }),
  );
  const meet = ["draft:none", "dead:1", "live:1"].flatMap((id) => {
    const a = byId.get(armId(p, id));
    return a === undefined ? [] : [{ arm: id, byAct: a.agg.meet.map((x) => ({ act: x.act, share: x.turns === 0 ? 0 : Math.round((1000 * x.met) / x.turns) / 1000, turns: x.turns })) }];
  });
  const open = drafters.filter((d) => d.open).map((d) => d.drafter);
  return { act: m.act, drafters, fails: !drafters.some((d) => d.beats) && open.length === 0, open, costs, meet };
}

const f1 = (x: number): string => `${x >= 0 ? "+" : ""}${x.toFixed(1)}`;
const f2 = (x: number): string => `${x >= 0 ? "+" : ""}${x.toFixed(2)}`;
const e = (x: Est, f: (n: number) => string): string => `${f(x.mean)} [${f(x.lo)}, ${f(x.hi)}]`;

/** What a drafter's line says, and the next cards' costs, as a page. */
export function renderGrowth(m: GrowthMeasured, j: GrowthJudged): string {
  const L: string[] = [`# Whether taking cards pays: ${m.game}`, ""];
  L.push(`${m.difficulty}, ${m.seeds.runs} runs an arm on ${m.seeds.pool} seeds from ${m.seeds.from}, paired by seed, by ${m.players[0]!.name} (${m.players[0]!.what}); content ${m.contentHash}, engine ${m.engineHash}, players ${m.playerHash}. Read by act ${j.act}'s boss: the run as it stood at that act's end. The table drafter's worths: ${m.table}.`, "");
  if (m.making !== undefined) L.push("## How these readings were made", "", ...m.making.lines.map((l) => `- ${l}`), "");
  if (m.budget !== undefined) L.push("## How far it went", "", budgetLine(m.budget), "");
  L.push(`| Drafter | Runs | By act ${j.act}'s end, against taking none | Act ${j.act}'s boss beaten | Against taking none | Whole run against none | Runs won |`, "|---|---|---|---|---|---|---|");
  for (const d of j.drafters) L.push(`| ${d.drafter} | ${d.runs} | ${d.drafter === "none" ? "" : `${e(d.byEnd, f2)}${d.open ? ", not settled" : ""}`} | ${d.beaten}% | ${d.drafter === "none" ? "" : e(d.boss, f1)} | ${d.drafter === "none" ? "" : e(d.score, f2)} | ${d.won}% |`);
  const beat = j.drafters.filter((d) => d.beats).map((d) => d.drafter);
  L.push("", beat.length > 0 ? `Growing pays: ${beat.join(", ")} beat taking none.` : j.fails ? "No drafter beats taking none by the act's end: growing the deck does not pay." : `Not settled: no drafter beats taking none yet, and ${j.open.join(", ")} straddle it at the runs read (listed for tuning, faulted nowhere).`, "");
  L.push("## What the next cards cost", "", `The starter less the starter with cards added (live: ${m.live.join(", ")}).`, "", "| Cards added | Dead: score | Dead: runs won | Live: score | Live: runs won |", "|---|---|---|---|---|");
  for (const k of [...new Set(j.costs.map((c) => c.k))]) {
    const d = j.costs.find((c) => c.k === k && c.kind === "dead");
    const l = j.costs.find((c) => c.k === k && c.kind === "live");
    L.push(`| ${k} | ${d === undefined ? "" : e(d.score, f2)} | ${d === undefined ? "" : e(d.won, f1)} | ${l === undefined ? "" : e(l.score, f2)} | ${l === undefined ? "" : e(l.won, f1)} |`);
  }
  L.push("", "## Where the starter's engine meets", "", `The engine, as the modules state it: ${m.engine.length === 0 ? "none stated, so nothing is read" : m.engine.join(", ")}.`, "");
  for (const x of j.meet) L.push(`- ${x.arm}: ${x.byAct.length === 0 ? "not read" : x.byAct.map((a) => `act ${a.act} ${Math.round(100 * a.share)}% of ${a.turns} turns`).join(", ")}`);
  return `${L.join("\n")}\n`;
}
