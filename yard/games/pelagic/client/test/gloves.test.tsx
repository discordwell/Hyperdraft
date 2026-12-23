// Gloves in the water as he goes down (board/gloves.ts, board/scene.ts `felled`). From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/gloves.test.tsx

import { describe, expect, it } from "vitest";
import { Water } from "../../test/helpers/water.ts";
import { boardOf } from "../board/board.ts";
import { measureOf } from "../board/measure.ts";
import { Scene } from "../board/scene.ts";
import type { PgState } from "../shape.tsx";
import { layoutFor } from "../table.tsx";
import { NO_DRAFT } from "../turn.tsx";
import { DESK, modelOf } from "./told.ts";

/** The hunter of a fight felled by a card in her own turn, before it has struck, and the water a second and a half after. */
function felled(hunt: string) {
  const state: PgState = { inner: new Water({ hunt, floor: ["rockfish"], health: 2 }).state, draft: NO_DRAFT, spending: false };
  const m = modelOf(state);
  const b = boardOf(m)!;
  const s = new Scene(b, measureOf(layoutFor(m, DESK)!.stage, false), new Map());
  s.telling = () => true;
  s.settle();
  const due = [...s.lanes.values()].filter((l) => l.live).length;
  s.set({ ...b, playing: true, planning: false, hunter: { ...b.hunter!, hp: 0 } });
  s.play({ beat: "own", move: "fell", who: b.hunter!.fig, ms: 1000 }, 1);
  for (let i = 0; i < 94; i++) s.step(0.016);
  return { s, b, due };
}

describe("a hunter that a card fells", () => {
  // Its strikes hung in the water after it, as if they were still to come (draw-boss-1b, 2026-12-23).
  it.each(["boss-1b", "boss-1"])("takes every strike of its side with it: %s", (hunt) => {
    const { s, due } = felled(hunt);
    expect(due).toBeGreaterThan(0);
    expect([...s.lanes.values()].filter((l) => l.live).length).toBe(0);
  });

  it("is Gloves' pack's own: they stay with him, where every other's kin make off", () => {
    const { s, b } = felled("boss-1b");
    expect(b.kin.length).toBeGreaterThan(0);
    for (const k of b.kin) {
      const a = s.actor(k.fig)!;
      expect(a.gone).toBe(false);
      expect(Math.hypot(a.x - s.boss.pack.at.x, a.y - s.boss.pack.at.y)).toBeLessThan(360);
    }
  });
});
