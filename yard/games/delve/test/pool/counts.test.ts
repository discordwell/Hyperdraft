// Part P-counts's tests (A3 r1): every count the pool reads (S10, S12, the counts `countOf` names) and the ops that
// read one (S11 tierPer, S13 guardPer and guardRise), each played on a fake fight (test/pool/kit.ts). The contract seat
// wrote them failing (2026-12-12); P-counts makes each pass in mechanics/course/ops/counts.ts. P-counts added the rest
// (2026-12-12): what a light and a kind are, a second doubler, the leaf, the words and the lines.

import { describe, expect, it } from "vitest";
import { callsOf } from "../helpers/fake-port.ts";
import type { Inline } from "./kit.ts";
import { built, inline, laid, move, workOnce } from "./kit.ts";

const lamp: Inline = inline("lamp", { kind: "stands", beside: true, ops: [{ op: "light" }] });

/** The hits on the front foe (uid 100), in order. */
const hitsOnFront = (calls: ReturnType<typeof workOnce>["f"]["calls"]): number[] => callsOf(calls, "hit").filter((h) => h.foe === 100).map((h) => h.amount);

describe("P-counts: the counts (S10, S12, S14, and the pool's counts in countOf)", () => {

  it("promise 36: light counts every light set this fight, on the course and beside it (S10)", () => {
    const lights = move("lights", { op: "hitPer", who: "front", count: "light", per: 1 });
    const { f } = workOnce([laid(3, lights, 1)], { foes: [{ hp: 999 }], cards: [lamp], course: { built: [built(1, lamp, -1), built(2, lamp, 0)] } });
    expect(hitsOnFront(f.calls)).toEqual([2]);
  });
});
