// Gloves in the water as he goes down (board/gloves.ts, board/scene.ts `felled`), and what YOU WIN says of the turn he does. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/gloves.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { Water } from "../../test/helpers/water.ts";
import { boardOf } from "../board/board.ts";
import { measureOf } from "../board/measure.ts";
import { Scene } from "../board/scene.ts";
import { Fight } from "../fight.tsx";
import client from "../index.tsx";
import type { FallPayload, PgState, Shape } from "../shape.tsx";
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

/** The page with Gloves on his last 2 health and hers told this: YOU WIN's price or null, and the box of END TURN. */
function winning(form: "desk" | "phone", orders: (ids: readonly number[]) => FallPayload["orders"], stung = 0) {
  const water = new Water({ hunt: "boss-1b", floor: ["rockfish", "wreckfish"], health: 2, stung });
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture({ inner: water.state, draft: { ...NO_DRAFT, orders: orders(water.s.followers.map((f) => f.id)) }, spending: false });
  store.settleNow();
  const m = store.getSnapshot().model;
  const box = boxFor(form === "desk" ? { w: 1728, h: 934 } : { w: 844, h: 390 }, form);
  if (!box.ok) throw new Error("no box");
  const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box.box }, createElement(Fight, { model: m, send: () => null, box: box.box }))));
  const b = boardOf(m)!;
  return { b, wins: html.includes('data-verdict="wins"'), price: /data-price="(\d+)"/.exec(html)?.[1] ?? null, box: /data-tip="End turn" data-tip-line="([^"]*)"/.exec(html)?.[1] };
}

// Regression (a stranger, 2026-12-23): under YOU WIN they pressed at once and lost 24 health to Gloves, who fell only after his strikes.
describe.each(["desk", "phone"] as const)("YOU WIN on a %s", (form) => {
  it("wears what the turn costs where Gloves strikes before he falls, and says that he does", () => {
    const { b, wins, price, box } = winning(form, ([one]) => [{ follower: one!, kind: "g", guards: "h" }]);
    expect([wins, price]).toEqual([true, String(b.maren.hp - b.maren.after)]);
    expect(b.maren.after).toBeLessThan(b.maren.hp);
    expect(box).toContain("Gloves still strikes, and falls only after that");
  });

  it.each([["a strike of hers", 0, "s"], ["his Sting", 3, null]] as const)("wears nothing where %s ends it before he strikes, and says so", (_, stung, kind) => {
    const { wins, price, box } = winning(form, (ids) => (kind === null ? [] : ids.map((follower) => ({ follower, kind }))), stung);
    expect([wins, price]).toEqual([true, null]);
    expect(box).toContain("Gloves falls before the hunt strikes you");
  });
});
