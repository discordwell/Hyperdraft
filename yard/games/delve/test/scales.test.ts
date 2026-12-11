// What each card the course fires grows with: the module's `scales` (LN57; docs/yard/delve/mechanic/synthesis.md 6.1,
// 16.0 item 7, 16.1 items 2 and 8; docs/yard/harness/X4-contract.md, "What HJ added"), which the routes measure (`pnpm
// discover:routes`) and the gate's `mechanic.scales` read. T4 round 3, unit course; T4 round 4 states each road's own
// count (round 5: the Cairns, the drystone walls, the worked edges; LN44, LN71). Each break is run through the same
// example as the module and shown caught.

import { describe, expect, it } from "vitest";
import type { CardDef, Game, Mechanic } from "../../../packages/core/src/index.ts";
import type { Ctx } from "../../../harness/checks/types.ts";
import check from "../../../harness/checks/mechanic/scales.check.ts";
import plant from "../../../harness/plants/mechanic/scales-unstated.plant.ts";
import { plan } from "../bible/plan.ts";
import { game } from "../content/index.ts";
import { cardData } from "../mechanics/course/data.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../mechanics/course/kinds.ts";
import { SCALES, courseScales } from "../mechanics/course/scales.ts";

const YARD = new URL("../../..", import.meta.url).pathname;
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const ctx: Ctx = { gameId: "delve", plan, root: YARD, stamp, workers: 1, plant: null };

type Scales = NonNullable<Mechanic["scales"]>;
/** The pack with its course's statement swapped for another (a planted copy), or taken away. */
function withScales(scales: Scales | undefined): Game {
  const { scales: _, ...silent } = game.rules.mechanics.defining;
  const defining: Mechanic = scales === undefined ? silent : { ...silent, scales };
  return { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining } } };
}

/** The pack's cards the course lays: every card but the junk. */
const laid = (g: Game): CardDef[] => Object.values(g.content.cards).filter((c) => c.type !== "junk");

/**
 * What section 3's kinds grow with (16.0 item 7; LN57): Drive Home the Cairns, Raise the Fold the drystone walls, Temper
 * the worked edges, Burst the Vein the ore, Topple the walls' health, the two spikes that grow the turns, and nothing
 * for every other kind.
 */
const GROWS: Readonly<Partial<Record<KindKey, readonly string[]>>> = {
  drive: [SCALES.cairn],
  fold: [SCALES.wall],
  temper: [SCALES.worked],
  burst: [SCALES.oreDug],
  topple: [SCALES.toppled],
  lightroom: [SCALES.turns],
  lode: [SCALES.turns],
};

/**
 * Where a statement disagrees with the cards' parsed course data: a card that reads a count and does not state it, or
 * states one it does not read. A card states the Cairns for an op that counts them (Drive Home's `hitStanding`), the
 * drystone walls for an op that counts them (the Fold's `foldMend`), the worked edges for Temper's `edgeTier`, the ore
 * dug for a `hitPer` of `oreDug`, the walls' health for a `topple`, and the turns for a spike that grows. Empty when
 * they agree.
 */
function disagreements(g: Game, scales: Scales): string[] {
  const out: string[] = [];
  for (const card of laid(g)) {
    const data = cardData(g, card.id);
    if (data === null) continue;
    const said = scales(g, card);
    const counts = (kind: string) => data.ops.some((o) => (o.op === "hitStanding" || o.op === "foldMend") && o.count === kind);
    const reads: readonly [string, boolean][] = [
      [SCALES.cairn, counts("cairn")],
      [SCALES.wall, counts("wall")],
      [SCALES.worked, data.ops.some((o) => o.op === "edgeTier")],
      [SCALES.oreDug, data.ops.some((o) => o.op === "hitPer" && o.count === "oreDug")],
      [SCALES.toppled, data.ops.some((o) => o.op === "topple")],
      [SCALES.turns, data.spike !== undefined && data.spike.grows > 0],
    ];
    for (const [word, does] of reads) if (said.includes(word) !== does) out.push(`${card.name}: ${does ? "reads" : "does not read"} ${word}`);
    for (const word of said) if (!reads.some(([w]) => w === word)) out.push(`${card.name}: states ${word}, which no card's data reads`);
  }
  return out;
}

describe("scales: what each course card grows with (LN57; round 5's three counts)", () => {
  it("the pack's 22 course cards: Drive Home the Cairns, Raise the Fold the drystone walls, Temper the worked edges, Burst the Vein the ore dug, Topple the walls' health, Light the Room and Struck Lode the turns, every other card nothing", () => {
    const keys = Object.keys(KINDS) as KindKey[];
    expect(laid(game).map((c) => c.id).sort()).toEqual(keys.map(kindId).sort());
    expect(keys).toHaveLength(22);
    for (const k of keys) expect([k, courseScales(game, game.content.cards[kindId(k)]!)]).toEqual([k, GROWS[k] ?? []]);
  });

  it("the course states it: the pack's defining module is the course, with this statement", () => {
    expect(game.rules.mechanics.defining.scales).toBe(courseScales);
  });

  it("the statement agrees with the cards' data: each card states the count its ops read, and no other", () => {
    expect(disagreements(game, courseScales)).toEqual([]);
  });

  it("a card the course never lays (Hard's Rubble) states nothing, and no card makes the statement throw", () => {
    const rubble = game.content.cards[game.content.hardJunk]!;
    expect(courseScales(game, rubble)).toEqual([]);
    for (const c of Object.values(game.content.cards)) expect(() => courseScales(game, c)).not.toThrow();
  });

  it("break: a statement that misses Topple, as the measure's stand-in did (LN57), caught by the agreement example", () => {
    const missing: Scales = (g, card) => courseScales(g, card).filter((w) => w !== SCALES.toppled);
    expect(disagreements(game, missing)).toEqual(["Topple: reads course:health of the walls to its left"]);
  });

  it("break: Drive Home still stated by the fires before it (round 2's count), caught by the agreement example", () => {
    const old: Scales = (g, card) => courseScales(g, card).map((w) => (w === SCALES.cairn ? "course:fires before it this Work" : w));
    expect(disagreements(game, old)).toEqual(["Drive Home: reads course:Cairns standing on the course", "Drive Home: states course:fires before it this Work, which no card's data reads"]);
  });

  // Round 5 (16.3): the three roads' old statements, each run through the same agreement example.
  it("break: Drive Home stated by every thing standing (round 4's count), caught by the agreement example", () => {
    const old: Scales = (g, card) => courseScales(g, card).map((w) => (w === SCALES.cairn ? "course:things standing on the course" : w));
    expect(disagreements(game, old)).toEqual(["Drive Home: reads course:Cairns standing on the course", "Drive Home: states course:things standing on the course, which no card's data reads"]);
  });

  it("break: Temper stated as growing with the turns (round 4's Temper), caught by the agreement example", () => {
    const old: Scales = (g, card) => courseScales(g, card).map((w) => (w === SCALES.worked ? SCALES.turns : w));
    expect(disagreements(game, old)).toEqual(["Temper: reads course:worked edges laid this Work", "Temper: does not read turns"]);
  });

  it("break: Raise the Fold stated as growing with the turns (round 4's Fold), caught by the agreement example", () => {
    const old: Scales = (g, card) => courseScales(g, card).map((w) => (w === SCALES.wall ? SCALES.turns : w));
    expect(disagreements(game, old)).toEqual(["Raise the Fold: reads course:drystone walls standing on the course", "Raise the Fold: does not read turns"]);
  });
});

describe("the gate's check, mechanic.scales, on the pack", () => {
  it("passes: 22 of the pack's 23 cards carry the course's data, and the course states what each grows with", async () => {
    const v = await check.run(game, ctx);
    expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
    expect(v.evidence).toMatch(/^22 of 23 cards carry a module's data; course states scales; 7 cards grow with a count/);
  });

  it("break: the course with no scales, caught by mechanic.scales (and by its own plant)", async () => {
    const v = await check.run(withScales(undefined), ctx);
    expect(v.faults?.map((f) => f.code)).toEqual(["mechanic.scales-unstated"]);
    const made = await plant.make(game, ctx);
    expect((await check.run(made.game, made.ctx)).faults?.map((f) => f.code)).toEqual(["mechanic.scales-unstated"]);
  });

  it("break: a statement that throws on a card, caught by mechanic.scales", async () => {
    const v = await check.run(withScales(() => { throw new Error("no data"); }), ctx);
    expect(v.faults?.map((f) => f.code)).toEqual(Array.from({ length: 22 }, () => "mechanic.scales-words"));
  });
});
