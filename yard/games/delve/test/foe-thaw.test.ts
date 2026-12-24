// The Thaw's question (2026-12-22, the foes' round): a block that strikes it freezes for the next turn.

import { describe, expect, it } from "vitest";
import { legalAction, observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { ruleOf, saysOf } from "../mechanics/course/foes/index.ts";
import type { CourseView } from "../mechanics/course/words.ts";
import { courseIn, read, work } from "./helpers/course-fixture.ts";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight } from "./helpers/foe-fight.ts";

const THAW: FoePut = { key: "thaw", hp: 65, full: 200 };
const turn = (row: Row, foes: readonly FoePut[] = [THAW], opts: Parameters<typeof foeFight>[2] = {}) => {
  const f = foeFight(foes.map((x) => ({ ...x, hp: 200 })), row, { meadow: true, ...opts });
  const t = asShown(f);
  const v = observe(game, t.next).screen;
  const { blocks } = (v.view === "encounter" ? v.mech!["course"] : null) as unknown as CourseView;
  return { ...t, f, frozen: blocks.filter((b) => b.rime).map((b) => b.at), told: t.signs.filter((s) => s.kind === "frost").map((s) => ("block" in s.on ? s.on.block : -1)) };
};
const both = (blocks: readonly number[]) => ({ frozen: blocks, told: blocks });

describe("the Thaw", () => {
  it("freezes the blocks that struck it, where they are, and no other", () => {
    expect(turn(["pick", "brace"])).toMatchObject(both([0]));
    expect(turn(["brace", "pick", "brace", "chisel"])).toMatchObject(both([1, 3]));
    expect(turn(["brace", "brace"])).toMatchObject(both([]));
  });

  it("freezes every block a wide card lay on, and counts a hit on every foe and one its Guard takes", () => {
    expect(turn(["mattock", "brace"])).toMatchObject(both([0, 1]));
    expect(turn(["brace", "sledge"])).toMatchObject(both([1, 2, 3]));
    expect(turn(["pick"], [THAW], { before: (es) => void (es.enc.enemies[0]!.block = 90) })).toMatchObject(both([0]));
  });

  it("leaves the leftmost free block open when all of them struck it", () => {
    // On the seam's face a Pick digs, and a Chisel strikes.
    expect(turn(["pick", "pick", "pick", "chisel"])).toMatchObject(both([1, 2, 3]));
    expect(turn(["pick", "pick", "pick", "pick"])).toMatchObject(both([0, 1, 2]));
    expect(turn([{ stands: "wall" }, { stands: "wall" }, "pick", "chisel"])).toMatchObject(both([3]));
    expect(turn([{ stands: "wall" }, { stands: "wall" }, { stands: "wall" }, "chisel"])).toMatchObject(both([]));
  });

  it("freezes nothing for a thing that stands, for Cracks, for a turn it loses, nor on sanded blocks", () => {
    expect(turn([{ stands: "wall" }, { stands: "fold" }])).toMatchObject(both([]));
    expect(turn(["split"])).toMatchObject(both([]));
    expect(turn(["pick"], [{ ...THAW, stilled: true }])).toMatchObject(both([]));
    expect(turn(["pick", "salt"])).toMatchObject(both([]));
  });

  it("takes no card on a frozen block, until that Work is done", () => {
    const t = turn(["brace", "pick"]);
    const [uid] = read(t.next, game).enc.piles.hand.map((h) => h.uid as number);
    expect(legalAction(game, t.next, `endTurn:${uid}@1`)).toBeNull();
    expect(legalAction(game, t.next, `endTurn:${uid}@2`)).not.toBeNull();
    const after = work(t.next, "", game).state;
    expect(courseIn(after, game).rime).toEqual({ n: 0, until: 0 });
  });

  it("says so", () => {
    expect(turn(["brace", "pick"]).said).toEqual(["The Thaw freezes block 2."]);
    expect([saysOf("delve_thaw", false), saysOf("delve_thaw", true)]).toEqual(["Every block that strikes it freezes for your next turn.", "Every block that strikes it freezes for your next turn."]);
    expect(ruleOf("delve_thaw")).toHaveLength(4);
  });
});
