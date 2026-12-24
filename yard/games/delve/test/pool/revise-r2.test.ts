// A3 r2's revision of the pool (run/results/A3/r2/p0/revise.md): each defect the critics found, held by a test that fails
// without its fix, and each rule the revision changed, shown as it plays.
//   - the true-text C1 and C2: Topple's and a wall's strikes after Cast the Light reach every foe, and name their block
//     so a standing applier to their left reads them;
//   - bold R5: Brittle Ground gives Cracks only to a foe already cracked;
//   - the critics B1 and R8: Break Guard, Drop Your Guard, Hook and Hunker Down through the real port, on core's verbs;
//   - bold R1's switch `temperBar` "card" (gone at A4 r2, LN456: test/pool/edge.test.ts holds what Temper counts);
//   - the true-text C6: Dirt Heap is a wall, so Topple throws it down.

import { describe, expect, it } from "vitest";
import { foldEvents, legalAction, projectView, statusTableOf, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { callsOf, hitsBy, stackKey } from "../helpers/fake-port.ts";
import { M, built, laid, move, size, stands, workOnce } from "./kit.ts";

const edge = { card: "pool_edge", data: { kind: "edge" as const, ops: [{ op: "hit" as const, who: "front" as const, size: size(1) }] } };
const cast = move("cast", { op: "spread", at: "next" });
const wallCard = { card: "pool_wall", data: { kind: "stands" as const, feeds: "wall" as const, ops: [], wall: { health: size(2), mend: size(1) } } };
const fold = { card: "pool_fold", data: { kind: "spike" as const, ops: [{ op: "foldMend" as const, who: "front" as const, count: "wall" as const, from: 2 }], wall: { health: size(2), mend: size(1) }, spike: { grows: 0, ring: "ring" as const } } };
const topple = move("topple", { op: "topple", who: "front", again: 0 });
const brittle = stands("brittle", { op: "statusOnHits", at: "right", status: "cracks", stacks: size(2), from: 1 });

describe("A3 r2: strikes after Cast the Light, and the block a strike names (the true-text C1, C2)", () => {
  it("Topple after Cast the Light hits every foe for the walls' health (the wall mends first, as it fires to Topple's left)", () => {
    const { f } = workOnce([laid(3, cast, 1), laid(4, topple, 2)], {
      foes: [{ hp: 999 }, { hp: 999 }],
      cards: [wallCard],
      course: { built: [built(1, wallCard, 0, { health: 10 })] },
    });
    expect(callsOf(f.calls, "hit").filter((h) => h.card === 4).map((h) => [h.foe, h.amount])).toEqual([[100, 10 + M()], [101, 10 + M()]]);
  });

  it("a wall laid after Cast the Light strikes every foe for what the next card gives it under the Fold", () => {
    const { f } = workOnce([laid(5, cast, 2), laid(6, wallCard, 3), laid(7, wallCard, 4)], {
      foes: [{ hp: 999 }, { hp: 999 }],
      cards: [fold, wallCard],
      course: { len: 5, built: [built(1, fold, 0, { health: 10 }), built(2, wallCard, 1, { health: 10 })] },
    });
    const struck = new Set(callsOf(f.calls, "hit").filter((h) => h.card === 6).map((h) => h.foe));
    expect([...struck].sort()).toEqual([100, 101]);
  });

  // 2026-12-23: a wall strikes for the card to its right alone, and the card after Cast the Light has Cast the Light there.
  it("under the Fold Cast the Light has the wall to its left strike one foe, and the card after it mends the wall to its right", () => {
    const { f } = workOnce([laid(5, cast, 2), laid(6, edge, 3)], {
      foes: [{ hp: 999 }, { hp: 999 }],
      cards: [fold, wallCard],
      course: { len: 5, built: [built(1, fold, 0, { health: 10 }), built(2, wallCard, 1, { health: 10 }), built(3, wallCard, 4, { health: 10 })] },
    });
    const struck = (card: number) => callsOf(f.calls, "hit").filter((h) => h.card === card).map((h) => h.foe);
    expect([struck(2), struck(3)]).toEqual([[100], []]);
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

// A4 r2 (2026-12-18; LN449, LN456): bold R1's bar "card" (a card works an edge, no metal does) and bold R2's Anvil that
// works the edges to its right are gone with the word "worked". Temper counts the edges on the row (`temperBar` "every"
// or "raised"), and the Anvil lifts the edges to its right while it stands: test/pool/edge.test.ts holds both.

describe("A3 r2: Dirt Heap is a wall (the true-text C6)", () => {
  it("Topple throws a heap down with the walls, and each hits for its health too", () => {
    const heap = { card: "pool_heap", data: { kind: "stands" as const, feeds: "wall" as const, ops: [], wall: { health: size(0), mend: size(0), healthPer: { count: "oreDug" as const, per: size(1) } } } };
    const { f, c } = workOnce([laid(4, topple, 2)], { foes: [{ hp: 999 }], cards: [wallCard, heap], course: { built: [built(1, wallCard, 0, { health: 10 }), built(2, heap, 1, { health: 7 })] } });
    // The wall mends M as it fires to Topple's left; the heap mends nothing.
    expect([hitsBy(f.calls, 4), c.built.length]).toEqual([[10 + M() + 7, 10 + M() + 7], 0]);
  });
});

// The fire census's Tier 0 check (packages/sim/src/bot.ts): a step's events, folded on the view before it, are the view
// after it. Hook failed it on 85 of 114 steps that laid it, as core's moveEnemy moved a foe with no event; core says
// `moved` since 2026-12-22 (packages/core/test/engine/module-verbs.test.ts). Every card this round brought in keeps the check.
describe("A3 r2: a step that lays a card this round brought in adds up to its state (Tier 0)", () => {
  it("Hunker Down, Drop Your Guard, Break Guard, the Anvil, Long Shift, Mother Lode, Ore Cart, Moonstone, Hail of Stones and the quarry's appliers", () => {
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

  it("Hook is not in the pack yet, though core says `moved` now", () => {
    expect(game.content.cards[kindId("hook" as never)]).toBeUndefined();
  });
});
