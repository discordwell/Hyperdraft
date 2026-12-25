// Part P-cairn's tests (A3 r1): Landslide's throw (S23) on a fake fight (test/pool/kit.ts), and the cairn road's cards
// written. The contract seat wrote the first two failing (2026-12-12); P-cairn made each pass in
// mechanics/course/ops/stones.ts and content/pool/cairn.ts, and added its cards' own tests here (LN136, LN143, LN144:
// more than one decision, late too). A card that reads another part's op (Capstone and Read the Stones `tierPer`, Behind the
// Cairns `guardRise`: P-counts; Heaped Cairn's `feedsAs`: P-counts' count) is
// played here with its op as that part builds it. The cards of the round of 2026-12-22 (Rocking Stone, Standing Stone,
// Counting Stones) are played whole in test/pool/walls-stones.test.ts.

import { describe, expect, it } from "vitest";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { callsOf, eventsOf } from "../helpers/fake-port.ts";
import type { Inline } from "./kit.ts";
import { M, built, inline, laid, move, size, workOnce } from "./kit.ts";

const cairn = inline("cairn", { kind: "stands", feeds: "cairn", ops: [] });

/** A kind of the pack as an inline card, under its own id, so `built` can stand it on the course. */
const kind = (key: KindKey): Inline => ({ card: kindId(key), data: KINDS[key].course });

describe("P-cairn: Landslide (synthesis 12.2 S23)", () => {
  it("promise 38: S23 cairnfall: two Cairns thrown down to the discard pile, their blocks free, and every foe takes rise(2) separate hits of 2M", () => {
    const slide = move("slide", { op: "cairnfall", who: "every", size: size(2) });
    const { f, c } = workOnce([laid(3, slide, 2)], { foes: [{ hp: 999 }, { hp: 999 }], cards: [cairn], course: { built: [built(1, cairn, 0), built(2, cairn, 1)] } });
    expect(callsOf(f.calls, "toppled").map((t) => t.card).sort()).toEqual([1, 2]);
    expect(c.built.filter((b) => b.card === cairn.card)).toEqual([]);
    expect(eventsOf(f.calls, "thrown")).toEqual([2]);
    for (const foe of [100, 101]) expect([foe, callsOf(f.calls, "hit").filter((h) => h.foe === foe).map((h) => h.amount)]).toEqual([foe, [2 * M(), 2 * M(), 2 * M()]]);
  });
});

// ---- through the engine, and in the searching player's hands (P6: a card is done when a player fires it) ----------
