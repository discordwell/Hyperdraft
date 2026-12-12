// The hand as this client lays it (the shell's ui/hand.ts `handRow`, through table.tsx `layoutOf`): a hand of the
// largest size the game can hold (its content's `economy.handCap`) stands inside the hand's row at every size of the
// grid, each card whole and wide enough to read its name or a spine wide enough for its cost and glyph, and a spine with
// a name's room in sight keeps its name (asks T7-fan-names, T7-names-width: the second and the third games each wrote
// this rule for themselves). A slot a played card left draws nothing (ask T7-hand-wells: a dashed well the size of a
// card read as a missing card). From yard/:
//   node_modules/.bin/vitest run --config <the client's folder>/vitest.config.ts test/hand.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { SPINE_LEAST, WHOLE_LEAST } from "../../../../packages/shell/src/ui/hand.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import type { Shape } from "../engine.tsx";
import { DRESS } from "../dress.tsx";
import { framedOf } from "../fight.tsx";
import client from "../index.tsx";
import { layoutOf } from "../table.tsx";
import { withHand } from "../facts.tsx";
import type { GameState } from "../../../../packages/core/src/index.ts";

const fight = client.frames.scripted().find((f) => f.save !== null && f.tags.includes("page:fight") && !f.tags.some((t) => /^(moment|drawer|intro|names)/.test(t)));

describe("a hand of the most cards the game holds", () => {
  it("stands inside its row at every size of the grid, each card read by its name or its spine", () => {
    if (fight === undefined) throw new Error("no scripted fight frame");
    const o = client.engine.observe(fight.save as Shape["state"]);
    const most = game.content.economy.handCap;
    for (const [w, h] of SIZE_GRID) {
      const b = boxFor({ w, h });
      if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
      const l = layoutOf(b.box, [1], framedOf(DRESS, b.box, o as never));
      const slots = l.slots(most);
      const at = `${most} cards at ${w}x${h}`;
      expect(slots.length, at).toBeGreaterThanOrEqual(most);
      for (const s of slots) {
        expect(s.x, at).toBeGreaterThanOrEqual(0);
        expect(s.x + s.w, at).toBeLessThanOrEqual(l.hand.w + 0.5);
        if (s.spine) expect(s.inSight, at).toBeGreaterThanOrEqual(SPINE_LEAST - 1);
        else expect(s.w, at).toBeGreaterThanOrEqual(Math.min(WHOLE_LEAST, slots.length === 1 ? s.w : WHOLE_LEAST));
      }
      // Whole cards never lie one over another.
      const whole = slots.filter((s) => !s.spine);
      for (let i = 1; i < whole.length; i++) if (!slots[i - 1]!.spine) expect(whole[i]!.x, at).toBeGreaterThanOrEqual(whole[i - 1]!.x + whole[i - 1]!.w - 0.5);
    }
  });

  it("keeps a spine's name where its step leaves a name's room in sight, and leaves it to the peek where it does not", () => {
    if (fight === undefined) throw new Error("no scripted fight frame");
    const named = (n: number): { readonly spines: number; readonly named: number } => {
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      store.setSettings({ speed: "instant" });
      store.loadFixture(withHand(fight.save as GameState, n) as Shape["state"]);
      store.settleNow();
      const b = boxFor({ w: 1024, h: 768 });
      if (!b.ok) throw new Error("no box");
      const m = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
      // A spine's face draws its glyph down its edge; its name's line is hidden unless the spine keeps it.
      const spines = (m.match(/data-card-spine=""/g) ?? []).length;
      const hidden = (m.match(/visibility:hidden"><span data-card-name="true"/g) ?? []).length;
      return { spines, named: spines - hidden };
    };
    const eight = named(8);
    expect(eight.spines).toBeGreaterThan(0);
    expect(eight.named).toBe(eight.spines);
    const fifteen = named(15);
    expect(fifteen.spines).toBeGreaterThan(0);
    expect(fifteen.named).toBe(0);
  });
});

describe("a slot a played card left", () => {
  it("draws nothing, the cards left keeping their places", () => {
    const played = client.frames.scripted().find((f) => f.id === "fight-played") ?? fight;
    if (played === undefined) throw new Error("no scripted fight frame");
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(played.save as Shape["state"]);
    store.settleNow();
    const b = boxFor({ w: 1440, h: 900 });
    if (!b.ok) throw new Error("no box");
    const m = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
    expect(m).not.toContain("data-slot=");
    expect(m).toContain('data-card-zone="hand"');
  });
});
