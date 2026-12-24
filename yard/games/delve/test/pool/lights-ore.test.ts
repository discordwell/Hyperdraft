// The lights' and the lode's cards of 2026-12-22 (Brace, Dazzle, Glowworm Jar, Night Eyes, Prospector's Lamp, Look for
// Flaws, Burst the Vein, Behind the Ore, Dirt Heap; Hard Hat the keepsake), each laid in the pack's own game at every tier,
// wood to a tier past roots-metal, on a fight of test/helpers/pack-fight.ts.

import { describe, expect, it } from "vitest";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { digAt, LIFT, sizeAt, stepsAt } from "../../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { KEEP } from "../../mechanics/course/keepsakes.ts";
import { oreWonOf } from "../../mechanics/course/ops/dig.ts";
import { PLACES } from "../../mechanics/types.ts";
import { fight, HP } from "../helpers/pack-fight.ts";
import type { Card, Fight, Foe } from "../helpers/pack-fight.ts";

const TIERS = [0, 1, 2, 3, 4, 5] as const;
const M = (tier: number): number => sizeAt(COURSE_TUNING, { m: 1, plus: 0 }, tier);
const D = (tier: number): number => digAt(COURSE_TUNING, tier);
const L = (tier: number): number => stepsAt(LIFT, tier);

/** Burst the Vein's hit for `n` ore: 2 for the first at stone, as M grows, and that much more for each than for the one before. */
const blast = (n: number, tier = 1): number => (sizeAt(COURSE_TUNING, { m: 0.4, plus: 0 }, tier) * n * (n + 1)) / 2;
const at = <T>(f: (t: number) => T): T[] => TIERS.map(f);
/** A seam nothing here empties, of a metal every tier digs, and what a stone Pick on the face takes from it. */
const RICH = { metal: 0, ore: 5000 };

describe("Brace: Guard M+1, and M+1 more if the next card digs", () => {
  type Row = { readonly tier?: number; readonly next?: Card; readonly row?: string; readonly seam?: typeof RICH; readonly relics?: readonly string[] };
  /** A Brace, the card after it, and a Pick; blocks from 0 on a course of six, whose seam's face is block 5. */
  const brace = ({ tier = 1, next = "pick", row = "0@4 1@5", seam = RICH, relics = [] }: Row): Fight =>
    fight([["brace", tier], next, "pick"], { seam, relics }).change((c) => void (c.len = 6)).work(row);
  const ore = (f: Fight): number => f.course.dug;

  it("gives it twice before a card that digs ore, on the face or from any block", () => {
    expect(at((tier) => brace({ tier }).guard)).toEqual(at((t) => 2 * (M(t) + 1)));
    for (const [next, row] of [["mattock", "0@3 1@4"], ["gad", "0@0 1@1"], ["claimcairn", "0@0 1@1"]] as const) expect([next, brace({ next, row }).guard]).toEqual([next, 12]);
  });
  // Regression (2026-12-22, the owner's fresh player): a Brace before a Mattock on blocks 4 and 5, the seam at block 6, gave 18
  // Guard for a Mattock that hit and dug nothing.
  it("gives it once before a digger that digs nothing: off the face, at a seam dug out or too hard, or one that digs no more", () => {
    for (const r of [{ next: "mattock", row: "0@2 1@3" }, { row: "0@2 1@3" }, { seam: { metal: 0, ore: 0 } }, { seam: { metal: 5, ore: 9 } }, { relics: ["delve_stamp"] }] as const) {
      const f = brace(r);
      expect([f.guard, ore(f)], JSON.stringify(r)).toEqual([6, 0]);
    }
  });
  it("gives it once before a card that does not dig, or none", () => {
    expect(at((tier) => brace({ tier, next: "chisel" }).guard)).toEqual(at((t) => M(t) + 1));
    expect(brace({ row: "0@4" }).guard).toBe(6);
  });
  it("asks the card in the next block, not one after a gap or before it, and says nothing of an empty block", () => {
    expect([brace({ row: "0@3 1@5" }), brace({ row: "1@0 0@1 2@5" })].map((f) => [f.guard, ore(f) > 0])).toEqual([[6, true], [6, true]]);
    expect(brace({ row: "0@0" }).events(0)).toEqual([]);
  });
});

describe("Dazzle: every lit foe for M+1, and for M more for each Blinded it holds", () => {
  const foes: readonly Foe[] = [{ holds: { blinded: 3 } }, { holds: { blinded: 1 } }, {}];
  it("reads each foe's own Blinded, and hits only the lit", () => {
    for (const t of TIERS) {
      const dark = fight([["dazzle", t]], { foes }).work("0@0");
      expect([0, 1, 2].map((i) => dark.hurt(i))).toEqual([M(t) + 1 + 3 * M(t), 0, 0]);
      const lit = fight(["lamp", ["dazzle", t]], { foes }).work("0@0 1@1");
      expect([0, 1, 2].map((i) => lit.hurt(i))).toEqual([M(t) + 1 + 3 * M(t), M(t) + 1 + M(t), M(t) + 1]);
    }
  });
});

describe("Glowworm Jar: a light, and one more for each foe that has fallen", () => {
  const FRAIL: Foe = { hp: 1 };
  it("is one light, leaves its block and stays lit; as it is laid it draws a card for next turn and lifts the next card, and not again", () => {
    for (const t of TIERS) {
      const deck: Card[] = [["glowworm", t], ...Array.from({ length: 12 }, () => "brace" as const)];
      const f = fight(deck).work("0@0 1@1");
      const bare = fight(deck).work("1@1");
      expect([f.lights, f.course.built.map((b) => b.at)]).toEqual([1, [-1]]);
      expect(f.fired(1)).toEqual([1 + L(t)]);
      expect(f.hand).toBe(bare.hand + 1);
      expect([f.work("").lights, f.hand]).toEqual([1, bare.work("").hand]);
    }
  });
  it("counts the foes felled before it was set, those it sees fall, and one that came in later", () => {
    const f = fight(["pick", "glowworm", "chisel"], { foes: [FRAIL, FRAIL, {}], wave: FRAIL });
    expect(f.work("0@0").work("1@1").lights).toBe(2);
    // The Chisel hits the farthest foe, the one that came in.
    expect(f.work("2@0").lights).toBe(3);
    expect(f.work("0@0").lights).toBe(4);
  });
  it("counts a foe that Cracks fell in the foes' turn", () => {
    const f = fight(["glowworm"], { foes: [{ hp: 3, hit: 1, holds: { cracks: 9 } }, {}] }).work("0@0");
    expect([f.lights, f.lightsNow]).toEqual([1, 2]);
  });
  it("feeds a card that counts lights, and Mirror Stone doubles all of it", () => {
    const f = fight(["pick", "glowworm", "ineyes", "mirror"], { foes: [FRAIL, {}] }).work("0@0 1@1 2@2");
    expect([f.lights, f.hurt()]).toEqual([2, 2 * M(1)]);
    expect(f.work("3@0").lights).toBe(4);
  });
});

describe("Night Eyes: every next move shows for the fight; the next card gains a tier, and L more for each foe in the dark", () => {
  const foes: readonly Foe[] = [{}, {}, {}];
  it("counts the foes no light falls on", () => {
    // The meadow's front foe stands in Wren's own lamp: two of the three are in the dark.
    expect(at((t) => fight([["eyes", t], "brace", "brace"], { foes }).work("0@0 1@1 2@2").fired(1))).toEqual(at((t) => [2 + 2 * L(t)]));
    expect(at((t) => fight(["lamp", ["eyes", t], "brace"], { foes }).work("0@0 1@1 2@2").fired(2))).toEqual(at(() => [2]));
    expect(fight([["eyes", 2], "brace", "brace"], { foes }).work("0@0 1@1 2@2").fired(2)).toEqual([1]);
  });
  it("shows every foe's move in the Old Country for the rest of the fight", () => {
    const f = fight(["eyes", "brace"], { place: "hall", foes });
    const shown = () => f.screen.enemies.map((e) => e.intent !== null);
    expect(shown()).toEqual([false, false, false]);
    expect([f.work("0@0") && shown(), f.work("1@0") && shown()]).toEqual([[true, true, true], [true, true, true]]);
  });
});

describe("Prospector's Lamp: a light beside the course, and every card that digs digs D more", () => {
  const dug = (row: string, t: number, digger: Card = "pick"): Fight => fight([["prospector", t], digger, "pick"], { seam: RICH }).work(row);
  it("adds its own D to a dig, in the Work it is laid and in each after it", () => {
    const alone = at((t) => dug("1@3", t).course.dug);
    expect(at((t) => dug("0@0 1@3", t).course.dug)).toEqual(at((t) => alone[t]! + D(t)));
    for (const t of TIERS) {
      const f = dug("0@0", t);
      expect([f.lights, f.course.dug]).toEqual([1, 0]);
      expect(f.work("1@3").course.dug).toBe(alone[t]! + D(t));
    }
  });
  it("two add both", () => {
    const f = fight(["prospector", "prospector", "pick"], { seam: RICH }).work("0@0 1@1 2@3");
    expect(f.course.dug).toBe(dug("1@3", 1).course.dug + 2 * D(1));
  });
});

describe("Look for Flaws: every foe gains M Cracks for each light lit", () => {
  it("counts the lights as it fires", () => {
    expect(at((t) => [0, 1].map((i) => fight([["flaws", t]]).work("0@0").foe("cracks", i)))).toEqual(at(() => [0, 0]));
    expect(at((t) => [0, 1].map((i) => fight(["lamp", ["flaws", t]]).work("0@0 1@1").foe("cracks", i)))).toEqual(at((t) => [M(t), M(t)]));
    expect(at((t) => fight(["lamp", "moonstone", ["flaws", t]]).work("0@0 1@1 2@2").foe("cracks"))).toEqual(at((t) => 3 * M(t)));
  });
});

describe("Burst the Vein: after this Work, it shakes one ore loose, and every foe takes 0.4 M more with each ore of this Work and each before it beyond the seam's own", () => {
  it("counts what the Pick on the face digs after it, wherever it lies", () => {
    for (const t of TIERS) {
      const f = fight([["burst", t], "pick"], { seam: RICH }).work("0@0 1@3");
      expect(f.course.dug).toBeGreaterThan(0);
      expect([f.hurt(0), f.hurt(1)]).toEqual([blast(f.course.dug + 1, t), blast(f.course.dug + 1, t)]);
      expect(f.events(0)).toContain("acted");
    }
  });
  it("counts nothing of an earlier Work's dig within the seam's own ore: with nothing dug, its own loose ore alone", () => {
    const f = fight(["burst", "pick"], { seam: RICH }).work("1@3").work("0@0");
    expect(f.hurt()).toBe(blast(1));
  });
  it("counts each ore once in the Work it is dug: ore past the seam's own is not counted twice", () => {
    // Shake Loose's two and its own one are beyond the seam's own from the first.
    const f = fight(["burst", "shake"]).work("0@0 1@1");
    const loose = f.hurt(1) - M(1);
    expect(loose).toBe(blast(3));
    // The next Work, with nothing dug in it, counts them as beyond the seam's own, and one more.
    const before = f.hurt(1);
    expect(f.work("0@0").hurt(1) - before).toBe(blast(4));
  });
  it("counts Mother Lode's second count of an ore as one more", () => {
    const f = fight(["burst", "pick", "motherlode"], { seam: RICH }).work("2@0 0@1 1@3");
    expect(f.hurt()).toBe(blast(2 * f.course.dug + 1));
  });
});

// Its price (2026-12-22): a fresh player won Act 1 on Hard by it alone, every fight over by the second turn, and kept all the
// ore for the forge. With all of its Work's ore gone, a deck built round it lost the road: half goes.
describe("Burst the Vein's price: half the ore of its Work, rounded up, goes up in its blast, and the rest is hers", () => {
  const won = (f: Fight): number => oreWonOf(f.course);
  const half = (ore: number): readonly [hers: number, gone: number] => [Math.floor(ore / 2), Math.ceil(ore / 2)];
  it("keeps half its own Work's ore, and all that was dug before it and after it", () => {
    const f = fight(["burst", "pick"], { seam: RICH }).work("1@3"), kept = won(f);
    expect(kept).toBeGreaterThan(0);
    f.work("0@0 1@3");
    const [hers, gone] = half(f.course.dug - kept + 1);
    expect([won(f), f.course.burnt]).toEqual([kept + hers, gone]);
    expect(f.events(0)).toContain("burnt");
    expect(won(f.work("1@3"))).toBe(2 * kept + hers);
  });
  it("leaves her the ore beyond the seam's own that an earlier Work shook loose, which it counts", () => {
    const f = fight(["burst", "shake"]).work("1@1");
    expect(won(f)).toBe(2);
    expect(won(f.work("0@0"))).toBe(2);
    expect([f.course.beyond, f.course.burnt]).toEqual([3, 1]);
  });
  it("two in a Work both hit for all of it, and it goes up once", () => {
    const f = fight(["burst", "burst", "pick"], { seam: RICH }).work("0@0 1@1 2@3");
    expect(f.hurt()).toBe(2 * blast(f.course.dug + 2));
    expect([won(f), f.course.burnt]).toEqual(half(f.course.dug + 2));
  });
  it("what Mother Lode counts over again was never ore, so the purse loses only what was dug, and Struck Lode stands on", () => {
    const f = fight(["burst", "pick", "motherlode", "lode"], { seam: RICH }).work("2@0 0@1 3@2 1@3");
    expect([won(f), f.course.burnt]).toEqual(half(f.course.dug + 2));
    expect(f.course.built.map((b) => b.at)).toEqual([0, 2]);
  });
});

describe("Behind the Ore: Guard D for each ore left in the seam", () => {
  it("counts the ore there as it fires, before the digger on the face", () => {
    expect(at((t) => fight([["dowsing", t], "pick"], { seam: { metal: 0, ore: 9 } }).work("0@0 1@3").guard)).toEqual(at((t) => 9 * D(t)));
    const f = fight(["dowsing", "pick"], { seam: { metal: 0, ore: 9 } }).work("1@3");
    const left = 9 - f.course.dug;
    expect(left).toBeGreaterThan(0);
    expect(f.work("0@0").guard).toBe(left * D(1));
  });
  it("gives nothing once the seam is dug out", () => {
    const f = fight(["dowsing", "pick"], { seam: { metal: 0, ore: 1 } });
    expect(f.work("1@3").work("0@0").guard).toBe(0);
  });
});

describe("Dirt Heap: after this Work, a wall of M for each ore dug this fight; at 0 it breaks", () => {
  it("stands with what this Work's digger brought, and what was dug before", () => {
    for (const t of TIERS) {
      const f = fight([["tailings", t], "pick"], { seam: RICH }).work("0@0 1@3");
      expect(f.course.dug).toBeGreaterThan(0);
      expect(f.course.built.map((b) => [b.at, b.health])).toEqual([[0, M(t) * f.course.dug]]);
      const g = fight([["tailings", t], "pick"], { seam: RICH }).work("1@3").work("0@0 1@3");
      expect(g.course.built[0]!.health).toBe(M(t) * g.course.dug);
    }
  });
  it("breaks with no ore dug, and goes to the discard pile", () => {
    const f = fight(["tailings"]).work("0@0");
    expect([f.course.built, f.events(0)]).toEqual([[], ["built", "acted", "broke"]]);
    expect(f.hand).toBe(1);
  });
});

describe("Hard Hat: hits from foes in the dark deal 3 less, in every act, and any other hit 1 less", () => {
  const relics = ["delve_hardhat"];
  // Until 2026-12-24 a hit from the meadow's dark went past Guard, and the hat alone let her meet it.
  it("in the meadow, Guard meets the hit of a foe in the dark, hat or none", () => {
    const lost = (held: readonly string[]) => HP - fight(["brace"], { foes: [{}, { hit: 6 }], relics: held }).work("0@0").hp;
    expect([lost([]), lost(relics)]).toEqual([0, 0]);
  });
  // Regression (from play, 2026-12-22): the Foreman, Act 2's hard fight, offered it, and it worked on the meadow alone.
  it("in each place a hit from the dark deals 3 less than with no hat, and a lit foe's 1 less", () => {
    for (const place of PLACES) {
      const lost = (held: readonly string[], row: string) => HP - fight(["pick", "lamp"], { place, foes: [{ hit: 10 }, { hit: 10 }], relics: held }).work(row).hp;
      // The meadow's front foe stands in the light of Wren's lamp.
      const dark = place === "fell" ? 1 : 2;
      expect([place, lost([], "0@0") - lost(relics, "0@0")]).toEqual([place, dark * KEEP.hardhat.less + (2 - dark) * KEEP.hardhat.every]);
      expect([place, lost([], "1@0") - lost(relics, "1@0")]).toEqual([place, 2 * KEEP.hardhat.every]);
    }
  });
  it("is the hit the foe's intent shows", () => {
    const shown = (held: readonly string[]) => fight(["pick"], { place: "salt", foes: [{ hit: 10 }], relics: held }).work("0@0").screen.enemies[0]!.intent?.parts.map((p) => (p.part === "hit" ? p.perHit : null));
    expect([shown([]), shown(relics)]).toEqual([[10], [10 - KEEP.hardhat.less]]);
  });
});

describe("Leather Apron: hits that reach past walls deal 3 less, in every act (only Act 1's foes snap)", () => {
  it("takes 3 off a hit that reaches, and nothing off one a wall can meet", () => {
    for (const place of PLACES) {
      const lost = (held: readonly string[], reach: boolean) => HP - fight(["pick", "lamp"], { place, foes: [{ hit: 10, ...(reach ? { reach: true as const } : {}) }], relics: held }).work("1@0").hp;
      expect([place, lost([], true) - lost(["delve_apron"], true), lost([], false) - lost(["delve_apron"], false)]).toEqual([place, KEEP.apron.less, 0]);
    }
  });
});
