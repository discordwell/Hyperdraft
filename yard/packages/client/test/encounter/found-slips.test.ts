// What a turn tells him comes out as slips by the case, and the band's sign keeps clear of a man's move. Both from a
// player's first half hour, 2026-12-23: with two steps filled at once only one slip was seen, for the second came out
// over it a moment later; and Major Farrell's 23 lay over the symbols the band plays next.

import { describe, expect, it } from "vitest";
import type { StepKey } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { Band } from "../../src/encounter/band.ts";
import { foundSoFar, hangsFrom } from "../../src/encounter/Found.tsx";
import { encounterModel } from "../../src/encounter/model.ts";
import { TUNE_HALF, tuneAt } from "../../src/encounter/Tune.tsx";
import { frameAt, phoneFrame, s1 } from "./helpers.ts";

const tile = (key: string, found: string | null) => ({ key, found });
const band = { beats: [{ tiles: [tile("a", "A."), tile("b", "B.")] }, { tiles: [tile("c", null), tile("d", "D.")] }], optional: null } as unknown as Band;
const keys = (turns: readonly (readonly string[])[]) => foundSoFar(band, turns as unknown as readonly (readonly StepKey[])[]).map((g) => g.map((t) => t.key));

describe("the slips of what he found", () => {
  it("come together when their steps filled at once", () => expect(keys([["b", "a"], ["c", "d"]])).toEqual([["b", "a"], ["d"]]));
  it("come alone otherwise, one from before the journal first", () => expect(keys([["a"], ["d"]])).toEqual([["b"], ["a"], ["d"]]));
  it("hang right of his health where that hangs under the band, on a phone, and of the rule's sign beside it", () => {
    const { store } = s1();
    const [desk, phone] = [frameAt(1728, 934), phoneFrame()].map((f) => encounterModel(store.getSnapshot(), f, noir.content)!.layout);
    expect(desk!.health).toBeUndefined();
    expect(hangsFrom(phone!.band.x, 0, phone!.health, phone!.u)).toBeGreaterThan(phone!.health!.x + phone!.health!.w);
    expect(hangsFrom(phone!.band.x, 200, phone!.health, phone!.u)).toBeGreaterThan(200);
  });
});

describe("the band's sign", () => {
  const rect = (x: number, y: number, w: number, h: number) => ({ x, y, w, h });
  const at = (...over: readonly number[]) => tuneAt({ backdrop: rect(0, 0, 1728, 934), runBar: rect(0, 0, 1728, 64), u: 1, chips: over.map((x) => ({ over: x, foot: 140 })) } as unknown as Parameters<typeof tuneAt>[0]);
  it("hangs over the floor where nobody's move is", () => expect(at(300)).toBeCloseTo(1728 * 0.6));
  it("gives way to the move of whoever stands there: to its right, or to its left where another man's is", () => {
    expect(at(1088) - TUNE_HALF).toBeGreaterThan(1088 + 58);
    expect(at(1088, 1300) + TUNE_HALF).toBeLessThan(1088 - 58);
  });
});
