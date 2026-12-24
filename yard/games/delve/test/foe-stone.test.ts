// The Risen Stone (mechanics/course/foes/stone.ts; 2026-12-22, the foes' round): each turn played as it was shown, with
// the design's own numbers.

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../packages/core/src/index.ts";
import { zoneOf } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { foesOwn } from "../mechanics/course/foes/index.ts";
import { courseIn, read } from "./helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, nextTurn, press, stateOfFoe } from "./helpers/foe-fight.ts";

const STONE: FoePut = { key: "stone", move: "Settle" };
const meadow = (row: Row, foes: readonly FoePut[] = [STONE], n = 0) => foeFight(foes, row, { meadow: true, before: (es, c) => void (n > 0 && (c.foes![es.enc.enemies[0]!.uid] = { ask: "stone", n })) });
const hp = (s: GameState): readonly number[] => read(s, game).enc.enemies.map((e) => e.hp);
const where = (s: GameState, uid: number | null): string | null => zoneOf(read(s, game).enc, uid as CardUid);
const inIt = (f: FoeFight, s: GameState) => stateOfFoe(s, f.foes[0]!, game);

// With a foe in the meadow's dark behind it a turn is only pressed: what that one does is not shown before Work.
describe("Risen Stone", () => {
  it("the first card to strike it sticks and does nothing, the second lands, and the stuck card is in it and not in the discard pile", () => {
    const f = meadow(["pick", "pick"]);
    const t = asShown(f);
    expect([t.signs.map((s) => [s.kind, s.on]), t.hits.length, hp(t.next)]).toEqual([[["sticks", { card: f.uids[0] }]], 1, [35]]);
    expect([inIt(f, t.next)?.n, inIt(f, t.next)?.holds, where(t.next, f.uids[0]!), where(t.next, f.uids[1]!)]).toEqual([1, [f.uids[0]], "exhausted", expect.not.stringMatching("exhausted")]);
  });

  it("what stands strikes it freely, and a card that strikes nobody does not stick", () => {
    const f = meadow([{ stands: "lode" }, "brace"]);
    const t = asShown(f);
    expect([t.signs, inIt(f, t.next)?.n]).toEqual([[], undefined]);
  });

  it("the third card splits it in the middle of the Work, the next strikes the foe behind, and the two it held are in her hand next turn", () => {
    const f = meadow(["pick"], [STONE, { key: "wolf" }]);
    const one = press(f).next;
    const g = nextTurn(f, one, ["pick"]);
    const two = press(g).next;
    const held = inIt(f, two)?.holds ?? [];
    expect([held.length, inIt(f, two)?.n]).toEqual([2, 2]);
    const h = nextTurn(g, two, ["pick", "pick"]);
    const t = press(h);
    expect([t.signs.map((s) => s.kind), t.hits.map(([foe]) => foe)]).toEqual([["sticks", "splits", "gives", "gives"], [f.foes[1]]]);
    expect(held.map((uid) => where(t.next, uid))).toEqual(["hand", "hand"]);
    expect(where(t.next, h.uids[0]!)).not.toBe("exhausted");
  });

  it("one that has lost its move takes the card all the same, and the test player reads each stuck card as a third of it gone", () => {
    const f = meadow(["pick"], [{ ...STONE, stilled: true }], 1);
    const t = asShown(f);
    expect([t.signs.map((s) => s.kind), inIt(f, t.next)?.n]).toEqual([["sticks"], 2]);
    expect(foesOwn(read(t.next, game), courseIn(t.next, game)).spent).toBeCloseTo((40 * 2) / 3);
  });
});
