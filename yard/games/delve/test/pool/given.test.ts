// Cards laid on a thing that stands (2026-12-24): any card on a Heaped Cairn, a tool on the Anvil, a Capstone on a Cairn.
// Every turn is held to what the page was given before it (helpers/foe-fight.ts `asShown`).

import { describe, expect, it } from "vitest";
import type { CardUid } from "../../../../packages/core/src/index.ts";
import type { FoeFight, FoePut, Row, Thing } from "../helpers/foe-fight.ts";
import { asShown, foeFight } from "../helpers/foe-fight.ts";

type Opts = NonNullable<Parameters<typeof foeFight>[2]> & { readonly foes?: readonly FoePut[] };
type Set = { readonly f: FoeFight; readonly payload: string; readonly uid: CardUid; readonly things: readonly (CardUid | null)[] };
/** A row, and `card` laid on what stands from block `at` (from 0). */
function lay(row: Row, card: Thing, at: number, opts: Opts = {}): Set {
  const f = foeFight(opts.foes ?? [{ key: "tender2", hp: 500, full: 500 }], [...row, card], { len: Math.max(5, row.length), lit: true, ...opts });
  const uid = f.uids[row.length]!;
  const pairs = f.payload.split(",").map((p) => p.split("@").map(Number) as [number, number]).filter(([u]) => u !== uid);
  const payload = [...pairs, [uid, at] as [number, number]].sort((a, b) => a[1] - b[1]).map(([u, b]) => `${u}@${b}`).join(",");
  return { f, payload, uid, things: f.uids.slice(0, row.length) };
}
const turn = (x: Set) => asShown(x.f, x.payload);
const uids = (cards: readonly { readonly uid: CardUid }[]) => cards.map((c) => c.uid);

describe("Heaped Cairn", () => {

  it("promise 37: a Heaped Cairn with a card on it counts as two Cairns, in the same Work: a Drive Home to its right hits as with two", () => {
    const heap = turn(lay([{ stands: "heaped" }, "drive"], "brace", 0)).hits;
    const two = asShown(foeFight([{ key: "tender2", hp: 500, full: 500 }], [{ stands: "cairn" }, { stands: "cairn" }, "drive"], { lit: true })).hits;
    expect(heap.length).toBe(two.length);
    expect(heap.length).toBeGreaterThan(turn(lay([{ stands: "heaped" }, "drive"], "brace", 2)).hits.length);
  });
});
