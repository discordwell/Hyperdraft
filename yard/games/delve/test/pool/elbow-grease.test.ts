// Elbow Grease (2026-12-24): never laid, and while it is in the hand a card that digs does what it does on any other block
// too. Every turn is held to what the page was given before it (helpers/foe-fight.ts `asShown`).

import { describe, expect, it } from "vitest";
import type { RelicId } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { course } from "../../mechanics/course/index.ts";
import { handOf } from "../../mechanics/course/data.ts";
import { foesReady } from "../../mechanics/course/foes/index.ts";
import { preview } from "../../mechanics/course/forecast.ts";
import { keepsakeId } from "../../mechanics/course/keepsakes.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { digAt, magnitudeAt } from "../../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { cardText } from "../../mechanics/course/words.ts";
import { courseIn, edit, flat, read } from "../helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row, Thing } from "../helpers/foe-fight.ts";
import { asShown, foeFight } from "../helpers/foe-fight.ts";

const M = (tier: number): number => magnitudeAt(COURSE_TUNING, tier);
const D = (tier: number): number => digAt(COURSE_TUNING, tier);
/** How often a digger hits with one in the hand, wood to level 4. */
const HITS = [1, 1, 2, 3, 4] as const;
/** The foe of these turns: it lives through all of them, and nothing of its own changes a hit. */
const STURDY: readonly FoePut[] = [{ key: "tender2", hp: 4000, full: 4000 }];

type Opts = NonNullable<Parameters<typeof foeFight>[2]> & { readonly foes?: readonly FoePut[]; readonly ore?: number; readonly metal?: number; readonly relics?: readonly string[] };
/** The fight with `held` left in the hand beside the row, and what a turn of the row digs and hits for. */
function hold(row: Row, held: readonly Thing[], { ore = 60, metal = 1, relics = [], foes = STURDY, ...opts }: Opts = {}): FoeFight {
  const f = foeFight(foes, [...row, ...held], { lit: true, len: Math.max(5, row.length), ...opts });
  const out = new Set(f.uids.slice(row.length));
  const s = edit(f.s, (es, c) => {
    Object.assign(c.seam, { ore, metal });
    (es.run as { relics: readonly RelicId[] }).relics = relics.map((k) => keepsakeId(k as never) as RelicId);
    foesReady(es, c);
  }, game);
  return { ...f, s, payload: f.payload.split(",").filter((p) => !out.has(Number(p.split("@")[0]) as never)).join(",") };
}
const turn = (f: FoeFight) => ({ dug: courseIn(preview(game, f.s, f.payload)!.after, game).dug, hits: asShown(f).hits.map(([, n]) => n) });
/** The row with `card` on the last of five blocks. */
const last = (card: Thing, before: Row = []): Row => [...before, ...Array.from({ length: 5 - before.length - (card === "mattock" ? 2 : 1) }, () => null), card];

describe("Elbow Grease", () => {
  it("has a Pick on the last block dig and hit, once and then as often as its level says", () => {
    expect(turn(hold(last("pick"), []))).toEqual({ dug: D(1), hits: [] });
    for (const tier of [0, 1, 2, 3, 4]) {
      expect([tier, turn(hold(last("pick"), [{ kind: "grease", tier }]))]).toEqual([tier, { dug: D(1), hits: Array(HITS[tier]).fill(M(1)) }]);
    }
  });

  it("says so", () => {
    const said = (tier: number) => cardText(game, game.content.cards[kindId("grease")]!, tier);
    expect(said(1)).toBe("You can't lay it. While it's in your hand, a card that digs still hits.");
    expect(said(2)).toBe("You can't lay it. While it's in your hand, a card that digs still hits, and hits twice.");
    expect(said(4)).toBe("You can't lay it. While it's in your hand, a card that digs still hits, and hits 4 times.");
  });

  it("a Mattock's whole hit, two copies added, and nothing for a card that does not dig there", () => {
    expect(turn(hold(last("mattock"), ["grease"]))).toEqual({ dug: 2 * D(1), hits: [2 * M(1) + 2] });
    expect(turn(hold(last("pick"), ["grease", { kind: "grease", tier: 2 }])).hits).toEqual([M(1), M(1), M(1)]);
    expect(turn(hold(["pick"], ["grease"]))).toEqual({ dug: 0, hits: [M(1)] });
    // The seam is empty: the Pick hits as on any block.
    expect(turn(hold(last("pick"), ["grease"], { ore: 0 }))).toEqual({ dug: 0, hits: [M(1)] });
  });

  // The page plays each of these as an act of its own: she turns from the rock and strikes.
  it("each time it hits is told apart from the dig, within the one fire, by the card in the hand that has it do so", () => {
    const f = hold(last("pick"), ["grease", { kind: "grease", tier: 2 }]);
    const [pick, one, two] = f.uids.filter((u) => u !== null);
    const p = preview(game, f.s, f.payload)!;
    expect(p.fires.map((x) => [x.uid, x.times, x.by])).toEqual([[pick, 1, undefined], [pick, 1, one], [pick, 1, two], [pick, 1, two]]);
    expect(p.dealt.map((d) => d.fire)).toEqual([1, 2, 3]);
    const said = flat(p.events).flatMap((e) => (e.e === "mech" && (e.ev === "dug" || e.ev === "acted") ? [e.ev === "dug" ? "dug" : e.told] : []));
    expect(said).toEqual(["dug", "Block 5: Pick still hits, by Elbow Grease.", ...Array(2).fill("Block 5: Pick still hits, by Elbow Grease+.")]);
  });

  it("is in no row: the search never lays it, and a press on it says why", () => {
    const f = hold([null, "pick"], ["grease"]);
    const es = read(f.s, game), uid = f.uids[2]!;
    expect(handOf(es, COURSE_TUNING).map((h) => h.card)).toEqual([kindId("pick")]);
    expect(course.endTurn!.problem(es, `${uid}@0`)).toBe("you never lay it. It works from your hand");
  });

  it("the hit goes on as any other: a Turf Wall beside the digger hits with it", () => {
    const f = hold(last("pick", [null, null, null, { stands: { kind: "turf", health: 9 } }]), ["grease"]);
    expect(turn(f).hits.length).toBe(turn(hold(last("pick", [null, null, null, { stands: { kind: "turf", health: 9 } }]), [])).hits.length + 2);
  });

  // What it comes to in a turn beside the three cards that change what digs, at levels 1 and 4 of all of them.
  it("with Temper a lifted Pick digs more and hits for its raised number; with Follow the Vein two cards dig and hit; under Keld's Stamp no Pick digs", () => {
    const at = (tier: number) => (kind: "pick" | "temper" | "follow" | "grease"): Thing => ({ kind, tier });
    const turns = (tier: number) => {
      const c = at(tier), plain = [c("grease")];
      return {
        alone: turn(hold(last(c("pick")), plain)),
        temper: turn(hold(last(c("pick"), [{ stands: c("temper") }]), plain)),
        follow: turn(hold([null, null, c("follow"), c("pick"), c("pick")], plain)),
        stamp: turn(hold(last(c("pick")), plain, { relics: ["stamp"] })),
      };
    };
    expect(turns(1)).toEqual({ alone: { dug: 2, hits: [5] }, temper: { dug: 4, hits: [12] }, follow: { dug: 4, hits: [5, 5] }, stamp: { dug: 0, hits: [8] } });
    expect(turns(4)).toEqual({ alone: { dug: 7, hits: [24, 24, 24, 24] }, temper: { dug: 60, hits: [264, 264, 264, 264] }, follow: { dug: 23, hits: [60, 60, 60, 60, 24, 24, 24, 24] }, stamp: { dug: 0, hits: [36] } });
  });
});
