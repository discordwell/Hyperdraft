// The 2D stage of a page that stands before a fight, a title's: its canvas comes behind the pictures the page draws
// (stage/Stage.tsx). Regression (a first visit measured, 2026-12-24): a title with its stage on it asked for the canvas's
// ten scripts as it mounted, and its own pictures came behind them.

import { createElement } from "react";
import { expect, it, vi } from "vitest";
import { LOOK_MS, QUIET_LOOKS, askFor } from "../../src/art/coming.ts";
import type { StageProps } from "../../src/game.ts";
import { CANVAS, StandardStage } from "../../src/stage/Stage.tsx";
import { tiny } from "../fixture/game.tsx";
import { boxAt, testStore } from "../helpers.ts";
import { mounted } from "../mounted.ts";

it("is asked for once the page's own pictures are here", async () => {
  const { store } = testStore({ game: tiny });
  store.newRun("regular", { seed: 1 });
  vi.stubGlobal("Image", class {});
  vi.stubGlobal("location", { search: "" });
  const want = vi.spyOn(CANVAS, "want").mockResolvedValue(true);
  const scene = tiny.views.stage(store.getSnapshot().model!, boxAt(1440, 900), "fight")!;
  const hero = askFor("assets/hero.webp");
  await mounted(createElement(StandardStage, { scene, table: tiny.stage, art: tiny.art, motion: () => "full", jump: null } as unknown as StageProps));
  await new Promise((r) => setTimeout(r, LOOK_MS * (QUIET_LOOKS + 1)));
  expect(want).not.toHaveBeenCalled();
  hero();
  await vi.waitFor(() => expect(want).toHaveBeenCalledOnce());
});
