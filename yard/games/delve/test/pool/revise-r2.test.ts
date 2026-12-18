// A3 r2's revision of the pool (run/results/A3/r2/p0/revise.md): each defect the critics found, held by a test that fails
// without its fix, and each rule the revision changed, shown as it plays.
//   - the true-text C1 and C2: Topple's and a wall's strikes after Cast the Light reach every foe, and name their block
//     so a standing applier to their left reads them;
//   - bold R5: Brittle Ground and Quarryman's Bar give Cracks only to a foe already cracked;
//   - the critics B1 and R8: Break Guard, Counterweight, Hook and Dig In through the real port, on core's verbs;
//   - bold R1's switch `temperBar` "card": no metal works an edge, a card does;
//   - the true-text C6: Tailings Heap is a wall, so Topple throws it down.

import { describe, expect, it } from "vitest";
import { foldEvents, legalAction, projectView, statusTableOf, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import type { Built, CourseState } from "../../mechanics/types.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { isWorked } from "../../mechanics/course/standing.ts";
import { workedCard } from "../../mechanics/course/ops/edges.ts";
import { callsOf, hitsBy, stackKey } from "../helpers/fake-port.ts";
import { M, built, laid, move, size, stands, workOnce } from "./kit.ts";

const edge = { card: "pool_edge", data: { kind: "edge" as const, ops: [{ op: "hit" as const, who: "front" as const, size: size(1) }] } };
const cast = move("cast", { op: "spread", at: "next" });
const wallCard = { card: "pool_wall", data: { kind: "stands" as const, feeds: "wall" as const, ops: [], wall: { health: size(2), mend: size(1) } } };
const fold = { card: "pool_fold", data: { kind: "spike" as const, ops: [{ op: "foldMend" as const, who: "front" as const, count: "wall" as const, from: 2 }], wall: { health: size(2), mend: size(1) }, spike: { grows: 0, ring: "ring" as const } } };
const topple = move("topple", { op: "topple", who: "front" });
const brittle = stands("brittle", { op: "statusOnHits", at: "right", by: "hit", status: "cracks", stacks: size(2), from: 1 });

describe("A3 r2: strikes after Cast the Light, and the block a strike names (the true-text C1, C2)", () => {
  it("Topple after Cast the Light hits every foe for the walls' health (the wall mends first, as it fires to Topple's left)", () => {
    const { f } = workOnce([laid(3, cast, 1), laid(4, topple, 2)], {
      foes: [{ hp: 999 }, { hp: 999 }],
      cards: [wallCard],
      course: { built: [built(1, wallCard, 0, { health: 10 })] },
    });
    expect(callsOf(f.calls, "hit").filter((h) => h.card === 4).map((h) => [h.foe, h.amount])).toEqual([[100, 10 + M()], [101, 10 + M()]]);
  });

  it("a wall laid after Cast the Light under the Fold strikes every foe as it stands", () => {
    const { f } = workOnce([laid(5, cast, 2), laid(6, wallCard, 3)], {
      foes: [{ hp: 999 }, { hp: 999 }],
      cards: [fold, wallCard],
      course: { built: [built(1, fold, 0, { health: 10 }), built(2, wallCard, 1, { health: 10 })] },
    });
    const struck = new Set(callsOf(f.calls, "hit").filter((h) => h.card === 6).map((h) => h.foe));
    expect([...struck].sort()).toEqual([100, 101]);
  });

  it("Brittle Ground to the left of Topple cracks the foe Topple hits further, once", () => {
    const { f } = workOnce([laid(4, topple, 2)], {
      foes: [{ hp: 999 }],
      cards: [wallCard, brittle],
      course: { built: [built(1, wallCard, 0, { health: 10 }), built(2, brittle, 1)] },
      fight: (x) => void x.stacks.set(stackKey(100, "cracks"), 1),
    });
    expect(f.stacks.get(stackKey(100, "cracks"))).toBe(1 + 2 * M());
  });
});

describe("A3 r2: the quarry's standing appliers need a foe already cracked (bold R5)", () => {
  it("Brittle Ground gives no Cracks to a foe with none, and 2M more to a foe with some", () => {
    const clean = workOnce([laid(3, edge, 1)], { foes: [{ hp: 999 }], cards: [brittle], course: { built: [built(2, brittle, 0)] } });
    expect(clean.f.stacks.get(stackKey(100, "cracks")) ?? 0).toBe(0);
    const cracked = workOnce([laid(3, edge, 1)], { foes: [{ hp: 999 }], cards: [brittle], course: { built: [built(2, brittle, 0)] }, fight: (x) => void x.stacks.set(stackKey(100, "cracks"), 3) });
    expect(cracked.f.stacks.get(stackKey(100, "cracks"))).toBe(3 + 2 * M());
  });
});

describe("A3 r2: Temper's count by a card alone (bold R1, `temperBar` card)", () => {
  const card = { ...COURSE_TUNING, temperBar: "card" as const };
  it("no metal works an edge, and a tier Hone keeps, Keld's Heirloom or Keld's Mark does", () => {
    // A bluesilver Pick, raised at the forge, is worked under the old bar and not under "card".
    expect([isWorked({ kind: "edge", tier: 2 }, COURSE_TUNING, 1, 1), isWorked({ kind: "edge", tier: 2 }, card, 1, 1)]).toEqual([COURSE_TUNING.temperBar === "worked", false]);
    expect(workedCard({ kind: "edge", ops: [] }, 2, card, 1, 1)).toBe(false);
    expect(workedCard({ kind: "edge", ops: [] }, 1, card, 1, 1, 1)).toBe(true);
    expect(workedCard({ kind: "edge", worked: true, ops: [] }, 1, card, 1, 1)).toBe(true);
  });

  it("Temper lifts a bluesilver edge under the old bar and not under the card bar; a Keld's Mark works it under both", () => {
    const temper = { card: "pool_temper", data: { kind: "spike" as const, ops: [{ op: "edgeTier" as const, count: "worked" as const }], spike: { grows: 0, ring: "ring" as const } } };
    const mark = move("mark", { op: "worked", at: "laid" });
    const course = (): Partial<CourseState> => ({ built: [built(1, temper, 0) as Built] });
    const at = (t: typeof card | typeof COURSE_TUNING, row: Parameters<typeof workOnce>[0]) => hitsBy(workOnce(row, { foes: [{ hp: 9999 }], cards: [temper], course: course(), t }).f.calls, 3)[0]!;
    const plain = at(card, [laid(3, edge, 1, 2)]);
    const marked = at(card, [laid(2, mark, 2), laid(3, edge, 1, 2)]);
    expect(plain).toBe(at({ ...card, temperPer: 0 }, [laid(3, edge, 1, 2)]));
    expect(marked).toBeGreaterThan(plain);
  });
});

describe("A3 r2: the Anvil, a maker that stands (bold R2)", () => {
  it("under the card bar, an edge laid to the right of a standing Anvil is worked, and Temper lifts it; one to its left is not", () => {
    const card = { ...COURSE_TUNING, temperBar: "card" as const };
    const temper = { card: "pool_temper", data: { kind: "spike" as const, ops: [{ op: "edgeTier" as const, count: "worked" as const }], spike: { grows: 0, ring: "ring" as const } } };
    const grind = stands("grind", { op: "worked", at: "right" });
    const hit = (stone: number) => hitsBy(workOnce([laid(3, edge, 2)], { foes: [{ hp: 9999 }], cards: [temper, grind], t: card, course: { built: [built(1, temper, 0), built(2, grind, stone)] } }).f.calls, 3)[0]!;
    const plain = hitsBy(workOnce([laid(3, edge, 2)], { foes: [{ hp: 9999 }], cards: [temper], t: card, course: { built: [built(1, temper, 0)] } }).f.calls, 3)[0]!;
    expect([hit(1) > plain, hit(3) === plain]).toEqual([true, true]);
  });
});

describe("A3 r2: Tailings Heap is a wall (the true-text C6)", () => {
  it("Topple throws a heap down with the walls and hits for its health too", () => {
    const heap = { card: "pool_heap", data: { kind: "stands" as const, feeds: "wall" as const, ops: [], wall: { health: size(0), mend: size(0), healthPer: { count: "oreDug" as const, per: size(1) } } } };
    const { f, c } = workOnce([laid(4, topple, 2)], { foes: [{ hp: 999 }], cards: [wallCard, heap], course: { built: [built(1, wallCard, 0, { health: 10 }), built(2, heap, 1, { health: 7 })] } });
    // The wall mends M as it fires to Topple's left; the heap mends nothing.
    expect([hitsBy(f.calls, 4), c.built.length]).toEqual([[10 + M() + 7], 0]);
  });
});

// The fire census's Tier 0 check (packages/sim/src/bot.ts): a step's events, folded on the view before it, are the view
// after it. Hook's core moveEnemy moves a foe with no event, and the check failed on 85 of 114 steps that laid it, so Hook
// is held out (ask A3-move-foe-event); every card this round brought in keeps the check.
describe("A3 r2: a step that lays a card this round brought in adds up to its state (Tier 0)", () => {
  it("Dig In, Counterweight, Break Guard, the Anvil, Long Shift, Mother Lode, Ore Cart, Moonstone, Hail of Stones and the quarry's appliers", () => {
    const bad: string[] = [];
    for (const key of ["digin", "counterweight", "breakguard", "anvil", "longshift", "motherlode", "cart", "moonstone", "hail", "brittle", "bar"]) {
      for (let sd = 1; sd <= 6; sd++) {
        const deck = [key, key, key, "brace", "brace", "pick", "pick"].map((k) => ({ card: kindId(k as never), upgraded: false, tier: 1 }));
        let s = encounterState(game, { caseId: "delve_fight_5" as never, difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 } as never, sd);
        for (let turn = 0; turn < 3 && s.screen.screen === "encounter"; turn++) {
          const enc = s.screen.enc;
          const mine = enc.piles.hand.map((h) => h.uid).filter((u) => s.run.deck[u]?.card === kindId(key as never));
          const l = legalAction(game, s, `endTurn:${mine.length > 0 ? `${mine[0]}@0` : ""}`);
          if (l === null) break;
          const r = step(game, s, l.action, { events: true });
          if (!r.ok) break;
          if (JSON.stringify(foldEvents(projectView(s), r.events, statusTableOf(game))) !== JSON.stringify(projectView(r.state))) bad.push(`${key} seed ${sd} turn ${turn}`);
          s = r.state;
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it("Hook is held out of the pack while moveEnemy moves a foe with no event", () => {
    expect(game.content.cards[kindId("hook" as never)]).toBeUndefined();
  });
});
