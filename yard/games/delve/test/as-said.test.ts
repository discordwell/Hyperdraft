// Cards and keepsakes whose words were once untrue (KEPT.md, bug 11; 2026-12-12 to 12-24): each does what they say, played.

import { describe, expect, it } from "vitest";
import { KEEP } from "../mechanics/course/keepsakes.ts";
import { NOISE_TUNING } from "../mechanics/noise/tuning.ts";
import { PLACES } from "../mechanics/types.ts";
import type { Card, Fight, Setup } from "./helpers/asked-fight.ts";
import { fight, lost } from "./helpers/asked-fight.ts";

/** The Guard she gained in the last action. */
const guard = (f: Fight): number => f.told.reduce((n, e) => (e.e === "block" && e.unit.unit === "player" && e.delta > 0 ? n + e.delta : n), 0);
type Pair = Readonly<Record<"none" | "laid", { readonly guard: number; readonly hits: number }>>;
const RICH = { metal: 0, ore: 500 } as const;

describe("does what its words say", () => {
  it("Keld's Heirloom climbs when it digs, and digs more for it", () => {
    const f = fight(["heirloom"], { seam: RICH, alone: true });
    const dug = [1, 2, 3].map(() => {
      const was = f.course.dug;
      return f.work("heirloom@4").course.dug - was;
    });
    expect(dug[2]).toBeGreaterThan(dug[0]!);
    expect(f.hits).toEqual([]);
  });

  it("Rampart under a Ring Wall gives Guard for a card to its left, and hits for one to its right, which gives none", () => {
    // It gives Guard with a wall beside it.
    const beside = (stands: string, row: string) => {
      const f = fight(["fold", "wall", "rampart", "muffle"], { place: "hall", alone: true }).work(stands).work(row);
      return { guard: guard(f), hits: f.hits.length };
    };
    const [left, right] = (["fold@1 rampart@4 wall@5", "fold@1 wall@3 rampart@4"] as const).map((stands, i) => ({ none: beside(stands, ""), laid: beside(stands, i === 0 ? "muffle@3" : "muffle@5") })) as [Pair, Pair];
    expect(left.none.guard).toBeGreaterThan(0);
    expect([left.laid.guard > left.none.guard, left.laid.hits]).toEqual([true, 0]);
    expect([right.laid.guard, right.laid.hits]).toEqual([right.none.guard, 1]);
  });

  it("a card she honed climbs when it is thrown from the hand, as when it is laid", () => {
    const tiers = (honed: boolean): number[] => {
      const f = fight(["hone", "pick", "lamp", "noon", "swing"], { place: "hall", alone: true }).work("lamp@1");
      if (honed) f.state.honed = { [f.uid("pick")]: 1 };
      f.work("swing@1 noon@2");
      return f.told.flatMap((e) => (e.e === "mech" && e.ev === "fired" && e.about?.card === f.uid("pick") ? [e.n] : []));
    };
    expect(tiers(false)).toEqual([1, 1]);
    expect(tiers(true)).toEqual([1, 2]);
  });

  it("Brace gives its Guard twice before a card that digs, and once before a digger that digs nothing", () => {
    const deck: readonly Card[] = ["brace", "pick"], of = (row: string, ore: number, relics: readonly string[] = []) => guard(fight(deck, { seam: { metal: 0, ore }, relics, alone: true }).work(row));
    const once = of("brace@1", 9);
    expect([of("brace@3 pick@4", 9), of("brace@3 pick@4", 0), of("brace@1 pick@2", 9), of("brace@3 pick@4", 9, ["stamp"])]).toEqual([2 * once, once, once, once]);
  });

  it("the Hard Hat takes more off a hit from the dark than off a lit foe's, in every act", () => {
    for (const place of PLACES) {
      const saves = (row: string): number => {
        const o: Setup = { place, foes: [{ hit: 10 }, { hit: 10 }] };
        return lost(row, ["lamp", "muffle"], o) - lost(row, ["lamp", "muffle"], { ...o, relics: ["hardhat"] });
      };
      // The meadow's front foe stands in the light of her lamp.
      const dark = place === "fell" ? 1 : 2;
      expect([place, saves("muffle@1"), saves("lamp@1")]).toEqual([place, dark * KEEP.hardhat.less + (2 - dark) * KEEP.hardhat.every, 2 * KEEP.hardhat.every]);
    }
  });

  it("Rope and Bell pays its ore for one the noise woke, once he is felled and the fight won", () => {
    const paid = (relics: readonly string[]): number => {
      const f = fight(["mattock", ["sledge", 4]], { seam: { metal: 2, ore: 90 }, relics }).work("mattock@3");
      expect(f.line).toHaveLength(2);
      for (const e of f.foes) e.hp = 1;
      expect(f.work("sledge@1").won).toBe(true);
      return f.oreAll;
    };
    expect(paid(["ropebell"]) - paid([])).toBe(NOISE_TUNING.ropeOre);
  });
});
