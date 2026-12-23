// A foe's sign stayed over it with its old number after its blow had landed, till the hand came; over one that lay there dead too (2026-12-23).

import { describe, expect, it } from "vitest";
import { STAND, meantAfter } from "../stage/meant.ts";
import { moveWord } from "../stage/told.ts";

const act = (who: string, hits: number) => [{ beat: "turn", who }, { beat: "own", who, ms: 300, move: moveWord({ foe: "stag", move: "charge", hits, most: 5, through: true }) }];
const hit = { beat: "hit", who: "player", amount: 5, blocked: false, by: null };
const after = (beats: readonly object[]) => beats.reduce<ReturnType<typeof meantAfter>>((m, b) => meantAfter(m, b as never, false), STAND);

describe("the sign over a foe", () => {
  it("goes with its last blow, and the next is there as her turn begins", () => {
    expect(after(act("e1", 2))).toMatchObject({ at: "e1", left: 2, done: [] });
    expect(after([...act("e1", 2), hit])).toMatchObject({ at: "e1", left: 1 });
    expect(after([...act("e1", 2), hit, hit])).toMatchObject({ at: null, done: ["e1"], next: false });
    expect(after([...act("e1", 1), hit, ...act("e2", 0), { beat: "guard", who: "e2", amount: 4 }])).toMatchObject({ at: null, done: ["e1", "e2"] });
    expect(after([...act("e1", 0), { beat: "turn", who: "player" }])).toMatchObject({ next: true });
  });
  it("does not come back when she is dead", () => {
    expect(after([...act("e1", 1), hit, { beat: "own", who: "player", move: "dies", ms: 0 }, { beat: "turn", who: "player" }])).toMatchObject({ over: true, next: false });
  });
});
