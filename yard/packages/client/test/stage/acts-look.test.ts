// Acts 2 and 3 on the screen (yard-acts, 2026-12-06): the grade's matrix, the profile's line at the Bell (rule 150),
// the new hows' own glyphs, and Room 9's win counting the tellings.

import { describe, expect, it } from "vitest";
import type { LookInput } from "../../src/stage/look.ts";
import { GRADES, WATER, gradeMatrix, lookOf, mixGrade } from "../../src/stage/look.ts";
import { profileLine } from "../../src/encounter/LineBubble.tsx";
import { HOW_SYMBOL } from "../../src/shared/theme/symbols.ts";
import { strandLine } from "../../src/run/again.ts";

// Strand's warning as the words table moves it to Section Four's opening (2026-12-09).
const strand = { who: { by: "person" as const, person: "strand" as never }, says: "This is company business, Mr. Sloane. Go home." };

describe("Acts 2 and 3's look", () => {
  it("grades nothing at k 0, and keeps alpha", () => {
    const m = gradeMatrix({ ...GRADES.act2, k: 0 });
    expect(m).toEqual([1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0]);
    expect(gradeMatrix(GRADES.act3).slice(15)).toEqual([0, 0, 0, 1, 0]);
  });

  it("puts the lights out over a grade, all the way at 1", () => {
    expect(mixGrade(null, 0)).toBeNull();
    const g = mixGrade(GRADES.act2, 1)!;
    [...g.low, ...g.high, g.k].forEach((v, n) => expect(v).toBeCloseTo([...GRADES.dark.low, ...GRADES.dark.high, GRADES.dark.k][n]!, 9));
  });

  it("swaps Strand's warning after a death in Act 2, and only then (rule 150)", () => {
    expect(profileLine(strand, [])).toBe(strand.says);
    expect(profileLine(strand, [{ act: 1 }, { act: 3 }])).toBe(strand.says);
    expect(profileLine(strand, [{ act: 2 }])).toBe("This is company business, Mr. Sloane. Go home, and stay out of Number Nine.");
  });

  it("draws earth and reach with their own glyphs, not the club's and the fist's", () => {
    expect(HOW_SYMBOL.earth).toBe("earth");
    expect(HOW_SYMBOL.reach).toBe("reach");
  });

  // The words table (2026-12-09) words Strand's won line without the count, and shows it only on a profile that has lost
  // a run, whose Room 9 set "keep this one" up (BUILD-WORDS W10).
  it("gives Strand's line on the won screen to a profile that has lost a run, and to no other", () => {
    expect(strandLine({ deaths: [{ act: 1 }] }, null)).toBe("That'll do, Mr. Sloane. We'll keep this one.");
    expect(strandLine({ deaths: [{ act: 2 }, { act: 3 }] }, null)).toBe("That'll do, Mr. Sloane. We'll keep this one.");
    expect(strandLine({ deaths: [] }, null)).toBeNull();
  });
});

// Her Mark 4b (K5): the water at Sluice Gate Nine is drawn from the rival's meter as it stands, so it rises a box at a
// time with Hale's Open the Gate and falls a box a turn after Close the gate, as the meter's drain takes them off.
describe("the flood's level", () => {
  const input = (filled: number) =>
    ({
      layout: { picture: { x: 0, y: 0, w: 1440, h: 810 }, floor: 600 },
      enc: { meter: { name: "The water rises", filled, size: 3 }, scene: { name: "Black Water" }, turn: 1 },
      act: 2,
      plateKey: "bg/case/sluice_gate_nine",
      mirror: false,
      dark: false,
      ways: [],
      windows: [],
      people: [],
      augieHeight: 340,
    }) as unknown as LookInput;

  it("rises with the meter and falls with it, a box at a time, each level its own", () => {
    const tops = [0, 1, 2, 3].map((n) => lookOf(input(n)).level!);
    expect(tops.map((l) => l.boxes)).toEqual([0, 1, 2, 3]);
    tops.forEach((l, n) => expect(l.top).toBeCloseTo(600 - WATER[n]! * 340, 6));
    // Higher water is a smaller y; draining 3 to 2 to 1 lowers it each turn.
    for (let n = 1; n <= 3; n++) expect(tops[n]!.top).toBeLessThan(tops[n - 1]!.top);
    expect(lookOf(input(2)).level!.top).toBeGreaterThan(lookOf(input(3)).level!.top);
    expect(lookOf(input(1)).level!.top).toBeGreaterThan(lookOf(input(2)).level!.top);
  });
});

// Her Mark 4d (item 5; act2.read.md screen 435): Sluice Gate Nine's first frame shows "Dunne's green hat turning by the
// open valve wheel, and no Dunne". No painting has it, so the stage lays a stand-in drawn in code on the water by the
// wheel, its waterline at the surface as the water rises and falls, left of every spot Augie works there.
describe("Dunne's hat", () => {
  const input = (filled: number, plateKey = "bg/case/sluice_gate_nine") =>
    ({
      layout: { picture: { x: 0, y: 0, w: 1440, h: 810 }, floor: 600 },
      enc: { meter: { name: "The water rises", filled, size: 3 }, scene: { name: "Black Water" }, turn: 1 },
      act: 2,
      plateKey,
      mirror: false,
      dark: false,
      ways: [],
      windows: [],
      people: [],
      augieHeight: 340,
    }) as unknown as LookInput;

  it("floats on the water by the open wheel, rising and falling with it", () => {
    for (const n of [0, 1, 2, 3]) {
      const look = lookOf(input(n));
      expect(look.props.map((p) => p.key), `meter ${n}`).toEqual(["fx/dunnes_hat"]);
      expect(look.props[0]!.y).toBe(look.level!.top);
      // By the wheel (content's subject at 0.05), clear of Augie's lunge at it: his back foot reaches about 0.06.
      expect(look.props[0]!.x / 1440).toBeLessThan(0.05);
      expect(look.props[0]!.x + look.props[0]!.w / 2).toBeLessThan(0.055 * 1440);
    }
    // On no other plate.
    expect(lookOf(input(1, "bg/case/section_four")).props).toEqual([]);
  });

  it("is drawn in code until the art run paints it, its key the art run's", async () => {
    const { catalogRow, initAssets, resolveAsset } = await import("../../src/shared/assets/resolve.ts");
    const { noir } = await import("@yard/content-noir");
    await initAssets(noir.content, async () => null, async () => null);
    expect(catalogRow("fx/dunnes_hat")).toMatchObject({ kind: "fx", file: "fx.dunnes_hat", act: 2 });
    expect(resolveAsset("fx/dunnes_hat", 2)).toMatchObject({ status: "drawn" });
  });
});

// Her Mark 4c (K4, rule 193): at the Ashworth House each of the rite's steps, as it fills, sets its piece on the floor
// at its mark, so the run's rite stands assembled before the glass opens; none in the reverse shot behind the glass.
describe("the rite's pieces", () => {
  const step = (key: string, kind: string, at: number, filled: boolean) => ({ key, at, faces: "right", filled, piece: { kind, name: kind, picture: `piece/${kind}`, from: "x", elite: false } });
  const input = (mirror: boolean, filled: readonly boolean[]) =>
    ({
      layout: { picture: { x: 0, y: 0, w: 1440, h: 810 }, floor: 600 },
      enc: { meter: null, scene: { name: "The Mirror" }, turn: 1, beats: [{ steps: [step("read_the_names", "book", 0.16, filled[0]!), step("ring_the_bell", "bell", 0.26, filled[1]!), step("chalk_a_door", "chalk", 0.36, filled[2]!)] }] },
      act: 3,
      plateKey: "bg/case/under_crown_hill",
      mirror,
      dark: false,
      ways: [],
      windows: [],
      people: [],
      augieHeight: 340,
    }) as unknown as LookInput;

  it("sets each filled step's piece at its mark on the floor, a little toward the glass, and no other", () => {
    expect(lookOf(input(false, [false, false, false])).pieces).toEqual([]);
    const some = lookOf(input(false, [true, false, true])).pieces;
    expect(some.map((p) => [p.kind, p.key])).toEqual([["book", "piece/book"], ["chalk", "piece/chalk"]]);
    expect(some[0]!.x).toBeCloseTo((0.16 + 0.035) * 1440, 6);
    expect(some[1]!.x).toBeCloseTo((0.36 + 0.035) * 1440, 6);
    for (const p of some) {
      expect(p.foot).toBeGreaterThanOrEqual(600);
      expect(p.h).toBeGreaterThan(0.1 * 340);
      expect(p.h).toBeLessThan(0.25 * 340);
    }
    expect(lookOf(input(false, [true, true, true])).pieces).toHaveLength(3);
    // The reverse shot behind the glass looks the other way: the dais is not in it.
    expect(lookOf(input(true, [true, true, true])).pieces).toEqual([]);
  });
});
