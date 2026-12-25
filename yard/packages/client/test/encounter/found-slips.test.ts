// What a turn tells him comes out as slips by the case, and the band's sign keeps clear of a man's move. Both from a
// player's first half hour, 2026-12-23: with two steps filled at once only one slip was seen, for the second came out
// over it a moment later; and Major Farrell's 23 lay over the symbols the band plays next.

import { describe, expect, it } from "vitest";
import type { StepKey } from "@yard/core";
import type { Band } from "../../src/encounter/band.ts";
import { foundSoFar } from "../../src/encounter/Found.tsx";

const tile = (key: string, found: string | null) => ({ key, found });
const band = { beats: [{ tiles: [tile("a", "A."), tile("b", "B.")] }, { tiles: [tile("c", null), tile("d", "D.")] }], optional: null } as unknown as Band;
const keys = (turns: readonly (readonly string[])[]) => foundSoFar(band, turns as unknown as readonly (readonly StepKey[])[]).map((g) => g.map((t) => t.key));

describe("the slips of what he found", () => {
  it("come together when their steps filled at once", () => expect(keys([["b", "a"], ["c", "d"]])).toEqual([["b", "a"], ["d"]]));
});
