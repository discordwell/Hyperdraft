// What each card the course fires grows with: the module's `scales` (LN57; docs/yard/delve/mechanic/synthesis.md 6.1,
// 16.0 item 7, 16.1 items 2 and 8; docs/yard/harness/X4-contract.md, "What HJ added"), which the routes measure (`pnpm
// discover:routes`) and the gate's `mechanic.scales` read. T4 round 3, unit course; T4 round 4 states each road's own
// count (round 5: the Cairns, the drystone walls, the edges Temper counts; LN44, LN71). Each break is run through the same
// example as the module and shown caught.

import { describe, expect, it } from "vitest";
import type { CardDef, Game, Mechanic } from "../../../packages/core/src/index.ts";
import type { Ctx } from "../../../packages/lint/src/types.ts";
import check from "../../../packages/lint/src/mechanic/scales.ts";
import plant from "../../../packages/lint/src/mechanic/scales-unstated.ts";
import { plan } from "../bible/plan.ts";
import { game } from "../content/index.ts";
import { cardData } from "../mechanics/course/data.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../mechanics/course/kinds.ts";
import { isPoolOp } from "../mechanics/course/ops/index.ts";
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
 * The cards whose counts this file restates from their data: those that fire only the course's own ops (A3 r1: a card
 * with a pool op states the counts its op's family names, held by its part's own test, test/pool/<part>.test.ts).
 */
const ownOps = (g: Game): CardDef[] => laid(g).filter((c) => !(cardData(g, c.id)?.ops ?? []).some((o) => isPoolOp(o)));

/**
 * What section 3's kinds grow with (16.0 item 7; LN57): Drive Home the Cairns, Raise the Fold the drystone walls, Temper
 * (2026-12-23: the Works it has stood) and Struck Lode the turns, Burst the Vein the ore, Topple the walls' health, and nothing
 * for every other kind.
 */
const GROWS: Readonly<Partial<Record<KindKey, readonly string[]>>> = {
  drive: [SCALES.cairn],
  fold: [SCALES.wall],
  temper: [SCALES.turns],
  topple: [SCALES.toppled],
  lode: [SCALES.turns],
};

/**
 * Where a statement disagrees with the cards' parsed course data: a card that reads a count and does not state it, or
 * states one it does not read. A card states the Cairns for an op that counts them (Drive Home's `hitStanding`), the
 * drystone walls for an op that counts them (the Fold's `foldMend`), the turns for Temper's `edgeTier`, the ore
 * dug for a `hitPer` of `oreDug`, the walls' health for a `topple`, and the turns for a spike that grows. Empty when
 * they agree.
 */
function disagreements(g: Game, scales: Scales): string[] {
  const out: string[] = [];
  for (const card of ownOps(g)) {
    const data = cardData(g, card.id);
    if (data === null) continue;
    const said = scales(g, card);
    // What its data reads (A3 r1: a `hitPer` reads any count but its own number, and a wall its `healthPer`'s count).
    const reads = new Set<string>();
    for (const o of data.ops) {
      if (o.op === "hitStanding" || o.op === "foldMend") reads.add(SCALES[o.count]);
      else if (o.op === "edgeTier") reads.add(SCALES.turns);
      else if (o.op === "hitPer" && o.count !== "own") reads.add(SCALES[o.count]);
      else if (o.op === "topple") reads.add(SCALES.toppled);
    }
    const per = data.wall?.healthPer;
    if (per !== undefined && per.count !== "own") reads.add(SCALES[per.count]);
    if (data.spike !== undefined && data.spike.grows > 0) reads.add(SCALES.turns);
    for (const word of reads) if (!said.includes(word)) out.push(`${card.name}: reads ${word}`);
    for (const word of said) if (!reads.has(word)) out.push(`${card.name}: states ${word}, which no card's data reads`);
  }
  return out;
}

describe("scales: what each course card grows with (LN57; round 5's three counts)", () => {
  it("the course cards T3 and T5 built that the pool left on the course's own ops: Drive Home the Cairns, Raise the Fold the drystone walls, Temper the turns, Topple the walls' health, Struck Lode the turns, every other card nothing", () => {
    expect(laid(game).map((c) => c.id).sort()).toEqual((Object.keys(KINDS) as KindKey[]).map(kindId).sort());
    // A3 r1 (the contract seat, 2026-12-12; P-roads): the kinds T3 and T5 built, less Hone, Burst the Vein and Light the
    // Room, which the pool moved onto its own ops; each pool card's counts are held by its part's own test
    // (test/pool/<part>.test.ts) and by the pool's scalers in test/pool/contract.test.ts.
    const keys: readonly KindKey[] = ["pick", "mattock", "sledge", "chisel", "drive", "brace", "swing", "grain", "prop", "wall", "lamp", "cairn", "topple", "dazzle", "pail", "muffle", "temper", "fold", "lode"];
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
    // ADDENDUM-12 (2026-12-19; LN538): the trader's Cairn Hammer counts the Cairns too, and the break catches it as well; so
    // does Rocking Stone, a Cairn that hits for each (2026-12-22).
    expect(disagreements(game, old)).toEqual([
      "Drive Home: reads course:Cairns standing on the course",
      "Drive Home: states course:fires before it this Work, which no card's data reads",
      "Rocking Stone: reads course:Cairns standing on the course",
      "Rocking Stone: states course:fires before it this Work, which no card's data reads",
      "Cairn Hammer: reads course:Cairns standing on the course",
      "Cairn Hammer: states course:fires before it this Work, which no card's data reads",
    ]);
  });

  // Round 5 (16.3): the three roads' old statements, each run through the same agreement example.
  it("break: Drive Home stated by every thing standing (round 4's count), caught by the agreement example", () => {
    const old: Scales = (g, card) => courseScales(g, card).map((w) => (w === SCALES.cairn ? "course:things standing on the course" : w));
    expect(disagreements(game, old)).toEqual([
      "Drive Home: reads course:Cairns standing on the course",
      "Drive Home: states course:things standing on the course, which no card's data reads",
      "Rocking Stone: reads course:Cairns standing on the course",
      "Rocking Stone: states course:things standing on the course, which no card's data reads",
      "Cairn Hammer: reads course:Cairns standing on the course",
      "Cairn Hammer: states course:things standing on the course, which no card's data reads",
    ]);
  });

  it("break: Temper stated as growing with the edges (its rule before 2026-12-23), caught by the agreement example", () => {
    const old: Scales = (g, card) => courseScales(g, card).map((w) => (card.id === kindId("temper") ? SCALES.edges : w));
    expect(disagreements(game, old)).toEqual(["Temper: reads turns", "Temper: states course:edges laid this Work, which no card's data reads"]);
  });

  it("break: Raise the Fold stated as growing with the turns (round 4's Fold), caught by the agreement example", () => {
    const old: Scales = (g, card) => courseScales(g, card).map((w) => (w === SCALES.wall ? SCALES.turns : w));
    expect(disagreements(game, old)).toEqual(["Raise the Fold: reads course:drystone walls standing on the course", "Raise the Fold: states turns, which no card's data reads"]);
  });
});

describe("the gate's check, mechanic.scales, on the pack", () => {
  it("passes: every card but the junk carries the course's data, and the course states what each grows with", async () => {
    const v = await check.run(game, ctx);
    expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
    const n = laid(game).length;
    expect(v.evidence).toMatch(new RegExp(`^${n} of ${n + 1} cards carry a module's data; course states scales; \\d+ cards grow with a count`));
  });

  it("break: the course with no scales, caught by mechanic.scales (and by its own plant)", async () => {
    const v = await check.run(withScales(undefined), ctx);
    expect(v.faults?.map((f) => f.code)).toEqual(["mechanic.scales-unstated"]);
    const made = await plant.make(game, ctx);
    expect((await check.run(made.game, made.ctx)).faults?.map((f) => f.code)).toEqual(["mechanic.scales-unstated"]);
  });

  it("break: a statement that throws on a card, caught by mechanic.scales", async () => {
    const v = await check.run(withScales(() => { throw new Error("no data"); }), ctx);
    expect(v.faults?.map((f) => f.code)).toEqual(Array.from({ length: laid(game).length }, () => "mechanic.scales-words"));
  });
});
