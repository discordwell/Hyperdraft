// Whether taking cards pays (ledger LN75, LN77; the second game's WHY ask 5). The owner, 2026-12-10: "generally small
// decks are stronger because they are more consistent"; "this is why you have empty rubbles so the effect is lessened
// when you increase your deck size. This is also why the starter cards [...] are weak attacks and blocks". Whole runs by
// the strongest player, every arm on the same seeds (census.ts):
//
// - **Drafters**: take none, take every first offer, take one of each offer at random, and take by a table (the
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
import type { ArmResult, CensusArm, Drafter } from "./census.ts";
import { CENSUS_DEAD, pairBy, scoreBy, scoreOf, wonOf } from "./census.ts";
import type { CensusPlayer } from "./census-read.ts";
import { armId } from "./census-read.ts";
import type { StampedArm } from "./arm-standing.ts";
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

export type GrowthJudged = {
  readonly act: number;
  /** Each drafter against taking none: the read act's boss beaten, in points, and the run's score. */
  readonly drafters: readonly { readonly drafter: DrafterName; readonly beaten: number; readonly boss: Est; readonly byEnd: Est; readonly score: Est; readonly won: number; readonly beats: boolean }[];
  /** None beats taking none. */
  readonly fails: boolean;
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
  const drafters = DRAFTERS.flatMap((d) => {
    const a = byId.get(armId(p, `draft:${d}`));
    if (a === undefined) return [];
    const byEnd = pairBy(a, none, scoreBy(m.act));
    return [{ drafter: d, beaten: Math.round((a.runs.filter((r) => r.bosses.includes(m.act)).length * 1000) / Math.max(1, a.runs.length)) / 10, boss: pairBy(a, none, bossBy), byEnd, score: pairBy(a, none, scoreOf), won: Math.round((a.runs.filter((r) => r.result === "won").length * 1000) / Math.max(1, a.runs.length)) / 10, beats: d !== "none" && byEnd.n >= 2 && byEnd.lo > 0 }];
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
  return { act: m.act, drafters, fails: !drafters.some((d) => d.beats), costs, meet };
}

const f1 = (x: number): string => `${x >= 0 ? "+" : ""}${x.toFixed(1)}`;
const f2 = (x: number): string => `${x >= 0 ? "+" : ""}${x.toFixed(2)}`;
const e = (x: Est, f: (n: number) => string): string => `${f(x.mean)} [${f(x.lo)}, ${f(x.hi)}]`;

/** What a drafter's line says, and the next cards' costs, as a page. */
export function renderGrowth(m: GrowthMeasured, j: GrowthJudged): string {
  const L: string[] = [`# Whether taking cards pays: ${m.game}`, ""];
  L.push(`${m.difficulty}, ${m.seeds.runs} runs an arm on ${m.seeds.pool} seeds from ${m.seeds.from}, paired by seed, by ${m.players[0]!.name} (${m.players[0]!.what}); content ${m.contentHash}, engine ${m.engineHash}, players ${m.playerHash}. Read by act ${j.act}'s boss: the run as it stood at that act's end. The table drafter's worths: ${m.table}.`, "");
  if (m.making !== undefined) L.push("## How these readings were made", "", ...m.making.lines.map((l) => `- ${l}`), "");
  L.push(`| Drafter | By act ${j.act}'s end, against taking none | Act ${j.act}'s boss beaten | Against taking none | Whole run against none | Runs won |`, "|---|---|---|---|---|---|");
  for (const d of j.drafters) L.push(`| ${d.drafter} | ${d.drafter === "none" ? "" : e(d.byEnd, f2)} | ${d.beaten}% | ${d.drafter === "none" ? "" : e(d.boss, f1)} | ${d.drafter === "none" ? "" : e(d.score, f2)} | ${d.won}% |`);
  L.push("", j.fails ? "No drafter beats taking none by the act's end: growing the deck does not pay." : `Growing pays: ${j.drafters.filter((d) => d.beats).map((d) => d.drafter).join(", ")} beat taking none.`, "");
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
