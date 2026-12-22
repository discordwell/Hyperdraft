// Who sleeps in the rock by the seam (2026-12-22; skin/den.ts, course.tsx `Den`): each kind some fight's noise wakes has a
// head of his own, asleep until the Work as laid would wake him, and the waves toward him are the noise heard.

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { NOISE, type NoiseCaseData } from "../../mechanics/types.ts";
import { type DenLook, den, hasHead } from "../skin/den.ts";

const PLACES = { 1: "fell", 2: "salt", 3: "hall" } as const;
/** Each kind a fight's noise wakes, with the place of an act where it does. */
const woken = new Map(Object.values(game.content.cases).map((c) => [(c.mech![NOISE] as unknown as NoiseCaseData).sends as string, PLACES[c.act as 1 | 2 | 3]]));
const cells = (d: DenLook): string => JSON.stringify(den(d));
const at = (who: string | null, heard: number, wakes = false): DenLook => ({ place: who === null ? "fell" : (woken.get(who)! as DenLook["place"]), who, heard, of: 3, wakes });

describe("who sleeps by the seam", () => {
  it("every kind some fight's noise wakes has a head of his own, and no two are alike", () => {
    expect([...woken.keys()].sort()).toEqual(["delve_crawler", "delve_eel", "delve_hallminer", "delve_hound", "delve_wolf"]);
    for (const who of woken.keys()) expect(hasHead(who), who).toBe(true);
    const heads = [...woken.keys()].map((who) => cells({ ...at(who, 0), place: "fell" as const }));
    expect(new Set([...heads, cells(at(null, 0))]).size).toBe(woken.size + 1);
  });
  it("each noise is drawn, and his eyes open at the one that wakes him", () => {
    for (const who of woken.keys()) expect(new Set([at(who, 0), at(who, 1), at(who, 2), at(who, 0, true)].map(cells)).size, who).toBe(4);
  });
});
