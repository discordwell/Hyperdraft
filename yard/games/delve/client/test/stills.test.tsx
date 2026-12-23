// Every card wears a still of its own act (2026-12-22): on the hand and laid alike, its sign until the still is drawn.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { cardData } from "../../mechanics/course/data.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { jobOf } from "../skin/still.ts";
import { askStill, stillKey, stillOf, stillSize } from "../skin/stills.ts";
import { firstFight } from "./first-fight.tsx";

const drawn = vi.hoisted(() => ({ all: false }));
vi.mock("../skin/stills.ts", async (real) => {
  const stills = await real<typeof import("../skin/stills.ts")>();
  return { ...stills, stillOf: (key: string) => (drawn.all && key.startsWith("card/") ? "data:," : stills.stillOf(key)) };
});

const pool = Object.keys(game.content.cards);

/** The page of a state at 1440 by 900. */
function render(state: DelveState): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** The first card of the first fight's hand that can be laid, in the hand and on its block. */
function handAndBlock(): readonly [hand: string, block: string] {
  const s = firstFight(1), lay = engine.observe(s).legal.find((l) => l.action.t === "lay")!;
  if (lay.action.t !== "lay") throw new Error("nothing to lay");
  const { card: uid, at } = lay.action, r = engine.step(s, lay.key);
  if (!r.ok) throw new Error(r.reason);
  const card = (state: DelveState, zone: string): string => {
    const page = render(state), from = page.search(new RegExp(`<div class="card"[^>]*data-card-uid="${uid}"[^>]*data-card-zone="${zone}"`));
    expect(from, zone).toBeGreaterThanOrEqual(0);
    const next = page.indexOf('<div class="card"', from + 1);
    return page.slice(from, next === -1 ? undefined : next);
  };
  return [card(s, "hand"), card(r.state, `block:${at}`)];
}

describe("a card's picture", () => {
  // A person who has never played tells a hit from a wall from a light from a dig without reading.
  it("stands on the ground of what the card does", () => {
    const wrong = pool.flatMap((id) => {
      const d = cardData(game, id), job = jobOf(id);
      if (d === null) return [];
      const ops = d.ops.map((op) => op.op);
      const right = d.digs !== undefined ? ["dig", "hit"] : ops.includes("light") ? ["light"] : d.wall !== undefined ? ["guard"] : ops[0] === "guard" && ops.length === 1 ? ["guard"] : [];
      return right.length === 0 || right.includes(job) ? [] : [`${id} looks like a ${job}`];
    });
    expect(wrong).toEqual([]);
  });

  // Reported 2026-12-22: a card that was laid swapped its picture for a sign.
  it("goes with it from the hand to its block", () => {
    drawn.all = true;
    try {
      for (const card of handAndBlock()) expect(card).toContain('data-art="card/');
    } finally {
      drawn.all = false;
    }
  });

  it("is its sign where there is no canvas to draw on", () => {
    askStill(stillKey(pool[0]!, stillSize(154, 62)));
    expect(stillOf(`card/${pool[0]!}`)).toBeNull();
    for (const card of handAndBlock()) {
      expect(card).not.toContain("data-art=");
      expect(card).toContain("data-glyph=");
    }
  });

  it("is made for its window in whole pixels of the screen, and once for low windows a few cells apart", () => {
    expect(stillSize(154, 62)).toBe("154x64");
    expect(stillSize(308, 124)).toBe("154x64");
    // A hand's windows stand as low as its longest card asks: a draw or a card laid moves them, and draws none of them again.
    expect(new Set(Array.from({ length: 41 }, (_, i) => stillSize(154, 36 + i))).size).toBeLessThanOrEqual(6);
  });
});
